// @vitest-environment happy-dom

/**
 * The day timeline: the day row (‹ date › and the non-transport buttons)
 * and the time row (‹ ▶ › and a scrubber over that one day).
 *
 * The day maths is days.test.ts's job; this checks that the card wires
 * it up — the scrubber's bounds, paging, the date picker, which buttons
 * are where, and what a tap on the picture does.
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

const VIENNA = "Europe/Vienna";
const STEP = 600;
/** 2026-11-28 00:00 Vienna. */
const T0 = Math.floor(Date.parse("2026-11-27T23:00:00Z") / 1000);
/** Three whole days and the first twelve hours of a fourth. */
const COUNT = 3 * 144 + 72;

const INDEX: FrameIndex = {
  base: "/api/webcam_timelapse/frames/x/",
  ext: ".webp",
  step: STEP,
  t0: T0,
  count: COUNT,
  // 2026-11-29 has no frames at all.
  gaps: [[144, 144]],
  retention_days: 14,
  online: true,
  newest_slot: T0 + (COUNT - 1) * STEP,
};

function hass(): HomeAssistant {
  const callWS = vi.fn((msg: { type: string }) =>
    Promise.resolve(
      msg.type === WS_INDEX
        ? INDEX
        : msg.type === "webcam_timelapse/card_version"
          ? { version: CARD_VERSION }
          : { luma: [] },
    ),
  );
  return {
    states: { "camera.garden": { entity_id: "camera.garden", state: "idle", attributes: {} } },
    locale: { language: "en" },
    config: { time_zone: VIENNA },
    callWS,
    fetchWithAuth: () => Promise.resolve(new Response(new Blob(["webp"]))),
  } as unknown as HomeAssistant;
}

const root = (el: Card): ShadowRoot => el.shadowRoot!;
const scrubber = (el: Card): HTMLInputElement =>
  root(el).querySelector<HTMLInputElement>('.timerow input[type="range"]')!;
const dateInput = (el: Card): HTMLInputElement =>
  root(el).querySelector<HTMLInputElement>(".dayrow input.day-picker")!;
const dayButtons = (el: Card): (HTMLElement & { disabled: boolean })[] =>
  Array.from(root(el).querySelectorAll<HTMLElement & { disabled: boolean }>(".day-step"));

async function mount(config: Partial<WebcamTimelapseCardConfig> = {}): Promise<Card> {
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:frame");
  const el = document.createElement(CARD_TAG) as Card;
  el.setConfig({
    type: `custom:${CARD_TAG}`,
    camera_entity: "camera.garden",
    autoplay: false,
    ...config,
  });
  el.hass = hass();
  document.body.appendChild(el);
  await vi.waitFor(() => expect(scrubber(el)).not.toBeNull());
  return el;
}

/** Wait for the card to settle after an interaction. */
async function settled(el: Card): Promise<void> {
  await el.updateComplete;
  await el.updateComplete;
}

