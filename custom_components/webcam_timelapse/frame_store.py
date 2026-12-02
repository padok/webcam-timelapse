"""On-disk frame archive: paths, atomic writes, scanning, pruning, index.

PURE SYNCHRONOUS MODULE. Nothing here imports from ``homeassistant``, and
every function does blocking filesystem work — ``os.scandir`` over a few
thousand dirents, ``os.unlink``, a file write. Callers must go through
``hass.async_add_executor_job``. See ``encode.py`` for why the
no-HA-import rule is enforced structurally rather than by comment.

Frames are named ``<slot>.webp`` where ``slot`` is an integer epoch-second
timestamp snapped to the capture grid. Deriving the name from the grid
rather than from anything the upstream server says is the single most
important decision in this module: the obvious alternative (name the file
after the response's ``Last-Modified``) silently overwrites the same file
forever against any camera whose header freezes without also returning
304, which is a real, long-standing bug in the prior art this integration
was modelled against.
"""

from __future__ import annotations

import contextlib
import os
import threading
from itertools import pairwise
from pathlib import Path
from typing import Any, Final

FRAME_SUFFIX: Final = ".webp"
_TMP_SUFFIX: Final = ".tmp"
#: Downscaled copies of frames, made on request for the card, live under
#: ``<frames_dir>/sizes/<width>/<slot>.webp``. They are a cache: deleting
#: the folder costs nothing but the time to make them again.
SIZES_DIR: Final = "sizes"


def slot_for(timestamp: float, step: int) -> int:
    """Snap an epoch timestamp onto the capture grid.

    Rounds to the *nearest* multiple of ``step`` rather than flooring.
    Capture fires a few seconds past the intended minute so the camera has
    finished writing, and flooring would push every frame into the
    previous slot. Rounding also keeps the grid uniform in timezones whose
    UTC offset is not a whole hour (a 60-minute interval in UTC+05:30
    fires at :30 past the UTC hour); the resulting grid is offset from UTC
    midnight but still has exactly ``step`` between consecutive slots,
    which is all the index and the card require.
    """
    return round(timestamp / step) * step


def frame_path(frames_dir: Path, slot: int) -> Path:
    """Return the absolute path of the frame for ``slot``."""
    return frames_dir / f"{slot}{FRAME_SUFFIX}"


def sized_path(frames_dir: Path, slot: int, width: int) -> Path:
    """Return the path of the frame for ``slot`` downscaled to ``width``."""
    return frames_dir / SIZES_DIR / str(width) / f"{slot}{FRAME_SUFFIX}"


def write_sized(frames_dir: Path, slot: int, width: int, data: bytes) -> Path:
    """Write one downscaled frame atomically and return its path.

    Two requests for the same size can make it at the same time, so each
    writes its own temporary file (named after the thread) before the
    replace; whichever lands last wins, and both are the same image.
    """
    target = sized_path(frames_dir, slot, width)
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_name(f"{target.name}.{threading.get_ident()}{_TMP_SUFFIX}")
    try:
        tmp.write_bytes(data)
        tmp.replace(target)
    except OSError:
        tmp.unlink(missing_ok=True)
        raise
    return target


def _size_dirs(frames_dir: Path) -> list[Path]:
    """The ``sizes/<width>`` folders that exist, so a prune unlinks only there."""
    sizes = frames_dir / SIZES_DIR
    if not sizes.is_dir():
        return []
    with os.scandir(sizes) as entries:
        return [Path(entry.path) for entry in entries if entry.name.isdigit()]


def _copy_bytes(size_dirs: list[Path]) -> dict[int, int]:
    """Bytes of the copies each slot has, summed over the ``sizes/<width>`` folders.

    One listing per folder: most slots have no copy at most widths, and a
    stat per slot and width would mostly look for files that are not there.
    """
    total: dict[int, int] = {}
    for size_dir in size_dirs:
        with contextlib.suppress(OSError), os.scandir(size_dir) as entries:
            for entry in entries:
                stem = entry.name.removesuffix(FRAME_SUFFIX)
                if stem == entry.name or not stem.isdigit():
                    continue  # a temporary file or a stranger
                with contextlib.suppress(OSError):
                    slot = int(stem)
                    total[slot] = total.get(slot, 0) + entry.stat().st_size
    return total


def write_frame(frames_dir: Path, slot: int, data: bytes) -> Path:
    """Write one frame atomically and return its path.

    Writes to a sibling ``.tmp`` file and then ``os.replace``s it into
    place, so a reader (the frame view serving the card) can never observe
    a half-written frame. The temp file is in the same
    directory, hence the same filesystem, which is what makes the replace
    atomic.
    """
    frames_dir.mkdir(parents=True, exist_ok=True)
    target = frame_path(frames_dir, slot)
    tmp = target.with_suffix(FRAME_SUFFIX + _TMP_SUFFIX)
    try:
        tmp.write_bytes(data)
        tmp.replace(target)
    except OSError:
        tmp.unlink(missing_ok=True)
        raise
    return target


