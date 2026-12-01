import { describe, expect, it } from "vite-plus/test";

import {
  archiveDays,
  dayAt,
  dayForDate,
  dayWithFrames,
  nextInWindow,
  sameTimeOn,
  windowEnds,
  windowIndex,
} from "./days";
import { EMPTY_INDEX, type FrameIndex, presenceBitmap } from "./frames";

const VIENNA = "Europe/Vienna";
const STEP = 600;

/** An index starting at a given instant, `count` ten-minute slots long. */
function index(startIso: string, count: number, gaps: [number, number][] = []): FrameIndex {
  return {
    ...EMPTY_INDEX,
    base: "/frames/",
    t0: Math.floor(new Date(startIso).getTime() / 1000),
    step: STEP,
    count,
    gaps,
  };
}

/** Local "HH:MM" of a grid position. */
function clock(idx: FrameIndex, position: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: VIENNA,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date((idx.t0! + position * idx.step) * 1000));
}

describe("archiveDays", () => {
  it("cuts the grid at local midnight and covers every position once", () => {
    // 2026-11-30 18:00 Vienna (UTC+1) for two and a half days.
    const idx = index("2026-11-30T17:00:00Z", 360);
    const days = archiveDays(idx, presenceBitmap(idx), VIENNA);
    expect(days.map((day) => day.date)).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
    ]);
    expect(days[0]!.from).toBe(0);
    expect(days.at(-1)!.to).toBe(359);
    for (let n = 1; n < days.length; n++) {
      expect(days[n]!.from).toBe(days[n - 1]!.to + 1);
      expect(clock(idx, days[n]!.from)).toBe("00:00");
    }
    // A full day at ten-minute capture.
    expect(days[1]!.to - days[1]!.from + 1).toBe(144);
  });

  it("gives a DST day its real length", () => {
    // Vienna falls back on 2026-10-25: that day has 25 hours.
    const idx = index("2026-10-23T22:00:00Z", 6 * 144);
    const days = archiveDays(idx, presenceBitmap(idx), VIENNA);
    const fallBack = days.find((day) => day.date === "2026-10-25")!;
    expect(fallBack.to - fallBack.from + 1).toBe(150);
  });

  it("keeps a day lost to an outage, with no frames", () => {
    const idx = index("2026-11-30T23:00:00Z", 3 * 144, [[144, 144]]);
    const days = archiveDays(idx, presenceBitmap(idx), VIENNA);
    expect(days.map((day) => day.frames)).toEqual([144, 0, 144]);
  });

  it("is empty for an empty archive", () => {
    expect(archiveDays(EMPTY_INDEX, new Uint8Array(0), VIENNA)).toEqual([]);
  });
});

describe("day lookup", () => {
  const idx = index("2026-11-30T23:00:00Z", 4 * 144, [[144, 144]]);
  const days = archiveDays(idx, presenceBitmap(idx), VIENNA);

  it("finds the day holding a position", () => {
    expect(dayAt(days, 0)).toBe(0);
    expect(dayAt(days, 143)).toBe(0);
    expect(dayAt(days, 144)).toBe(1);
    expect(dayAt(days, 4 * 144 - 1)).toBe(3);
    expect(dayAt(days, 4 * 144)).toBe(-1);
  });

  it("skips an empty day in either direction", () => {
    expect(dayWithFrames(days, 1, 1)).toBe(2);
    expect(dayWithFrames(days, 1, -1)).toBe(0);
    expect(dayWithFrames(days, 4, 1)).toBe(-1);
  });

  it("opens a picked date, or the next day with frames", () => {
    expect(dayForDate(days, "2026-12-01")).toBe(0);
    expect(dayForDate(days, "2026-12-02")).toBe(2);
    expect(dayForDate(days, "2020-01-01")).toBe(0);
    expect(dayForDate(days, "2030-01-01")).toBe(3);
  });
});

