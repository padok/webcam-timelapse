// @vitest-environment happy-dom

/**
 * Frame sizes in the card: a small copy first, then the size that fits,
 * the size playback asks for, sharpening once playback stops, the frame
 * as stored in full screen, and from an integration without sizes.
 *
 * Which width is chosen is sizes.test.ts's job. Here every frame request
 * waits until the test answers it, and the images decode at once.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import "./webcam-timelapse-card";
import { CARD_TAG, CARD_VERSION, WS_INDEX } from "./const";
import type { FrameIndex } from "./frames";
import type { HomeAssistant, WebcamTimelapseCardConfig } from "./types";

type Card = HTMLElement & {
  hass: HomeAssistant;
  setConfig: (c: unknown) => void;
  updateComplete: Promise<unknown>;
};

const STEP = 600;
const T0 = 1_785_000_000;
const COUNT = 12;
const BASE = "/api/webcam_timelapse/frames/x/";

const INDEX: FrameIndex = {
  base: BASE,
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

const frame = (position: number, width?: number): string =>
  `${BASE}${T0 + position * STEP}.webp${width ? `?w=${width}` : ""}`;

/** Frame requests that wait for the test, and the object URL each one became. */
function network() {
  const requested: string[] = [];
  const pending = new Map<string, () => void>();
  const failing = new Map<string, () => void>();
  const blobFor = new Map<string, string>();
  let blobs = 0;
  vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:${++blobs}`);
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  const fetchWithAuth = (path: string): Promise<Response> => {
    requested.push(path);
    return new Promise<Response>((resolve) => {
      pending.set(path, () => {
        // The next object URL is this frame's.
        blobFor.set(path, `blob:${blobs + 1}`);
        resolve(new Response(new Blob(["webp"])));
      });
      failing.set(path, () => resolve(new Response(null, { status: 500 })));
    });
  };
  const answer = async (path: string): Promise<void> => {
    const respond = pending.get(path);
    if (!respond) throw new Error(`${path} was not requested; asked for ${requested.join(", ")}`);
    pending.delete(path);
    respond();
    await flush();
  };
  const fail = async (path: string): Promise<void> => {
    const respond = failing.get(path);
    if (!respond) throw new Error(`${path} was not requested; asked for ${requested.join(", ")}`);
    pending.delete(path);
    respond();
    await flush();
  };
  return { requested, pending, blobFor, fetchWithAuth, answer, fail };
}

async function flush(): Promise<void> {
  for (let i = 0; i < 30; i++) await Promise.resolve();
}

let net: ReturnType<typeof network>;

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
    fetchWithAuth: net.fetchWithAuth,
  } as unknown as HomeAssistant;
}

const root = (el: Card): ShadowRoot => el.shadowRoot!;

/** The src of the layer on top: what the picture shows. */
function shown(el: Card): string | undefined {
  const layers = [...root(el).querySelectorAll<HTMLImageElement>("img.layer")];
  return layers.find((layer) => layer.style.zIndex === "2")?.getAttribute("src") ?? undefined;
}

async function mount(
  config: Partial<WebcamTimelapseCardConfig> = {},
  index: FrameIndex = INDEX,
): Promise<Card> {
  const el = document.createElement(CARD_TAG) as Card;
  el.setConfig({ type: `custom:${CARD_TAG}`, camera_entity: "camera.garden", ...config });
  el.hass = hass(index);
  document.body.appendChild(el);
  await vi.waitFor(() => expect(root(el)?.querySelector("img.layer")).not.toBeNull());
  await el.updateComplete;
  await flush();
  return el;
}

beforeEach(() => {
  net = network();
  // A phone-like screen: the card's 624 CSS pixels are 1248 real ones, so
  // the size that fits is 1280.
  vi.spyOn(window, "devicePixelRatio", "get").mockReturnValue(2);
  // Images decode at once and report what they were given.
  vi.spyOn(HTMLImageElement.prototype, "decode").mockResolvedValue(undefined);
  vi.spyOn(HTMLImageElement.prototype, "currentSrc", "get").mockImplementation(function (
    this: HTMLImageElement,
  ) {
    return new URL(this.getAttribute("src") ?? "", document.baseURI).href;
  });
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(160);
  vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(90);
});

afterEach(async () => {
  document.body.innerHTML = "";
  await flush();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("frame sizes", () => {
  it("shows a small copy first, then the size that fits", async () => {
    const el = await mount();
    const newest = COUNT - 1;
    expect(net.requested).toEqual([frame(newest, 640)]);

    await net.answer(frame(newest, 640));
    await el.updateComplete;
    expect(shown(el)).toBe(net.blobFor.get(frame(newest, 640)));
    // The sharper one is asked for once the small one is up, and the
    // day's other small copies are fetched ahead, nearest first, two at a
    // time, so a first drag finds them here.
    expect(net.requested).toEqual([
      frame(newest, 640),
      frame(newest, 1280),
      frame(newest - 1, 640),
      frame(newest - 2, 640),
    ]);

    await net.answer(frame(newest, 1280));
    await el.updateComplete;
    // ...and replaces it once it has arrived.
    expect(shown(el)).toBe(net.blobFor.get(frame(newest, 1280)));
    expect([...net.pending.keys()].filter((path) => path.startsWith(frame(newest)))).toEqual([]);
  });

  it("shows the size that fits at once when it is already here", async () => {
    const el = await mount();
    const newest = COUNT - 1;
    await net.answer(frame(newest, 640));
    await net.answer(frame(newest, 1280));

    // Away and back: the sharp copy is held, so nothing is fetched again.
    root(el).querySelector<HTMLElement>(".timerow .step")!.click();
    await flush();
    await net.answer(frame(newest - 1, 640));
    await net.answer(frame(newest - 1, 1280));
    const before = net.requested.length;
    root(el).querySelectorAll<HTMLElement>(".timerow .step")[1]!.click();
    await flush();
    await el.updateComplete;

    expect(net.requested.length).toBe(before);
    expect(shown(el)).toBe(net.blobFor.get(frame(newest, 1280)));
  });

  it("does not put a sharper frame over one the viewer has moved on from", async () => {
    const el = await mount();
    const newest = COUNT - 1;
    await net.answer(frame(newest, 640));

    // Stepped back while the sharp copy of the newest frame is on its way.
    root(el).querySelector<HTMLElement>(".timerow .step")!.click();
    await flush();
    await net.answer(frame(newest - 1, 640));
    await net.answer(frame(newest, 1280));
    await el.updateComplete;

    expect(shown(el)).toBe(net.blobFor.get(frame(newest - 1, 640)));
  });

  it("plays at the size that fits, and the small one at high speeds", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
    for (const [speed, width] of [
      [1, 1280],
      [8, 640],
    ] as const) {
      net.requested.length = 0;
      const el = await mount({ speed });
      await net.answer(frame(COUNT - 1, 640));
      await net.answer(frame(COUNT - 1, 1280));
      // Requests from before playback (the idle fetch-ahead of small
      // copies) are not playback's; playback stops that fetch-ahead.
      const startedAt = net.requested.length;
      root(el).querySelector<HTMLElement>(".timerow .play")!.click();
      await vi.advanceTimersByTimeAsync(10);
      // The first frame of playback is not here yet: the small copy, quickest.
      await net.answer(frame(0, 640));
      await vi.advanceTimersByTimeAsync(10);
      // From then on the look-ahead fetches what playback will show.
      const ahead = net.requested
        .slice(startedAt)
        .filter((path) => !path.startsWith(frame(COUNT - 1)) && !path.startsWith(frame(0)));
      expect(ahead.length).toBeGreaterThan(0);
      for (const path of ahead) expect(path).toMatch(new RegExp(`\\?w=${width}$`));
      el.remove();
      await flush();
    }
  });

  it("sharpens the frame playback stopped on", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
    const el = await mount({ speed: 8 });
    const play = (): void => root(el).querySelector<HTMLElement>(".timerow .play")!.click();
    play();
    await vi.advanceTimersByTimeAsync(10);
    // Answer everything playback asked for, at 640.
    for (const path of Array.from(net.pending.keys())) await net.answer(path);
    await vi.advanceTimersByTimeAsync(10);
    play(); // pause
    await flush();
    // Let the frame playback was fetching arrive; it goes up at 640.
    const at = Number(
      root(el).querySelector<HTMLInputElement>('.timerow input[type="range"]')!.value,
    );
    for (const path of Array.from(net.pending.keys())) {
      if (path.endsWith("?w=640")) await net.answer(path);
    }
    await el.updateComplete;
    expect(shown(el)).toBe(net.blobFor.get(frame(at, 640)));

    // Then the sharp copy of that frame is asked for, and replaces it.
    expect(net.pending.has(frame(at, 1280))).toBe(true);
    await net.answer(frame(at, 1280));
    await el.updateComplete;
    expect(shown(el)).toBe(net.blobFor.get(frame(at, 1280)));
  });

  it("goes up to the frame as stored in full screen", async () => {
    const el = await mount();
    const newest = COUNT - 1;
    await net.answer(frame(newest, 640));
    await net.answer(frame(newest, 1280));

    root(el).querySelector<HTMLElement>(".layers")!.click();
    await flush();
    const fullscreen = document.body.querySelector<HTMLElement>('[role="dialog"] img')!;
    expect(fullscreen.getAttribute("src")).toBe(net.blobFor.get(frame(newest, 1280)));
    // Fills the fixed picture box it is fitted into, so sharpening never resizes it.
    expect(fullscreen.style.width).toBe("100%");
    expect(fullscreen.style.height).toBe("100%");
    expect(fullscreen.style.objectFit).toBe("contain");
    expect(net.pending.has(frame(newest))).toBe(true);

    await net.answer(frame(newest));
    await el.updateComplete;
    expect(shown(el)).toBe(net.blobFor.get(frame(newest)));
    expect(fullscreen.getAttribute("src")).toBe(net.blobFor.get(frame(newest)));
  });

  it("asks for frames as stored from an integration without sizes", async () => {
    const { sizes: _sizes, ...withoutSizes } = INDEX;
    const el = await mount({}, withoutSizes);
    const newest = COUNT - 1;
    expect(net.requested).toEqual([frame(newest)]);

    await net.answer(frame(newest));
    await el.updateComplete;
    expect(shown(el)).toBe(net.blobFor.get(frame(newest)));
    expect(net.requested).toEqual([frame(newest)]);
  });

  it("fetches the small copies ahead only once the card is on screen", async () => {
    // A card below the fold: the observer reports it off screen at first.
    let report: ((visible: boolean) => void) | undefined;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          report = (visible) => callback([{ isIntersecting: visible }]);
        }
        observe(): void {
          report?.(false);
        }
        disconnect(): void {}
      },
    );
    const el = await mount();
    const newest = COUNT - 1;
    await net.answer(frame(newest, 640));
    await el.updateComplete;
    // Painted, but off screen: nothing fetched ahead.
    expect(net.requested.filter((path) => !path.startsWith(frame(newest)))).toEqual([]);

    report!(true);
    await flush();
    expect(net.requested.filter((path) => !path.startsWith(frame(newest)))).toEqual([
      frame(newest - 1, 640),
      frame(newest - 2, 640),
    ]);
    vi.unstubAllGlobals();
  });

  it("falls back to the frame as stored when its copy fails", async () => {
    const el = await mount();
    const newest = COUNT - 1;
    await net.fail(frame(newest, 640));
    await net.answer(frame(newest));
    await el.updateComplete;
    expect(shown(el)).toBe(net.blobFor.get(frame(newest)));
  });

  it("gives the export panel the stored frame's size, not the copy's", async () => {
    const el = await mount({}, { ...INDEX, frame_size: [3840, 2160] });
    await net.answer(frame(COUNT - 1, 640));
    await el.updateComplete;
    expect((el as unknown as { frameSize: [number, number] }).frameSize).toEqual([3840, 2160]);
  });

  it("fetches only small copies ahead, full screen too", async () => {
    const el = await mount();
    const newest = COUNT - 1;
    await net.answer(frame(newest, 640));
    await net.answer(frame(newest, 1280));
    root(el).querySelector<HTMLElement>(".layers")!.click();
    await flush();
    // A larger copy fetched ahead would have the server make a day of
    // them; only the frame on screen is asked for at a larger size.
    const ahead = net.requested.filter((path) => !path.startsWith(frame(newest)));
    expect(ahead.length).toBeGreaterThan(0);
    for (const path of ahead) expect(path).toMatch(/\?w=640$/);
  });

  it("fetches nothing ahead when the browser asks to save data", async () => {
    // An own property over happy-dom's navigator, which has no connection.
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
      configurable: true,
    });
    try {
      const el = await mount();
      const newest = COUNT - 1;
      await net.answer(frame(newest, 640));
      await el.updateComplete;
      expect(net.requested.filter((path) => !path.startsWith(frame(newest)))).toEqual([]);
    } finally {
      Reflect.deleteProperty(navigator, "connection");
    }
  });
});