def scan_slots(frames_dir: Path) -> list[int]:
    """Return every stored slot, ascending.

    Names-only ``os.scandir`` — no ``stat``, no file reads — so this stays
    cheap enough to run on every capture tick even with a few thousand
    frames. Anything that is not exactly ``<integer>.webp`` is ignored, so
    a stray ``README.txt``, a leftover ``.tmp``, or a hand-dropped file is
    never mistaken for a frame (and consequently never pruned).
    """
    if not frames_dir.is_dir():
        return []

    slots: list[int] = []
    with os.scandir(frames_dir) as entries:
        for entry in entries:
            name = entry.name
            if not name.endswith(FRAME_SUFFIX):
                continue
            stem = name[: -len(FRAME_SUFFIX)]
            # str.isdigit() rejects "-1", "1.5", "" and any unicode oddity
            # that int() would otherwise happily accept.
            if not stem.isdigit():
                continue
            slots.append(int(stem))
    slots.sort()
    return slots


def in_public_www(folder: Path, www: Path) -> bool:
    """Whether ``folder`` is, or lies under, Home Assistant's ``www``.

    ``www`` is served without login at ``/local/``, and frame names are
    epoch seconds on a fixed grid, so an archive in there can be fetched
    whole by anyone who can reach the instance. Both paths are resolved,
    so ``..`` and symlinks don't hide where the folder really is.
    """
    return folder.resolve().is_relative_to(www.resolve())


def same_folder(first: Path, second: Path) -> bool:
    """Whether two paths resolve to the same folder."""
    return first.resolve() == second.resolve()


def frame_sizes(frames_dir: Path, slots: list[int]) -> list[tuple[int, int]]:
    """``(slot, size)`` for each of ``slots``, oldest first.

    A frame that is gone by the time it is measured (pruned by the
    disk-space rule on another thread) is left out rather than raising.

    A frame's size includes its downscaled copies (``sizes/<width>/``):
    they are deleted with it, so the size cap and the disk-space rule
    count what deleting it frees, and do not prune further than needed.
    """
    copies = _copy_bytes(_size_dirs(frames_dir))
    sizes: list[tuple[int, int]] = []
    for slot in slots:
        try:
            size = frame_path(frames_dir, slot).stat().st_size
        except OSError:
            continue
        sizes.append((slot, size + copies.get(slot, 0)))
    return sizes


def prune(frames_dir: Path, slots: list[int], cutoff: int) -> list[int]:
    """Delete every frame strictly older than ``cutoff``; return what went.

    ``slots`` is the already-scanned, sorted list from ``scan_slots`` so a
    caller that has just scanned does not pay for a second walk. In steady
    state this unlinks exactly one file per tick.

    Deleting a frame that is being served concurrently is safe and needs
    no locking: on POSIX ``unlink`` only removes the directory entry, and
    an already-open file descriptor stays valid until closed. The only
    observable race is a request that resolved the index microseconds
    before the unlink, which yields a single 404 that the card already
    renders as a gap.

    Each frame's downscaled copies (``sizes/<width>/``) go with it, so
    every way of pruning (retention, ``purge_all``) keeps them in step.
    """
    removed: list[int] = []
    size_dirs = _size_dirs(frames_dir)
    for slot in slots:
        if slot >= cutoff:
            break  # slots is sorted; everything after this survives
        try:
            frame_path(frames_dir, slot).unlink()
        except FileNotFoundError:
            pass  # already gone: nothing to do, still counts as pruned
        except OSError:
            continue  # permissions or IO error — leave it, try again next tick
        for size_dir in size_dirs:
            with contextlib.suppress(OSError):
                (size_dir / f"{slot}{FRAME_SUFFIX}").unlink(missing_ok=True)
        removed.append(slot)
    return removed


def partition_grid(slots: list[int], step: int) -> tuple[list[int], list[int]]:
    """Split stored slots into (on-grid, off-grid) for the given step.

    ``slot_for`` always returns a multiple of ``step``, so a frame belongs
    to the current grid exactly when ``slot % step == 0``.

    Off-grid frames appear when the user changes the capture interval on
    an existing archive. Going *finer* is harmless — 600 is a multiple of
    60, so ten-minute frames stay addressable on a one-minute grid, they
    just show up with gaps between them. Going *coarser* is not: a frame
    at :01 past the hour has no position on a ten-minute grid, and the
    dense ``t0 + i * step`` addressing the card relies on cannot reach it.
    """
    on_grid: list[int] = []
    off_grid: list[int] = []
    for slot in slots:
        (on_grid if slot % step == 0 else off_grid).append(slot)
    return on_grid, off_grid


