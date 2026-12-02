import { describe, expect, it } from "vite-plus/test";

import { clampView, MAX_ZOOM, NO_ZOOM, panBy, transformOf, wheelFactor, zoomAt } from "./zoom";

const W = 1000;
const H = 500;

describe("zoomAt", () => {
  it("keeps the point under the pointer in place", () => {
    const view = zoomAt(NO_ZOOM, 2, 250, 100, W, H);
    expect(view.scale).toBe(2);
    // The image point that was at (250, 100) is drawn there again.
    expect(250 * view.scale + view.x).toBe(250);
    expect(100 * view.scale + view.y).toBe(100);
  });

  it("zooms in steps that compose", () => {
    const twice = zoomAt(zoomAt(NO_ZOOM, 2, 400, 200, W, H), 2, 400, 200, W, H);
    const once = zoomAt(NO_ZOOM, 4, 400, 200, W, H);
    expect(twice).toEqual(once);
  });

  it("stays between the whole picture and the largest zoom", () => {
    expect(zoomAt(NO_ZOOM, 0.5, 100, 100, W, H)).toEqual(NO_ZOOM);
    expect(zoomAt(NO_ZOOM, 100, 100, 100, W, H).scale).toBe(MAX_ZOOM);
  });

  it("back out to the whole picture lands at the origin again", () => {
    const zoomed = zoomAt(NO_ZOOM, 3, 900, 450, W, H);
    expect(zoomAt(zoomed, 1 / 3, 10, 10, W, H)).toEqual(NO_ZOOM);
  });
});

describe("panBy", () => {
  it("moves a zoomed picture", () => {
    const view = { scale: 2, x: -500, y: -250 };
    expect(panBy(view, 100, -50, W, H)).toEqual({ scale: 2, x: -400, y: -300 });
  });

  it("never pans a blank strip into the box", () => {
    const view = { scale: 2, x: -100, y: -100 };
    expect(panBy(view, 500, 500, W, H)).toEqual({ scale: 2, x: 0, y: 0 });
    expect(panBy(view, -5000, -5000, W, H)).toEqual({ scale: 2, x: -W, y: -H });
  });

  it("does nothing to the whole picture", () => {
    expect(panBy(NO_ZOOM, 100, 100, W, H)).toEqual(NO_ZOOM);
  });
});

describe("clampView", () => {
  it("brings a scale out of range back in", () => {
    expect(clampView({ scale: 0.2, x: 50, y: 50 }, W, H)).toEqual(NO_ZOOM);
  });
});

describe("wheelFactor", () => {
  it("zooms in on a wheel turned towards the screen and out the other way", () => {
    expect(wheelFactor(-100, 0)).toBeGreaterThan(1);
    expect(wheelFactor(100, 0)).toBeLessThan(1);
    expect(wheelFactor(100, 0) * wheelFactor(-100, 0)).toBeCloseTo(1);
  });

  it("treats a line as about forty pixels", () => {
    expect(wheelFactor(3, 1)).toBeCloseTo(wheelFactor(120, 0));
  });
});

describe("transformOf", () => {
  it("draws nothing for the whole picture", () => {
    expect(transformOf(NO_ZOOM)).toBe("");
  });

  it("translates, then scales about the top-left corner", () => {
    expect(transformOf({ scale: 2, x: -10, y: -20 })).toBe("translate(-10px, -20px) scale(2)");
  });
});
