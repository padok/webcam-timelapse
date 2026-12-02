"""Smaller copies of frames (``?w=``): made once, served like the frame, pruned with it."""

from __future__ import annotations

import asyncio
import io
import threading
from http import HTTPStatus
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from PIL import Image

from custom_components.webcam_timelapse import frame_store, views
from custom_components.webcam_timelapse.const import (
    CONF_MAX_WIDTH,
    FRAME_SIZES,
    FRAMES_URL_BASE,
)
from custom_components.webcam_timelapse.websocket import useful_sizes

from .conftest import fresh_result, make_entry, make_jpeg, setup_entry

SLOT = 1_785_585_600


def webp(width: int, height: int = 90) -> bytes:
    """A real, quickly made WebP of the given size."""
    buffer = io.BytesIO()
    Image.new("RGB", (width, height), (30, 120, 200)).save(buffer, "WEBP")
    return buffer.getvalue()


def width_of(data: bytes) -> int:
    with Image.open(io.BytesIO(data)) as image:
        return int(image.width)


@pytest.fixture(autouse=True)
async def http(hass: HomeAssistant) -> None:
    """Set up http first, so async_setup finds it and registers the view."""
    assert await async_setup_component(hass, "http", {})


async def entry_with_frame(
    hass: HomeAssistant, frame: bytes, max_width: int = 0
) -> Any:
    entry = make_entry(**{CONF_MAX_WIDTH: max_width})
    assert await setup_entry(hass, entry)
    frame_store.write_frame(entry.runtime_data.frames_dir, SLOT, frame)
    return entry


def url(entry: Any, query: str = "") -> str:
    return f"{FRAMES_URL_BASE}/{entry.entry_id}/{SLOT}.webp{query}"


# --- which size ---------------------------------------------------------------


@pytest.mark.parametrize(
    ("requested", "max_width", "expected"),
    [
        ("640", 0, 640),
        ("500", 0, 640),  # snapped up, never narrower than asked for
        ("641", 0, 1280),
        ("1920", 0, 1920),
        ("1921", 0, None),  # above the largest: the stored frame
        ("1280", 1024, None),  # the archive is already 1024 wide at most
        ("640", 1024, None),  # 1024 px frames are not worth a 640 px copy
        ("640", 1280, 640),
        ("1280", 1920, None),  # nor 1920 px frames a 1280 px one
        ("640", 640, None),
        (None, 0, None),
        ("", 0, None),
        ("0", 0, None),
        ("-640", 0, None),
        ("abc", 0, None),
        ("6.4e2", 0, None),
        ("²", 0, None),  # superscript two: isdigit() says yes, int() says no
        ("6" * 5000, 0, None),  # beyond int()'s string limit
        ("123456", 0, None),
    ],
)
def test_snap_width(
    requested: str | None, max_width: int, expected: int | None
) -> None:
    assert views.snap_width(requested, max_width) == expected


def test_the_sizes_are_few_and_ascending() -> None:
    assert list(FRAME_SIZES) == sorted(FRAME_SIZES)
    assert len(FRAME_SIZES) <= 4


# --- the view -----------------------------------------------------------------


async def test_serves_a_smaller_copy_and_keeps_it(
    hass: HomeAssistant, hass_client, mock_fetch: AsyncMock
) -> None:
    entry = await entry_with_frame(hass, webp(2000))
    client = await hass_client()

    with patch.object(views, "encode_webp", wraps=views.encode_webp) as encode:
        first = await client.get(url(entry, "?w=500"))
        body = await first.read()
        second = await client.get(url(entry, "?w=640"))

    assert first.status == HTTPStatus.OK
    assert width_of(body) == 640
    assert first.headers["Cache-Control"] == "private, max-age=2678400"
    assert await second.read() == body
    # Made once, then served from the copy.
    assert encode.call_count == 1
    copy = frame_store.sized_path(entry.runtime_data.frames_dir, SLOT, 640)
    assert copy.read_bytes() == body


async def test_the_frame_as_stored_without_a_width(
    hass: HomeAssistant, hass_client, mock_fetch: AsyncMock
) -> None:
    frame = webp(2000)
    entry = await entry_with_frame(hass, frame)
    client = await hass_client()

    for query in ("", "?w=abc", "?w=5000"):
        response = await client.get(url(entry, query))
        assert await response.read() == frame, query
    assert not (entry.runtime_data.frames_dir / frame_store.SIZES_DIR).exists()


async def test_never_upscales_or_copies_a_narrower_frame(
    hass: HomeAssistant, hass_client, mock_fetch: AsyncMock
) -> None:
    frame = webp(500)
    entry = await entry_with_frame(hass, frame)
    client = await hass_client()

    response = await client.get(url(entry, "?w=640"))

    assert await response.read() == frame
    assert not frame_store.sized_path(entry.runtime_data.frames_dir, SLOT, 640).exists()


