/**
 * Frame-index maths: grid position → epoch slot → URL, gap handling,
 * fetching and preloading, playback cadence.
 *
 * No Lit and no `hass` (`FrameCache` is handed its fetcher). Everything
 * the scrubber needs to answer "which frame is at position i, and does it
 * exist?" lives here so it can be unit-tested without mounting a card.
 *
 * The archive is addressed as a DENSE grid: frame `i` is always at
 * `t0 + i * step`, whether or not it exists. Holes are delivered
 * run-length encoded and expanded once into a presence bitmap, which
 * keeps the wire payload tiny (a two-day outage is one pair) while making
 * lookups O(1) during a drag.
 */

/** The `webcam_timelapse/index` websocket response. */
export interface FrameIndex {
  base: string;
  ext: string;
  step: number;
  t0: number | null;
  count: number;
  gaps: [number, number][];
  retention_days: number;
  online: boolean;
  newest_slot: number | null;
  /**
   * Widths the frame view serves smaller copies at (`?w=`), smallest
   * first. Absent from an integration that has none: the card then asks
   * for every frame as stored.
   */
  sizes?: number[];
  /**
   * Width and height of the frames as stored, for the export panel: the
   * card may only ever load the smaller copies. Absent from an older
   * integration, null before the first frame.
   */
  frame_size?: [number, number] | null;
}

export const EMPTY_INDEX: FrameIndex = {
  base: "",
  ext: ".webp",
  step: 600,
  t0: null,
  count: 0,
  gaps: [],
  retention_days: 0,
  online: true,
  newest_slot: null,
};

/** Epoch seconds for grid position `i`. */
export function slotAt(index: FrameIndex, i: number): number | null {
  if (index.t0 === null || i < 0 || i >= index.count) return null;
  return index.t0 + i * index.step;
}

/**
 * Path of the frame at grid position `i` in the authenticated frame view.
 * An `<img>` cannot send the token it needs; fetch it through `FrameCache`.
 */
export function urlAt(index: FrameIndex, i: number): string | null {
  const slot = slotAt(index, i);
  return slot === null ? null : `${index.base}${slot}${index.ext}`;
}

/**
 * Expand run-length-encoded gaps into a presence bitmap.
 *
 * One byte per slot: 2 KB for a fortnight at ten-minute spacing, which is
 * far cheaper than re-scanning the gap ranges on every pointer move during
 * a drag.
 */
export function presenceBitmap(index: FrameIndex): Uint8Array {
  const present = new Uint8Array(index.count).fill(1);
  for (const [start, length] of index.gaps) {
    const from = Math.max(0, start);
    const to = Math.min(index.count, start + length);
    for (let i = from; i < to; i++) present[i] = 0;
  }
  return present;
}

/**
 * Next grid position that actually holds a frame.
 *
 * Playback uses this to step over an outage in one jump instead of
 * stalling on a run of blanks — a six-hour gap should not mean six hours
 * of nothing at 4× speed. Returns `null` when the search runs off the end,
 * which is the signal to stop (or loop).
 */
export function nextPresent(
  present: Uint8Array,
  from: number,
  direction: 1 | -1 = 1,
): number | null {
  for (let i = from; i >= 0 && i < present.length; i += direction) {
    if (present[i]) return i;
  }
  return null;
}

/** Whether the archive holds anything at all. */
export function hasFrames(index: FrameIndex): boolean {
  return index.t0 !== null && index.count > 0;
}

/**
 * Object URLs the frame cache keeps alive at once.
 *
 * Three times the deepest prefetch window (`prefetchDepth` caps it at
 * 16), which leaves room for both layers and a frame mid-swap, so during
 * playback a URL is not evicted, and revoked, while a layer is still
 * loading it. At ~50 KB a frame that is a few megabytes.
 */
const FRAME_CACHE_SIZE = 48;

/**
 * Smallest copies (`?w=640`) the card keeps fetched: two days at ten-minute
 * capture with room to spare, so scrubbing back over a day shows frames it
 * already has. A 640 px copy is 20-60 KB, so this is about 6-20 MB, where
 * the same count of 4K frames would be well over 100 MB.
 */
export const SMALL_FRAME_CACHE_SIZE = 320;

