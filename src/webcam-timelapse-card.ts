import "./editor";
/**
 * Webcam Timelapse Card
 *
 * Scrub, play and inspect an archived still-image webcam.
 */
import {
  adoptStyles,
  LitElement,
  html,
  nothing,
  type PropertyValues,
  render,
  type TemplateResult,
} from "lit";
import { customElement, property, query, state } from "lit/decorators.js";

import { cardStyles } from "./card-styles";
import { DEFAULTS, type NormalisedConfig, normaliseConfig, rowGraphHours, SPEEDS } from "./config";
import { Coalescer } from "./coalesce";
import {
  CARD_TAG,
  CARD_VERSION,
  WS_EXPORT_CANCEL,
  WS_EXPORT_START,
  WS_EXPORT_SUBSCRIBE,
  WS_INDEX,
  WS_LUMA,
  WS_RESOLVE_MEDIA,
} from "./const";
import {
  archiveDays,
  type ArchiveDay,
  dayAt,
  dayForDate,
  dayWithFrames,
  nextInWindow,
  sameTimeOn,
  windowEnds,
  windowIndex,
} from "./days";
import { DEFAULT_DEFLICKER, deflickerGains, type LumaSeries, radiusForStrength } from "./deflicker";
import {
  ASPECT_ICONS,
  clampRange,
  cropAxis,
  cropWindow,
  DEFAULT_EXPORT_FPS,
  estimateSize,
  EXPORT_ASPECTS,
  EXPORT_EVERY,
  EXPORT_FPS,
  EXPORT_MIN_FREE_BYTES,
  EXPORT_SIZE_DEFAULTS,
  type ExportAspect,
  EXPORT_POSITIONS,
  EXPORT_PRESETS,
  type ExportPosition,
  type ExportRange,
  exportRequest,
  type ExportStatus,
  formatLength,
  formatSize,
  framesIn,
  framesUsed,
  fullRange,
  lastHours,
  mediaBrowserPath,
  outputSize,
  presetFits,
  progress,
  rangeBand,
  ratioLabel,
  READINGS_SIZE,
  SOFT_CROP_PIXELS,
  TIMESTAMP_SIZE,
  withEnd,
  withStart,
} from "./export";
import { localize } from "./localize/localize";
import {
  overlayEntities,
  overlayGroups,
  type OverlayGroup,
  type ReadoutSide,
} from "./overlay-groups";
import {
  dayTicks,
  formatClock,
  formatStamp,
  timeTicks,
  type DayTick,
  type TimeTick,
} from "./dayticks";
import {
  EMPTY_INDEX,
  fadeDurationMs,
  FrameCache,
  SMALL_FRAME_CACHE_SIZE,
  type FrameIndex,
  frameReadiness,
  hasFrames,
  nextPresent,
  type PlaybackCadence,
  playbackCadence,
  prefetchDepth,
  PrefetchRing,
  prefetchWindow,
  presenceBitmap,
  shouldAutoplay,
  slotAt,
  urlAt,
} from "./frames";
import {
  fetchOverlayHistory,
  type HistoryPoint,
  resolveAt,
  seriesStats,
  windowAround,
} from "./overlay-history";
import { extentOf, sparkline } from "./sparkline";
import { rank, sizedUrl, targetWidth, warmOrder, type Width, widthToShow } from "./sizes";
import { type NightBand, nightBands } from "./sun";
import type { HomeAssistant, LovelaceCardEditor, WebcamTimelapseCardConfig } from "./types";
import { formatExtent, formatSpan, prefersReducedMotion, safeImageUri } from "./utils";
import { NO_ZOOM, panBy, TAP_ZOOM, transformOf, wheelFactor, zoomAt, type ZoomView } from "./zoom";
import { versionBanner } from "./version-banner";

/**
 * Playback multipliers.
 *
 * Goes well past 8x because the useful range depends on the capture
 * interval, which the user controls. At a ten-minute cadence a fortnight
 * is ~2000 frames and 8x is plenty; at one minute it is ~20,000, and 8x
 * would take twenty minutes to play through.
 */
const DEFAULT_SPEED = DEFAULTS.speed;

/** Where a frame can come from: the camera's live picture, or the archive at a size. */
interface FrameSource {
  url: string;
  archived: boolean;
  /** The archived copy's width, `null` for the frame as stored (and the live picture). */
  width: Width;
}

/** Ignore image loads while the thumb has moved within this window. */
const SCRUB_QUIET_MS = 80;
/**
 * How long a deliberate frame request may wait for a slow load.
 *
 * Only ever reached when the element is still holding the previous
 * picture after `decode()` came back — the load is in flight and a moment
 * of patience is the difference between the right frame and no update at
 * all. Long enough for a cold frame over a slow link, short enough that a
 * genuinely dead source still reports itself.
 */
const FRAME_SETTLE_MS = 1500;
/** A pointer that moves less than this is still a tap, not a drag. */
const TAP_SLOP_PX = 10;
/** A trackpad pinch's wheel deltas are small; this makes it zoom like a mouse wheel. */
const PINCH_WHEEL_GAIN = 8;
/** Two taps on the full-screen picture closer together than this are a double tap. */
const DOUBLE_TAP_MS = 300;
/**
 * What the time row takes besides the scrubber: ‹ ▶ › (124 px), the
 * clock (~48 px) and the margins. Under 300 px the step buttons are
 * hidden and only the play button and the clock stay.
 */
const TIME_ROW_CHROME_PX = 190;
const TIME_ROW_CHROME_NARROW_PX = 110;
/** The card's padding on both sides together: the track is the card less this. */
const CARD_INSET_PX = 24;

const LOOP_KEY = "webcam-timelapse:loop:";

/** The repeat choice this browser remembers for a camera, if any. */
function readLoopChoice(camera: string): boolean | undefined {
  try {
    const stored = window.localStorage.getItem(LOOP_KEY + camera);
    return stored === null ? undefined : stored === "1";
  } catch {
    // Private windows and locked-down WebViews throw on storage access.
    return undefined;
  }
}

function storeLoopChoice(camera: string, loop: boolean): void {
  try {
    window.localStorage.setItem(LOOP_KEY + camera, loop ? "1" : "0");
  } catch {
    // Not remembered, which only costs the viewer one tap next time.
  }
}

/**
 * Whether the browser asks to save data (a phone on a metered plan): then
 * the card fetches no frames ahead, a day of which is several megabytes.
 */
function savingData(): boolean {
  return (
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
  );
}

const ASPECT_KEY = "webcam-timelapse:aspect:";

/**
 * The frame shape this browser last saw for a camera, as `width / height`
 * for CSS, so the stage is reserved at that shape before the first frame
 * decodes. Without it every load would start at 4:3 and jump once.
 */
function readAspect(camera: string): string | undefined {
  try {
    const stored = window.localStorage.getItem(ASPECT_KEY + camera);
    return stored !== null && /^[1-9]\d* \/ [1-9]\d*$/.test(stored) ? stored : undefined;
  } catch {
    return undefined;
  }
}

function storeAspect(camera: string, aspect: string): void {
  try {
    window.localStorage.setItem(ASPECT_KEY + camera, aspect);
  } catch {
    // Not remembered: the next load starts at 4:3 and adjusts once.
  }
}

/**
 * The stage's shape for a frame, as `width / height` in lowest terms for
 * the CSS aspect-ratio, kept between square and 21:9. A portrait camera
 * would otherwise make the stage taller than the screen on a full-width
 * card, and a wide panorama too short for the controls drawn over it;
 * beyond those limits the frame is letterboxed as before.
 */
export function aspectOf(width: number, height: number): string {
  const w = Math.round(width);
  const h = Math.round(height);
  if (w < h) return "1 / 1";
  if (w * 9 > h * 21) return "21 / 9";
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(w, h) || 1;
  return `${w / d} / ${h / d}`;
}

interface WindowWithCustomCards extends Window {
  customCards?: {
    type: string;
    name: string;
    description: string;
    preview?: boolean;
    documentationURL?: string;
    getEntitySuggestion?: (
      hass: HomeAssistant,
      entityId: string,
    ) => { config: Record<string, unknown> } | null;
  }[];
}

@customElement(CARD_TAG)
export class WebcamTimelapseCard extends LitElement {
  static override styles = cardStyles;

  @property({ attribute: false }) hass?: HomeAssistant;

  // Set by HA: "grid" in a sections view, "panel" in a panel view, unset in
  // the add-card picker and masonry. Reflected so the styles can fill the
  // cell only when there is one -- see the grid-cell rules in card-styles.ts.
  @property({ reflect: true }) public layout?: string;

  // Set by HA in the edit-card dialog. The preview there is for checking
  // the config, so it neither starts playing on its own nor shows the
  // version banner, whose Reload would throw the open dialog away.
  @property({ type: Boolean }) public preview = false;

  @state() private config?: NormalisedConfig;
  @state() private index: FrameIndex = EMPTY_INDEX;
  @state() private position = 0;
  @state() private playing = false;
  @state() private speed = 1;
  /** Repeat the day (or the archive) at its end; see toggleLoop. */
  @state() private looping: boolean = DEFAULTS.loop;
  @state() private trackWidth = 600;
  @state() private indexError: string | undefined;
  @state() private frameError: string | undefined;
  @state() private history = new Map<string, HistoryPoint[]>();
  /**
   * Readings blocks the viewer has folded away, by side.
   *
   * Deliberately not persisted. The blocks are an overlay on a picture,
   * and hiding one is a "let me look at this frame" gesture rather than a
   * setting — a card that came back folded would look broken to the next
   * person at the dashboard, with the only clue a 24px eye in the corner.
   * Replaced rather than mutated, because Lit compares by identity.
   */
  @state() private folded = new Set<ReadoutSide>();

  // --- video export ---
  @state() private exportOpen = false;
  /**
   * The stretch chosen for export, in grid positions.
   *
   * Null means "not chosen yet", which the panel reads as the whole
   * archive. Kept null rather than filled in eagerly so a range the user
   * never touched keeps following the archive as it grows, instead of
   * freezing at whatever the newest frame was when the panel opened.
   */
  @state() private exportRange: ExportRange | null = null;
  @state() private exportFps: number = DEFAULT_EXPORT_FPS;
  @state() private exportStamp = true;
  @state() private exportReadings = true;
  /** The shape the video is cropped to. */
  @state() private exportAspect: ExportAspect = "native";
  /** 0..100, where the crop sits along the axis it slides on. */
  @state() private exportCrop = 50;
  /** Use every n-th frame of the range. */
  @state() private exportEvery = 1;
  /** Overlay sizes, kept per format — see EXPORT_SIZE_DEFAULTS. */
  @state() private exportSizes: Record<ExportAspect, { timestamp: number; readings: number }> = {
    ...EXPORT_SIZE_DEFAULTS,
  };
  /**
   * The frame's own pixel size, read off the picture on screen. The card
   * is never told it, and it is what the crop, the video's size and the
   * file-size estimate are worked out from. Null until a frame has shown.
   */
  @state() private frameSize: readonly [number, number] | null = null;
  /** A drag in progress on a range handle or on the crop window. */
  private exportDrag:
    | { kind: "start" | "end"; track: DOMRect; before: ExportRange | null; position: number }
    | { kind: "crop"; from: number; crop: number; travel: number; axis: "x" | "y" }
    | undefined;
  /** Positions the viewer picked; a block not in here keeps its card side. */
  @state() private exportPositions: Partial<Record<ReadoutSide, ExportPosition>> = {};
  @state() private exportStatus: ExportStatus | null = null;
  /** Why the last attempt to start or cancel was refused, as a string key. */
  @state() private exportError: string | undefined;
  /** Signed download link for the finished video, once resolved. */
  @state() private exportUrl: string | undefined;
  /** Which video `exportUrl` belongs to, so it is resolved once. */
  private exportUrlFor: string | undefined;
  /**
   * The finished video is playing over the stage.
   *
   * In the card rather than behind a link: a wall tablet's kiosk
   * WebView opens a link in place of the whole dashboard, and a raw MP4
   * page has no way back to it.
   */
  @state() private watching = false;
  private exportUnsubscribe: (() => Promise<void> | void) | undefined;
  /** Counts subscriptions, so a stale one resolving late is dropped. */
  private exportSubscription = 0;

  /**
   * The full-screen layer, a child of document.body.
   *
   * Not inside this card: the host is a size container, and containment
   * makes it the containing block of every fixed-position descendant, so
   * a `position: fixed` overlay in the shadow root would fill the card
   * and nothing more.
   */
  private fullscreenLayer: HTMLElement | undefined;
  /** The card's time row inside the full-screen layer, in a shadow root of its own. */
  private fullscreenControls: HTMLElement | undefined;
  /** The full-screen time row's width, for spacing its ruler; 0 until measured. */
  private fullscreenRowWidth = 0;
  private fullscreenResize: ResizeObserver | undefined;
  /** The full-screen picture's box, which clips the zoomed frame. */
  private fullscreenFrame: HTMLElement | undefined;
  /** Zoom and pan of the full-screen picture; see zoom.ts. */
  private zoom: ZoomView = NO_ZOOM;
  /** Pointers down on the full-screen picture, for panning and pinching. */
  private readonly pointers = new Map<number, { x: number; y: number }>();
  /** The pointers moved since going down: what ends is a drag, not a tap. */
  private pointerMoved = false;
  /** How far the pointers have moved since going down, in CSS pixels. */
  private pointerTravel = 0;
  /** A single tap waiting to see whether a second one makes it a double tap. */
  private tapTimer: number | undefined;
  /** What the picture shows now: the src of the layer last revealed. */
  private shownSrc: string | undefined;
  private daysCache?: { key: string; days: ArchiveDay[] };

  /** Not @state: derived from the playhead, never a reason to re-render. */
  private nightCache?: { key: string; bands: NightBand[] };

  private present: Uint8Array = new Uint8Array(0);
  /** Archived frames, fetched with the user's token; see FrameCache. */
  private readonly frames = new FrameCache(
    (path) => this.hass?.fetchWithAuth?.(path) ?? Promise.reject(new Error("No hass")),
  );
  /**
   * The smallest copies, in their own larger cache: they are what a drag
   * on the scrubber shows, and a day of them fits where a day of 4K frames
   * would not. Kept apart so fetching sharp frames never evicts them.
   */
  private readonly smallFrames = new FrameCache(
    (path) => this.hass?.fetchWithAuth?.(path) ?? Promise.reject(new Error("No hass")),
    SMALL_FRAME_CACHE_SIZE,
  );
  /** The stage's shape as width and height, for getCardSize(); see applyAspect(). */
  private stageAspect: [number, number] = [4, 3];
  /** Whether the scrubber thumb is moving; cleared once the drag settles. */
  private scrubbing = false;
  /** The window whose small copies were fetched ahead (`from-to`), so it is done once. */
  private warmedWindow: string | undefined;
  /** Bumped to stop a warm-up in flight: a new window, playback, or the card leaving. */
  private warmToken = 0;
  private ring = new PrefetchRing(prefetchDepth(1));
  /**
   * Furthest grid position already handed to the prefetch ring.
   *
   * Keeps the per-tick request count at roughly one instead of a whole
   * window. `prefetchWindow` detects a stale value itself, so nothing has
   * to reset this on a scrub or a jump.
   */
  private prefetchedThrough = -1;
  private useLayerA = true;
  private frameGeneration = 0;
  /**
   * Latest-wins gate over the frame swap.
   *
   * Both `<img>` layers are shared, so swaps must not overlap — but they
   * must not QUEUE either. Every swap paints wherever the playhead is
   * when it starts, so a request made while one is running is only ever a
   * request for the newest position, and the ones in between are already
   * obsolete. See coalesce.ts for what chaining them instead cost.
   */
  private readonly swaps = new Coalescer(() => this.performSwap());
  private gains: Float32Array = new Float32Array(0);
  private rulerCache: { key: string; days: DayTick[]; times: TimeTick[] }[] = [];
  private autoplayPending = true;

