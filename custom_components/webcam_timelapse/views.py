"""HTTP view that serves the frame archive to signed-in users.

Frames used to be a static mount, and static paths in Home Assistant skip
authentication entirely: anyone who could reach the instance could fetch
every stored frame, and slot names are predictable. The integration also
records cameras behind HTTP basic authentication, whose frames must not be
public. A ``HomeAssistantView`` keeps ``requires_auth`` at its default, so
the auth middleware turns away a request without a valid token before
``get`` runs. The card loads frames with ``hass.fetchWithAuth``.

``?w=<width>`` asks for a smaller copy, snapped up to one of
``FRAME_SIZES``: a phone showing a 4K camera would otherwise decode a 4K
frame for every frame of playback. The copy is made once, on the first
request, and kept next to the archive (``sizes/<width>/``), where pruning
deletes it together with its frame. A width at or above the frame's own,
or above the largest size, or a frame less than twice the copy's width
(``worth_copying``), serves the frame as stored.
"""

from __future__ import annotations

import asyncio
import logging
import re
from pathlib import Path

from aiohttp import hdrs, web
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.http import KEY_HASS, HomeAssistantView

from .const import DOMAIN, FRAME_EXTENSION, FRAME_SIZES, FRAMES_URL_BASE
from .encode import ImageDecodeError, encode_webp, frame_size, worth_copying
from .frame_store import frame_path, sized_path, write_sized

_LOGGER = logging.getLogger(__name__)

# Slot names are epoch seconds. Anything else is refused before it gets
# near the filesystem, which is what rules out a path traversal through the
# file name; the entry id has to name a loaded entry of this domain.
_FRAME_NAME = re.compile(rf"^(\d{{1,12}}){re.escape(FRAME_EXTENSION)}$")

# Frames are immutable once written, so the browser keeps them for the same
# 31 days the static mount used to promise. `private`, because the response
# belongs to one signed-in user and a shared proxy must not reuse it.
_CACHE_HEADERS = {hdrs.CACHE_CONTROL: "private, max-age=2678400"}

# Copies made at once. Downscaling a 4K frame is a few hundred milliseconds
# of CPU on a small board; a card starting playback asks for a dozen
# frames together, and those must not take every executor thread.
_MAKING_AT_ONCE = 2


def snap_width(requested: str | None, max_width: int) -> int | None:
    """The size to serve for ``?w=``, or None for the frame as stored.

    Snapped up, so the copy is never narrower than asked for. Anything
    that is not a positive whole number, a width above the largest size,
    and a size the archive's own width limit (``max_width``) makes not
    worth a copy, all mean the stored frame.
    """
    # ASCII digits only and short: str.isdigit() also accepts "²", which
    # int() rejects, and a few thousand digits exceed int()'s string limit.
    if (
        requested is None
        or not (requested.isascii() and requested.isdigit())
        or len(requested) > 5
        or int(requested) == 0
    ):
        return None
    width = next((size for size in FRAME_SIZES if size >= int(requested)), None)
    if width is None or (max_width > 0 and not worth_copying(max_width, width)):
        return None
    return width


def make_sized(frames_dir: Path, slot: int, width: int, quality: int) -> Path | None:
    """The copy of ``slot`` at ``width``, made if it is not there yet.

    Blocking; run in the executor. Returns the stored frame instead when it
    is not worth a copy that wide (``worth_copying``; nothing is ever
    upscaled either), and None when the frame is gone. A frame pruned while its
    copy was being made takes the copy with it, so no copy outlives its
    frame.
    """
    sized = sized_path(frames_dir, slot, width)
    if sized.is_file():
        return sized
    original = frame_path(frames_dir, slot)
    try:
        raw = original.read_bytes()
    except OSError:
        return None
    try:
        if not worth_copying(frame_size(raw)[0], width):
            return original
        encoded = encode_webp(raw, width, quality)
    except ImageDecodeError:
        return original
    try:
        write_sized(frames_dir, slot, width, encoded.data)
    except OSError:
        # Most likely a full disk, the moment the disk-space rule exists
        # for: serve the frame as stored rather than fail the request.
        _LOGGER.debug("No %s px copy of slot %s could be written", width, slot)
        return original
    if not original.is_file():
        sized.unlink(missing_ok=True)
        return None
    return sized


class FrameView(HomeAssistantView):
    """One archived frame, for a signed-in user."""

    url = FRAMES_URL_BASE + "/{entry_id}/{name}"
    name = f"api:{DOMAIN}:frame"

    def __init__(self) -> None:
        """Set up the limit on copies made at once."""
        self._making = asyncio.Semaphore(_MAKING_AT_ONCE)

    def _copy_made(self, job: asyncio.Future[Path | None]) -> None:
        """Give the slot back, and take the job's error if its request is gone.

        A request cancelled mid-copy no longer awaits the job, so an error
        raised in it would otherwise be logged as never retrieved.
        """
        self._making.release()
        if not job.cancelled():
            job.exception()

    async def get(
        self, request: web.Request, entry_id: str, name: str
    ) -> web.StreamResponse:
        """Return the frame file, or 404 for anything that isn't one."""
        hass = request.app[KEY_HASS]
        match = _FRAME_NAME.match(name)
        entry = hass.config_entries.async_get_entry(entry_id)
        if (
            match is None
            or entry is None
            or entry.domain != DOMAIN
            or entry.state is not ConfigEntryState.LOADED
        ):
            raise web.HTTPNotFound
        # Read from the coordinator rather than the default root, so an
        # entry with its own storage folder is served too.
        coordinator = entry.runtime_data
        slot = int(match.group(1))
        path: Path | None = frame_path(coordinator.frames_dir, slot)
        width = snap_width(request.query.get("w"), coordinator.max_width)
        if width is not None:
            sized = sized_path(coordinator.frames_dir, slot, width)
            if await hass.async_add_executor_job(sized.is_file):
                path = sized
            else:
                # The slot is given back when the copy is made, not when the
                # request ends: a request cancelled mid-copy (a tab closed
                # or reloaded) leaves its executor job running, and freeing
                # the slot then would let reloads stack up downscales.
                await self._making.acquire()
                job = hass.async_add_executor_job(
                    make_sized,
                    coordinator.frames_dir,
                    slot,
                    width,
                    coordinator.quality,
                )
                job.add_done_callback(self._copy_made)
                path = await asyncio.shield(job)
        if path is None or not await hass.async_add_executor_job(path.is_file):
            raise web.HTTPNotFound
        return web.FileResponse(path, headers=_CACHE_HEADERS)


@callback
def async_register_frame_view(hass: HomeAssistant) -> None:
    """Register the frame view, once per process from ``async_setup``.

    ``http`` is only an after-dependency, and pytest-homeassistant-custom-
    component doesn't set it up unless a test asks for it, so a missing
    ``hass.http`` is skipped rather than crashed on.
    """
    if getattr(hass, "http", None) is None:
        _LOGGER.debug("http component not available; skipping frame view")
        return
    hass.http.register_view(FrameView())