/**
 * Archived frames as `blob:` URLs, fetched through the authenticated view.
 *
 * The frame view requires an access token and an `<img>` cannot send one,
 * so each frame is fetched with `hass.fetchWithAuth` and handed to the
 * layers as an object URL. The browser's HTTP cache still sits underneath:
 * the request URL carries no token, so a frame fetched once comes from disk
 * the next time, across reloads too.
 *
 * Bounded, because every object URL pins its blob in memory until it is
 * revoked; the least recently used one goes first. A failed fetch (a
 * non-OK status or a network error) is not remembered, because a frame
 * that was missing a moment ago may have been written since.
 */
export class FrameCache {
  private readonly entries = new Map<string, Promise<string | null>>();
  /** Paths whose fetch has succeeded and is still held. */
  private readonly arrived = new Set<string>();

  constructor(
    private readonly fetchFrame: (path: string) => Promise<Response>,
    private readonly capacity = FRAME_CACHE_SIZE,
  ) {}

  /** Object URL for the frame at `path`, or `null` when it could not be fetched. */
  get(path: string): Promise<string | null> {
    const cached = this.entries.get(path);
    if (cached) {
      // Re-inserted, so the Map's order stays least recently used first.
      this.entries.delete(path);
      this.entries.set(path, cached);
      return cached;
    }
    const pending: Promise<string | null> = this.load(path).then((url) => {
      if (this.entries.get(path) === pending) {
        if (url === null) this.entries.delete(path);
        else this.arrived.add(path);
      }
      return url;
    });
    this.entries.set(path, pending);
    this.evict();
    return pending;
  }

  /**
   * Whether the frame at `path` has arrived and is held, without asking for
   * it: the picture shows the sharpest size it already has.
   */
  has(path: string): boolean {
    return this.arrived.has(path);
  }

  /** Whether the frame at `path` has been asked for and is held or on its way. */
  requested(path: string): boolean {
    return this.entries.has(path);
  }

  /** Revokes every URL, the ones the layers show included: for when the card leaves the page. */
  clear(): void {
    for (const url of this.entries.values()) revokeWhenSettled(url);
    this.entries.clear();
    this.arrived.clear();
  }

  private async load(path: string): Promise<string | null> {
    try {
      const response = await this.fetchFrame(path);
      if (response.ok) return URL.createObjectURL(await response.blob());
    } catch {
      // A network failure reads the same as a 404 to the caller: no frame.
    }
    return null;
  }

  private evict(): void {
    for (const [path, url] of this.entries) {
      if (this.entries.size <= this.capacity) return;
      this.entries.delete(path);
      this.arrived.delete(path);
      revokeWhenSettled(url);
    }
  }
}

function revokeWhenSettled(url: Promise<string | null>): void {
  void url.then((href) => {
    if (href) URL.revokeObjectURL(href);
  });
}

/**
 * A bounded ring of `Image` objects decoding frames `FrameCache` has fetched.
 *
 * Deliberately a *ring*, not a cache. `FrameCache` holds the fetched
 * frames, over the browser's own HTTP cache — the integration serves
 * frames with long-lived `Cache-Control` because they are immutable once
 * written — so all this has to do is keep a decode warm for the frames
 * playback is about to reach.
 *
 * Holding decoded bitmaps instead would be a mistake: a decoded 1024×768
 * frame is ~3 MB, so even a modest 24-frame cache is 75 MB of heap on a
 * low-end tablet.
 */
export class PrefetchRing {
  private readonly slots: (HTMLImageElement | null)[];
  private cursor = 0;

  constructor(private readonly size: number) {
    this.slots = Array.from({ length: size }, () => null);
  }

  prefetch(url: string): void {
    const image = new Image();
    image.decoding = "async";
    image.fetchPriority = "low";
    image.src = url;
    this.slots[this.cursor] = image;
    this.cursor = (this.cursor + 1) % this.size;
  }

  clear(): void {
    this.slots.fill(null);
    this.cursor = 0;
  }
}

