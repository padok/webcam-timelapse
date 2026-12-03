/**
 * Which size of a frame to ask for, and when to ask for a sharper one.
 *
 * The integration serves smaller copies of every frame (`?w=`, widths in
 * the index's `sizes`). A phone showing a 4K camera then decodes a frame
 * the size of its screen instead of 3840 pixels for every frame of
 * playback, which is what made playback stutter even from the HTTP cache.
 *
 * Progressive: a small copy is shown first, at once, and swapped for the
 * size that fits once that has arrived. Playback sticks to the fitting
 * size, or to the small one at high speeds, so the picture sharpens when
 * it stops. A drag on the scrubber shows the copy that fills the picture's
 * CSS width (the smallest one on a phone or a one-column card), which
 * decodes in a few milliseconds where a 4K frame takes a hundred, and the
 * picture sharpens once the thumb settles. Full screen goes up to the
 * frame as stored.
 *
 * No Lit, no DOM: the card hands in what it measured.
 */

/** A copy's width in pixels, or `null` for the frame as stored. */
export type Width = number | null;

/** Above this speed playback shows the smallest copy: frames go by too fast to see more. */
export const SMALL_ABOVE_SPEED = 4;

/** Orders widths, the frame as stored being the largest. */
export function rank(width: Width): number {
  return width ?? Number.POSITIVE_INFINITY;
}

/** The frame's URL for a width: `?w=` for a copy, the plain URL for the frame as stored. */
export function sizedUrl(url: string, width: Width): string {
  return width === null ? url : `${url}?w=${width}`;
}

/**
 * The smallest size at least `cssPixels × devicePixelRatio` wide: what
 * fits the picture without the browser scaling it up. Wider than every
 * size (or no sizes at all, from an integration that has none) means the
 * frame as stored.
 */
export function fitWidth(sizes: readonly number[], cssPixels: number, pixelRatio: number): Width {
  const needed = Math.ceil(Math.max(0, cssPixels) * Math.max(1, pixelRatio));
  return sizes.find((size) => size >= needed) ?? null;
}

/**
 * The size for a picture in motion (a drag on the scrubber, fast playback):
 * what fills the picture's CSS width, without the screen's pixel density,
 * and never above the largest copy. A one-column card or a phone gets the
 * smallest copy; a full-screen laptop 1920. Each step must decode within
 * the card's frame budget, so motion gives up the last bit of sharpness.
 */
export function motionWidth(sizes: readonly number[], cssPixels: number): Width {
  if (sizes.length === 0) return null;
  return fitWidth(sizes, cssPixels, 1) ?? sizes[sizes.length - 1]!;
}

/** Copies are made up to this width; a camera with a copy this wide stores wider frames than that. */
export const LARGEST_COPY = 1920;

/**
 * The widest frame playback may ask for when the picture wants more than
 * every copy: the original when it is no wider than the largest copy size
 * (the camera then has no copy that wide, and its frames are cheap), else
 * the largest copy.
 */
function playbackCap(sizes: readonly number[]): Width {
  const largest = sizes[sizes.length - 1]!;
  return largest >= LARGEST_COPY ? largest : null;
}

/** What the picture should end up showing, given what it is doing. */
export function targetWidth(state: {
  sizes: readonly number[];
  /** The picture's width on screen in CSS pixels: the card's, or the full-screen picture's. */
  cssPixels: number;
  pixelRatio: number;
  playing: boolean;
  speed: number;
  fullscreen: boolean;
  /** The scrubber thumb is moving: every step wants a frame now, not a sharp one. */
  scrubbing?: boolean;
}): Width {
  const { sizes } = state;
  if (sizes.length === 0) return null;
  if (state.scrubbing) return motionWidth(sizes, state.cssPixels);
  if (state.playing) {
    // Never the frame as stored while playing: a 4K or wider original decodes
    // to 30 MB or more and arrives several times a second, which ran Firefox
    // into gigabytes and its "page is slowing down" notice (full screen,
    // zoomed, several cards playing). The largest copy is plenty in motion;
    // the picture sharpens to the original once it stops.
    return state.speed > SMALL_ABOVE_SPEED
      ? motionWidth(sizes, state.cssPixels)
      : (fitWidth(sizes, state.cssPixels, state.pixelRatio) ?? playbackCap(sizes));
  }
  if (state.fullscreen) return null;
  return fitWidth(sizes, state.cssPixels, state.pixelRatio);
}

/**
 * The width to show right now: the sharpest one already fetched that is
 * no sharper than `target`; else `target` itself when it is already on its
 * way (asking for the smallest too would fetch the frame twice, exactly
 * when the server is the one falling behind); else the smallest size,
 * which arrives quickest (or the frame as stored, when there are no sizes).
 */
export function widthToShow(
  sizes: readonly number[],
  target: Width,
  fetched: (width: Width) => boolean,
  requested: (width: Width) => boolean = () => false,
): Width {
  const candidates: Width[] = sizes.filter((size) => size <= rank(target));
  if (target === null) candidates.push(null);
  for (let i = candidates.length - 1; i >= 0; i--) {
    if (fetched(candidates[i]!)) return candidates[i]!;
  }
  if (requested(target)) return target;
  return sizes.length > 0 ? sizes[0]! : null;
}

/**
 * Most small copies fetched ahead in one go: a day at ten-minute capture.
 * Without the day timeline the window is the whole archive, so only the
 * frames nearest the playhead are worth fetching.
 */
const WARM_LIMIT = 144;

/**
 * The positions of `from..to` nearest `position` first, alternating after
 * and before it: the order a drag from the playhead reaches them. At most
 * `limit` positions, those `present` reports a frame for.
 */
export function warmOrder(
  from: number,
  to: number,
  position: number,
  present: (position: number) => boolean,
  limit = WARM_LIMIT,
): number[] {
  const order: number[] = [];
  const start = Math.min(Math.max(position, from), to);
  for (let distance = 0; order.length < limit; distance++) {
    const after = start + distance;
    const before = start - distance;
    if (after > to && before < from) break;
    if (after <= to && present(after)) order.push(after);
    if (distance > 0 && before >= from && present(before) && order.length < limit) {
      order.push(before);
    }
  }
  return order;
}
