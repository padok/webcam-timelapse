"""Which frames a size limit or a low disk gives up, oldest first.

PURE MODULE: no ``homeassistant`` import and no filesystem access. The
callers measure (frame sizes, the disk's free and total bytes) and delete;
this only decides, so every rule here is tested with made-up numbers
rather than with a disk that has to be filled up.

Two limits, both "oldest goes first":

* One camera's own size cap, alongside its keep-days retention: whichever
  is reached first wins.
* The rule across all cameras: keep a share of the disk free, keep all
  archives together under a total cap, or both (each is off at 0, the
  default). Whole days go, oldest first,
  from every camera at once, the way a person clearing space would — one
  camera's archive is not eaten away while another keeps a month.
"""

from __future__ import annotations

from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass, field

GB = 1000**3


def gb_to_bytes(gb: float) -> int:
    """A size in GB, decimal like Home Assistant's own GB and MB, in bytes."""
    return int(gb * GB)


def prune_to_size(
    frames: Sequence[tuple[int, int]], extra_bytes: int, max_bytes: int
) -> list[int]:
    """Oldest slots to delete so the archive fits in ``max_bytes``.

    ``frames`` is ``(slot, size)``, oldest first. ``extra_bytes`` is
    whatever else the caller counts against the cap besides these frames;
    it is counted, never deleted here. The newest frame is always kept: a
    cap smaller than one frame must not leave the camera with nothing to
    show. ``max_bytes`` of 0 or less means no cap.
    """
    if max_bytes <= 0 or not frames:
        return []
    used = extra_bytes + sum(size for _, size in frames)
    doomed: list[int] = []
    for slot, size in frames[:-1]:
        if used <= max_bytes:
            break
        doomed.append(slot)
        used -= size
    return doomed


@dataclass
class DiskPlan:
    """What the rule across all cameras decided."""

    #: Whether a limit was exceeded when the check ran.
    needed: bool = False
    #: Slots to delete, by archive key; empty when nothing may go.
    deletions: dict[str, list[int]] = field(default_factory=dict)
    #: Local days given up, oldest first.
    days: list[str] = field(default_factory=list)
    #: Bytes the deletions free.
    freed: int = 0
    #: Whether the limits hold once the deletions are done.
    satisfied: bool = True


def over_limits(
    *, used: int, free: int, total: int, min_free_percent: float, cap_bytes: int
) -> bool:
    """Whether the archives break the total cap or the disk the free share."""
    if cap_bytes > 0 and used > cap_bytes:
        return True
    return total > 0 and free * 100 < min_free_percent * total


def plan_low_disk(
    archives: Mapping[str, Sequence[tuple[int, int]]],
    *,
    free: int,
    total: int,
    min_free_percent: float,
    cap_bytes: int,
    keep_from: int,
    day_of: Callable[[int], str],
) -> DiskPlan:
    """Whole days to delete across every archive until the limits hold.

    ``archives`` maps a key to its ``(slot, size)`` frames, oldest first.
    ``keep_from`` is the first slot that is never deleted — the start of
    today — so the rule can never empty the cameras of the very frames it
    is protecting room for. ``day_of`` names a slot's local day; it is
    passed in because "local" is the home's time zone, which only the
    caller knows.

    When even every day before today does not make room, the plan deletes
    them all and reports itself unsatisfied: the archives are then as
    small as the rule may make them, and whatever else fills the disk is
    not this integration's to delete.
    """
    used = sum(size for frames in archives.values() for _, size in frames)

    def over(used: int, free: int) -> bool:
        return over_limits(
            used=used,
            free=free,
            total=total,
            min_free_percent=min_free_percent,
            cap_bytes=cap_bytes,
        )

    plan = DiskPlan(needed=over(used, free))
    if not plan.needed:
        return plan

    # Every deletable frame, oldest first, with the day it belongs to.
    candidates = sorted(
        (slot, size, key)
        for key, frames in archives.items()
        for slot, size in frames
        if slot < keep_from
    )
    index = 0
    while index < len(candidates) and over(used, free):
        day = day_of(candidates[index][0])
        plan.days.append(day)
        while index < len(candidates) and day_of(candidates[index][0]) == day:
            slot, size, key = candidates[index]
            plan.deletions.setdefault(key, []).append(slot)
            plan.freed += size
            used -= size
            free += size
            index += 1

    plan.satisfied = not over(used, free)
    return plan