/**
 * How many frames ahead to prefetch at a given speed.
 *
 * Scales with playback rate so fast playback stays ahead of itself, but is
 * capped: an unbounded window would queue hundreds of requests on a long
 * archive and starve the frame actually being displayed.
 *
 * The cap is what makes this correct above the decode ceiling rather than
 * merely safe. Ticks per second are flat at `MAX_TICK_FPS` from 16x up, so
 * the number of *paints* the window has to cover stops growing there too —
 * a depth of 16 is always about half a second of lookahead, whatever the
 * speed. Distance still scales, because the caller walks in strides of
 * `playbackCadence().stride`; raising the depth on top of that would only
 * queue more requests per tick, which is the starvation the cap prevents.
 */
export function prefetchDepth(speed: number): number {
  return Math.min(Math.max(Math.round(4 * speed), 4), 16);
}

/** Milliseconds per frame at 1x. */
const BASE_FRAME_MS = 500;

/**
 * Floor on the frame interval, ~30 fps.
 *
 * Above this the browser cannot decode a ~50 KB WebP per frame anyway, so
 * asking for more just queues work that arrives late and makes playback
 * stutter rather than speeding it up. Advancing is gated on decode, so the
 * floor keeps the request rate matched to what the device can actually
 * paint.
 */
export const MIN_FRAME_MS = 33;

/** Paints per second the floor allows, ~30. */
export const MAX_TICK_FPS = 1000 / MIN_FRAME_MS;

/** Archive frames per second at 1x, i.e. the unit the speed multiplies. */
export const BASE_FPS = 1000 / BASE_FRAME_MS;

/** How playback advances at a given speed: how far per tick, and how often. */
export interface PlaybackCadence {
  /** Grid positions to advance per tick. Always a positive integer. */
  stride: number;
  /** Milliseconds between ticks. Never below `MIN_FRAME_MS`. */
  frameDelay: number;
}

/**
 * Frames-per-tick and milliseconds-per-tick for a playback speed.
 *
 * Speed above `MIN_FRAME_MS` cannot come from painting sooner — the decode
 * ceiling is a hard wall, and advance is gated on decode. It has to come
 * from painting *fewer* frames. So beyond the ceiling the tick interval
 * pins to the floor and the stride opens up instead: at 32x every second
 * frame is painted, at 64x every fourth.
 *
 * Without this, `500 / speed` clamped at 33 ms made 16x, 32x and 64x
 * produce byte-identical timing — three buttons, one playback rate, and a
 * speed label that lied about everything above 15x.
 *
 * Rounding rather than flooring the stride is what keeps 16x honest: it
 * wants 32 fps against a ~30 fps ceiling, close enough that skipping every
 * second frame would overshoot far worse than painting them all does.
 */
export function playbackCadence(speed: number): PlaybackCadence {
  const desiredFps = Math.max(speed, 0) * BASE_FPS;
  // A zero or negative speed has no meaningful cadence; hand back the 1x
  // one rather than dividing by zero into an infinite stride.
  if (desiredFps <= 0) return { stride: 1, frameDelay: BASE_FRAME_MS };

  const stride = Math.max(1, Math.round(desiredFps / MAX_TICK_FPS));
  const frameDelay = Math.max((1000 * stride) / desiredFps, MIN_FRAME_MS);
  return { stride, frameDelay };
}

/**
 * Which frames to newly request to keep the prefetch window full.
 *
 * Returns only the positions that have just entered the window, never the
 * ones already asked for. That distinction is the whole point. Playback
 * calls this on every tick, and consecutive windows overlap almost
 * entirely, so re-requesting the full depth would hand the ring `depth`
 * new `Image` objects per tick (~485 a second at 32x) for frames it
 * already holds. Asking only for what is new costs one request per tick
 * in steady state, because the window slides forward by exactly one
 * stride.
 *
 * `through` is the furthest position already requested. It needs no reset
 * from the caller: a playhead that jumped backwards leaves it beyond the
 * new window, which is self-evidently stale and is treated as "nothing
 * requested yet". A small backward step that still lands inside the
 * window deliberately keeps it, because those frames are already in
 * flight or cached.
 */