def build_index(slots: list[int], step: int) -> dict[str, Any]:
    """Describe the archive as a dense grid plus run-length-encoded gaps.

    The card addresses frames by grid position, deriving each URL as
    ``t0 + i * step``. Returning the holes rather than the 2000-odd
    present slots keeps the payload tiny: a multi-day outage is one
    ``[start, length]`` pair.

    Leading and trailing gaps do not exist by construction — ``t0`` is the
    oldest surviving frame and ``count`` ends at the newest.

    Off-grid slots are discarded rather than trusted: including them makes
    ``count`` too small and silently strands frames at positions the card
    can never address.
    """
    slots, _off_grid = partition_grid(slots, step)
    if not slots:
        return {"t0": None, "count": 0, "gaps": []}

    t0 = slots[0]
    count = (slots[-1] - t0) // step + 1

    gaps: list[list[int]] = []
    for previous, current in pairwise(slots):
        distance = (current - previous) // step
        if distance > 1:
            gaps.append([(previous - t0) // step + 1, distance - 1])

    return {"t0": t0, "count": count, "gaps": gaps}


LUMA_FILE: Final = "luma.log"


def append_luma(frames_dir: Path, slot: int, luma: int) -> None:
    """Record one frame's luminance.

    An append-only log rather than a rewritten map: at a one-minute
    cadence a full rewrite would be a ~100 KB write every minute, several
    times the volume of the frames themselves. An append is ~20 bytes.
    Compaction happens during prune, which is rare by comparison.

    The log is a cache in the strict sense — losing it costs nothing but
    the flicker correction, and it rebuilds as new frames arrive.
    """
    frames_dir.mkdir(parents=True, exist_ok=True)
    with (frames_dir / LUMA_FILE).open("a", encoding="utf-8") as handle:
        handle.write(f"{slot} {luma}\n")


def read_luma(frames_dir: Path) -> dict[int, int]:
    """Load the luminance log. Later entries win.

    Tolerant by design: a torn final line from a power cut, or a stray
    edit, costs that one entry rather than the whole correction.
    """
    path = frames_dir / LUMA_FILE
    if not path.is_file():
        return {}

    out: dict[int, int] = {}
    with path.open(encoding="utf-8") as handle:
        for line in handle:
            parts = line.split()
            if len(parts) != 2:
                continue
            try:
                out[int(parts[0])] = int(parts[1])
            except ValueError:
                continue
    return out


def compact_luma(frames_dir: Path, keep: set[int]) -> None:
    """Rewrite the log with only the slots still on disk.

    Called from prune. Without it the log grows without bound while the
    archive stays flat.
    """
    entries = {
        slot: luma for slot, luma in read_luma(frames_dir).items() if slot in keep
    }
    path = frames_dir / LUMA_FILE
    tmp = path.with_suffix(".log.tmp")
    try:
        tmp.write_text(
            "".join(f"{slot} {luma}\n" for slot, luma in sorted(entries.items())),
            encoding="utf-8",
        )
        tmp.replace(path)
    except OSError:
        tmp.unlink(missing_ok=True)


def slots_missing_luma(frames_dir: Path, slots: list[int]) -> list[int]:
    """Stored slots with no recorded luminance, oldest first."""
    known = read_luma(frames_dir)
    return [slot for slot in slots if slot not in known]


def read_frame(frames_dir: Path, slot: int) -> bytes | None:
    """Raw bytes of one stored frame, or None if it is gone."""
    try:
        return frame_path(frames_dir, slot).read_bytes()
    except OSError:
        return None


def disk_usage(frames_dir: Path) -> int:
    """Total bytes occupied by stored frames, their downscaled copies included."""
    if not frames_dir.is_dir():
        return 0
    return _frame_bytes(frames_dir) + sum(
        _frame_bytes(size_dir) for size_dir in _size_dirs(frames_dir)
    )


def _frame_bytes(folder: Path) -> int:
    total = 0
    with os.scandir(folder) as entries:
        for entry in entries:
            if not entry.name.endswith(FRAME_SUFFIX):
                continue
            try:
                total += entry.stat(follow_symlinks=False).st_size
            except OSError:
                continue
    return total


def purge_all(frames_dir: Path) -> int:
    """Delete every frame in ``frames_dir``; return how many went.

    Per-file unlink rather than ``rmtree`` so a foreign file living
    alongside the archive survives. Removing the whole directory is only
    correct when the config entry itself is being removed, which
    ``__init__.async_remove_entry`` handles separately.
    """
    slots = scan_slots(frames_dir)
    return len(prune(frames_dir, slots, cutoff=slots[-1] + 1 if slots else 0))