beforeEach(() => {
  document.body.innerHTML = "";
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("the day timeline", () => {
  it("is the default, with the transport under the picture instead of over it", async () => {
    const el = await mount();
    expect(root(el).querySelector(".dayrow")).not.toBeNull();
    expect(root(el).querySelector(".timerow .play")).not.toBeNull();
    expect(root(el).querySelector(".stage .controls")).toBeNull();
  });

  it("puts speed, now and export next to the date", async () => {
    const el = await mount();
    const row = root(el).querySelector(".dayrow")!;
    expect(row.querySelector(".speed")).not.toBeNull();
    expect(row.querySelector(".now")).not.toBeNull();
    expect(row.querySelector(".export-toggle")).not.toBeNull();
  });

  it("opens on the newest day, at the live edge", async () => {
    const el = await mount();
    expect(dateInput(el).value).toBe("2026-12-01");
    expect(scrubber(el).min).toBe(String(3 * 144));
    expect(scrubber(el).max).toBe(String(COUNT - 1));
    expect(scrubber(el).value).toBe(String(COUNT - 1));
    expect(root(el).querySelector(".now")!.classList.contains("on")).toBe(true);
  });

  it("limits the date picker to the days with frames", async () => {
    const el = await mount();
    expect(dateInput(el).min).toBe("2026-11-28");
    expect(dateInput(el).max).toBe("2026-12-01");
  });

  it("pages back over a day without frames, keeping the clock time", async () => {
    const el = await mount();
    const [previous, next] = dayButtons(el);
    expect(next!.disabled).toBe(true);

    previous!.click();
    await settled(el);
    expect(dateInput(el).value).toBe("2026-11-30");
    // 11:50, the newest frame's time, on the day before.
    expect(scrubber(el).value).toBe(String(2 * 144 + 71));
    expect(scrubber(el).min).toBe(String(2 * 144));
    expect(scrubber(el).max).toBe(String(3 * 144 - 1));
    expect(root(el).querySelector(".now")!.classList.contains("on")).toBe(false);

    previous!.click();
    await settled(el);
    expect(dateInput(el).value).toBe("2026-11-28");
    expect(dayButtons(el)[0]!.disabled).toBe(true);
  });

  it("opens a picked date, or the next one with frames", async () => {
    const el = await mount();
    const input = dateInput(el);
    input.value = "2026-11-29";
    input.dispatchEvent(new Event("change"));
    await settled(el);
    expect(dateInput(el).value).toBe("2026-11-30");
  });

  it("shows the clock time of the frame next to the scrubber", async () => {
    const el = await mount();
    // "11:50 AM" in English: the locale decides the clock, not the card.
    expect(root(el).querySelector(".clock")!.textContent).toContain("11:50");
  });

  it("goes back to the live edge with the now button", async () => {
    const el = await mount();
    dayButtons(el)[0]!.click();
    await settled(el);
    root(el).querySelector<HTMLElement>(".now")!.click();
    await settled(el);
    expect(dateInput(el).value).toBe("2026-12-01");
    expect(scrubber(el).value).toBe(String(COUNT - 1));
  });
});

describe("the archive timeline", () => {
  it("keeps one scrubber over the whole archive and the pill on the picture", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:frame");
    const el = document.createElement(CARD_TAG) as Card;
    el.setConfig({
      type: `custom:${CARD_TAG}`,
      camera_entity: "camera.garden",
      day_timeline: false,
    });
    el.hass = hass();
    document.body.appendChild(el);
    await vi.waitFor(() => expect(root(el).querySelector(".stage .controls")).not.toBeNull());
    const range = root(el).querySelector<HTMLInputElement>('.timeline input[type="range"]')!;
    expect(range.min).toBe("0");
    expect(range.max).toBe(String(COUNT - 1));
    expect(root(el).querySelector(".dayrow")).toBeNull();
  });
});

describe("a tap on the picture", () => {
  const tap = (el: Card): void => {
    root(el).querySelector<HTMLElement>(".layers")!.click();
  };

  it("opens the camera's dialog when full screen is turned off", async () => {
    const el = await mount({ tap_fullscreen: false });
    const opened = vi.fn();
    el.addEventListener("hass-more-info", opened);
    tap(el);
    expect(opened).toHaveBeenCalledTimes(1);
  });

  it("does not open the camera's dialog by default", async () => {
    const el = await mount();
    const opened = vi.fn();
    el.addEventListener("hass-more-info", opened);
    tap(el);
    expect(opened).not.toHaveBeenCalled();
  });
});

describe("the name above the picture", () => {
  const name = (el: Card): HTMLElement | null => root(el).querySelector(".name");

  it("is the camera's name in small type by default", async () => {
    const el = await mount();
    expect(name(el)!.textContent).toBe("camera.garden");
    expect(name(el)!.classList.contains("small")).toBe(true);
    // Not the ha-card header, whose large type wraps on a phone.
    expect(root(el).querySelector("ha-card")!.getAttribute("header")).toBeNull();
  });

  it("is the title when one is set, at the chosen size", async () => {
    const el = await mount({ title: "Pöstlingberg", title_size: "large" });
    expect(name(el)!.textContent).toBe("Pöstlingberg");
    expect(name(el)!.classList.contains("large")).toBe(true);
  });

  it("can be hidden when there is no title", async () => {
    const el = await mount({ show_name: false });
    expect(name(el)).toBeNull();
  });
});

describe("the repeat button", () => {
  const button = (el: Card): HTMLElement => root(el).querySelector<HTMLElement>(".dayrow .loop")!;

  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts from the loop option", async () => {
    expect((await mount()).shadowRoot!.querySelector(".loop.on")).not.toBeNull();
    document.body.innerHTML = "";
    const off = await mount({ loop: false });
    expect(button(off).getAttribute("aria-pressed")).toBe("false");
  });

  it("toggles, and this browser remembers it for the camera", async () => {
    const el = await mount();
    button(el).click();
    await el.updateComplete;
    expect(button(el).getAttribute("aria-pressed")).toBe("false");

    document.body.innerHTML = "";
    const again = await mount();
    expect(button(again).getAttribute("aria-pressed")).toBe("false");
  });
});