export function prefetchWindow(
  present: Uint8Array,
  position: number,
  depth: number,
  stride: number,
  through: number,
): number[] {
  const step = Math.max(1, stride);
  const horizon = position + depth * step;
  let cursor = through > horizon ? position : Math.max(through, position);

  const targets: number[] = [];
  for (let n = 1; n <= depth; n++) {
    const target = position + n * step;
    if (target <= cursor) continue;
    const next = nextPresent(present, target);
    if (next === null) break;
    // A gap can collapse several strided targets onto the same surviving
    // frame; ask for it once.
    if (next > cursor) {
      targets.push(next);
      cursor = next;
    }
  }
  return targets;
}

/**
 * Whether an `<img>` is actually holding the frame that was just asked for.
 *
 * - `ready` — the element holds the requested frame, decoded.
 * - `failed` — the request finished and there is no image: a live proxy
 *   with nothing cached yet, or an archived frame that would not decode.
 * - `pending` — the element is not holding the requested frame *yet*. It
 *   is still showing whatever it had before.
 */
type FrameReadiness = "ready" | "failed" | "pending";

/**
 * Decide readiness from the element's own view of itself.
 *
 * `complete` and `naturalWidth` describe whatever bitmap the element is
 * holding right now — NOT the src most recently assigned to it. After a
 * rejected `decode()` of a new src they still describe the *previous*
 * frame, so testing them alone reports a stale image as ready.
 *
 * That is not hypothetical. Playback revealed the layer anyway, and since
 * the two layers alternate, the stage flipped between two old frames
 * while the playhead advanced at full speed — a picture juddering back
 * and forth under a clock that looked perfectly normal. It only showed on
 * a cold cache, because a warm one decodes instantly and never reaches
 * the fallback.
 *
 * `currentSrc` is the fix: the browser sets it to the URL it actually
 * fetched, so comparing it against the URL just requested is what
 * distinguishes "this frame is here" from "the last frame is still here".
 */
export function frameReadiness(state: {
  /** `img.currentSrc` — resolved absolute, empty before the first load. */
  currentSrc: string;
  /** The URL just assigned, resolved against the same base. */
  requested: string;
  complete: boolean;
  naturalWidth: number;
}): FrameReadiness {
  if (state.currentSrc !== state.requested) return "pending";
  if (!state.complete) return "pending";
  return state.naturalWidth > 0 ? "ready" : "failed";
}

/** Longest frame-to-frame blend, used when stepping or scrubbing. */
export const FADE_MS = 120;

/**
 * Fastest playback that still blends frames.
 *
 * Above 4x the frame budget is 63 ms or less, which is near enough to
 * video that a hard cut reads as motion rather than as a jump.
 */
export const FADE_MAX_SPEED = 4;

/**
 * Whether a card configured to autoplay may actually start.
 *
 * Lives here rather than in the card so the one rule with a legal-ish flavour to it
 * is testable: prefers-reduced-motion overrides the config outright. A
 * card that begins animating on its own is precisely what that setting
 * exists to prevent, and the option's help text promises the override.
 *
 * The caller owns the one-shot arming and the "are there frames yet"
 * check; this is only the decision.
 */
export function shouldAutoplay(state: {
  configured: boolean;
  reducedMotion: boolean;
  alreadyPlaying: boolean;
}): boolean {
  return state.configured && !state.reducedMotion && !state.alreadyPlaying;
}

/**
 * How long the incoming frame should take to fade in, in milliseconds.
 *
 * Zero means a hard cut.
 *
 * The invariant that matters: during playback the fade must always fit
 * inside the frame budget. A fade longer than the budget is interrupted
 * by the next swap, so neither layer ever reaches 0 or 1 and the stage
 * shows a permanent double exposure. A fixed 160 ms transition did
 * exactly this at every speed from 4x up, which is why the duration is
 * derived from the budget rather than chosen once.
 *
 * Stepping and scrubbing take the full blend: no next frame is competing
 * for the budget, and a hard cut between two stills reads as a flinch.
 */
export function fadeDurationMs(
  speed: number,
  frameDelay: number,
  options: { playing: boolean; reducedMotion: boolean },
): number {
  if (options.reducedMotion) return 0;
  if (!options.playing) return FADE_MS;
  if (speed > FADE_MAX_SPEED) return 0;
  return Math.min(FADE_MS, Math.round(frameDelay / 2));
}