async def test_no_copy_of_a_frame_less_than_twice_its_width(
    hass: HomeAssistant, hass_client, mock_fetch: AsyncMock
) -> None:
    """A 640 px copy of a 1024 px frame would save little and cost half the disk."""
    frame = webp(1024)
    entry = await entry_with_frame(hass, frame)
    client = await hass_client()

    response = await client.get(url(entry, "?w=640"))

    assert await response.read() == frame
    assert not (entry.runtime_data.frames_dir / frame_store.SIZES_DIR).exists()


async def test_a_width_limited_archive_serves_its_frames_for_larger_sizes(
    hass: HomeAssistant, hass_client, mock_fetch: AsyncMock
) -> None:
    frame = webp(1024)
    entry = await entry_with_frame(hass, frame, max_width=1024)
    client = await hass_client()

    with patch.object(views, "make_sized") as make:
        response = await client.get(url(entry, "?w=1280"))

    assert await response.read() == frame
    make.assert_not_called()


async def test_a_frame_that_does_not_decode_is_served_as_stored(
    hass: HomeAssistant, hass_client, mock_fetch: AsyncMock
) -> None:
    entry = await entry_with_frame(hass, b"not a webp")
    client = await hass_client()

    response = await client.get(url(entry, "?w=640"))

    assert response.status == HTTPStatus.OK
    assert await response.read() == b"not a webp"


async def test_a_missing_frame_is_not_found_at_any_size(
    hass: HomeAssistant, hass_client, mock_fetch: AsyncMock
) -> None:
    entry = await entry_with_frame(hass, webp(2000))
    client = await hass_client()

    response = await client.get(
        f"{FRAMES_URL_BASE}/{entry.entry_id}/{SLOT + 600}.webp?w=640"
    )

    assert response.status == HTTPStatus.NOT_FOUND


async def test_a_copy_needs_a_signed_in_user_too(
    hass: HomeAssistant, hass_client_no_auth, mock_fetch: AsyncMock
) -> None:
    entry = await entry_with_frame(hass, webp(2000))
    client = await hass_client_no_auth()

    response = await client.get(url(entry, "?w=640"))

    assert response.status == HTTPStatus.UNAUTHORIZED


async def test_makes_at_most_two_copies_at_once(
    hass: HomeAssistant, hass_client, mock_fetch: AsyncMock
) -> None:
    """A card starting playback must not take every executor thread."""
    entry = await entry_with_frame(hass, webp(2000))
    frames_dir = entry.runtime_data.frames_dir
    for offset in range(1, 4):
        frame_store.write_frame(frames_dir, SLOT + offset * 600, webp(2000))
    client = await hass_client()

    lock = threading.Lock()
    running = 0
    most = 0
    arrived = threading.Semaphore(0)
    release = threading.Event()
    real = views.make_sized

    def held(*args: Any) -> Path | None:
        nonlocal running, most
        with lock:
            running += 1
            most = max(most, running)
        arrived.release()
        release.wait()
        try:
            return real(*args)
        finally:
            with lock:
                running -= 1

    with patch.object(views, "make_sized", held):
        requests = [
            asyncio.ensure_future(
                client.get(
                    f"{FRAMES_URL_BASE}/{entry.entry_id}/{SLOT + n * 600}.webp?w=640"
                )
            )
            for n in range(4)
        ]
        try:
            # Two get in; the other two queue for the semaphore, not a thread.
            for _ in range(2):
                await hass.async_add_executor_job(arrived.acquire)
            # A third that got in would arrive too; give it every chance.
            third = await hass.async_add_executor_job(arrived.acquire, True, 0.5)
            assert not third
            assert most == 2
        finally:
            # Always, or a failed assert leaves two executor threads waiting
            # forever and the teardown hangs instead of reporting it.
            release.set()
        responses = await asyncio.gather(*requests)

    assert [response.status for response in responses] == [HTTPStatus.OK] * 4
    assert most == 2


def test_a_copy_does_not_outlive_a_frame_pruned_while_it_was_made(
    tmp_path: Path,
) -> None:
    frames_dir = tmp_path / "frames"
    frame_store.write_frame(frames_dir, SLOT, webp(2000))
    real = views.write_sized

    def pruned_meanwhile(*args: Any) -> Path:
        frame_store.prune(frames_dir, [SLOT], SLOT + 1)
        return real(*args)

    with patch.object(views, "write_sized", pruned_meanwhile):
        assert views.make_sized(frames_dir, SLOT, 640, 80) is None

    assert not frame_store.sized_path(frames_dir, SLOT, 640).exists()


# --- on disk --------------------------------------------------------------------


@pytest.fixture
def frames_dir(tmp_path: Path) -> Path:
    target = tmp_path / "frames"
    target.mkdir()
    return target


def test_pruning_a_frame_deletes_its_copies(frames_dir: Path) -> None:
    for slot in (100, 200):
        frame_store.write_frame(frames_dir, slot, b"frame")
        for width in (640, 1280):
            frame_store.write_sized(frames_dir, slot, width, b"copy")
    (frames_dir / frame_store.SIZES_DIR / "640" / "notes.txt").write_text("keep")

    assert frame_store.prune(frames_dir, [100, 200], cutoff=150) == [100]

    for width in (640, 1280):
        assert not frame_store.sized_path(frames_dir, 100, width).exists()
        assert frame_store.sized_path(frames_dir, 200, width).exists()
    assert (frames_dir / frame_store.SIZES_DIR / "640" / "notes.txt").exists()