describe("full screen", () => {
  const layer = (): HTMLElement | null => document.body.querySelector('[role="dialog"]');
  const caption = (): string => layer()?.querySelector('[data-wtl="caption"]')?.textContent ?? "";
  const closeButton = (): HTMLElement =>
    layer()!
      .querySelector<HTMLElement>('[data-wtl="close"]')!
      .shadowRoot!.querySelector<HTMLElement>("ha-icon-button")!;
  const key = (target: EventTarget, name: string): KeyboardEvent => {
    const event = new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  };

  /** Let frames "decode", so the stage has a picture full screen can show. */
  function decodedFrames(): void {
    vi.spyOn(HTMLImageElement.prototype, "decode").mockResolvedValue(undefined);
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(1024);
    vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(768);
    vi.spyOn(HTMLImageElement.prototype, "currentSrc", "get").mockImplementation(function (
      this: HTMLImageElement,
    ) {
      return this.src;
    });
  }

  async function opened(): Promise<Card> {
    decodedFrames();
    const el = await mount({ title: "Garden" });
    await vi.waitFor(() => {
      root(el).querySelector<HTMLElement>(".layers")!.click();
      expect(layer()).not.toBeNull();
    });
    return el;
  }

  it("opens on a tap over the page, with the frame on the stage and its caption", async () => {
    await opened();
    expect(layer()!.parentElement).toBe(document.body);
    expect(layer()!.getAttribute("aria-modal")).toBe("true");
    expect(layer()!.querySelector("img")!.src).toBe("blob:frame");
    expect(caption()).toBe("Garden · LIVE");
  });

  it("opens from the keyboard too", async () => {
    decodedFrames();
    const el = await mount();
    const picture = root(el).querySelector<HTMLElement>(".layers")!;
    await vi.waitFor(() => {
      key(picture, "Enter");
      expect(layer()).not.toBeNull();
    });
  });

  it("follows a step back in time", async () => {
    const el = await opened();
    key(layer()!, "ArrowLeft");
    await settled(el);
    await vi.waitFor(() => expect(caption()).not.toContain("LIVE"));
    expect(caption()).toMatch(/^Garden · /);
  });

  it("keeps Tab inside, and closes on Escape with focus back on the picture", async () => {
    const el = await opened();
    expect(key(layer()!, "Tab").defaultPrevented).toBe(true);
    expect(key(layer()!, "Escape").defaultPrevented).toBe(true);
    expect(layer()).toBeNull();
    expect(root(el).activeElement).toBe(root(el).querySelector(".layers"));
  });

  const controls = (): ShadowRoot =>
    layer()!.querySelector<HTMLElement>('[data-wtl="controls"]')!.shadowRoot!;

  it("shows the card's time row under the picture: steps, play and the scrubber", async () => {
    await opened();
    const row = controls().querySelector(".timerow")!;
    expect(row).not.toBeNull();
    expect(row.querySelectorAll(".step")).toHaveLength(2);
    expect(row.querySelector(".play")).not.toBeNull();
    expect(row.querySelector('input[type="range"]')).not.toBeNull();
  });

  it("plays from its play button, which does not close the layer", async () => {
    const el = await opened();
    const play = (): HTMLElement => controls().querySelector<HTMLElement>(".play")!;
    expect((play() as HTMLElement & { label: string }).label).toBe("Play");
    play().click();
    await el.updateComplete;
    expect(layer()).not.toBeNull();
    expect((play() as HTMLElement & { label: string }).label).toBe("Pause");
  });

  it("scrubs from its own scrubber, and the picture and caption follow", async () => {
    const el = await opened();
    const range = controls().querySelector<HTMLInputElement>('input[type="range"]')!;
    range.value = range.min;
    range.dispatchEvent(new Event("input"));
    range.dispatchEvent(new Event("change"));
    await settled(el);
    await vi.waitFor(() => expect(caption()).not.toContain("LIVE"));
    expect(layer()).not.toBeNull();
  });

  it("plays and pauses on Space instead of closing", async () => {
    const el = await opened();
    expect(key(layer()!, " ").defaultPrevented).toBe(true);
    await el.updateComplete;
    expect(layer()).not.toBeNull();
    const play = controls().querySelector<HTMLElement & { label: string }>(".play")!;
    expect(play.label).toBe("Pause");
  });

  const frame = (): HTMLElement => layer()!.querySelector("img")!.parentElement!;
  const transform = (): string => layer()!.querySelector("img")!.style.transform;

  it("zooms on the wheel, and back to the whole picture with 0", async () => {
    await opened();
    frame().dispatchEvent(new WheelEvent("wheel", { deltaY: -300, cancelable: true }));
    expect(transform()).toMatch(/scale\(/);
    expect(key(layer()!, "0").defaultPrevented).toBe(true);
    expect(transform()).toBe("");
  });

  it("zooms with + and out with -", async () => {
    await opened();
    key(layer()!, "+");
    expect(transform()).toMatch(/scale\(1\.5\)/);
    key(layer()!, "-");
    expect(transform()).toBe("");
  });

  it("toggles zoom on a double tap, and a tap only closes the whole picture", async () => {
    await opened();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      frame().click();
      frame().click();
      expect(transform()).toMatch(/scale\(2\.5\)/);
      // Zoomed: a single tap does not close.
      frame().click();
      await vi.advanceTimersByTimeAsync(400);
      expect(layer()).not.toBeNull();
      // Whole picture again, then a single tap closes once no second follows.
      key(layer()!, "0");
      frame().click();
      expect(layer()).not.toBeNull();
      await vi.advanceTimersByTimeAsync(400);
      expect(layer()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("closes from its close button, zoomed or not", async () => {
    await opened();
    key(layer()!, "+");
    closeButton().click();
    expect(layer()).toBeNull();
  });

  it("leaves the browser's own zoom keys alone", async () => {
    await opened();
    const event = new KeyboardEvent("keydown", {
      key: "+",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    layer()!.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(transform()).toBe("");
  });

  it("takes a small wobble of the finger as a tap, and a real move as a drag", async () => {
    await opened();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      const pointer = (type: string, x: number): void => {
        frame().dispatchEvent(
          new PointerEvent(type, { pointerId: 1, clientX: x, clientY: 0, bubbles: true }),
        );
      };
      pointer("pointerdown", 100);
      pointer("pointermove", 104);
      pointer("pointerup", 104);
      frame().click();
      await vi.advanceTimersByTimeAsync(400);
      expect(layer()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("has a close button with its own label, and Tab reaches it", async () => {
    await opened();
    const close = closeButton() as HTMLElement & { label: string };
    // The card's icon button, as everywhere else, with the MDI cross.
    expect(close.localName).toBe("ha-icon-button");
    expect(close.label).toBe("Close full screen");
    expect(close.querySelector("ha-icon")?.getAttribute("icon")).toBe("mdi:close");
    const range = controls().querySelector<HTMLElement>('input[type="range"]')!;
    range.focus();
    // The scrubber is the last control in the row: Tab goes on to the close button.
    const event = new KeyboardEvent("keydown", {
      key: "Tab",
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    range.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it("wraps Tab from the close button back to the first control", async () => {
    await opened();
    const event = new KeyboardEvent("keydown", {
      key: "Tab",
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    closeButton().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  const tab = (target: EventTarget, shiftKey: boolean): KeyboardEvent => {
    const event = new KeyboardEvent("keydown", {
      key: "Tab",
      shiftKey,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    target.dispatchEvent(event);
    return event;
  };
  const firstControl = (): HTMLElement =>
    controls().querySelector<HTMLElement>("ha-icon-button, input")!;

  it("puts the focus on the first control when Tab wraps", async () => {
    await opened();
    const focus = vi.spyOn(firstControl(), "focus");
    expect(tab(closeButton(), false).defaultPrevented).toBe(true);
    expect(focus).toHaveBeenCalledOnce();
  });

  it("wraps Shift+Tab from the first control to the close button", async () => {
    await opened();
    const focus = vi.spyOn(closeButton(), "focus");
    expect(tab(firstControl(), true).defaultPrevented).toBe(true);
    expect(focus).toHaveBeenCalledOnce();
  });

  it("sends Shift+Tab on the layer itself to the close button", async () => {
    await opened();
    const focus = vi.spyOn(closeButton(), "focus");
    expect(tab(layer()!, true).defaultPrevented).toBe(true);
    expect(focus).toHaveBeenCalledOnce();
  });

  it("leaves Shift+Tab between two controls to the browser", async () => {
    await opened();
    const range = controls().querySelector<HTMLElement>('input[type="range"]')!;
    expect(tab(range, true).defaultPrevented).toBe(false);
  });

  it("closes when the card leaves the page", async () => {
    const el = await opened();
    el.remove();
    expect(layer()).toBeNull();
  });
});

describe("the card size", () => {
  const size = (el: Card): number => (el as Card & { getCardSize(): number }).getCardSize();

  it("counts the name row, and drops it with show_name off and no title", async () => {
    expect(size(await mount())).toBe(11);
    expect(size(await mount({ show_name: false }))).toBe(10);
  });

  it("follows the stage's shape: a 16:9 stage is two units shorter", async () => {
    const el = await mount({ show_name: false });
    (el as Card & { noteFrameSize(w: number, h: number): void }).noteFrameSize(1920, 1080);
    expect(size(el)).toBe(8);
  });
});