  @query("img.layer.a") private layerA?: HTMLImageElement;
  @query("img.layer.b") private layerB?: HTMLImageElement;
  private playToken: number | undefined;
  private playCounter = 0;
  private indexTimer: number | undefined;
  /** Trailing edge of the scrub throttle: fires once the drag settles. */
  private scrubSettle: number | undefined;
  private lastScrubAt = 0;
  private pendingPosition: number | undefined;
  /** Last position a swap actually painted, so repeats cost nothing. */
  private loadedPosition: number | undefined;
  /** The size of the frame on screen; see sizes.ts. */
  private shownWidth: Width | undefined;
  private resizeObserver?: ResizeObserver;
  private intersectionObserver?: IntersectionObserver;
  private visible = true;
  private onScreen = true;

  // --- config ------------------------------------------------------

  setConfig(config: WebcamTimelapseCardConfig): void {
    if (!config?.camera_entity) {
      throw new Error(localize("error.no_camera", this.hass?.locale?.language));
    }
    const camera = this.config?.camera_entity;
    this.config = normaliseConfig({
      ...config,
      // Drop malformed rows rather than crashing render on a hand-edited
      // YAML typo: one bad entry should cost that row, not the card.
      // Both blocks, or the left one is a hand-edit away from the crash
      // this exists to prevent.
      entities: (config.entities ?? []).filter((row) => row?.entity),
      entities_left: (config.entities_left ?? []).filter((row) => row?.entity),
    });
    this.speed = SPEEDS.includes(this.config.speed as never) ? this.config.speed : DEFAULT_SPEED;
    this.looping = readLoopChoice(this.config.camera_entity) ?? this.config.loop;
    if (this.config.camera_entity !== camera) {
      // Another camera (the editor can switch it) may share the frame size
      // of the last one; forget it, so its first frame sets the shape
      // again. Any other change keeps it: the frame on screen is not
      // loaded again, and the export panel needs its size.
      this.frameSize = null;
      this.applyAspect(readAspect(this.config.camera_entity));
    }
    // Size the ring for the speed the card actually starts at. Left at the
    // 1x default it held four slots while the window asked for sixteen, so
    // three quarters of every prefetch was dropped the moment it was
    // created, its decode thrown away.
    this.ring = new PrefetchRing(prefetchDepth(this.speed));
  }

  static getConfigElement(): LovelaceCardEditor {
    // The editor is eagerly imported at the top of this module. Without
    // that import this returns an unupgraded element and HA silently
    // falls back to YAML mode with no error anywhere.
    return document.createElement("webcam-timelapse-card-editor");
  }

  static getStubConfig(hass: HomeAssistant): Partial<WebcamTimelapseCardConfig> {
    const camera = Object.keys(hass.states).find(
      (id) => id.startsWith("camera.") && hass.entities?.[id]?.platform === "webcam_timelapse",
    );
    return { camera_entity: camera ?? "" };
  }

  getCardSize(): number {
    // Masonry balances its columns with this, and HA starts a card at
    // this many rows (capped at 8) when "Fit height to content" is turned
    // off. Measured in a 525 px column, 2026-11-01: a 4:3 stage (394 px)
    // plus the timeline (84 px) is 478 px, 50 px to the unit (the archive
    // timeline); the name row (a title, or show_name) adds one unit. The
    // stage takes the camera's shape, so its height is worked out from it.
    const [width, height] = this.stageAspect;
    const units = Math.ceil(((525 * height) / width + 84) / 50);
    return units + (this.config?.title || this.config?.show_name ? 1 : 0);
  }

  getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto", min_columns: 6, min_rows: 6 };
  }

  /**
   * Whether the sections cell has a set height. The user sets it by
   * dragging the row handle, which stores grid_options.rows over the
   * "auto" above; outside a sections cell (masonry, a stack, the picker)
   * the card takes its natural height.
   */
  private get _fixedHeight(): boolean {
    if (this.layout !== "grid") return false;
    const stored = (this.config?.grid_options as { rows?: unknown } | undefined)?.rows;
    return typeof (stored ?? this.getGridOptions().rows) === "number";
  }

  // --- lifecycle ---------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisibilityChange);
    this.intersectionObserver = new IntersectionObserver((entries) => {
      this.onScreen = entries.some((entry) => entry.isIntersecting);
      this.reconcilePlayback();
      // A card painted below the fold skipped its fetch-ahead; scrolled
      // into view, it starts it now.
      if (this.loadedPosition !== undefined) this.warmWindow();
    });
    this.intersectionObserver.observe(this);
    this.resizeObserver = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) this.trackWidth = width - CARD_INSET_PX;
    });
    this.resizeObserver.observe(this);
    // A dashboard view that is navigated away from and back re-attaches
    // the same element, with the panel still marked open.
    if (this.exportOpen) void this.subscribeExport();
    // The disconnect cleared the index timer, and willUpdate only fetches
    // into an empty index, so nothing else would start the poll again.
    if (this.hasUpdated && this.hass && this.config) void this.refreshIndex();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.intersectionObserver?.disconnect();
    this.resizeObserver?.disconnect();
    this.stopPlayback();
    if (this.indexTimer) window.clearTimeout(this.indexTimer);
    if (this.scrubSettle) window.clearTimeout(this.scrubSettle);
    this.ring.clear();
    // A drag cut short by leaving the page never reaches its settle; back
    // again, the picture must not stay at the motion size.
    this.scrubbing = false;
    this.warmToken++;
    this.warmedWindow = undefined;
    this.frames.clear();
    this.smallFrames.clear();
    this.unsubscribeExport();
    this.watching = false;
    this.closeFullscreen();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass && this.index === EMPTY_INDEX) {
      void this.refreshIndex();
      void this.refreshHistory();
    }
  }

  private onVisibilityChange = (): void => {
    this.visible = document.visibilityState === "visible";
    this.reconcilePlayback();
    if (this.visible) void this.refreshIndex();
    if (this.loadedPosition !== undefined) this.warmWindow();
  };

  /**
   * A 24/7 wall tablet must not decode frames nobody is looking at, so
   * playback is gated on the card being both on-screen and in a visible
   * tab. The user's intent (`playing`) is kept separate from whether it is
   * currently *running*, so scrolling away and back resumes rather than
   * silently cancelling.
   */
  private reconcilePlayback(): void {
    if (this.playing && this.visible && this.onScreen) this.startPlayback();
    else this.stopPlayback();
  }

  // --- data --------------------------------------------------------

  private async refreshIndex(): Promise<void> {
    if (!this.hass?.callWS || !this.config) return;

    try {
      // Addressed by entity_id, resolved to a config entry server-side.
      // The frontend's `hass.entities` is the DISPLAY registry: it carries
      // `platform` but not `config_entry_id`, so the card genuinely cannot
      // do this mapping itself.
      const index = await this.hass.callWS<FrameIndex>({
        type: WS_INDEX,
        entity_id: this.config.camera_entity,
      });
      const wasAtEnd = this.position >= this.index.count - 1;
      this.index = index;
      this.present = presenceBitmap(index);
      // Following the live edge is the default posture; a user who has
      // scrubbed back stays where they put the playhead.
      if (wasAtEnd || this.position >= index.count) {
        this.position = Math.max(0, index.count - 1);
      }
      // The layers only exist once the index says there is something to
      // show, so the first paint has to be kicked after this render.
      await this.updateComplete;
      // Autoplay rewinds to the first frame and paints it itself, so a
      // swap here as well would show the live edge for one frame before
      // jumping backwards.
      if (!this.startAutoplayIfRequested()) void this.swapInFrame();
      void this.refreshLuma();
      this.indexError = undefined;
    } catch (error) {
      // Distinguish "archive is empty" from "could not ask". Reporting a
      // failed lookup as "no frames yet" sends the user hunting for a
      // capture problem that does not exist.
      this.indexError = error instanceof Error ? error.message : "Could not load the timeline.";
    }

    // Only while connected: an answer that lands after removal would
    // otherwise start a poll nothing ever clears.
    if (this.isConnected) this.scheduleIndexRefresh();
  }

  /**
   * Fetch the luminance curve and precompute per-frame gains.
   *
   * Done once per index refresh rather than per frame: the gains only
   * change when the archive does, and computing them during playback
   * would put a sort inside the frame budget.
   */
  private async refreshLuma(): Promise<void> {
    const strength = this.config?.deflicker ?? DEFAULTS.deflicker;
    const radius = radiusForStrength(strength);
    if (!this.hass?.callWS || radius === 0 || !this.config) {
      this.gains = new Float32Array(0);
      return;
    }

    try {
      const result = await this.hass.callWS<{ luma: LumaSeries }>({
        type: WS_LUMA,
        entity_id: this.config.camera_entity,
      });
      this.gains = deflickerGains(result.luma, {
        ...DEFAULT_DEFLICKER,
        radius,
      });
    } catch {
      // No correction is a fine outcome — the frames are still right.
      this.gains = new Float32Array(0);
    }
    this.requestUpdate();
  }

  private async refreshHistory(): Promise<void> {
    const entities = overlayEntities(this.config);
    if (!this.hass || entities.length === 0) return;

    const timeAttributes: Record<string, string> = {};
    for (const row of entities) {
      if (row.time_attribute) timeAttributes[row.entity] = row.time_attribute;
    }

    // Half of a graph window sits behind the playhead, and the playhead
    // can be parked on the oldest frame in the archive. A row asking for
    // a window wider than the archive would otherwise get a graph that
    // truncates at the fetch boundary instead of filling.
    const graphHours = Math.max(
      this.config?.graph_hours ?? DEFAULTS.graph_hours,
      ...entities.map((row) => row.graph_hours ?? 0),
    );

    // Retention 0 has no age limit, so the archive's own age decides
    // how far back the readings have to reach.
    const spanDays =
      this.index.retention_days > 0
        ? this.index.retention_days
        : this.index.t0 === null
          ? 14
          : Math.ceil((Date.now() / 1000 - this.index.t0) / 86_400);

    this.history = await fetchOverlayHistory(
      this.hass,
      entities.map((row) => row.entity),
      {
        // Cover the whole archive so scrubbing to the oldest frame still
        // resolves a reading; +1 day of slack for the retention boundary.
        days: spanDays + 1 + Math.ceil(graphHours / 48),
        timeAttributes,
      },
    );
  }

  private scheduleIndexRefresh(): void {
    if (this.indexTimer) window.clearTimeout(this.indexTimer);
    // Align to the capture cadence plus jitter, so several open dashboards
    // do not all ask at the same instant.
    const delay = this.index.step * 1000 + Math.random() * 15000;
    this.indexTimer = window.setTimeout(() => void this.refreshIndex(), delay);
  }

  // --- playback ----------------------------------------------------

  /**
   * How far to jump and how long to wait, at the current speed.
   *
   * Read fresh on every tick rather than cached, so cycling the speed
   * button takes effect on the next frame instead of the next replay.
   */
  private get cadence(): PlaybackCadence {
    return playbackCadence(this.speed);
  }

  private get frameDelay(): number {
    return this.cadence.frameDelay;
  }

  private get fadeDuration(): number {
    return fadeDurationMs(this.speed, this.frameDelay, {
      playing: this.playing,
      reducedMotion: prefersReducedMotion(),
    });
  }

  /**
   * Playback loop.
   *
   * Awaits each frame's decode before scheduling the next, rather than
   * advancing on a bare timer. That gating is not a nicety: both layers
   * are shared, so an un-awaited loop starts the next `img.src` while the
   * previous `decode()` is still pending on the same element. Firefox
   * rejects a decode whose src changed underneath it, so every swap
   * failed and the scrubber advanced over a frozen picture; Chrome
   * happens to be more forgiving, which is why this only showed on one
   * browser.
   *
   * A token rather than a timer handle, because the loop can be suspended
   * at an await that no `clearTimeout` can reach.
   */
  private async runPlayback(token: number): Promise<void> {
    let advance = false;
    while (this.playToken === token && this.playing) {
      if (advance) {
        // Stride, not one: above the decode ceiling the only way to play
        // faster is to skip frames rather than paint them sooner.
        // Inside the window the scrubber covers: the chosen day on the
        // day timeline, the archive otherwise. With `loop` the window
        // starts again at its first frame; without, playback settles on
        // its last.
        const next = nextInWindow(
          this.present,
          this.position,
          this.cadence.stride,
          this.window,
          this.looping,
        );
        if (next === null) {
          this.playing = false;
          break;
        }
        this.position = next;
      }
      // The first pass renders wherever the playhead already is. Without
      // it, replaying from the start would skip frame one — and having
      // togglePlay paint it instead would start a swap the loop then
      // races on the same <img>.
      advance = true;

      const started = performance.now();
      await this.swapInFrame();
      this.prefetchAhead();
      if (this.playToken !== token) return;

      // Subtract the decode from the frame budget so playback keeps its
      // requested rate instead of drifting slower by however long each
      // image took.
      const remaining = this.frameDelay - (performance.now() - started);
      if (remaining > 0) {
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, remaining);
        });
      }
    }
  }

  private startPlayback(): void {
    if (this.playToken !== undefined) return;
    const token = ++this.playCounter;
    this.playToken = token;
    void this.runPlayback(token).finally(() => {
      if (this.playToken === token) this.playToken = undefined;
    });
  }

  private stopPlayback(): void {
    // Invalidating the token is what stops the loop; it checks after
    // every await.
    this.playToken = undefined;
  }

  /**
   * Honour `autoplay`, once, and only when it is safe to.
   *
   * Returns whether playback was actually started, so the caller can skip
   * the paint this would otherwise duplicate.
   *
   * Deferred until the index reports frames rather than run at connect
   * time: a freshly added camera has an empty archive, and flipping
   * `playing` with nothing to play would leave the button showing pause
   * over a still card.
   *
   * One-shot by design. The index refreshes on a timer, and re-evaluating
   * there would restart playback every few minutes on top of a user who
   * had deliberately paused. The flag clears as soon as frames exist,
   * whether or not autoplay was configured, so it can never fire later.
   *
   * prefers-reduced-motion overrides the config outright — a card that
   * begins animating on its own is exactly what that setting exists to
   * prevent, and the option's own help text promises this.
   */
  private startAutoplayIfRequested(): boolean {
    if (!this.autoplayPending || !hasFrames(this.index)) return false;
    this.autoplayPending = false;

    if (
      this.preview ||
      !shouldAutoplay({
        configured: this.config?.autoplay ?? DEFAULTS.autoplay,
        reducedMotion: prefersReducedMotion(),
        alreadyPlaying: this.playing,
      })
    ) {
      return false;
    }
    // Via togglePlay so autoplay inherits the rewind rule: the playhead
    // rests at the live edge, and there is nothing forward to advance
    // into, so starting there would stop on the first tick.
    this.togglePlay();
    return true;
  }

  private togglePlay = (): void => {
    // Pressing play on the last frame of the window (the newest frame, or
    // the end of a day on the day timeline) replays the window from its
    // first frame: the whole archive, or that one day. Sitting at the live
    // edge is the default resting position, so "play" there almost always
    // means "show me what happened", and there is nothing forward to
    // advance into.
    const { from, to } = this.window;
    const ends = windowEnds(this.present, from, to);
    if (!this.playing && ends !== null && (this.atLive || this.position >= ends.last)) {
      // Position only — the loop paints it on its first pass.
      this.position = ends.first;
    }
    this.playing = !this.playing;
    this.reconcilePlayback();
    // Stopped: the frame playback left on screen may be a smaller size,
    // and the fetch-ahead that playback stopped can carry on.
    this.refineShown();
    if (!this.playing) this.warmWindow();
  };

  /**
   * The repeat button. Remembered per camera in this browser, so a viewer
   * who turned it off on the kitchen tablet finds it off there tomorrow;
   * the card's `loop` option is only where it starts.
   */
  private toggleLoop = (): void => {
    this.looping = !this.looping;
    storeLoopChoice(this.config?.camera_entity ?? "", this.looping);
  };

  private renderLoopButton(): TemplateResult {
    return html`<ha-icon-button
      class="loop ${this.looping ? "on" : ""}"
      .label=${this.t(this.looping ? "controls.loop_off" : "controls.loop_on")}
      aria-pressed=${this.looping ? "true" : "false"}
      @click=${this.toggleLoop}
    >
      <ha-icon .icon=${this.looping ? "mdi:repeat" : "mdi:repeat-off"}></ha-icon>
    </ha-icon-button>`;
  }

  /**
   * The name above the picture: the card's title, else the camera's own
   * name unless `show_name` is off. One line, ellipsised, in one of three
   * sizes — compact by default, so it does not cost the picture a row of
   * large type on a phone.
   */
  private renderName(): TemplateResult | typeof nothing {
    const config = this.config;
    if (!config) return nothing;
    const fallback = config.show_name
      ? (this.hass?.states[config.camera_entity]?.attributes.friendly_name ?? config.camera_entity)
      : undefined;
    const text = config.title?.trim() || fallback;
    if (!text) return nothing;
    return html`<div class="name ${config.title_size}" title=${text}>${text}</div>`;
  }

  private cycleSpeed = (): void => {
    const next = SPEEDS[(SPEEDS.indexOf(this.speed as never) + 1) % SPEEDS.length];
    this.speed = next ?? 1;
    // A new ring drops the references holding the old prefetches alive, so
    // forget how far ahead we had reached and let the window refill at the
    // new stride rather than skipping frames nothing is keeping warm.
    this.ring = new PrefetchRing(prefetchDepth(this.speed));
    this.prefetchedThrough = -1;
  };

  private goTo(position: number): void {
    this.position = Math.min(Math.max(position, 0), Math.max(0, this.index.count - 1));
    void this.swapInFrame();
    this.prefetchAhead();
  }

  /**
   * Load the current frame into the hidden layer, then flip.
   *
   * Two `<img>` elements, never 2000: a decoded 1024x768 frame is ~3 MB,
   * so mounting one element per slot would be gigabytes on a tablet.
   * Decoding off-screen before flipping is what removes the white flash
   * you otherwise get between frames — `img.decode()` resolves only once
   * the bitmap is ready to paint.
   *
   * `generation` guards against a fast scrub: if the playhead moved on
   * while this decode was in flight, the result is stale and must not be
   * swapped in over a newer frame.
   */
  private swapInFrame(): Promise<void> {
    // Collapse into any swap already running rather than queueing behind
    // it. Both <img> layers are shared, so overlapping swaps write src on
    // an element that is mid-decode — which Firefox reports as a decode
    // failure and Chrome silently tolerates. Serialising removes that
    // class of bug; coalescing stops the serialisation turning a drag
    // into a hundred sequential fetches the picture has to crawl through.
    return this.swaps.request();
  }

  private async performSwap(): Promise<void> {
    // Snapshot the playhead this run is painting. A swap can await for
    // hundreds of milliseconds and the playhead is free to move while it
    // does, so every later decision — which sources, and what to record
    // as painted — has to name the same frame the URLs came from.
    const position = this.position;
    const candidates = this.frameSources(position);
    if (candidates.length === 0) return;

    const generation = ++this.frameGeneration;
    const incoming = this.useLayerA ? this.layerB : this.layerA;
    if (!incoming) return;

    /** A source that never finished loading, as opposed to one that 404'd. */
    let sawPending = false;

    // Try each source in turn. A decode rejects on a 404 (a pruned frame,
    // or a camera proxy that has nothing cached yet) — falling through to
    // the next candidate matters because the archived frame is reliably
    // on disk even when the live proxy is not yet warm. Giving up after
    // the first failure is what renders as an unexplained black card.
    for (const source of candidates) {
      // An archived frame needs the access token an <img> cannot send, so
      // it arrives as an object URL. The live proxy carries its own token.
      const url = source.archived ? await this.cacheFor(source.width).get(source.url) : source.url;
      // Not fetched: the same as a 404, so on to the next source.
      if (url === null) continue;
      // Resolved against the same base the browser will use, so it can be
      // compared with currentSrc rather than with the relative form.
      const requested = new URL(url, document.baseURI).href;
      incoming.src = url;
      try {
        await incoming.decode();
      } catch {
        // Swallowed on purpose. decode() rejects in cases where the frame
        // is fine — Firefox does it whenever src was reassigned during a
        // previous decode — so the element's own state decides, not this
        // rejection. What that state must NOT be trusted for is whether
        // the frame is the one we asked for; frameReadiness handles that.
      }

      let readiness = frameReadiness({
        currentSrc: incoming.currentSrc,
        requested,
        complete: incoming.complete,
        naturalWidth: incoming.naturalWidth,
      });

      // Still holding the previous frame: the load has not finished, so
      // there is nothing to reveal YET. Dropping it here is right during
      // playback — the next tick paints over it in a few tens of
      // milliseconds — but on the scrub and step paths there is no next
      // tick. The user asked for one specific frame, and giving up
      // silently leaves the previous picture on screen for good, under a
      // clock and a thumb that both say otherwise. So wait for the load
      // the browser is already running, then ask again.
      if (readiness === "pending" && !this.playing) {
        await this.awaitLoad(incoming);
        readiness = frameReadiness({
          currentSrc: incoming.currentSrc,
          requested,
          complete: incoming.complete,
          naturalWidth: incoming.naturalWidth,
        });
      }

      // The request finished and there is nothing there: a pruned frame or
      // a proxy with nothing cached. Fall through to the next source — the
      // archived frame is on disk even when the live proxy is not warm.
      if (readiness === "failed") continue;

      // Never arrived. Try the next source rather than stop here: a live
      // proxy that hangs is exactly the case the archived frame exists to
      // cover, and it is on disk by definition. Reassigning src aborts
      // the stalled request on the way past.
      if (readiness === "pending") {
        sawPending = true;
        continue;
      }

      // A newer frame was requested while this decode was in flight;
      // swapping now would show an older image over a newer one.
      if (generation !== this.frameGeneration) return;

      this.revealFrame(incoming, this.useLayerA ? this.layerA : this.layerB);
      this.useLayerA = !this.useLayerA;
      this.shownSrc = incoming.src;
      this.updateFullscreen();
      // The stored frame's size, which a copy on screen does not show.
      const stored = this.index.frame_size;
      if (stored) this.noteFrameSize(stored[0], stored[1]);
      else if (source.width === null) {
        this.noteFrameSize(incoming.naturalWidth, incoming.naturalHeight);
      }
      this.loadedPosition = position;
      this.shownWidth = source.width;
      this.frameError = undefined;
      this.requestUpdate();
      this.refineShown();
      this.warmWindow();
      return;
    }

    if (generation !== this.frameGeneration) return;

    // During playback a frame that will not load is a dropped frame, not
    // something to put a panel over the picture for. An archive with holes
    // at the start would otherwise strobe the error overlay on and off
    // against the last good frame. Stepping and scrubbing still report it:
    // there the user asked for one specific frame and deserves to know it
    // is missing.
    if (this.playing) return;

    // A source that is still loading is not a source that failed. Leave
    // the last good frame up and say nothing — an error panel over a
    // frame that is merely slow is worse than a moment of the previous
    // picture.
    if (sawPending) return;

    // Every source failed. Say so — a silently black stage gives the user
    // nothing to act on and looks identical to a camera that is simply
    // dark at night.
    this.frameError = candidates[0]?.url;
    this.requestUpdate();
  }

  /**
   * Wait for an `<img>` load to finish, one way or the other.
   *
   * `decode()` is not a reliable "it arrived" signal: it rejects whenever
   * src was reassigned during a previous decode, and Firefox does that
   * routinely on shared layers. The load events are, so this listens for
   * them directly and lets the caller re-read the element afterwards.
   *
   * Capped, because a source that never answers must not wedge the swap
   * queue — the coalescer only runs one swap at a time, so an unbounded
   * wait here would freeze every later frame too. Resolves rather than
   * rejects on timeout: `frameReadiness` decides what the element holds,
   * not this.
   */
  private awaitLoad(image: HTMLImageElement): Promise<void> {
    return new Promise<void>((resolve) => {
      let timer: number | undefined;
      const finish = (): void => {
        if (timer !== undefined) window.clearTimeout(timer);
        image.removeEventListener("load", finish);
        image.removeEventListener("error", finish);
        resolve();
      };
      image.addEventListener("load", finish);
      image.addEventListener("error", finish);
      timer = window.setTimeout(finish, FRAME_SETTLE_MS);
    });
  }

  /**
   * Bring the decoded frame on screen over the one already there.
   *
   * The outgoing layer is pinned opaque and pushed underneath; only the
   * incoming layer animates, from transparent to opaque, on top. The
   * two therefore always composite to a full-coverage image and the
   * stage background never shows through. See the .layer comment in
   * card-styles.ts for why the obvious symmetric version pulses black.
   *
   * Leaving the outgoing layer at opacity 1 afterwards is intentional:
   * it is hidden beneath an opaque layer, and it becomes the next
   * incoming layer, which resets it. Nothing to clean up.
   */
  private revealFrame(incoming: HTMLImageElement, outgoing: HTMLImageElement | undefined): void {
    const duration = this.fadeDuration;

    if (outgoing) {
      outgoing.style.transition = "none";
      outgoing.style.opacity = "1";
      outgoing.style.zIndex = "1";
    }
    incoming.style.zIndex = "2";

    if (duration === 0) {
      incoming.style.transition = "none";
      incoming.style.opacity = "1";
      return;
    }

    incoming.style.transition = "none";
    incoming.style.opacity = "0";
    // Commit the 0 before animating. Without a forced reflow the browser
    // coalesces both writes into one style recalculation, sees only the
    // final value, and runs no transition at all.
    void incoming.offsetWidth;
    // Linear, not ease-in-out: with an opaque backdrop the opacity IS the
    // blend ratio between two images, and easing it makes the midpoint
    // linger on a half-and-half double exposure.
    incoming.style.transition = `opacity ${duration}ms linear`;
    incoming.style.opacity = "1";
  }

  /**
   * Image sources for the current playhead, best first.
   *
   * At the live edge the camera's own proxy is preferred: it is
   * authenticated, same-origin and token-rotated, so the browser never
   * talks to the third-party camera host. The archived frame is always
   * included as a fallback because it is the source this card actually
   * guarantees — it is on disk by definition.
   */
  private frameSources(position: number): FrameSource[] {
    const sources: FrameSource[] = [];
    const live = safeImageUri(
      this.hass?.states[this.config!.camera_entity]?.attributes.entity_picture as
        | string
        | undefined,
    );
    if (position >= this.index.count - 1 && live) {
      sources.push({ url: live, archived: false, width: null });
    }
    const archived = urlAt(this.index, position);
    if (archived) {
      // The sharpest size already here, up to what the picture needs; the
      // smallest when none is, because it arrives quickest. refineShown
      // swaps in the sharper one once it has arrived.
      const width = widthToShow(
        this.index.sizes ?? [],
        this.frameWidth,
        (candidate) => this.cacheFor(candidate).has(sizedUrl(archived, candidate)),
        (candidate) => this.cacheFor(candidate).requested(sizedUrl(archived, candidate)),
      );
      sources.push({ url: sizedUrl(archived, width), archived: true, width });
      // The frame as stored, when its copy cannot be had (a full disk the
      // server could not write it to): a slower frame beats a missing one.
      if (width !== null) sources.push({ url: archived, archived: true, width: null });
    }
    return sources;
  }

  /**
   * The size the picture should end up at: what fits it on screen,
   * smaller during fast playback, the frame as stored in full screen.
   */
  private get frameWidth(): Width {
    return targetWidth({
      sizes: this.index.sizes ?? [],
      cssPixels: this.pictureCssWidth,
      pixelRatio: window.devicePixelRatio || 1,
      playing: this.playing,
      speed: this.speed,
      fullscreen: this.showingFullscreen,
      scrubbing: this.scrubbing,
    });
  }

  /**
   * How wide the picture is on screen in CSS pixels. In the card it spans
   * the card (trackWidth is the card less its padding); full screen, it
   * is the picture box's width or its height times the frame's shape,
   * whichever limit `contain` hits first, times the zoom.
   */
  private get pictureCssWidth(): number {
    if (!this.showingFullscreen) return this.trackWidth + CARD_INSET_PX;
    const [width, height] = this.frameSize ?? [16, 9];
    const box = this.fullscreenFrame?.getBoundingClientRect();
    const boxWidth = box?.width || window.innerWidth;
    const boxHeight = box?.height || window.innerHeight;
    return Math.min(boxWidth, (boxHeight * width) / height) * this.zoom.scale;
  }

  /** The smallest copies have a cache of their own; every other size shares one. */
  private cacheFor(width: Width): FrameCache {
    return width !== null && width === this.warmWidth ? this.smallFrames : this.frames;
  }

  /**
   * The size fetched ahead: the smallest copy, full screen too. It is made
   * at capture; a larger one is made on the first request, so fetching a
   * day of them ahead would have the server make, and keep, a day of them.
   * A drag full screen shows the small copy until the larger one is here.
   */
  private get warmWidth(): Width {
    return this.index.sizes?.[0] ?? null;
  }

  /** Whether the frame is shown full screen, where it is sharpened up to the frame as stored. */
  private get showingFullscreen(): boolean {
    return this.fullscreenLayer !== undefined;
  }

  /**
   * Swap the frame on screen for a sharper size once that has arrived,
   * while the picture holds still. During playback the next frame comes
   * along anyway, at the size playback asks for.
   */
  private refineShown(): void {
    const position = this.loadedPosition;
    const target = this.frameWidth;
    if (
      position === undefined ||
      this.playing ||
      this.shownWidth === undefined ||
      rank(this.shownWidth) >= rank(target)
    ) {
      return;
    }
    void this.refine(position, target);
  }

  private async refine(position: number, width: Width): Promise<void> {
    const archived = urlAt(this.index, position);
    if (!archived) return;
    const src = await this.cacheFor(width).get(sizedUrl(archived, width));
    if (src === null || this.position !== position || this.playing) return;
    // Decoded off screen first, so the swap that follows only paints it:
    // the sharper frame fades in over the softer one, never over a blank.
    const image = new Image();
    image.src = src;
    await image.decode().catch(() => undefined);
    if (this.position !== position || this.playing) return;
    void this.swapInFrame();
  }

  /**
   * While the picture holds still, fetch the small copies of the window
   * on screen (the day, with the day timeline), nearest the playhead
   * first, two at a time. A first drag then shows frames already here
   * instead of waiting on the server for each step: measured on a Home
   * Assistant Yellow, an uncached frame took up to three seconds. Once
   * per window; playback, a drag, a hidden tab or the card scrolling away
   * stops it, and it picks up again the next time a frame is painted.
   */
  private warmWindow(): void {
    const small = this.warmWidth;
    if (
      small === null ||
      this.playing ||
      this.scrubbing ||
      !this.visible ||
      !this.onScreen ||
      savingData()
    ) {
      return;
    }
    const { from, to } = this.window;
    const key = `${from}-${to}@${small}`;
    if (this.warmedWindow === key) return;
    this.warmedWindow = key;
    const token = ++this.warmToken;
    const index = this.index;
    const order = warmOrder(from, to, this.position, (position) => this.present[position] !== 0);
    const idle = (): boolean =>
      token === this.warmToken &&
      this.index === index &&
      !this.playing &&
      !this.scrubbing &&
      this.visible &&
      this.onScreen;
    let next = 0;
    const worker = async (): Promise<void> => {
      while (next < order.length && idle()) {
        const url = urlAt(index, order[next++]!);
        if (url) await this.smallFrames.get(sizedUrl(url, small));
      }
    };
    void Promise.all([worker(), worker()]).then(() => {
      // Stopped early: let the next painted frame start it again.
      if (next < order.length && this.warmedWindow === key && token === this.warmToken) {
        this.warmedWindow = undefined;
      }
    });
  }

  private prefetchAhead(): void {
    // Walk in strides, so the window holds the frames playback will
    // actually paint. Stepping one at a time would spend the whole
    // budget on frames the stride skips — at 64x, three quarters of it.
    const targets = prefetchWindow(
      this.present,
      this.position,
      prefetchDepth(this.speed),
      this.cadence.stride,
      this.prefetchedThrough,
    );
    // At the size playback shows, so the frames it reaches are the ones
    // already fetched.
    const width = this.frameWidth;
    for (const target of targets) {
      const url = urlAt(this.index, target);
      if (url) {
        void this.cacheFor(width)
          .get(sizedUrl(url, width))
          .then((src) => {
            if (src) this.ring.prefetch(src);
          });
      }
      // Advance even when the URL could not be built, so a frame that
      // cannot be addressed is not retried on every tick forever.
      this.prefetchedThrough = target;
    }
  }

  /**
   * Scrub handler.
   *
   * The readout, stamp and thumb update immediately — they are all cheap
   * reads from in-memory arrays. Only the image load is throttled, and
   * that is the whole point: dragging across a fortnight otherwise fires
   * a couple of thousand prefetch requests and locks up a low-end tablet.
   *
   * Leading AND trailing. The leading edge is what makes the picture
   * follow the thumb instead of waiting for it to stop; the trailing one
   * is what guarantees the position the thumb actually SETTLES on gets
   * loaded. Leading-only looks fine in a slow drag — every move is its own
   * quiet window — and fails exactly when the user flicks the slider: the
   * whole flick lands inside one window, every move after the first is
   * discarded, and the card keeps showing the frame from wherever the
   * flick began. `change` used to be the only thing rescuing that, which
   * left the correctness of the picture resting on an event the throttle
   * knows nothing about.
   */
  private onScrub = (event: Event): void => {
    this.scrubTo(Number((event.target as HTMLInputElement).value));
  };

  /**
   * Move the playhead the way a drag does: the thumb follows at once,
   * the picture at most every SCRUB_QUIET_MS and once more when it stops.
   * Shared by the scrubber and the export range handles, which show the
   * frame they are being dragged to.
   */
  private scrubTo(position: number): void {
    this.position = position;
    this.pendingPosition = position;
    this.scrubbing = true;

    const now = performance.now();
    if (now - this.lastScrubAt >= SCRUB_QUIET_MS) {
      this.lastScrubAt = now;
      this.loadPendingPosition();
    }

    // Re-armed on every move, so it fires SCRUB_QUIET_MS after the LAST
    // one — the moment the drag settles — rather than mid-flick.
    if (this.scrubSettle) window.clearTimeout(this.scrubSettle);
    this.scrubSettle = window.setTimeout(() => {
      this.scrubSettle = undefined;
      this.settleScrub();
    }, SCRUB_QUIET_MS);
  }

  /**
   * Load whatever position the thumb is on now, skipping a repeat.
   *
   * `loadedPosition` is what the swap last actually PAINTED, not what was
   * last requested — so the leading and trailing edges of one flick
   * collapse into a single load, while a scrub back to a position that
   * some earlier navigation had visited still reloads. Keyed off the
   * request instead, a step or a playback run would leave a stale marker
   * behind and swallow a legitimate scrub to that same frame.
   */
  private loadPendingPosition(): void {
    const position = this.pendingPosition;
    if (position === undefined || position === this.loadedPosition) return;
    this.goTo(position);
  }

  private onScrubCommit = (event: Event): void => {
    // Belt and braces: `change` also fires for a keyboard step or a click
    // on the track, where there may never be a second `input` to settle.
    if (this.scrubSettle) window.clearTimeout(this.scrubSettle);
    this.scrubSettle = undefined;
    this.pendingPosition = Number((event.target as HTMLInputElement).value);
    this.settleScrub();
  };

  /**
   * The drag has stopped: show the frame under the thumb, and sharpen it.
   * The frame may already be up at the small size, which the load skips as
   * a repeat, so the sharpening is asked for here as well.
   */
  private settleScrub(): void {
    this.scrubbing = false;
    this.loadPendingPosition();
    this.refineShown();
  }

  private jumpToNow = (): void => {
    this.playing = false;
    this.stopPlayback();
    this.goTo(this.index.count - 1);
  };

  private stepBy(delta: 1 | -1): void {
    const next = nextPresent(this.present, this.position + delta, delta);
    if (next !== null) this.goTo(next);
  }

  // --- video export ------------------------------------------------

  /** The range the panel is showing: the chosen one, or the whole archive. */
  private get exportSelection(): ExportRange | null {
    const full = fullRange(this.index);
    if (full === null) return null;
    return this.exportRange === null ? full : clampRange(this.exportRange, this.index.count);
  }

  private get exportRunning(): boolean {
    return this.exportStatus?.state === "running";
  }

  /** The overlay sizes of the format chosen. */
  private get exportSize(): { timestamp: number; readings: number } {
    return this.exportSizes[this.exportAspect];
  }

  private setExportSize(key: "timestamp" | "readings", value: number): void {
    this.exportSizes = {
      ...this.exportSizes,
      [this.exportAspect]: { ...this.exportSize, [key]: value },
    };
  }

  /** Remember the frame's size when it changes; most frames repeat it. */
  private noteFrameSize(width: number, height: number): void {
    if (width <= 0 || height <= 0) return;
    if (this.frameSize?.[0] === width && this.frameSize[1] === height) return;
    this.frameSize = [width, height];
    // The stage takes the frame's own shape, so a 16:9 camera fills the
    // card instead of sitting between black bars in a 4:3 box.
    const aspect = aspectOf(width, height);
    this.applyAspect(aspect);
    if (this.config) storeAspect(this.config.camera_entity, aspect);
  }

  /**
   * Set the stage's shape, or go back to the stylesheet's 4:3. Inline on
   * the host, the element `--wtl-aspect` is defined on, so it replaces
   * the stylesheet's value for this card only.
   */
  private applyAspect(aspect: string | undefined): void {
    if (aspect) this.style.setProperty("--wtl-aspect", aspect);
    else this.style.removeProperty("--wtl-aspect");
    const [width, height] = (aspect ?? "4 / 3").split(" / ").map(Number);
    this.stageAspect = [width || 4, height || 3];
  }

  /** Which way the crop slides, or null when the chosen format cuts nothing. */
  private get exportCropAxis(): "x" | "y" | null {
    return this.frameSize ? cropAxis(this.frameSize, this.exportAspect) : null;
  }

  private onHandleDown(event: PointerEvent, kind: "start" | "end"): void {
    const track = (event.currentTarget as HTMLElement).parentElement;
    if (!track || this.exportRunning) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    // Nothing changes on the press itself (WCAG 2.5.2): the range moves
    // only once the pointer does, and a cancelled drag puts it back.
    this.exportDrag = {
      kind,
      track: track.getBoundingClientRect(),
      before: this.exportRange,
      position: this.position,
    };
  }

  /**
   * Drag a range end along the scrubber. The playhead goes with it, so the
   * picture shows the frame the video would open or close on — the same
   * reason the range is otherwise set by marking the playhead.
   */
  private onHandleMove = (event: PointerEvent): void => {
    const drag = this.exportDrag;
    const range = this.exportSelection;
    if (!drag || drag.kind === "crop" || range === null || drag.track.width <= 0) return;
    const { from, to } = this.window;
    const share = Math.min(1, Math.max(0, (event.clientX - drag.track.left) / drag.track.width));
    const position = from + Math.round(share * (to - from));
    this.exportRange =
      drag.kind === "start"
        ? withStart(range, position, this.index.count)
        : withEnd(range, position, this.index.count);
    this.scrubTo(position);
  };

  private onCropDown = (event: PointerEvent): void => {
    const axis = this.exportCropAxis;
    const frame = (event.currentTarget as HTMLElement).parentElement;
    if (!axis || !frame || !this.frameSize) return;
    event.preventDefault();
    event.stopPropagation();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    const rect = frame.getBoundingClientRect();
    const kept = cropWindow(this.frameSize, this.exportAspect, this.exportCrop);
    // How far the window can move, in screen pixels: the frame's extent
    // less the window's own along the axis it slides on.
    const travel =
      axis === "x" ? rect.width * (1 - kept.width / 100) : rect.height * (1 - kept.height / 100);
    this.exportDrag = {
      kind: "crop",
      from: axis === "x" ? event.clientX : event.clientY,
      crop: this.exportCrop,
      travel,
      axis,
    };
  };

  private onCropMove = (event: PointerEvent): void => {
    const drag = this.exportDrag;
    if (!drag || drag.kind !== "crop" || drag.travel <= 0) return;
    const moved = (drag.axis === "x" ? event.clientX : event.clientY) - drag.from;
    this.exportCrop = Math.min(
      100,
      Math.max(0, Math.round(drag.crop + (moved / drag.travel) * 100)),
    );
  };

  private endExportDrag = (event: PointerEvent): void => {
    const drag = this.exportDrag;
    this.exportDrag = undefined;
    if (!drag) return;
    if (event.type === "pointercancel") {
      if (drag.kind === "crop") this.exportCrop = drag.crop;
      else {
        this.exportRange = drag.before;
        this.scrubTo(drag.position);
      }
    }
    if (drag.kind !== "crop") this.loadPendingPosition();
  };

  private toggleExport = (): void => {
    this.exportOpen = !this.exportOpen;
    this.exportError = undefined;
    this.watching = false;
    if (this.exportOpen) void this.subscribeExport();
    else this.unsubscribeExport();
  };

  /**
   * Follow this camera's export status for as long as the panel is open.
   *
   * Subscribed on open rather than when an export starts, so a panel
   * opened on a second device — or reopened after the dashboard was
   * closed mid-encode — shows the export that is already running, or the
   * link to the one that finished, instead of an idle form.
   */
  private async subscribeExport(): Promise<void> {
    this.unsubscribeExport();
    const connection = this.hass?.connection;
    if (!connection || !this.config) return;

    const generation = ++this.exportSubscription;
    try {
      const unsubscribe = await connection.subscribeMessage<ExportStatus>(
        (status) => {
          if (generation === this.exportSubscription) this.onExportStatus(status);
        },
        { type: WS_EXPORT_SUBSCRIBE, entity_id: this.config.camera_entity },
      );
      // The panel was closed, or reopened, while this was in flight.
      if (generation !== this.exportSubscription) {
        void unsubscribe();
        return;
      }
      this.exportUnsubscribe = unsubscribe;
    } catch (error) {
      if (generation === this.exportSubscription) {
        this.exportError = this.exportErrorKey(error);
      }
    }
  }

  private unsubscribeExport(): void {
    this.exportSubscription++;
    const unsubscribe = this.exportUnsubscribe;
    this.exportUnsubscribe = undefined;
    // Rejects if the socket has already gone, which is the same outcome.
    if (unsubscribe) void Promise.resolve(unsubscribe()).catch(() => undefined);
  }

  private onExportStatus(status: ExportStatus): void {
    this.exportStatus = status;
    if (status.state !== "done" || !status.result) {
      this.exportUrl = undefined;
      this.exportUrlFor = undefined;
      this.watching = false;
      return;
    }
    void this.resolveExportUrl(status.result.media_content_id);
  }

  /**
   * Turn the finished video's media id into a link the browser can open.
   *
   * Media files are served behind authentication, so the id has to be
   * exchanged for a short-lived signed URL. Failing to get one is not an
   * error worth showing: the video exists either way, and the panel says
   * where it was saved.
   */
  private async resolveExportUrl(mediaContentId: string): Promise<void> {
    if (this.exportUrlFor === mediaContentId || !this.hass?.callWS) return;
    this.exportUrlFor = mediaContentId;
    this.exportUrl = undefined;
    try {
      const resolved = await this.hass.callWS<{ url: string }>({
        type: WS_RESOLVE_MEDIA,
        media_content_id: mediaContentId,
      });
      if (this.exportUrlFor !== mediaContentId) return;
      this.exportUrl = this.hass.hassUrl?.(resolved.url) ?? resolved.url;
    } catch {
      // No media browser on this install; the saved-as line still applies.
    }
  }

  /**
   * Play the finished video over the stage. The card's own playback
   * stops: two moving pictures at once is one too many, and on a wall
   * tablet the hidden one would still cost its frame swaps.
   */
  private openPlayer = (): void => {
    this.playing = false;
    this.stopPlayback();
    this.watching = true;
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>(".player-close")?.focus(),
    );
  };

  /** Back to the frames, with focus where the video was opened from. */
  private closePlayer = (): void => {
    this.watching = false;
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>(".export-watch")?.focus(),
    );
  };

  private onPlayerKey = (event: KeyboardEvent): void => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    this.closePlayer();
  };

  private renderPlayer(): TemplateResult | typeof nothing {
    if (!this.watching || !this.exportUrl) return nothing;
    const label = this.t("export.player");
    return html`<div class="player" role="group" aria-label=${label} @keydown=${this.onPlayerKey}>
      <video
        src=${this.exportUrl}
        controls
        autoplay
        playsinline
      ></video>
      <ha-icon-button
        class="player-close"
        .label=${this.t("export.close_video")}
        @click=${this.closePlayer}
      >
        <ha-icon icon="mdi:close"></ha-icon>
      </ha-icon-button>
    </div>`;
  }

  /**
   * Follow a link to another Home Assistant panel without reloading.
   *
   * A plain href would load the whole frontend again. This is what HA's
   * own `navigate()` does: push the path and tell the app it moved. A
   * click with a modifier key, or any button but the first, is left to
   * the browser, so opening the link in a new tab still works.
   */
  private navigateInApp = (event: MouseEvent): void => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const href = (event.currentTarget as HTMLAnchorElement).getAttribute("href");
    if (!href) return;
    event.preventDefault();
    history.pushState(null, "", href);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  };

  /** A stable string key for a refused WebSocket command. */
  private exportErrorKey(error: unknown): string {
    const code =
      typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    return code || "unknown";
  }

  /**
   * What a CSS colour comes out as, asked of the browser.
   *
   * A row's colour can be anything CSS accepts, including a theme
   * variable, and the integration has no stylesheet to resolve one
   * against. The probe sits inside this card's shadow root so that the
   * card's own custom properties — the accent above all — are in scope.
   */
  private resolveColor = (value: string): string => {
    const probe = document.createElement("span");
    probe.style.display = "none";
    probe.style.color = value;
    this.renderRoot.appendChild(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return computed || value;
  };

  private startExport = async (): Promise<void> => {
    const range = this.exportSelection;
    if (!this.hass?.callWS || !this.config || range === null) return;

    const request = exportRequest(
      this.config,
      this.index,
      range,
      {
        fps: this.exportFps,
        timestamp: this.exportStamp,
        timestampSize: this.exportSize.timestamp,
        readings: this.exportReadings,
        readingsSize: this.exportSize.readings,
        positions: this.exportPositions,
        aspect: this.exportAspect,
        cropPosition: this.exportCrop,
        every: this.exportEvery,
      },
      this.language,
      this.resolveColor,
    );
    if (request === null) return;

    this.exportError = undefined;
    try {
      // The status subscription carries everything from here on; the
      // reply only matters for the first paint of the progress bar.
      this.exportStatus = await this.hass.callWS<ExportStatus>({
        type: WS_EXPORT_START,
        ...request,
      });
    } catch (error) {
      this.exportError = this.exportErrorKey(error);
    }
  };

  private cancelExport = async (): Promise<void> => {
    if (!this.hass?.callWS || !this.config) return;
    try {
      await this.hass.callWS({
        type: WS_EXPORT_CANCEL,
        entity_id: this.config.camera_entity,
      });
    } catch (error) {
      this.exportError = this.exportErrorKey(error);
    }
  };

  private markExportStart = (): void => {
    const range = this.exportSelection;
    if (range) this.exportRange = withStart(range, this.position, this.index.count);
  };

  private markExportEnd = (): void => {
    const range = this.exportSelection;
    if (range) this.exportRange = withEnd(range, this.position, this.index.count);
  };

  /** `hours` back from the newest frame; null selects the whole archive. */
  private presetExport(hours: number | null): void {
    this.exportRange = hours === null ? null : lastHours(this.index, hours);
  }

  /** An export error in the viewer's language, or the server's own words. */
  private exportErrorText(key: string, fallback?: string | null): string {
    const translated = this.t(`export.error.${key}`);
    // localize() hands the key back when it has no entry for it.
    if (!translated.startsWith("export.error.")) return translated;
    return fallback || this.t("export.error.unknown");
  }

  // --- render ------------------------------------------------------

  private get timeZone(): string {
    return this.hass?.config?.time_zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  private get language(): string {
    return this.hass?.locale?.language ?? this.hass?.language ?? "en";
  }

  /**
   * Translate shortcut.
   *
   * Keyed off `hass.locale.language`, which is reactive — reading
   * localStorage directly (HA's pre-2024 source) would leave the card in
   * the old language until a reload.
   */
  private t(key: string, replace?: string): string {
    return replace === undefined
      ? localize(key, this.language)
      : localize(key, this.language, "{v}", replace);
  }

  private get atLive(): boolean {
    return this.position >= this.index.count - 1;
  }

  /** The archive in local days, recomputed only when the index changes. */
  private get days(): ArchiveDay[] {
    const key = [
      this.index.t0,
      this.index.count,
      this.index.step,
      JSON.stringify(this.index.gaps),
      this.timeZone,
    ].join("|");
    if (this.daysCache?.key !== key) {
      this.daysCache = { key, days: archiveDays(this.index, this.present, this.timeZone) };
    }
    return this.daysCache.days;
  }

  /**
   * The stretch of the grid the scrubber covers and playback stays in:
   * the day the playhead is on with the day timeline, the whole archive
   * without. Derived from the playhead rather than stored, so every way
   * of moving it — scrub, step, "now", the index following the live edge
   * — takes the day along without a second piece of state to keep in step.
   */
  private get window(): { from: number; to: number } {
    const whole = { from: 0, to: Math.max(0, this.index.count - 1) };
    if (!this.config?.day_timeline) return whole;
    const day = this.days[dayAt(this.days, this.position)];
    return day ? { from: day.from, to: day.to } : whole;
  }

  /** Page to the previous or next day with frames, at the same clock time. */
  private shiftDay(direction: 1 | -1): void {
    const days = this.days;
    const target = dayWithFrames(days, dayAt(days, this.position) + direction, direction);
    if (target < 0) return;
    this.moveToDay(days[target]!);
  }

  /** The date picker: that day, or the next one the archive has frames for. */
  private onPickDate = (event: Event): void => {
    const date = (event.target as HTMLInputElement).value;
    if (!date) return;
    const target = dayForDate(this.days, date);
    if (target >= 0) this.moveToDay(this.days[target]!);
  };

  private moveToDay(day: ArchiveDay): void {
    this.goTo(sameTimeOn(this.index, this.present, day, this.position, this.timeZone));
  }

  // --- full screen -------------------------------------------------

  /**
   * Show the picture over the whole page, with the card's time row under
   * it: step back, play or pause, step on, the scrubber and the clock. The
   * wheel, a pinch, + and - zoom; a drag pans; a double tap toggles zoom;
   * 0 shows the whole picture. A tap on the unzoomed picture or around it,
   * the close button, Escape or Enter closes it; Space plays or pauses;
   * the arrow keys step.
   *
   * The frame on screen is shown, not the live image, so a viewer who
   * scrubbed to yesterday noon gets yesterday noon, larger. It keeps
   * following the playhead while open: playback, the arrow keys and the
   * index refresh all paint through it.
   */
  private openFullscreen(): void {
    if (this.fullscreenLayer || !this.shownSrc) return;
    const layer = document.createElement("div");
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
    layer.setAttribute("aria-label", this.t("actions.show_fullscreen"));
    layer.tabIndex = -1;
    Object.assign(layer.style, {
      position: "fixed",
      inset: "0",
      zIndex: "9999",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "rgba(0, 0, 0, 0.92)",
      cursor: "zoom-out",
      // The layer holds focus only to take the keys; Tab never lands on
      // it. Without this, the first key press drew the browser's ring
      // around the whole screen. The controls show their own.
      outline: "none",
      // 100dvh, not 100vh: on phones 100vh is the viewport with the
      // browser's toolbars hidden, which pushes the time row under them.
      height: "100dvh",
      boxSizing: "border-box",
      padding:
        "env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) " +
        "env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px)",
    });
    // A fixed box the frame is fitted into, never the frame's own size:
    // a smaller copy is scaled up and a larger one down, so the picture
    // does not change size as it sharpens. The box clips the zoomed frame
    // and takes the wheel and the pointers itself (touch-action: none),
    // so a pinch zooms the picture rather than the page.
    const frame = document.createElement("div");
    Object.assign(frame.style, {
      // Whatever the caption and the time row leave: a fixed box for the
      // layout, whatever the frame's own size.
      width: "100%",
      flex: "1 1 0",
      minHeight: "0",
      overflow: "hidden",
      touchAction: "none",
      cursor: "zoom-in",
    });
    const image = document.createElement("img");
    image.alt = "";
    image.draggable = false;
    Object.assign(image.style, {
      width: "100%",
      height: "100%",
      objectFit: "contain",
      transformOrigin: "0 0",
    });
    frame.append(image);
    frame.addEventListener("wheel", this.onZoomWheel, { passive: false });
    frame.addEventListener("pointerdown", this.onZoomPointerDown);
    frame.addEventListener("pointermove", this.onZoomPointerMove);
    frame.addEventListener("pointerup", this.onZoomPointerUp);
    frame.addEventListener("pointercancel", this.onZoomPointerUp);
    frame.addEventListener("click", this.onZoomTap);
    const styles = (this.constructor as typeof WebcamTimelapseCard).elementStyles;
    // Escape is not on a phone: a button to close, which also works zoomed.
    // The card's own close button, as on the video player, in a shadow
    // root with the card's styles like the time row below. Sized here,
    // because the card's :host rule makes it a size container, which
    // would collapse a box that sized itself to the button.
    const close = document.createElement("div");
    close.dataset.wtl = "close";
    adoptStyles(close.attachShadow({ mode: "open" }), styles);
    Object.assign(close.style, {
      position: "absolute",
      top: "calc(var(--ha-space-2, 8px) + env(safe-area-inset-top, 0px))",
      right: "calc(var(--ha-space-2, 8px) + env(safe-area-inset-right, 0px))",
      width: "44px",
      height: "44px",
    });
    render(
      html`<ha-icon-button
        class="fullscreen-close"
        .label=${this.t("actions.close_fullscreen")}
        @click=${(event: Event) => {
          event.stopPropagation();
          this.closeFullscreen();
        }}
      >
        <ha-icon icon="mdi:close"></ha-icon>
      </ha-icon-button>`,
      close.shadowRoot!,
      { host: this },
    );
    const caption = document.createElement("div");
    caption.dataset.wtl = "caption";
    Object.assign(caption.style, {
      flex: "none",
      color: "#fff",
      font: "var(--ha-font-size-m, 14px) var(--ha-font-family-body, sans-serif)",
      // The time changes on every frame of playback: even figures keep
      // the centred line from shaking.
      fontVariantNumeric: "tabular-nums",
      padding: "var(--ha-space-2, 8px)",
    });
    // The time row is the card's own template, rendered into a shadow root
    // that adopts the card's styles: the same controls, the same handlers,
    // kept current by updated(). On the card's surface colour, so it reads
    // on the dark backdrop in either theme.
    const controls = document.createElement("div");
    controls.dataset.wtl = "controls";
    adoptStyles(controls.attachShadow({ mode: "open" }), styles);
    Object.assign(controls.style, {
      width: "min(calc(100% - 16px), 960px)",
      boxSizing: "border-box",
      padding: "var(--ha-space-1, 4px) var(--ha-space-2, 8px)",
      marginBottom: "var(--ha-space-2, 8px)",
      flex: "none",
      borderRadius: "var(--ha-card-border-radius, 12px)",
      background: "var(--card-background-color, #fff)",
      cursor: "default",
    });
    // Using the controls must not close the layer.
    controls.addEventListener("click", (event) => event.stopPropagation());
    layer.append(frame, caption, controls, close);
    layer.addEventListener("click", this.closeFullscreen);
    layer.addEventListener("keydown", this.onFullscreenKey);
    // The wheel over the caption or the row must not scroll the dashboard
    // behind the modal layer.
    layer.addEventListener("wheel", (event) => event.preventDefault(), { passive: false });
    document.body.append(layer);
    this.fullscreenLayer = layer;
    this.fullscreenControls = controls;
    this.fullscreenFrame = frame;
    this.zoom = NO_ZOOM;
    this.fullscreenResize = new ResizeObserver((entries) => {
      const width = Math.round(entries[0]?.contentRect.width ?? 0);
      if (width === this.fullscreenRowWidth) return;
      this.fullscreenRowWidth = width;
      this.renderFullscreenControls();
    });
    this.fullscreenResize.observe(controls);
    // Full screen is worth the frame as stored; it replaces the copy on
    // screen once it has arrived, as the picture's own sharpening does.
    this.refineShown();
    // And the day's small copies, if playback or a drag stopped that.
    this.warmWindow();
    this.updateFullscreen();
    this.renderFullscreenControls();
    layer.focus();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.renderFullscreenControls();
  }

  /** Bring the full-screen time row up to the card's state. */
  private renderFullscreenControls(): void {
    const controls = this.fullscreenControls;
    if (!controls?.shadowRoot || !this.config) return;
    const slot = slotAt(this.index, this.position);
    // The ruler's labels spaced for this row, not for the card: the row is
    // up to 960 px wide whatever the card's width. The transport and the
    // clock share it, on the archive timeline too.
    const row = this.fullscreenRowWidth;
    const rulerWidth =
      row > 0
        ? Math.max(80, row - (row < 300 ? TIME_ROW_CHROME_NARROW_PX : TIME_ROW_CHROME_PX))
        : this.rulerWidth;
    render(this.renderTimeRow(slot, rulerWidth), controls.shadowRoot, { host: this });
  }

  private closeFullscreen = (): void => {
    const layer = this.fullscreenLayer;
    if (!layer) return;
    this.fullscreenLayer = undefined;
    this.fullscreenControls = undefined;
    this.fullscreenFrame = undefined;
    this.fullscreenResize?.disconnect();
    this.fullscreenResize = undefined;
    this.fullscreenRowWidth = 0;
    this.zoom = NO_ZOOM;
    this.pointers.clear();
    if (this.tapTimer !== undefined) window.clearTimeout(this.tapTimer);
    this.tapTimer = undefined;
    layer.remove();
    // Focus back where the viewer opened it from.
    this.renderRoot.querySelector<HTMLElement>(".layers")?.focus();
  };

  // --- full-screen zoom ---------------------------------------------

  /** Draw the zoom, and say in the cursor what a drag or a tap will do. */
  private setZoom(view: ZoomView): void {
    this.zoom = view;
    const frame = this.fullscreenFrame;
    const image = frame?.querySelector("img");
    if (!frame || !image) return;
    image.style.transform = transformOf(view);
    frame.style.cursor = view.scale > 1 ? "grab" : "zoom-in";
  }

  /** A point relative to the picture's box, and the box's size. */
  private framePoint(x: number, y: number): { px: number; py: number; w: number; h: number } {
    const rect = this.fullscreenFrame!.getBoundingClientRect();
    return { px: x - rect.left, py: y - rect.top, w: rect.width, h: rect.height };
  }

  private onZoomWheel = (event: WheelEvent): void => {
    event.preventDefault();
    const { px, py, w, h } = this.framePoint(event.clientX, event.clientY);
    // A trackpad pinch arrives as a wheel with ctrlKey and small deltas.
    const delta = event.ctrlKey ? event.deltaY * PINCH_WHEEL_GAIN : event.deltaY;
    this.setZoom(zoomAt(this.zoom, wheelFactor(delta, event.deltaMode), px, py, w, h));
  };

  private onZoomPointerDown = (event: PointerEvent): void => {
    if (this.pointers.size === 0) {
      this.pointerMoved = false;
      this.pointerTravel = 0;
    }
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  };

  private onZoomPointerMove = (event: PointerEvent): void => {
    const before = this.pointers.get(event.pointerId);
    if (!before) return;
    const after = { x: event.clientX, y: event.clientY };
    // A finger never lands perfectly still: only a move past the slop
    // turns a tap into a drag.
    this.pointerTravel += Math.hypot(after.x - before.x, after.y - before.y);
    if (this.pointerTravel > TAP_SLOP_PX) this.pointerMoved = true;
    const others = [...this.pointers].filter(([id]) => id !== event.pointerId);
    this.pointers.set(event.pointerId, after);
    const { w, h } = this.framePoint(0, 0);
    if (others.length === 0) {
      // One finger or the mouse: pan, when there is something to pan.
      if (this.zoom.scale > 1) {
        this.setZoom(panBy(this.zoom, after.x - before.x, after.y - before.y, w, h));
      }
      return;
    }
    // Two fingers: zoom by how far apart they moved, about their midpoint,
    // and follow the midpoint as it moves.
    const other = others[0]![1];
    const was = Math.hypot(before.x - other.x, before.y - other.y);
    const now = Math.hypot(after.x - other.x, after.y - other.y);
    if (was === 0) return;
    const mid = this.framePoint((after.x + other.x) / 2, (after.y + other.y) / 2);
    const zoomed = zoomAt(this.zoom, now / was, mid.px, mid.py, w, h);
    this.setZoom(panBy(zoomed, (after.x - before.x) / 2, (after.y - before.y) / 2, w, h));
  };

  private onZoomPointerUp = (event: PointerEvent): void => {
    this.pointers.delete(event.pointerId);
  };

  /**
   * A tap on the picture: twice quickly toggles zoom at that point; once
   * closes full screen, unless the picture is zoomed (a tap is then most
   * likely the end of looking around; the button or Escape closes). The
   * end of a drag or a pinch is not a tap.
   */
  private onZoomTap = (event: MouseEvent): void => {
    event.stopPropagation();
    if (this.pointerMoved) return;
    if (this.tapTimer !== undefined) {
      window.clearTimeout(this.tapTimer);
      this.tapTimer = undefined;
      const { px, py, w, h } = this.framePoint(event.clientX, event.clientY);
      this.setZoom(this.zoom.scale > 1 ? NO_ZOOM : zoomAt(NO_ZOOM, TAP_ZOOM, px, py, w, h));
      return;
    }
    this.tapTimer = window.setTimeout(() => {
      this.tapTimer = undefined;
      if (this.zoom.scale === 1) this.closeFullscreen();
    }, DOUBLE_TAP_MS);
  };

  private onFullscreenKey = (event: KeyboardEvent): void => {
    // Enter, Space and the arrows aimed at a control (a button's Enter or
    // Space, the scrubber's arrows) are the control's: they close, play and
    // step only when the focus is on the layer itself.
    const onControl = event.composedPath()[0] !== this.fullscreenLayer;
    if (event.key === "Escape" || (event.key === "Enter" && !onControl)) {
      event.preventDefault();
      this.closeFullscreen();
    } else if (
      (event.key === "+" || event.key === "=" || event.key === "-") &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      event.preventDefault();
      const { w, h } = this.framePoint(0, 0);
      this.setZoom(zoomAt(this.zoom, event.key === "-" ? 1 / 1.5 : 1.5, w / 2, h / 2, w, h));
    } else if (event.key === "0" && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      this.setZoom(NO_ZOOM);
    } else if (event.key === " " && !onControl) {
      event.preventDefault();
      this.togglePlay();
    } else if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && !onControl) {
      event.preventDefault();
      this.stepBy(event.key === "ArrowLeft" ? -1 : 1);
    } else if (event.key === "Tab") {
      this.trapTab(event);
    }
  };

  /**
   * The layer is modal: Tab cycles through its controls instead of walking
   * on through the dashboard hidden behind it. Only the wrap at either end
   * is handled; between two controls the browser moves the focus.
   */
  private trapTab(event: KeyboardEvent): void {
    const focusable = [
      ...(this.fullscreenControls?.shadowRoot?.querySelectorAll<HTMLElement>(
        "ha-icon-button, input",
      ) ?? []),
      ...(this.fullscreenLayer
        ?.querySelector('[data-wtl="close"]')
        ?.shadowRoot?.querySelectorAll<HTMLElement>("ha-icon-button") ?? []),
    ];
    // Every control sits in a shadow root (the row's, the close button's,
    // ha-icon-button's own), so at the layer the event's target is a host:
    // the control is found anywhere in the composed path. -1 when the focus
    // is on the layer itself, which counts as both ends.
    const path = event.composedPath();
    const at = focusable.findIndex((element) => path.includes(element));
    const last = focusable.length - 1;
    const atStart = at <= 0;
    const atEnd = at === -1 || at === last;
    if (event.shiftKey ? !atStart : !atEnd) return;
    event.preventDefault();
    focusable[event.shiftKey ? last : 0]?.focus();
  }

  /** Bring the open full-screen layer up to the frame on the stage. */
  private updateFullscreen(): void {
    const layer = this.fullscreenLayer;
    if (!layer || !this.shownSrc) return;
    const image = layer.querySelector("img");
    const caption = layer.querySelector<HTMLElement>('[data-wtl="caption"]');
    if (!image || !caption) return;
    if (image.src !== this.shownSrc) image.src = this.shownSrc;
    image.style.filter = this.frameFilter;
    const slot = slotAt(this.index, this.position);
    const camera = this.config?.camera_entity ?? "";
    const name = this.config?.title ?? this.hass?.states[camera]?.attributes.friendly_name;
    const when = this.atLive
      ? this.t("badge.live")
      : slot === null
        ? ""
        : formatStamp(slot, this.timeZone, this.language);
    caption.textContent = [name, when].filter(Boolean).join(" · ");
  }

  private get onGap(): boolean {
    return this.present.length > 0 && !this.present[this.position];
  }

  protected override render(): TemplateResult {
    if (!this.config || !this.hass) return html`<ha-card></ha-card>`;

    const slot = this.index.t0 === null ? null : this.index.t0 + this.position * this.index.step;

    // A camera that is not in hass.states (renamed, removed, integration
    // not loaded) gets the portfolio's warning in place of the stage: the
    // picture would only ever be the empty state, and the id in the alert
    // is what the user needs to fix the config.
    if (!(this.config.camera_entity in this.hass.states)) {
      return html`
        <ha-card>
          ${versionBanner(this.hass, {
            domain: "webcam_timelapse",
            version: CARD_VERSION,
            name: "Webcam Timelapse",
            preview: this.preview,
          })}
          ${this.renderName()}
          ${this.renderMissing([this.config.camera_entity])}
        </ha-card>
      `;
    }

    return html`
      <ha-card class=${this._fixedHeight ? "fixed-height" : ""}>
        ${versionBanner(this.hass, {
          domain: "webcam_timelapse",
          version: CARD_VERSION,
          name: "Webcam Timelapse",
          preview: this.preview,
        })}
        ${this.renderName()}
        ${this.renderStage(slot)}
        ${this.renderMissingReadouts()}
        ${
          !hasFrames(this.index)
            ? nothing
            : this.config.day_timeline
              ? html`${this.renderDayRow()}${this.renderTimeRow(slot)}`
              : this.renderTimeline(slot)
        }
        ${
          hasFrames(this.index) && this.config.show_export && this.exportOpen
            ? this.renderExport()
            : nothing
        }
      </ha-card>
    `;
  }

  /** The house warning for entities missing from `hass.states`. */
  private renderMissing(ids: string[]): TemplateResult {
    const text = localize("common.entity_unavailable", this.language, "{entity}", ids.join(", "));
    return html`
      <div class="warning">
        <ha-alert alert-type="warning">${text}</ha-alert>
      </div>
    `;
  }

  /**
   * One alert under the stage naming every readout entity that is not in
   * hass.states. The overlay rows themselves stay as they are (id and a
   * dash), so the picture keeps its layout; the alert says why the dash.
   */
  private renderMissingReadouts(): TemplateResult | typeof nothing {
    if (!this.hass) return nothing;
    const states = this.hass.states;
    const missing = [
      ...new Set(
        overlayEntities(this.config)
          .map((row) => row.entity)
          .filter((id) => !(id in states)),
      ),
    ];
    return missing.length === 0 ? nothing : this.renderMissing(missing);
  }

  /**
   * The filter over the frame: deflicker gain, and the gap dimming.
   *
   * A CSS filter, so the correction costs GPU compositing rather than
   * any pixel work of ours — and the stored frame is never altered, so
   * turning deflicker off restores the original exactly. On a gap the
   * last real frame stays on screen but visibly not-current rather than
   * silently lying. This dims via filter rather than opacity so it cannot
   * fight the fade, which owns opacity outright.
   */
  private get frameFilter(): string {
    const gain = this.gains[this.position] ?? 1;
    const effects: string[] = [];
    if (gain !== 1) effects.push(`brightness(${gain.toFixed(3)})`);
    if (this.onGap) effects.push("grayscale(0.5)", "brightness(0.5)");
    return effects.length > 0 ? effects.join(" ") : "none";
  }

  private renderStage(slot: number | null): TemplateResult {
    if (!hasFrames(this.index)) {
      return html`
        <div class="stage">
          <div class="empty">
            ${
              this.indexError
                ? html`
                  <div>${this.t("empty.index_failed")}</div>
                  <div class="detail">${this.indexError}</div>
                `
                : html`
                  <div>${this.t("empty.no_frames")}</div>
                  <div>${this.t("empty.first_soon")}</div>
                `
            }
          </div>
        </div>
      `;
    }

    const filter = this.frameFilter;
    // Bound on the stage, not on the layers: Lit sets the whole style
    // attribute, so a binding on a layer would wipe the opacity, z-index
    // and transition that revealFrame() writes there.
    return html`
      <div
        class="stage"
        style="--wtl-frame-filter:${filter}"
        @click=${this.onStageClick}
      >
        <div
          class="layers"
          role="button"
          tabindex="0"
          aria-label=${this.t(
            this.config?.tap_fullscreen ? "actions.show_fullscreen" : "actions.show_camera",
          )}
          @keydown=${(event: KeyboardEvent) =>
            this.onActivateKey(event, this.config!.camera_entity)}
        >
          <img class="layer a" alt="" decoding="async" fetchpriority="high" />
          <img class="layer b" alt="" decoding="async" fetchpriority="high" />
        </div>
        ${this.renderCropMask()}
        ${
          this.frameError
            ? html`<div class="empty">
              <div>${this.t("empty.frame_failed")}</div>
              <div class="detail">${this.frameError}</div>
            </div>`
            : nothing
        }
        ${
          slot !== null
            ? html`<div class="stamp">
              <time datetime=${new Date(slot * 1000).toISOString()}>
                ${formatStamp(slot, this.timeZone, this.language)}
              </time>
            </div>`
            : nothing
        }
        ${slot !== null ? this.renderReadouts(slot) : nothing}
        ${
          this.onGap
            ? html`<div class="badge gap">${this.t("badge.gap")}</div>`
            : this.atLive
              ? html`<div class="badge live">${this.t("badge.live")}</div>`
              : nothing
        }
        ${this.config?.day_timeline ? nothing : this.renderControls()}
        ${this.renderPlayer()}
      </div>
    `;
  }

  /**
   * The readings blocks, wrapped so the narrow layout can stack them.
   *
   * The wrapper is inert until there are two blocks — `display: contents`
   * means it generates no box at all, so a single block still positions
   * itself against the stage exactly as it did before there was a second
   * one. `pair` is what switches the wrapper on, and nothing in the
   * stylesheet touches a block's box without going through that class.
   */
  private renderReadouts(slot: number): TemplateResult | typeof nothing {
    const groups = overlayGroups(this.config);
    if (groups.length === 0) return nothing;

    return html`<div class="readouts ${groups.length > 1 ? "pair" : ""}">
      ${groups.map((group) => this.renderReadout(slot, group))}
    </div>`;
  }

  /**
   * One time-synced overlay block.
   *
   * Every value is the reading in effect at the scrubbed moment, and each
   * row shows the time that reading was actually taken. Showing the
   * reading's own time is not decoration: these gauges report hourly, so
   * without it a value sitting next to a 12:05 frame silently implies a
   * 12:05 measurement.
   */
  private renderReadout(slot: number, group: OverlayGroup): TemplateResult {
    const classes = `readout ${group.side === "left" ? "left" : ""}`;

    // Folded blocks return before any of the per-row work below. That is
    // not just tidiness: resolveAt and windowAround run for every row on
    // every frame, and at 32x that is the card's hottest loop. A hidden
    // block should cost nothing to play past.
    if (this.folded.has(group.side)) {
      return html`<div class="${classes} folded">
        ${this.renderFoldToggle(group.side, true)}
      </div>`;
    }

    const rows = group.entities;

    const at = slot * 1000;
    const rendered = rows.map((row) => {
      const points = this.history.get(row.entity) ?? [];
      const stats = seriesStats(points);
      const reading = resolveAt(points, at, stats.staleAfter);
      const name =
        row.name ?? this.hass?.states[row.entity]?.attributes.friendly_name ?? row.entity;
      const unit = row.unit ?? this.hass?.states[row.entity]?.attributes.unit_of_measurement ?? "";
      const color = row.color ?? "var(--wtl-accent)";

      const value =
        reading === null
          ? "—"
          : `${reading.value.toFixed(row.decimals ?? 1)}${unit ? ` ${unit}` : ""}`;

      // Deliberately NOT gated on `reading` — the graph and the number
      // answer different questions. The number is "what was the value at
      // this instant", which is honestly nothing when the playhead sits
      // before the first reading. The graph is "what has this gauge
      // done", which still has an answer there. Tying them meant a
      // sensor added last week lost its chart across the whole earlier
      // half of the archive, and a stale one lost it entirely. Whether
      // there is anything to draw is sparkline's call, not this one's.
      const graphHours = this.config ? rowGraphHours(row, this.config) : DEFAULTS.graph_hours;
      const drawGraph = row.graph === true && this.config?.show_graph === true;
      const windowed = drawGraph ? windowAround(points, at, graphHours) : [];
      const nights =
        drawGraph && this.config?.show_sun === true ? this.nightsAround(at, graphHours) : [];
      const graph = drawGraph
        ? sparkline({
            points: windowed,
            at,
            hours: graphHours,
            color,
            label: `${name} history`,
            quantum: stats.quantum,
            nights,
          })
        : null;

      // The caption is the chart's units, and without it the chart is an
      // interval scale with no origin and no unit — redrawn every frame,
      // per row. Two of these sit side by side over one picture with a
      // forty-fold difference in vertical gain and a thirty-fold one in
      // time base, both filling the same 34px box. Saying how far the
      // gauge moved and over how long is what makes them comparable, and
      // it is the only thing the autoscale destroys that the numeric
      // readout beside it does not already carry.
      const extent = graph === null ? 0 : extentOf(windowed);
      const scale =
        graph === null
          ? nothing
          : html`<div class="spark-scale">
            <span
              >${
                extent === 0
                  ? this.t("spark.flat")
                  : this.t("spark.range", `${formatExtent(extent)}${unit ? ` ${unit}` : ""}`)
              }</span
            >
            <span>${formatSpan(graphHours)}</span>
          </div>`;

      // ha-state-icon rather than a configured icon string: it resolves
      // the entity's own icon and falls back to the device-class default,
      // so a sensor with no explicit icon still shows the right one
      // instead of an empty box.
      const stateObj = this.hass?.states[row.entity];
      const icon =
        row.show_icon && stateObj
          ? html`<ha-state-icon
              class="readout-icon"
              style="color:${color}"
              .hass=${this.hass}
              .stateObj=${stateObj}
            ></ha-state-icon>`
          : nothing;

      return html`
        <div
          class="readout-row ${reading?.stale ? "stale" : ""}"
          role="button"
          tabindex="0"
          aria-label=${this.t("actions.show_entity", name)}
          @click=${() => this.fireMoreInfo(row.entity)}
          @keydown=${(event: KeyboardEvent) => this.onActivateKey(event, row.entity)}
        >
          ${icon}
          <span class="readout-name" style="color:${color}">${name}</span>
          <span class="readout-value">${value}</span>
          ${
            reading !== null
              ? html`<span class="readout-at"
                >${formatClock(Math.round(reading.at / 1000), this.timeZone, this.language)}</span
              >`
              : nothing
          }
        </div>
        ${graph ? html`<div class="spark-wrap">${graph}${scale}</div>` : nothing}
      `;
    });

    // The side is a modifier on the same element, not a separate one:
    // .readout-row has to stay where it is for onStageClick to keep
    // telling a reading apart from the picture behind it.
    return html`<div class=${classes}>
      <div class="readout-head">
        ${group.title ? html`<div class="readout-title">${group.title}</div>` : nothing}
        ${this.renderFoldToggle(group.side, false)}
      </div>
      ${rendered}
    </div>`;
  }

  /**
   * Night spans covering one chart's window.
   *
   * Memoised on the window and the location, because every graphed row on
   * the card asks for the same span at the same moment and the answer
   * only changes when the playhead does. Rebuilding it per row per frame
   * would repeat the same work six times over.
   */
  private nightsAround(at: number, hours: number): NightBand[] {
    const half = (hours * 3_600_000) / 2;
    return this.nightsBetween(at - half, at + half);
  }

  /**
   * Night across an arbitrary window, memoised on the window itself.
   *
   * Every graphed row asks for the same window at the same moment, and
   * the scrubber asks for the archive's, so the cache key is the window
   * and not the caller. One entry is enough in practice: the rows all
   * share a window and the scrubber's changes only when the archive does.
   */
  private nightsBetween(from: number, to: number): NightBand[] {
    const latitude = this.hass?.config?.latitude;
    const longitude = this.hass?.config?.longitude;
    if (latitude === undefined || longitude === undefined) return [];

    const key = `${from}|${to}|${latitude}|${longitude}`;
    if (this.nightCache?.key !== key) {
      this.nightCache = {
        key,
        bands: nightBands(from, to, latitude, longitude),
      };
    }
    return this.nightCache.bands;
  }

  /**
   * The eye that folds a readings block away and brings it back.
   *
   * The icon names the state you are moving to, not the one you are in:
   * a crossed-out eye on a visible block reads as "hide this", which is
   * what pressing it does. Labelling it the other way round is the
   * classic toggle trap — the control describes itself instead of its
   * effect, and everyone presses it twice to find out.
   *
   * A folded block collapses to this button alone rather than vanishing.
   * Something has to stay on the picture or the readings are gone for
   * good, and the control that removed them is the honest handle for
   * getting them back.
   */
  private renderFoldToggle(side: ReadoutSide, folded: boolean): TemplateResult {
    const label = this.t(folded ? "actions.show_readings" : "actions.hide_readings");
    return html`<ha-icon-button
      class="readout-fold"
      .label=${label}
      aria-expanded=${folded ? "false" : "true"}
      @click=${() => this.toggleFold(side)}
    >
      <ha-icon icon=${folded ? "mdi:eye-outline" : "mdi:eye-off-outline"}></ha-icon>
    </ha-icon-button>`;
  }

  /** Replaced, not mutated — Lit's dirty check on `folded` is by identity. */
  private toggleFold(side: ReadoutSide): void {
    const next = new Set(this.folded);
    if (!next.delete(side)) next.add(side);
    this.folded = next;
  }

  /**
   * Transport first, then the controls that are not transport.
   *
   * Play sits between previous and next because that is where every media
   * player has put it for forty years — VLC, QuickTime, Spotify, phone
   * lock screens, car head units. Reaching for the middle button is
   * muscle memory, and a card that breaks it makes people look.
   *
   * Speed and jump-to-now are deliberately outside that group and behind
   * a divider: one changes how playback runs and the other jumps
   * somewhere, so neither belongs in a row the eye reads as a single
   * transport unit. Speed is nearer because it modifies playback; the
   * jump is terminal.
   */
  /**
   * Open Home Assistant's more-info dialog for an entity.
   *
   * `composed` is what carries the event out of this card's shadow root;
   * without it the event stops at the boundary and the dialog never
   * opens. `bubbles` gets it up to the Lovelace view that listens.
   */
  private fireMoreInfo(entityId: string): void {
    if (!entityId) return;
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * Keyboard equivalent for the click targets.
   *
   * These are `div`s with `role="button"`, and a div does not activate on
   * a keypress by itself — WCAG 2.1.1 is only satisfied if the handler is
   * written. Space is preventDefault-ed because its default action on a
   * focused element is to scroll the page.
   */
  private onActivateKey(event: KeyboardEvent, entityId: string): void {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (entityId === this.config?.camera_entity) this.activatePicture();
    else this.fireMoreInfo(entityId);
  }

  /** A tap on the picture: full screen, or the camera's dialog. */
  private activatePicture(): void {
    if (!this.config) return;
    if (this.config.tap_fullscreen) this.openFullscreen();
    else this.fireMoreInfo(this.config.camera_entity);
  }

  /**
   * Any click on the picture that was not aimed at something else.
   *
   * Bound on the stage rather than on the image layers, so it does not
   * depend on which element wins hit-testing. The layers are absolutely
   * positioned under four sibling overlays with their own stacking
   * behaviour; a handler bound there only fires when the layers happen to
   * be the topmost thing at that point, and any overlay that grows —
   * or an error panel that covers the frame outright — silently takes the
   * whole target away. The stage is the common ancestor, so the click
   * arrives however it was routed.
   *
   * `composedPath` rather than `event.target` because the click may have
   * started inside a control's shadow root, where `target` is retargeted
   * to the host and the class check would miss.
   */
  private onStageClick = (event: MouseEvent): void => {
    const path = event.composedPath();
    // Only the segment below the stage. composedPath runs all the way up
    // through Home Assistant's own DOM to window, so searching the whole
    // of it for a class as common as "controls" lets any ancestor
    // anywhere above this card veto every click on the picture.
    const boundary = path.indexOf(event.currentTarget as EventTarget);
    const inside = boundary === -1 ? path : path.slice(0, boundary);

    const aimedElsewhere = inside.some(
      (node) =>
        node instanceof HTMLElement &&
        (node.classList.contains("controls") ||
          node.classList.contains("player") ||
          node.classList.contains("crop-window") ||
          node.classList.contains("readout-row") ||
          node.classList.contains("readout-fold")),
    );
    if (aimedElsewhere) return;
    this.activatePicture();
  };

  /**
   * Step back, play or pause, step forward: the transport, shared by the
   * pill over the picture and the day timeline's time row. Only the step
   * icons differ, skip arrows on the pill and chevrons in the row.
   */
  private renderTransport(previousIcon: string, nextIcon: string): TemplateResult {
    return html`<ha-icon-button
        class="step"
        .label=${this.t("controls.previous")}
        @click=${() => this.stepBy(-1)}
      >
        <ha-icon icon=${previousIcon}></ha-icon>
      </ha-icon-button>
      <ha-icon-button
        class="play"
        .label=${this.playing ? this.t("controls.pause") : this.t("controls.play")}
        @click=${this.togglePlay}
      >
        <ha-icon .icon=${this.playing ? "mdi:pause" : "mdi:play"}></ha-icon>
      </ha-icon-button>
      <ha-icon-button class="step" .label=${this.t("controls.next")} @click=${() => this.stepBy(1)}>
        <ha-icon icon=${nextIcon}></ha-icon>
      </ha-icon-button>`;
  }

  private renderControls(): TemplateResult {
    return html`
      <div class="controls">
        ${this.renderTransport("mdi:skip-previous", "mdi:skip-next")}

        <span class="sep" aria-hidden="true"></span>

        <button
          class="speed"
          @click=${this.cycleSpeed}
          aria-label=${this.t("controls.speed", String(this.speed))}
        >
          ${this.speed}×
        </button>
        ${this.renderLoopButton()}
        <ha-icon-button .label=${this.t("controls.now")} @click=${this.jumpToNow}>
          <ha-icon icon="mdi:update"></ha-icon>
        </ha-icon-button>
        ${
          this.config?.show_export === true
            ? html`<ha-icon-button
                .label=${this.t(this.exportOpen ? "export.close" : "export.open")}
                @click=${this.toggleExport}
              >
                <ha-icon .icon=${this.exportOpen ? "mdi:close" : "mdi:movie-open-outline"}></ha-icon>
              </ha-icon-button>`
            : nothing
        }
      </div>
    `;
  }

  /**
   * The day timeline's first row: the day, and the buttons that are not
   * transport.
   *
   * ‹ date › on the left, then speed, repeat, back to now, and export: the same
   * controls the picture's pill carries on the archive timeline, moved
   * off the picture so nothing covers it and next to the date they act
   * on. `min` and `max` keep the date picker inside the archive, and
   * dayForDate moves a date without frames forward to one with.
   */
  private renderDayRow(): TemplateResult {
    const days = this.days;
    const at = dayAt(days, this.position);
    const day = days[at];
    const first = days[dayWithFrames(days, 0, 1)];
    const newest = days[dayWithFrames(days, days.length - 1, -1)];
    return html`
      <div class="dayrow">
        <ha-icon-button
          class="day-step"
          .label=${this.t("controls.previous_day")}
          .disabled=${dayWithFrames(days, at - 1, -1) < 0}
          @click=${() => this.shiftDay(-1)}
        >
          <ha-icon icon="mdi:chevron-left"></ha-icon>
        </ha-icon-button>
        <input
          class="day-picker"
          type="date"
          aria-label=${this.t("controls.day")}
          .value=${day?.date ?? ""}
          min=${first?.date ?? ""}
          max=${newest?.date ?? ""}
          @change=${this.onPickDate}
        />
        <ha-icon-button
          class="day-step"
          .label=${this.t("controls.next_day")}
          .disabled=${dayWithFrames(days, at + 1, 1) < 0}
          @click=${() => this.shiftDay(1)}
        >
          <ha-icon icon="mdi:chevron-right"></ha-icon>
        </ha-icon-button>
        <span class="grow"></span>
        <button
          class="speed"
          @click=${this.cycleSpeed}
          aria-label=${this.t("controls.speed", String(this.speed))}
        >
          ${this.speed}×
        </button>
        ${this.renderLoopButton()}
        <button
          class="now ${this.atLive ? "on" : ""}"
          aria-pressed=${this.atLive ? "true" : "false"}
          aria-label=${this.t("controls.now")}
          @click=${this.jumpToNow}
        >
          ${this.t("badge.live")}
        </button>
        ${
          this.config?.show_export === true
            ? html`<ha-icon-button
                class="export-toggle"
                .label=${this.t(this.exportOpen ? "export.close" : "export.open")}
                @click=${this.toggleExport}
              >
                <ha-icon .icon=${this.exportOpen ? "mdi:close" : "mdi:movie-open-outline"}></ha-icon>
              </ha-icon-button>`
            : nothing
        }
      </div>
    `;
  }

  /**
   * The day timeline's second row: ‹ ▶ › and the scrubber over the day,
   * with the clock time of the frame on the right.
   */
  private renderTimeRow(slot: number | null, rulerWidth = this.rulerWidth): TemplateResult {
    return html`
      <div class="timerow">
        ${this.renderTransport("mdi:chevron-left", "mdi:chevron-right")}
        ${this.renderTimeline(slot, rulerWidth)}
        <span class="clock">
          ${slot === null ? "–" : formatClock(slot, this.timeZone, this.language)}
        </span>
      </div>
    `;
  }

  /**
   * Scrubber and ruler as one object.
   *
   * The marks live inside the track and are painted first, so the rail,
   * the fill and the thumb sit on top of them — a ruler the slider runs
   * along rather than a second widget under it. Paint order comes from
   * DOM order on purpose: every element here is at `z-index: auto`, and
   * introducing one would drag the whole overlay into the stacking
   * competition that `.layers` exists to keep it out of.
   *
   * Dates sit above the bar and clock times below, both keyed off the
   * same percentage as the marks, so the three bands cannot drift apart.
   */
  private renderTimeline(slot: number | null, rulerWidth = this.rulerWidth): TemplateResult {
    // The stretch this scrubber covers, and the index rebased onto it, so
    // the ruler, the nights and the gap runs draw the day by being handed
    // the day. On the archive timeline both are simply the archive.
    const { from, to } = this.window;
    const dayMode = this.config?.day_timeline === true;
    const view = dayMode ? windowIndex(this.index, from, to) : this.index;
    const last = Math.max(1, view.count - 1);
    const fill = ((this.position - from) / last) * 100;
    const ticks = this.config?.show_dayticks === true;
    const { days, times } = ticks
      ? this.rulerFor(view, rulerWidth)
      : { days: [] as DayTick[], times: [] as TimeTick[] };

    // Independent of show_dayticks: night is context for the footage, not
    // part of the ruler, and someone who turned the ruler off has not
    // said anything about wanting the dark stretches unmarked.
    const nights =
      this.config?.show_sun === true && this.index.t0 !== null
        ? this.nightsBetween(
            (this.index.t0 + from * this.index.step) * 1000,
            (this.index.t0 + (from + last) * this.index.step) * 1000,
          )
        : [];

    return html`
      <div class="timeline">
        ${
          // One day has no day boundaries to label, only clock times.
          ticks && !dayMode
            ? html`<div class="band dates" aria-hidden="true">
              ${days.map((tick) =>
                tick.label
                  ? html`<span class="lab date" style="left:${tick.left}%"
                      >${tick.label}</span
                    >`
                  : nothing,
              )}
            </div>`
            : nothing
        }

        <div class="track">
          ${
            nights.length > 0
              ? html`<div class="nights" aria-hidden="true">
                ${nights.map(
                  (band) =>
                    html`<span
                      class="night"
                      style="left:${(band.left * 100).toFixed(3)}%;width:${(
                        band.width * 100
                      ).toFixed(3)}%"
                    ></span>`,
                )}
              </div>`
              : nothing
          }
          ${this.renderExportBand()}
          ${
            ticks
              ? html`<div class="marks" aria-hidden="true">
                ${times.map((tick) => html`<span class="mark" style="left:${tick.left}%"></span>`)}
                ${days.map(
                  (tick) =>
                    html`<span
                      class="mark ${tick.isMonthStart ? "month" : "day"}"
                      style="left:${tick.left}%"
                    ></span>`,
                )}
              </div>`
              : nothing
          }
          <div class="rail"></div>
        <div class="fill" style="width:${fill}%"></div>
        ${view.gaps.map(([start, length]) => {
          const left = (start / last) * 100;
          const width = (length / last) * 100;
          return html`<div
            class="gap-run"
            style="left:${left}%;width:${width}%"
          ></div>`;
        })}
        <input
          type="range"
          min=${from}
          max=${to}
          step="1"
          .value=${String(this.position)}
          aria-label=${this.t("track.label")}
          aria-valuetext=${slot !== null ? formatStamp(slot, this.timeZone, this.language) : ""}
          @input=${this.onScrub}
          @change=${this.onScrubCommit}
          />
          ${this.renderExportHandles()}
        </div>

        ${
          ticks
            ? html`<div class="band times" aria-hidden="true">
              ${times.map((tick) =>
                tick.label
                  ? html`<span class="lab time" style="left:${tick.left}%"
                      >${tick.label}</span
                    >`
                  : nothing,
              )}
            </div>`
            : nothing
        }
      </div>
    `;
  }

  /**
   * The chosen range, drawn on the scrubber while the panel is open.
   *
   * Only while it is open: the band is feedback for an edit in progress,
   * and a tinted stretch left on the bar afterwards would read as
   * something about the archive rather than about a form that is closed.
   */
  private renderExportBand(): TemplateResult | typeof nothing {
    const range = this.exportOpen ? this.exportSelection : null;
    if (range === null) return nothing;
    const band = this.bandOnTrack(range);
    if (band === null) return nothing;
    return html`<div
      class="export-band"
      role="img"
      aria-label=${this.t("export.band")}
      style="left:${band.left.toFixed(3)}%;width:${band.width.toFixed(3)}%"
    ></div>`;
  }

  /**
   * Where an export range sits on the scrubber, as percentages of the
   * stretch it covers; null when none of it is on the stretch the scrubber
   * shows. Clipped
   * at the edges, so a range running into another day reads as going on
   * past the end of the bar.
   */
  private bandOnTrack(range: ExportRange): { left: number; width: number } | null {
    const { from, to } = this.window;
    if (range.end < from || range.start > to) return null;
    const clipped = {
      start: Math.max(range.start, from) - from,
      end: Math.min(range.end, to) - from,
    };
    return rangeBand(clipped, to - from + 1);
  }

  /**
   * Export, under the timeline.
   *
   * The range is set with the playhead rather than with date pickers:
   * scrub to the frame the video should open on, mark it, scrub to the
   * one it should close on, mark that. The picture is the thing being
   * chosen, so the picture is what the choice is made against — a typed
   * timestamp would have the user reading the clock in the corner and
   * copying it into a field.
   */
  /**
   * The export panel, under the timeline while it is open.
   *
   * Opened from the player bar rather than from a row of its own, so a
   * closed panel adds no height to the card.
   */
  private renderExport(): TemplateResult {
    return html`<div class="export">${this.renderExportPanel()}</div>`;
  }

  private renderExportPanel(): TemplateResult | typeof nothing {
    const range = this.exportSelection;
    if (range === null) return nothing;

    const stamp = (position: number): string => {
      const slot = this.index.t0! + position * this.index.step;
      return formatStamp(slot, this.timeZone, this.language);
    };
    const used = framesUsed(framesIn(this.present, range), this.exportEvery);
    const running = this.exportRunning;
    const hasReadings = overlayEntities(this.config).length > 0;
    const presets = EXPORT_PRESETS.filter((hours) => presetFits(this.index, hours));

    return html`
      <div class="export-panel">
        <div class="export-ends">
          <div class="export-end">
            <span class="export-label">${this.t("export.from")}</span>
            <span class="export-stamp">${stamp(range.start)}</span>
            <button
              class="export-chip"
              ?disabled=${running}
              @click=${this.markExportStart}
            >
              ${this.t("export.start_here")}
            </button>
          </div>
          <div class="export-end">
            <span class="export-label">${this.t("export.to")}</span>
            <span class="export-stamp">${stamp(range.end)}</span>
            <button
              class="export-chip"
              ?disabled=${running}
              @click=${this.markExportEnd}
            >
              ${this.t("export.end_here")}
            </button>
          </div>
        </div>

        ${
          presets.length > 0
            ? html`<div class="export-row">
              ${presets.map(
                (hours) =>
                  html`<button
                    class="export-chip"
                    ?disabled=${running}
                    @click=${() => this.presetExport(hours)}
                  >
                    ${
                      hours < 48
                        ? this.t("export.preset_hours", String(hours))
                        : this.t("export.preset_days", String(hours / 24))
                    }
                  </button>`,
              )}
              <button
                class="export-chip"
                ?disabled=${running}
                @click=${() => this.presetExport(null)}
              >
                ${this.t("export.preset_all")}
              </button>
            </div>`
            : nothing
        }

        <div class="export-row" role="group" aria-label=${this.t("export.fps")}>
          <span class="export-label">${this.t("export.fps")}</span>
          ${EXPORT_FPS.map(
            (fps) =>
              html`<button
                class="export-chip"
                aria-pressed=${this.exportFps === fps ? "true" : "false"}
                ?disabled=${running}
                @click=${() => {
                  this.exportFps = fps;
                }}
              >
                ${fps}
              </button>`,
          )}
        </div>

        <div class="export-row" role="group" aria-label=${this.t("export.every")}>
          <span class="export-label">${this.t("export.every")}</span>
          ${EXPORT_EVERY.map(
            (every) =>
              html`<button
                class="export-chip"
                aria-pressed=${this.exportEvery === every ? "true" : "false"}
                ?disabled=${running}
                @click=${() => {
                  this.exportEvery = every;
                }}
              >
                ${every === 1 ? this.t("export.every_all") : this.t("export.every_n", String(every))}
              </button>`,
          )}
        </div>
        ${
          this.exportEvery > 1
            ? html`<p class="export-hint">${this.t("export.every_hint")}</p>`
            : nothing
        }

        ${this.renderExportFormat(running)}

        ${
          this.exportAspect === "9:16" || this.exportAspect === "1:1"
            ? html`<p class="export-hint">${this.t("export.sizes_hint")}</p>`
            : nothing
        }
        <div class="export-row">
          <label class="export-check">
            <input
              type="checkbox"
              .checked=${this.exportStamp}
              ?disabled=${running}
              @change=${(event: Event) => {
                this.exportStamp = (event.target as HTMLInputElement).checked;
              }}
            />
            ${this.t("export.timestamp")}
          </label>
          ${
            this.exportStamp
              ? this.renderExportSize(
                  TIMESTAMP_SIZE,
                  this.exportSize.timestamp,
                  running,
                  (size) => {
                    this.setExportSize("timestamp", size);
                  },
                )
              : nothing
          }
        </div>
        ${
          hasReadings
            ? html`<div class="export-row">
                <label class="export-check">
                  <input
                    type="checkbox"
                    .checked=${this.exportReadings}
                    ?disabled=${running}
                    @change=${(event: Event) => {
                      this.exportReadings = (event.target as HTMLInputElement).checked;
                    }}
                  />
                  ${this.t("export.readings")}
                </label>
                ${
                  this.exportReadings
                    ? this.renderExportSize(
                        READINGS_SIZE,
                        this.exportSize.readings,
                        running,
                        (size) => {
                          this.setExportSize("readings", size);
                        },
                      )
                    : nothing
                }
              </div>
              ${this.exportReadings ? this.renderExportPositions(running) : nothing}`
            : nothing
        }

        ${this.renderExportSummary(used)}

        ${
          running
            ? nothing
            : html`<div class="export-row">
              <button
                class="export-go"
                ?disabled=${used === 0}
                @click=${this.startExport}
              >
                <ha-icon icon="mdi:movie-open-outline"></ha-icon>
                ${this.t("export.start")}
              </button>
            </div>`
        }
        ${this.renderExportStatus()}
        ${
          this.exportStatus?.folder
            ? html`<div class="export-folder">
              <span>${this.t("export.folder", this.exportStatus.folder)}</span>
              ${
                this.exportStatus.folder_media_id
                  ? html`<a
                      class="export-browse"
                      href=${mediaBrowserPath(this.exportStatus.folder_media_id)}
                      @click=${this.navigateInApp}
                      >${this.t("export.browse")}</a
                    >`
                  : nothing
              }
            </div>`
            : nothing
        }
      </div>
    `;
  }

  /**
   * The format tiles, and with a crop the slider that places it.
   *
   * The slider is the keyboard's way to move the crop; the window drawn
   * over the picture is the pointer's, and shows what is kept.
   */
  private renderExportFormat(running: boolean): TemplateResult {
    const size = this.frameSize;
    const axis = this.exportCropAxis;
    const video = size ? outputSize(size, this.exportAspect, this.exportCrop) : null;
    const hint =
      this.exportAspect === "native"
        ? this.t("export.format_native")
        : axis === null
          ? this.t("export.format_same")
          : this.t("export.format_crop");
    const soft = axis !== null && video !== null && Math.min(...video) < SOFT_CROP_PIXELS;
    const ends = axis === "y" ? ["top", "bottom"] : ["left", "right"];

    return html`<div class="export-format">
      <span class="export-label" id="export-format-label">${this.t("export.format")}</span>
      <div class="export-tiles" role="group" aria-labelledby="export-format-label">
        ${EXPORT_ASPECTS.map(
          (aspect) =>
            html`<button
              class="export-tile"
              aria-pressed=${this.exportAspect === aspect ? "true" : "false"}
              ?disabled=${running}
              @click=${() => {
                this.exportAspect = aspect;
                this.exportCrop = 50;
              }}
            >
              <ha-icon icon=${ASPECT_ICONS[aspect]} aria-hidden="true"></ha-icon>
              <span>${this.t(`export.aspects.${aspect === "native" ? "native" : aspect.replace(":", "_")}`)}</span>
              <span class="export-ratio">
                ${aspect === "native" ? (size ? ratioLabel(size) : "") : aspect}
              </span>
            </button>`,
        )}
      </div>
      <p class="export-hint">${hint}</p>
      ${
        axis !== null
          ? html`<div class="export-crop">
            <label class="export-label" for="export-crop">${this.t("export.crop")}</label>
            <input
              id="export-crop"
              type="range"
              min="0"
              max="100"
              step="1"
              .value=${String(this.exportCrop)}
              aria-valuetext=${
                this.exportCrop === 50
                  ? this.t("export.crop_middle")
                  : `${this.t(`export.positions.${this.exportCrop < 50 ? ends[0] : ends[1]}`)}, ${this.exportCrop} %`
              }
              ?disabled=${running}
              @input=${(event: Event) => {
                this.exportCrop = Number((event.target as HTMLInputElement).value);
              }}
            />
            <button
              class="export-chip"
              ?disabled=${running || this.exportCrop === 50}
              @click=${() => {
                this.exportCrop = 50;
              }}
            >
              ${this.t("export.crop_center")}
            </button>
            <span class="export-crop-ends" aria-hidden="true">
              <span>${this.t(`export.positions.${ends[0]}`)}</span>
              <span>${this.t(`export.positions.${ends[1]}`)}</span>
            </span>
          </div>`
          : nothing
      }
      ${
        soft && video
          ? html`<p class="export-note" role="status">
            <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
            <span>${this.t("export.soft_crop", `${video[0]} × ${video[1]}`)}</span>
          </p>`
          : nothing
      }
    </div>`;
  }

  /**
   * Frames, length and an estimate of the file's size, with a warning when
   * the volume the video goes to would be left short.
   */
  private renderExportSummary(frames: number): TemplateResult {
    if (frames === 0) {
      return html`<div class="export-summary">${this.t("export.summary_empty")}</div>`;
    }
    const size = this.frameSize;
    const estimate = size
      ? estimateSize(frames, outputSize(size, this.exportAspect, this.exportCrop))
      : null;
    const free = this.exportStatus?.free_bytes;
    const short =
      estimate !== null && typeof free === "number" && free - estimate.high < EXPORT_MIN_FREE_BYTES;

    return html`<dl class="export-stats">
        <div>
          <dt>${this.t("export.frames")}</dt>
          <dd>${frames.toLocaleString(this.language)}</dd>
        </div>
        <div>
          <dt>${this.t("export.length")}</dt>
          <dd>${formatLength(frames / this.exportFps)}</dd>
        </div>
        <div>
          <dt>${this.t("export.file_size")}</dt>
          <dd>${estimate ? this.t("export.about", formatSize(estimate.bytes)) : "–"}</dd>
        </div>
      </dl>
      ${
        estimate
          ? html`<p class="export-hint">
            ${this.t("export.size_estimate")
              .replace("{low}", formatSize(estimate.low))
              .replace("{high}", formatSize(estimate.high))}
          </p>`
          : nothing
      }
      ${
        short && typeof free === "number"
          ? html`<p class="export-warning" role="status">
            ${this.t("export.low_disk", formatSize(free))}
          </p>`
          : nothing
      }`;
  }

  /**
   * The crop, drawn over the picture while the panel is open: what the
   * video keeps stays bright, the rest is dimmed, and the window can be
   * dragged. Sized to the frame inside the stage rather than to the stage,
   * because the picture is letterboxed into it.
   */
  private renderCropMask(): TemplateResult | typeof nothing {
    const size = this.frameSize;
    if (!this.exportOpen || !size || this.exportCropAxis === null) return nothing;
    const kept = cropWindow(size, this.exportAspect, this.exportCrop);
    return html`<div
      class="crop-frame"
      aria-hidden="true"
      style="--wtl-frame-ratio:${(size[0] / size[1]).toFixed(4)}"
    >
      <div
        class="crop-window ${this.exportCropAxis}"
        style="left:${kept.left.toFixed(3)}%;top:${kept.top.toFixed(3)}%;width:${kept.width.toFixed(3)}%;height:${kept.height.toFixed(3)}%"
        @pointerdown=${this.onCropDown}
        @pointermove=${this.onCropMove}
        @pointerup=${this.endExportDrag}
        @pointercancel=${this.endExportDrag}
        @click=${(event: Event) => event.stopPropagation()}
      ></div>
    </div>`;
  }

  /**
   * Grips on both ends of the export band, for dragging the range.
   *
   * Pointer only, and hidden from assistive technology: the keyboard sets
   * the same range by moving the playhead and marking it, which the
   * buttons in the panel do. Above the scrubber's input in paint order,
   * which is what lets them take the pointer from it.
   */
  private renderExportHandles(): TemplateResult | typeof nothing {
    const range = this.exportOpen ? this.exportSelection : null;
    if (range === null || this.exportRunning) return nothing;
    const band = this.bandOnTrack(range);
    if (band === null) return nothing;
    const handle = (kind: "start" | "end", left: number): TemplateResult =>
      html`<span
        class="export-handle ${kind}"
        aria-hidden="true"
        style="left:${left.toFixed(3)}%"
        @pointerdown=${(event: PointerEvent) => this.onHandleDown(event, kind)}
        @pointermove=${this.onHandleMove}
        @pointerup=${this.endExportDrag}
        @pointercancel=${this.endExportDrag}
      ></span>`;
    return html`${handle("start", band.left)}${handle("end", band.left + band.width)}`;
  }

  /**
   * A size as a share of the video's width.
   *
   * A share rather than a pixel count, because the card does not know
   * the size of the frames and the share is how an overlay is judged
   * anyway: "the readings cover a third of the picture".
   */
  private renderExportSize(
    bounds: { min: number; max: number; step: number },
    value: number,
    disabled: boolean,
    onChange: (size: number) => void,
  ): TemplateResult {
    const label = this.t("export.size_value", String(value));
    return html`<label class="export-size">
      <span class="export-label">${this.t("export.size")}</span>
      <input
        type="range"
        min=${bounds.min}
        max=${bounds.max}
        step=${bounds.step}
        .value=${String(value)}
        aria-valuetext=${label}
        ?disabled=${disabled}
        @input=${(event: Event) => onChange(Number((event.target as HTMLInputElement).value))}
      />
      <span class="export-size-value">${label}</span>
    </label>`;
  }

  /**
   * Where each readings block goes in the video — one row per block the
   * card shows. Unchosen, a block sits where the card draws it.
   */
  private renderExportPositions(disabled: boolean): TemplateResult[] {
    const groups = overlayGroups(this.config);
    return groups.map((group) => {
      const current = this.exportPositions[group.side] ?? group.side;
      const label =
        groups.length === 1
          ? this.t("export.position")
          : (group.title ??
            this.t(group.side === "left" ? "export.block_left" : "export.block_right"));
      return html`<div class="export-row" role="group" aria-label=${label}>
        <span class="export-label">${label}</span>
        ${EXPORT_POSITIONS.map(
          (position) =>
            html`<button
              class="export-chip"
              aria-pressed=${current === position ? "true" : "false"}
              ?disabled=${disabled}
              @click=${() => {
                this.exportPositions = {
                  ...this.exportPositions,
                  [group.side]: position,
                };
              }}
            >
              ${this.t(`export.positions.${position}`)}
            </button>`,
        )}
      </div>`;
    });
  }

  /** Progress, the finished video, or what went wrong. */
  private renderExportStatus(): TemplateResult | typeof nothing {
    // A refused command is about the attempt just made, so it outranks
    // whatever the last export's status happens to be.
    if (this.exportError) {
      return html`<div class="export-status" role="alert">
        <span class="export-error">${this.exportErrorText(this.exportError)}</span>
      </div>`;
    }

    const status = this.exportStatus;
    if (!status || status.state === "idle") return nothing;

    if (status.state === "running") {
      const share = progress(status);
      return html`<div class="export-status" role="status">
        <span>
          ${
            status.total > 0
              ? this.t("export.running")
                  .replace("{done}", String(status.done))
                  .replace("{total}", String(status.total))
              : this.t("export.preparing")
          }
        </span>
        <div
          class="export-progress"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow=${Math.round(share * 100)}
        >
          <span style="width:${(share * 100).toFixed(1)}%"></span>
        </div>
        <button class="export-chip" @click=${this.cancelExport}>
          ${this.t("export.cancel")}
        </button>
      </div>`;
    }

    if (status.state === "done" && status.result) {
      const result = status.result;
      return html`<div class="export-status" role="status">
        <span>
          ${this.t("export.done")} · ${formatLength(result.duration)} ·
          ${formatSize(result.size_bytes)}
        </span>
        <span class="detail">${this.t("export.saved", result.path)}</span>
        ${
          this.exportUrl
            ? html`<span class="export-links">
              <button class="export-watch" type="button" @click=${this.openPlayer}>
                <ha-icon icon="mdi:play-circle-outline"></ha-icon>
                ${this.t("export.watch")}
              </button>
              <a class="export-download" href=${this.exportUrl} download=${result.file_name}>
                <ha-icon icon="mdi:download"></ha-icon>
                ${this.t("export.download")}
              </a>
            </span>`
            : nothing
        }
      </div>`;
    }

    if (status.state === "cancelled") {
      return html`<div class="export-status" role="status">
        <span class="detail">${this.t("export.cancelled")}</span>
      </div>`;
    }

    return html`<div class="export-status" role="alert">
      <span class="export-error"
        >${this.exportErrorText(status.error ?? "unknown", status.message)}</span
      >
    </div>`;
  }

  /**
   * How wide the scrubber is, for spacing the ruler's labels. On the day
   * timeline it shares its row with the transport and the clock, so it is
   * that much narrower than the card; sized for the card, the labels
   * overlap on a phone.
   */
  private get rulerWidth(): number {
    if (!this.config?.day_timeline) return this.trackWidth;
    const chrome =
      this.trackWidth + CARD_INSET_PX < 300 ? TIME_ROW_CHROME_NARROW_PX : TIME_ROW_CHROME_PX;
    return Math.max(80, this.trackWidth - chrome);
  }

  /**
   * Day and time ticks for the current window, recomputed only when an
   * input actually changes.
   *
   * The day scan is O(frames) — it has to see every slot to notice a date
   * change — and this runs inside render(), which fires on every frame
   * swap. At one-minute capture that is a fortnight of slots scanned
   * fifteen times a second during 8x playback, for a result that changes
   * only when the archive grows, the card is resized or, on the day
   * timeline, the playhead moves to another day.
   *
   * Two results are kept: the card's row and, while full screen is open,
   * that row's, which is as wide as the screen allows. With one, the two
   * would push each other out on every frame of playback.
   */
  private rulerFor(view: FrameIndex, width: number): { days: DayTick[]; times: TimeTick[] } {
    const key = [
      view.t0,
      view.count,
      view.step,
      Math.round(width),
      this.timeZone,
      this.language,
    ].join("|");
    const held = this.rulerCache.find((entry) => entry.key === key);
    if (held) return held;
    const entry = {
      key,
      days: dayTicks(view, this.timeZone, this.language, width),
      times: timeTicks(view, this.timeZone, this.language, width),
    };
    this.rulerCache = [entry, ...this.rulerCache].slice(0, 2);
    return entry;
  }
}

const windowWithCards = window as WindowWithCustomCards;
windowWithCards.customCards = windowWithCards.customCards ?? [];
windowWithCards.customCards.push({
  type: CARD_TAG,
  name: "Webcam Timelapse",
  description: "Scrub and play back an archived still-image webcam.",
  preview: true,
  documentationURL: "https://github.com/rolandzeiner/webcam-timelapse",
  // HA 2026.6 entity-first picker. Additive — older HA ignores the key.
  // Gated on the registry platform so this card only ever suggests itself
  // for cameras it can actually serve an archive for; suggesting for every
  // camera entity is the documented anti-pattern.
  getEntitySuggestion: (hass, entityId) => {
    if (!entityId.startsWith("camera.")) return null;
    if (hass.entities?.[entityId]?.platform !== "webcam_timelapse") return null;
    return { config: { type: `custom:${CARD_TAG}`, camera_entity: entityId } };
  },
});

declare global {
  interface HTMLElementTagNameMap {
    "webcam-timelapse-card": WebcamTimelapseCard;
  }
}
