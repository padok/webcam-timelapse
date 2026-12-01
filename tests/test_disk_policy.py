"""The size and low-disk decisions, with made-up sizes: no disk involved."""

from __future__ import annotations

from custom_components.webcam_timelapse.disk_policy import (
    gb_to_bytes,
    over_limits,
    plan_low_disk,
    prune_to_size,
)

DAY = 86400
MB = 1024 * 1024


def day_of(slot: int) -> str:
    """Days numbered from slot 0, for readable assertions."""
    return f"d{slot // DAY}"


def frames(days: range, per_day: int = 4, size: int = MB) -> list[tuple[int, int]]:
    """``per_day`` frames of ``size`` bytes on each day."""
    return [
        (day * DAY + n * (DAY // per_day), size) for day in days for n in range(per_day)
    ]


# --- one camera's size cap -------------------------------------------------


def test_no_cap_deletes_nothing() -> None:
    assert prune_to_size(frames(range(3)), 0, 0) == []


def test_a_cap_deletes_the_oldest_frames_until_the_archive_fits() -> None:
    archive = frames(range(3))  # 12 MB
    doomed = prune_to_size(archive, 0, 10 * MB)
    assert doomed == [slot for slot, _ in archive[:2]]


def test_other_files_count_towards_the_cap() -> None:
    archive = frames(range(3))
    assert len(prune_to_size(archive, MB, 10 * MB)) == 3


def test_the_newest_frame_always_stays() -> None:
    archive = frames(range(1))
    assert prune_to_size(archive, 0, 1) == [slot for slot, _ in archive[:-1]]


def test_gb_are_decimal_like_home_assistants() -> None:
    assert gb_to_bytes(1.5) == 1_500_000_000


# --- the rule across all cameras ---------------------------------------------


def test_the_limits() -> None:
    limits = {"min_free_percent": 15, "cap_bytes": 0, "total": 100}
    assert not over_limits(used=0, free=15, **limits)
    assert over_limits(used=0, free=14, **limits)
    assert over_limits(used=11, free=50, total=100, min_free_percent=15, cap_bytes=10)
    # 0 % free asked for and no cap: never over.
    assert not over_limits(used=99, free=0, total=100, min_free_percent=0, cap_bytes=0)


def test_nothing_happens_with_room_to_spare() -> None:
    plan = plan_low_disk(
        {"a": frames(range(3))},
        free=50 * MB,
        total=100 * MB,
        min_free_percent=15,
        cap_bytes=0,
        keep_from=10 * DAY,
        day_of=day_of,
    )
    assert not plan.needed
    assert plan.deletions == {}


def test_whole_days_go_oldest_first_from_every_camera() -> None:
    # 10 MB free of 100 MB: 5 MB short of 15 %. Days go oldest first across
    # both cameras: d0 (only b, 2 MB) is not enough, so d1 goes from both
    # (6 MB more).
    plan = plan_low_disk(
        {"a": frames(range(1, 4)), "b": frames(range(4), per_day=2)},
        free=10 * MB,
        total=100 * MB,
        min_free_percent=15,
        cap_bytes=0,
        keep_from=10 * DAY,
        day_of=day_of,
    )
    assert plan.needed
    assert plan.satisfied
    assert plan.days == ["d0", "d1"]
    assert plan.freed == 8 * MB
    assert plan.deletions["b"] == [0, DAY // 2, DAY, DAY + DAY // 2]
    assert plan.deletions["a"] == [DAY + n * (DAY // 4) for n in range(4)]


def test_the_total_cap_counts_every_archive() -> None:
    plan = plan_low_disk(
        {"a": frames(range(3)), "b": frames(range(3))},  # 24 MB
        free=900 * MB,
        total=1000 * MB,
        min_free_percent=15,
        cap_bytes=20 * MB,
        keep_from=10 * DAY,
        day_of=day_of,
    )
    assert plan.days == ["d0"]
    assert plan.satisfied


def test_today_is_never_deleted() -> None:
    plan = plan_low_disk(
        {"a": frames(range(3))},
        free=0,
        total=100 * MB,
        min_free_percent=15,
        cap_bytes=0,
        keep_from=2 * DAY,
        day_of=day_of,
    )
    assert plan.days == ["d0", "d1"]
    assert all(slot < 2 * DAY for slot in plan.deletions["a"])
    # The disk is still too full: something else fills it.
    assert not plan.satisfied
