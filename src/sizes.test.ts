import { describe, expect, it } from "vite-plus/test";

import {
  fitWidth,
  motionWidth,
  rank,
  sizedUrl,
  SMALL_ABOVE_SPEED,
  targetWidth,
  warmOrder,
  widthToShow,
} from "./sizes";

const SIZES = [640, 1280, 1920];

describe("sizedUrl", () => {
  it("asks for a copy by width, and for the frame as stored without one", () => {
    expect(sizedUrl("/f/1.webp", 640)).toBe("/f/1.webp?w=640");
    expect(sizedUrl("/f/1.webp", null)).toBe("/f/1.webp");
  });
});

describe("fitWidth", () => {
  it("picks the smallest size the picture does not have to scale up", () => {
    expect(fitWidth(SIZES, 360, 1)).toBe(640);
    expect(fitWidth(SIZES, 400, 2)).toBe(1280);
    expect(fitWidth(SIZES, 640, 1)).toBe(640);
    expect(fitWidth(SIZES, 641, 1)).toBe(1280);
    expect(fitWidth(SIZES, 960, 2)).toBe(1920);
  });

  it("takes the frame as stored when the picture is wider than every size", () => {
    expect(fitWidth(SIZES, 1200, 2)).toBeNull();
  });

  it("takes the frame as stored from an integration without sizes", () => {
    expect(fitWidth([], 300, 1)).toBeNull();
  });

  it("does not let an odd ratio or width shrink the need", () => {
    expect(fitWidth(SIZES, -5, 0)).toBe(640);
  });
});

describe("targetWidth", () => {
  const base = { sizes: SIZES, cssPixels: 400, pixelRatio: 2, speed: 1, fullscreen: false };

  it("fits the picture while paused", () => {
    expect(targetWidth({ ...base, playing: false })).toBe(1280);
  });

  it("goes up to the frame as stored in full screen", () => {
    expect(targetWidth({ ...base, playing: false, fullscreen: true })).toBeNull();
  });

  it("fits the picture during playback, full screen or not", () => {
    expect(targetWidth({ ...base, playing: true })).toBe(1280);
    expect(targetWidth({ ...base, playing: true, fullscreen: true })).toBe(1280);
  });

  it("shows the size that fills the picture's CSS width while the scrubber thumb moves", () => {
    expect(targetWidth({ ...base, playing: false, scrubbing: true })).toBe(640);
    expect(targetWidth({ ...base, playing: false, scrubbing: false })).toBe(1280);
    // Full screen on a laptop: 1536 CSS pixels wide.
    const laptop = { ...base, cssPixels: 1536, pixelRatio: 1.25, fullscreen: true };
    expect(targetWidth({ ...laptop, playing: false, scrubbing: true })).toBe(1920);
    expect(targetWidth({ ...laptop, playing: false })).toBeNull();
  });

  it("never plays the frame as stored, however wide the picture or the zoom", () => {
    // Full screen on a HiDPI laptop, and zoomed in 4x there: wider than every copy.
    const wide = { ...base, cssPixels: 1536, pixelRatio: 2 };
    expect(targetWidth({ ...wide, playing: true })).toBe(SIZES[SIZES.length - 1]);
    expect(targetWidth({ ...wide, playing: true, fullscreen: true, cssPixels: 1536 * 4 })).toBe(
      SIZES[SIZES.length - 1],
    );
    // Stopped, full screen still sharpens to the original.
    expect(targetWidth({ ...wide, playing: false, fullscreen: true })).toBeNull();
  });

  it("plays the original of a camera that has no copy as wide as the largest size", () => {
    // A 1280 px camera only has the 640 copy: its original is cheap and sharper.
    const wide = { ...base, sizes: [640], cssPixels: 1536, pixelRatio: 2 };
    expect(targetWidth({ ...wide, playing: true })).toBeNull();
    expect(targetWidth({ ...wide, sizes: [640, 1280], playing: true })).toBeNull();
  });

  it("drops to the smallest size at high speeds", () => {
    expect(targetWidth({ ...base, playing: true, speed: SMALL_ABOVE_SPEED })).toBe(1280);
    expect(targetWidth({ ...base, playing: true, speed: SMALL_ABOVE_SPEED * 2 })).toBe(640);
  });

  it("is the frame as stored without sizes", () => {
    expect(targetWidth({ ...base, sizes: [], playing: true, speed: 64 })).toBeNull();
  });
});

describe("widthToShow", () => {
  const fetched =
    (...widths: (number | null)[]) =>
    (width: number | null): boolean =>
      widths.includes(width);

  it("shows the smallest size first when nothing has arrived", () => {
    expect(widthToShow(SIZES, 1280, fetched())).toBe(640);
    expect(widthToShow(SIZES, null, fetched())).toBe(640);
  });

  it("shows the sharpest size already fetched, up to the target", () => {
    expect(widthToShow(SIZES, 1280, fetched(640, 1280))).toBe(1280);
    expect(widthToShow(SIZES, 1280, fetched(640, 1920))).toBe(640);
    expect(widthToShow(SIZES, null, fetched(640, null))).toBeNull();
    expect(widthToShow(SIZES, null, fetched(1920))).toBe(1920);
  });

  it("never shows sharper than the target, to keep playback light", () => {
    expect(widthToShow(SIZES, 640, fetched(null, 1920))).toBe(640);
  });

  it("is the frame as stored without sizes", () => {
    expect(widthToShow([], null, fetched())).toBeNull();
  });
});

describe("rank", () => {
  it("orders the frame as stored above every copy", () => {
    expect(rank(null)).toBeGreaterThan(rank(1920));
    expect(rank(640)).toBeLessThan(rank(1280));
  });
});

describe("warmOrder", () => {
  const all = (): boolean => true;

  it("starts at the playhead and alternates after and before it", () => {
    expect(warmOrder(0, 6, 3, all)).toEqual([3, 4, 2, 5, 1, 6, 0]);
  });

  it("keeps going on one side once the other runs out", () => {
    expect(warmOrder(0, 5, 0, all)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(warmOrder(0, 3, 3, all)).toEqual([3, 2, 1, 0]);
  });

  it("skips gaps and stops at the limit", () => {
    const even = (position: number): boolean => position % 2 === 0;
    expect(warmOrder(0, 10, 5, even)).toEqual([6, 4, 8, 2, 10, 0]);
    expect(warmOrder(0, 100, 50, all, 3)).toEqual([50, 51, 49]);
  });

  it("clamps a playhead outside the window", () => {
    expect(warmOrder(10, 12, 99, all)).toEqual([12, 11, 10]);
  });
});

describe("motionWidth", () => {
  it("fills the CSS width without the pixel density, up to the largest copy", () => {
    expect(motionWidth(SIZES, 359)).toBe(640);
    expect(motionWidth(SIZES, 900)).toBe(1280);
    expect(motionWidth(SIZES, 1536)).toBe(1920);
    expect(motionWidth(SIZES, 3840)).toBe(1920);
  });

  it("is the frame as stored without sizes", () => {
    expect(motionWidth([], 400)).toBeNull();
  });
});

describe("widthToShow while the target is on its way", () => {
  it("waits for the target instead of fetching the smallest too", () => {
    const none = (): boolean => false;
    const pending = (width: number | null): boolean => width === 1280;
    expect(widthToShow(SIZES, 1280, none, pending)).toBe(1280);
    expect(widthToShow(SIZES, 1280, none)).toBe(640);
  });

  it("still shows a sharpest held size before a pending target", () => {
    const held = (width: number | null): boolean => width === 640;
    expect(widthToShow(SIZES, 1280, held, () => true)).toBe(640);
  });
});
