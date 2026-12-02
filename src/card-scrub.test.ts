// @vitest-environment happy-dom

/**
 * Scrubbing a whole day, twice, counted: how many frames are fetched and
 * how many are decoded, at which size. The same drag runs against an
 * integration with sizes and one without (the card as it was before), so
 * the numbers are the before and after.
 *
 * Deterministic: fake timers and a fake clock drive the drag, every fetch
 * answers at once, and every decode succeeds at once. What is counted is
 * work asked of the browser, not how long it took.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import "./webcam-timelapse-card";
import { CARD_TAG, CARD_VERSION, WS_INDEX } from "./const";
import type { FrameIndex } from "./frames";
import type { HomeAssistant } from "./types";

type Card = HTMLElement & { hass: HomeAssistant; setConfig: (c: unknown) => void };

const STEP = 600;
const PER_DAY = 144;
/** 2026-11-28 00:00 Vienna: two whole days of ten-minute frames. */
const T0 = Math.floor(Date.parse("2026-11-27T23:00:00Z") / 1000);
const COUNT = 2 * PER_DAY;

const INDEX: FrameIndex = {
  base: "/api/webcam_timelapse/frames/x/",
  ext: ".webp",
  step: STEP,
  t0: T0,
  count: COUNT,
  gaps: [],
  retention_days: 14,
  online: true,
  newest_slot: T0 + (COUNT - 1) * STEP,
  sizes: [640, 1280, 1920],
};

/** "640", "1280", "1920", or "full" for the frame as stored. */
const sizeOf = (path: string): string => /\?w=(\d+)$/.exec(path)?.[1] ?? "full";

interface Counts {
  fetches: Record<string, number>;
  decodes: Record<string, number>;
  /** What the picture shows once the drag has settled. */
  shown?: string;
}

const count = (into: Record<string, number>, key: string): void => {
  into[key] = (into[key] ?? 0) + 1;
};

let counts: Counts;

function hass(index: FrameIndex): HomeAssistant {
  return {
    states: { "camera.garden": { entity_id: "camera.garden", state: "idle", attributes: {} } },
    locale: { language: "en" },
    config: { time_zone: "Europe/Vienna" },
    callWS: (msg: { type: string }) =>
      Promise.resolve(
        msg.type === WS_INDEX
          ? index
          : msg.type === "webcam_timelapse/card_version"
            ? { version: CARD_VERSION }
            : { luma: [] },
      ),
    // An instant network, and a blob that remembers which frame it is.
    fetchWithAuth: (path: string) => {
      count(counts.fetches, sizeOf(path));
      const blob = Object.assign(new Blob(["webp"]), { path });
      return Promise.resolve({
        ok: true,
        blob: () => Promise.resolve(blob),
      } as unknown as Response);
    },
  } as unknown as HomeAssistant;
}

/**
 * Run queued work until the card stops asking for anything: no new fetch
 * or decode across three rounds of microtasks and zero-delay timers. A
 * fixed number of microtask turns was enough on a warm run and short on a
 * cold one (one failure in the first run after `npm ci`), so the wait is on
 * the card being idle, not on a count. Bounded, so a card that never
 * settles fails the expectation instead of hanging.
 */
async function flush(): Promise<void> {
  const total = (): number =>
    [...Object.values(counts.fetches), ...Object.values(counts.decodes)].reduce(
      (sum, n) => sum + n,
      0,
    );
  let quiet = 0;
  for (let round = 0; round < 200 && quiet < 3; round++) {
    const before = total();
    for (let i = 0; i < 30; i++) await Promise.resolve();
    await vi.advanceTimersByTimeAsync(0);
    quiet = total() === before ? quiet + 1 : 0;
  }
}

/** Drag the day's scrubber from its first frame to its last, a step every 40 ms. */
async function dragAcrossTheDay(el: Card): Promise<void> {
  const range = el.shadowRoot!.querySelector<HTMLInputElement>('.timerow input[type="range"]')!;
  const from = Number(range.min);
  const to = Number(range.max);
  for (let position = from; position <= to; position++) {
    range.value = String(position);
    range.dispatchEvent(new Event("input"));
    await vi.advanceTimersByTimeAsync(40);
  }
  // Let go: the drag settles.
  await vi.advanceTimersByTimeAsync(500);
  await flush();
}

/** Mount, wait for the first frame, then drag across the day twice; counts per pass. */
async function scrubTwice(index: FrameIndex): Promise<Counts[]> {
  counts = { fetches: {}, decodes: {} };
  const el = document.createElement(CARD_TAG) as Card;
  el.setConfig({ type: `custom:${CARD_TAG}`, camera_entity: "camera.garden" });
  el.hass = hass(index);
  document.body.appendChild(el);
  await vi.advanceTimersByTimeAsync(500);
  await flush();

  const passes: Counts[] = [];
  for (let pass = 0; pass < 2; pass++) {
    counts = { fetches: {}, decodes: {} };
    await dragAcrossTheDay(el);
    const top = [...el.shadowRoot!.querySelectorAll<HTMLImageElement>("img.layer")].find(
      (layer) => layer.style.zIndex === "2",
    );
    counts.shown = top?.getAttribute("src") ?? "";
    passes.push(counts);
  }
  el.remove();
  return passes;
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "performance"],
  });
  // A phone: 624 CSS pixels are 1248 real ones, so the size that fits is 1280.
  vi.spyOn(window, "devicePixelRatio", "get").mockReturnValue(2);
  vi.spyOn(URL, "createObjectURL").mockImplementation(
    (blob) => `blob:${(blob as Blob & { path: string }).path}`,
  );
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  vi.spyOn(HTMLImageElement.prototype, "decode").mockImplementation(function (
    this: HTMLImageElement,
  ) {
    count(counts.decodes, sizeOf(this.getAttribute("src") ?? ""));
    return Promise.resolve();
  });
  vi.spyOn(HTMLImageElement.prototype, "currentSrc", "get").mockImplementation(function (
    this: HTMLImageElement,
  ) {
    return new URL(this.getAttribute("src") ?? "", document.baseURI).href;
  });
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(160);
  vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(90);
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("scrubbing a whole day twice", () => {
  const last = `blob:${INDEX.base}${T0 + (COUNT - 1) * STEP}.webp`;

  it("before: every step decodes a frame as stored, and the second pass fetches them all again", async () => {
    const { sizes: _sizes, ...withoutSizes } = INDEX;
    const passes = await scrubTwice(withoutSizes);

    // 72 steps the throttle let through, and the frame the drag stopped on.
    // The cache holds 48 frames, so by the second pass the day is gone.
    for (const pass of passes) {
      expect(pass).toEqual({ fetches: { full: 73 }, decodes: { full: 73 }, shown: last });
    }
  });

  it("after: the drag decodes small copies fetched ahead, sharpens once, and fetches nothing else", async () => {
    const [first, second] = await scrubTwice(INDEX);

    // The same steps at 640, all fetched ahead while the card sat idle
    // after mounting, so the drag itself fetches none; the frame it stops
    // on sharpened to 1280.
    expect(first).toEqual({
      fetches: { "1280": 1 },
      decodes: { "640": 72, "1280": 1 },
      shown: `${last}?w=1280`,
    });
    // The day's small copies, and the sharp one, are all still held.
    expect(second).toEqual({
      fetches: {},
      decodes: { "640": 72, "1280": 1 },
      shown: `${last}?w=1280`,
    });
  });
});
