// @vitest-environment happy-dom

/**
 * The stage takes the frame's own shape instead of a fixed 4:3, so a 16:9
 * camera fills the card rather than sitting between black bars, and the
 * shape is remembered per camera so the next load reserves it up front.
 */

import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";

import { aspectOf } from "./webcam-timelapse-card";
import { CARD_TAG } from "./const";

type Card = HTMLElement & {
  setConfig: (c: unknown) => void;
  noteFrameSize: (width: number, height: number) => void;
};

const KEY = "webcam-timelapse:aspect:camera.garden";

function card(): Card {
  const el = document.createElement(CARD_TAG) as unknown as Card;
  el.setConfig({ type: `custom:${CARD_TAG}`, camera_entity: "camera.garden" });
  return el;
}

const aspect = (el: HTMLElement): string => el.style.getPropertyValue("--wtl-aspect");

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
  document.body.innerHTML = "";
});

describe("aspectOf", () => {
  it("reduces a frame size to lowest terms", () => {
    expect(aspectOf(3840, 2160)).toBe("16 / 9");
    expect(aspectOf(640, 480)).toBe("4 / 3");
    expect(aspectOf(1000, 600)).toBe("5 / 3");
  });

  it("keeps the stage between square and 21:9", () => {
    expect(aspectOf(1080, 1920)).toBe("1 / 1");
    expect(aspectOf(3840, 1080)).toBe("21 / 9");
  });
});

describe("the stage's shape", () => {
  it("starts at the stylesheet's 4:3 for a camera this browser has not seen", () => {
    expect(aspect(card())).toBe("");
  });

  it("follows the first frame, and remembers it for the camera", () => {
    const el = card();
    el.noteFrameSize(3840, 2160);
    expect(aspect(el)).toBe("16 / 9");
    expect(window.localStorage.getItem(KEY)).toBe("16 / 9");
  });

  it("is reserved at the remembered shape before any frame has loaded", () => {
    window.localStorage.setItem(KEY, "16 / 9");
    expect(aspect(card())).toBe("16 / 9");
  });

  it("ignores a stored value that is not a shape", () => {
    window.localStorage.setItem(KEY, "16/9; color: red");
    expect(aspect(card())).toBe("");
    window.localStorage.setItem(KEY, "16 / 0");
    expect(aspect(card())).toBe("");
  });

  it("takes the shape again for a new camera with the same frame size", () => {
    const el = card();
    el.noteFrameSize(3840, 2160);
    el.setConfig({ type: `custom:${CARD_TAG}`, camera_entity: "camera.street" });
    el.noteFrameSize(3840, 2160);
    expect(aspect(el)).toBe("16 / 9");
    expect(window.localStorage.getItem("webcam-timelapse:aspect:camera.street")).toBe("16 / 9");
  });

  it("keeps the frame size when the config changes but the camera does not", () => {
    const el = card();
    el.noteFrameSize(3840, 2160);
    el.setConfig({ type: `custom:${CARD_TAG}`, camera_entity: "camera.garden", title: "Garden" });
    expect((el as unknown as { frameSize: unknown }).frameSize).toEqual([3840, 2160]);
    expect(aspect(el)).toBe("16 / 9");
  });

  it("ignores a frame without a size", () => {
    const el = card();
    el.noteFrameSize(0, 0);
    expect(aspect(el)).toBe("");
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });
});