describe("nextInWindow", () => {
  // Ten slots, a hole at 7-8.
  const present = Uint8Array.from([1, 1, 1, 1, 1, 1, 1, 0, 0, 1]);
  const window = { from: 2, to: 8 };

  it("advances by the stride inside the window", () => {
    expect(nextInWindow(present, 2, 1, window, false)).toBe(3);
    expect(nextInWindow(present, 2, 3, window, false)).toBe(5);
  });

  it("lands on the window's last frame instead of overshooting it", () => {
    expect(nextInWindow(present, 5, 4, window, false)).toBe(6);
  });

  it("stops at the end of the window without loop", () => {
    expect(nextInWindow(present, 6, 1, window, false)).toBeNull();
  });

  it("starts the window again at its first frame with loop", () => {
    expect(nextInWindow(present, 6, 1, window, true)).toBe(2);
  });

  it("never leaves the window, even with frames beyond it", () => {
    expect(nextInWindow(present, 6, 3, window, false)).toBeNull();
  });

  it("has nowhere to go in an empty window", () => {
    expect(nextInWindow(present, 7, 1, { from: 7, to: 8 }, true)).toBeNull();
  });

  it("steps over an outage the stride lands inside", () => {
    const gappy = new Uint8Array(30).fill(1);
    for (let i = 12; i < 20; i++) gappy[i] = 0;
    // Stride 4 from 10 aims at 14, a hole: playback jumps to the far side
    // of the gap instead of stalling on blanks.
    expect(nextInWindow(gappy, 10, 4, { from: 0, to: 29 }, false)).toBe(20);
  });

  it("never hands the playback loop a position that is not progress", () => {
    // Without loop, any non-null answer is taken as an advance, so one at
    // or behind the playhead would spin the loop on a single frame.
    const gappy = new Uint8Array(50).fill(1);
    for (const hole of [7, 8, 9, 30, 31, 48, 49]) gappy[hole] = 0;
    const whole = { from: 0, to: 49 };
    const regressions: [stride: number, position: number, next: number][] = [];
    for (const stride of [1, 2, 4, 8]) {
      for (let position = 0; position < 50; position++) {
        const next = nextInWindow(gappy, position, stride, whole, false);
        if (next !== null && next <= position) regressions.push([stride, position, next]);
      }
    }
    expect(regressions).toEqual([]);
  });
});

describe("windowEnds", () => {
  it("finds the first and last frame inside the window", () => {
    expect(windowEnds(Uint8Array.from([0, 1, 1, 0]), 0, 3)).toEqual({ first: 1, last: 2 });
  });

  it("is null for a window without frames", () => {
    expect(windowEnds(Uint8Array.from([1, 0, 0, 1]), 1, 2)).toBeNull();
  });
});

describe("sameTimeOn", () => {
  it("keeps the clock time when paging to another day", () => {
    const idx = index("2026-11-30T23:00:00Z", 3 * 144);
    const present = presenceBitmap(idx);
    const days = archiveDays(idx, present, VIENNA);
    const at = 144 + 87; // 14:30 on the second day
    expect(clock(idx, at)).toBe("14:30");
    const before = sameTimeOn(idx, present, days[0]!, at, VIENNA);
    const after = sameTimeOn(idx, present, days[2]!, at, VIENNA);
    expect([dayAt(days, before), clock(idx, before)]).toEqual([0, "14:30"]);
    expect([dayAt(days, after), clock(idx, after)]).toEqual([2, "14:30"]);
  });

  it("keeps the clock time across a DST change", () => {
    // 2026-10-24 and the 25-hour 2026-10-25.
    const idx = index("2026-10-23T22:00:00Z", 2 * 144 + 6);
    const present = presenceBitmap(idx);
    const days = archiveDays(idx, present, VIENNA);
    const at = 87; // 14:30 on 2026-10-24
    const moved = sameTimeOn(idx, present, days[1]!, at, VIENNA);
    expect(clock(idx, moved)).toBe("14:30");
  });

  it("lands on the nearest frame when the time itself is a gap", () => {
    const idx = index("2026-11-30T23:00:00Z", 2 * 144, [[144 + 80, 100]]);
    const present = presenceBitmap(idx);
    const days = archiveDays(idx, present, VIENNA);
    // 14:30 on day two is inside the hole that runs to the end of the day.
    expect(sameTimeOn(idx, present, days[1]!, 87, VIENNA)).toBe(144 + 79);
  });
});

describe("windowIndex", () => {
  it("rebases the window to position 0 and clips the gaps to it", () => {
    const idx = index("2026-11-30T23:00:00Z", 100, [
      [5, 10],
      [40, 5],
      [90, 20],
    ]);
    const sub = windowIndex(idx, 10, 92);
    expect(sub.t0).toBe(idx.t0! + 10 * STEP);
    expect(sub.count).toBe(83);
    expect(sub.gaps).toEqual([
      [0, 5],
      [30, 5],
      [80, 3],
    ]);
  });
});
