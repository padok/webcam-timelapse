/**
 * Zoom and pan for the full-screen picture: the mouse wheel and a two-finger
 * pinch zoom about the point under the pointer, one finger or the mouse
 * pans a zoomed picture, a double tap or double click toggles zoom.
 *
 * The picture is a box of fixed size (see openFullscreen) with
 * `transform-origin: 0 0`; a view is drawn as
 * `translate(x px, y px) scale(scale)`. Pure functions, no DOM: the card
 * hands in the box's size and the pointer positions relative to its
 * top-left corner.
 */

export interface ZoomView {
  scale: number;
  x: number;
  y: number;
}

export const NO_ZOOM: ZoomView = { scale: 1, x: 0, y: 0 };
export const MAX_ZOOM = 8;
/** What a double tap or double click zooms to from the whole picture. */
export const TAP_ZOOM = 2.5;

/** Keep the zoomed picture covering its box: no blank strip can be panned in. */
export function clampView(view: ZoomView, width: number, height: number): ZoomView {
  const scale = Math.min(Math.max(view.scale, 1), MAX_ZOOM);
  const clamp = (value: number, size: number): number =>
    Math.min(0, Math.max(size - size * scale, value));
  return { scale, x: clamp(view.x, width), y: clamp(view.y, height) };
}

/** Zoom by `factor` keeping the point (`px`, `py`) of the box where it is. */
export function zoomAt(
  view: ZoomView,
  factor: number,
  px: number,
  py: number,
  width: number,
  height: number,
): ZoomView {
  const scale = Math.min(Math.max(view.scale * factor, 1), MAX_ZOOM);
  const ratio = scale / view.scale;
  return clampView(
    { scale, x: px - (px - view.x) * ratio, y: py - (py - view.y) * ratio },
    width,
    height,
  );
}

/** Move the zoomed picture by (`dx`, `dy`). */
export function panBy(
  view: ZoomView,
  dx: number,
  dy: number,
  width: number,
  height: number,
): ZoomView {
  return clampView({ ...view, x: view.x + dx, y: view.y + dy }, width, height);
}

/** The zoom factor for one wheel event: smooth for trackpads, a step per mouse notch. */
export function wheelFactor(deltaY: number, deltaMode: number): number {
  // deltaMode 1 is lines (Firefox mouse wheels): about 40 px each.
  const pixels = deltaMode === 1 ? deltaY * 40 : deltaY;
  return Math.exp(-pixels * 0.0015);
}

/** The CSS transform that draws a view. */
export function transformOf(view: ZoomView): string {
  return view.scale === 1 ? "" : `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
}