def test_purging_the_archive_deletes_every_copy(frames_dir: Path) -> None:
    frame_store.write_frame(frames_dir, 100, b"frame")
    frame_store.write_sized(frames_dir, 100, 640, b"copy")

    assert frame_store.purge_all(frames_dir) == 1

    assert not frame_store.sized_path(frames_dir, 100, 640).exists()


def test_storage_used_counts_the_copies(frames_dir: Path) -> None:
    frame_store.write_frame(frames_dir, 100, b"12345")
    frame_store.write_sized(frames_dir, 100, 640, b"123")
    frame_store.write_sized(frames_dir, 100, 1280, b"1234")

    assert frame_store.disk_usage(frames_dir) == 5 + 3 + 4


def test_a_copy_is_written_whole_and_leaves_no_temp_file(frames_dir: Path) -> None:
    target = frame_store.write_sized(frames_dir, 100, 640, b"copy")

    assert target == frames_dir / "sizes" / "640" / "100.webp"
    assert target.read_bytes() == b"copy"
    assert [path.name for path in target.parent.iterdir()] == ["100.webp"]


def test_copies_are_never_mistaken_for_frames(frames_dir: Path) -> None:
    frame_store.write_frame(frames_dir, 100, b"frame")
    frame_store.write_sized(frames_dir, 200, 640, b"copy")

    assert frame_store.scan_slots(frames_dir) == [100]


# --- made at capture ----------------------------------------------------------


async def test_a_capture_makes_the_smallest_copy_too(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """The copy a drag on the scrubber shows is there before anyone asks."""
    mock_fetch.return_value = fresh_result(make_jpeg(1600, 900))
    entry = make_entry(**{CONF_MAX_WIDTH: 0})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    slot = await coordinator.async_capture_now(allow_overwrite=True)

    small = frame_store.sized_path(coordinator.frames_dir, slot, FRAME_SIZES[0])
    assert small.is_file()
    assert width_of(small.read_bytes()) == FRAME_SIZES[0]
    # Only the smallest: the others are asked for one frame at a time.
    for width in FRAME_SIZES[1:]:
        assert not frame_store.sized_path(coordinator.frames_dir, slot, width).exists()


@pytest.mark.parametrize(
    ("camera", "max_width"),
    [
        ((320, 240), 0),  # narrower than the copy itself
        ((1200, 900), 0),  # less than twice its width
        ((3840, 2160), 1024),  # the default width limit
    ],
)
async def test_a_capture_not_worth_a_copy_makes_none(
    hass: HomeAssistant,
    mock_fetch: AsyncMock,
    camera: tuple[int, int],
    max_width: int,
) -> None:
    mock_fetch.return_value = fresh_result(make_jpeg(*camera))
    entry = make_entry(**{CONF_MAX_WIDTH: max_width})
    assert await setup_entry(hass, entry)
    coordinator = entry.runtime_data

    slot = await coordinator.async_capture_now(allow_overwrite=True)

    assert frame_store.frame_path(coordinator.frames_dir, slot).is_file()
    assert not (coordinator.frames_dir / frame_store.SIZES_DIR).exists()


# --- what the index offers ------------------------------------------------------


@pytest.mark.parametrize(
    ("frame_size", "max_width", "expected"),
    [
        (None, 0, [640, 1280, 1920]),
        ((3840, 2160), 0, [640, 1280, 1920]),
        ((3840, 2160), 1024, []),  # the default limit: no copy is worth it
        ((3840, 2160), 1920, [640]),
        ((1920, 1080), 0, [640]),
        ((1280, 720), 0, [640]),
        ((1024, 768), 0, []),
        ((640, 480), 0, []),  # nothing narrower worth making
        ((800, 600), 640, []),
    ],
)
def test_useful_sizes(
    frame_size: tuple[int, int] | None, max_width: int, expected: list[int]
) -> None:
    assert useful_sizes(frame_size, max_width) == expected


async def test_the_index_reports_the_stored_frame_size(
    hass: HomeAssistant, mock_fetch: AsyncMock
) -> None:
    """Read from the newest frame at start, so the export panel knows it at once."""
    entry = await entry_with_frame(hass, webp(2000, 1000))
    coordinator = entry.runtime_data
    coordinator.frame_size = None
    await coordinator.async_refresh()
    assert coordinator.frame_size == (2000, 1000)

    mock_fetch.return_value = fresh_result(make_jpeg(800, 450))
    await coordinator.async_capture_now(allow_overwrite=True)
    assert coordinator.frame_size == (800, 450)


def test_a_copy_that_cannot_be_written_serves_the_frame_as_stored(
    frames_dir: Path,
) -> None:
    frame_store.write_frame(frames_dir, SLOT, webp(2000))
    with patch.object(views, "write_sized", side_effect=OSError("disk full")):
        path = views.make_sized(frames_dir, SLOT, 640, 85)
    assert path == frame_store.frame_path(frames_dir, SLOT)
