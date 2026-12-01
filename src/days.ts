/**
 * The archive cut into local calendar days, for the day timeline.
 *
 * Pure module — no DOM, no Lit. The card's grid stays the one dense grid
 * of frames.ts; a day is only a window on it, `[from, to]` in grid
 * positions. Everything that works on the grid (the presence bitmap, the
 * frame cache, the export range) needs no notion of days; the day
 * timeline only decides which stretch of it the scrubber and playback
 * cover.
 *
 * Days are cut where the formatted local date changes (dateBoundaries in
 * dayticks.ts), never at multiples of 86 400 s, so a 23- or 25-hour DST
 * day is one day like any other.
 */

import { dateBoundaries, localDate, secondsOfLocalDay } from "./dayticks";
import type { FrameIndex } from "./frames";

export interface ArchiveDay {
  /** Local calendar date, `YYYY-MM-DD`, comparable as a string. */
  date: string;
  /** First grid position of the day, inclusive. */
  from: number;
  /** Last grid position of the day, inclusive. */
  to: number;
  /** Frames the day actually holds; 0 for a day lost to an outage. */
  frames: number;
}

/**
 * Every local day the grid touches, oldest first.
 *
 * A day without a single frame is kept, flagged by `frames: 0`, so that
 * every grid position belongs to exactly one day — the playhead can rest
 * on a gap, and the day row must still be able to say which day that is.
 * The day arrows and the date picker skip such days instead.
 */
export function archiveDays(
  index: FrameIndex,
  present: Uint8Array,
  timeZone: string,
): ArchiveDay[] {
  if (index.t0 === null || index.count === 0) return [];
  const t0 = index.t0;
  const starts = [
    { position: 0, date: localDate(t0, timeZone) },
    ...dateBoundaries(t0, index.step, index.count, timeZone),
  ];
  return starts.map((start, n) => {
    const to = (starts[n + 1]?.position ?? index.count) - 1;
    let frames = 0;
    for (let i = start.position; i <= to; i++) frames += present[i] ?? 0;
    return { date: start.date, from: start.position, to, frames };
  });
}

/** Index into `days` of the day holding grid position `position`, or -1. */
export function dayAt(days: readonly ArchiveDay[], position: number): number {
  let low = 0;
  let high = days.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const day = days[middle]!;
    if (position < day.from) high = middle - 1;
    else if (position > day.to) low = middle + 1;
    else return middle;
  }
  return -1;
}

/** The nearest day with frames from `at`, walking in `direction`; -1 if none. */
export function dayWithFrames(days: readonly ArchiveDay[], at: number, direction: 1 | -1): number {
  for (let i = at; i >= 0 && i < days.length; i += direction) {
    if (days[i]!.frames > 0) return i;
  }
  return -1;
}

/**
 * The day a picked date opens: that date, else the next later day with
 * frames, else the newest day with frames.
 *
 * Forward rather than nearest, because a date picker that lands on an
 * outage should show what came after it — the archive resuming — and not
 * the last frame before the camera went quiet.
 */
export function dayForDate(days: readonly ArchiveDay[], date: string): number {
  const later = days.findIndex((day) => day.date >= date && day.frames > 0);
  return later >= 0 ? later : dayWithFrames(days, days.length - 1, -1);
}

/** First (direction 1) or last (-1) present position inside `[from, to]`. */
function presentIn(
  present: Uint8Array,
  from: number,
  to: number,
  direction: 1 | -1,
): number | null {
  const start = direction === 1 ? from : to;
  for (let i = start; i >= from && i <= to; i += direction) {
    if (present[i]) return i;
  }
  return null;
}

/** The first and last frame inside a window, or null for an empty one. */
export function windowEnds(
  present: Uint8Array,
  from: number,
  to: number,
): { first: number; last: number } | null {
  const first = presentIn(present, from, to, 1);
  const last = presentIn(present, from, to, -1);
  return first === null || last === null ? null : { first, last };
}

/**
 * Where playback goes next inside `[from, to]`, or `null` to stop.
 *
 * A stride wider than one can jump clean over the window's last frame (at
 * 64x it overshoots by up to three), which would strand the playhead short
 * of the end and leave the newest frames unwatchable at speed. So an
 * overshoot lands on the last frame instead of stopping early. That
 * fallback only ever moves forward: the playback loop treats any non-null
 * answer as progress, so a position at or behind the playhead would spin
 * it on one frame for good. With `loop`, running off the end starts the
 * window again at its first frame — the day, or the whole archive, plays
 * round and round until the viewer stops it.
 */
export function nextInWindow(
  present: Uint8Array,
  position: number,
  stride: number,
  window: { from: number; to: number },
  loop: boolean,
): number | null {
  const next = presentIn(present, position + Math.max(1, stride), window.to, 1);
  if (next !== null) return next;

  const ends = windowEnds(present, window.from, window.to);
  if (ends === null) return null;
  if (ends.last > position) return ends.last;
  return loop ? ends.first : null;
}

/**
 * Grid position on day `target` at the clock time `position` shows.
 *
 * Paging through days at 14:30 should keep showing 14:30, which is what
 * makes the day arrows a way to compare the same view across days. The
 * time is read off the local wall clock, so a DST day lands on the same
 * clock time, not on the same number of seconds after midnight. Lands on
 * the first frame at or after that time on that day, else the last one
 * before it.
 */
export function sameTimeOn(
  index: FrameIndex,
  present: Uint8Array,
  target: ArchiveDay,
  position: number,
  timeZone: string,
): number {
  if (index.t0 === null) return target.from;
  const wanted = secondsOfLocalDay(index.t0 + position * index.step, timeZone);
  const clamp = (at: number): number => Math.min(Math.max(at, target.from), target.to);
  // Step from the day's first slot, then correct against the wall clock
  // the guess actually shows: on a DST day the hour that is skipped or
  // repeated puts the first guess one hour off. Two passes settle it.
  let at = target.from;
  for (let pass = 0; pass < 2; pass++) {
    const shows = secondsOfLocalDay(index.t0 + at * index.step, timeZone);
    at = clamp(Math.round(at + (wanted - shows) / index.step));
  }
  return (
    presentIn(present, at, target.to, 1) ?? presentIn(present, target.from, at, -1) ?? target.from
  );
}

/**
 * A FrameIndex covering only `[from, to]`, rebased to position 0.
 *
 * Lets the ruler, the night bands and the gap runs — all of which are
 * worked out against "the index" — draw a single day without knowing that
 * a day timeline exists: hand them the window instead of the archive.
 */
export function windowIndex(index: FrameIndex, from: number, to: number): FrameIndex {
  if (index.t0 === null) return index;
  const gaps: [number, number][] = [];
  for (const [start, length] of index.gaps) {
    const a = Math.max(start, from);
    const b = Math.min(start + length, to + 1);
    if (b > a) gaps.push([a - from, b - a]);
  }
  return {
    ...index,
    t0: index.t0 + from * index.step,
    count: to - from + 1,
    gaps,
  };
}
