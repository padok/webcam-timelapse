import { css } from "lit";

/**
 * Card styles.
 *
 * Tokens are namespaced `--wtl-*` and all derive from HA theme variables,
 * so the card follows the user's theme rather than imposing its own
 * palette. Layout responds to `@container` rather than `@media`: a card
 * can sit in a narrow sidebar column on a wide screen, and viewport width
 * says nothing useful about that.
 */
export const cardStyles = css`
  :host {
    --wtl-accent: var(--primary-color, #03a9f4);
    --wtl-surface: var(--card-background-color, #fff);
    --wtl-text: var(--primary-text-color, #212121);
    --wtl-muted: var(--secondary-text-color, #727272);
    --wtl-divider: var(--divider-color, #e0e0e0);
    --wtl-gap: var(--error-color, #db4437);
    --wtl-radius: var(--ha-card-border-radius, 12px);
    /* The box reserved before the first frame decodes, so the card does
       not jump. The card replaces it with the frame's own shape once it
       knows it (remembered per camera in this browser). */
    --wtl-aspect: 4 / 3;

    display: block;
    container-type: inline-size;
    /* Named, because .stage is a container too (for the crop's cq
       units): an unnamed @container query from inside the stage would
       measure the stage instead of the card. */
    container-name: wtl-card;
  }

  /* Fill the grid cell the dashboard gave us.
     A sections view puts a fixed pixel height on the cell WRAPPER whenever
     the card's rows are numeric -- which a user also causes by dragging the
     row handle, since a stored grid_options overrides what getGridOptions()
     returns -- and styles nothing inside that wrapper.
     The host is display: block, so IT is the containing block for ha-card,
     and a percentage height against a containing block whose own height is
     auto computes to auto. The two declarations therefore only work as a
     pair: without the host's, ha-card sizes to its content, overflows a cell
     too short for it, and is painted over the card underneath.
     Gated on the layout HA sets on the card ("grid" in a sections view and
     its edit dialog, "panel" in a panel view), the way Mushroom and HA's tile
     card gate it. The add-card picker sets none and centres each preview in
     a tile as tall as the tallest preview in its row; an ungated 100%
     resolves against that tile and stretches the card down to it. */
  :host([layout="grid"]),
  :host([layout="panel"]) {
    block-size: 100%;
  }
  :host([layout="grid"]) ha-card,
  :host([layout="panel"]) ha-card {
    block-size: 100%;
  }

  /* A fixed-height cell (ha-card.fixed-height, set by the card from
     _fixedHeight): the card becomes a column and its parts give way in a
     fixed order. The picture is the one thing that has to stay whole, so
     the stage shrinks last, the timeline never, and the export panel
     first -- down to a floor, after which it is the card's one scroller.
     Nothing here touches auto height: on a masonry view or in the picker
     the card still takes its natural height. */
  ha-card.fixed-height {
    display: flex;
    flex-direction: column;
  }
  /* min-block-size is what lets a flex item shrink below its content;
     the floor keeps a picture on screen in a cell too short for the rest.
     The frames are object-fit: contain, so a shorter stage letterboxes
     them on the sides and the overlays keep their corners. */
  ha-card.fixed-height .stage {
    flex: 0 1 auto;
    min-block-size: 96px;
  }
  ha-card.fixed-height .timeline,
  ha-card.fixed-height .name,
  ha-card.fixed-height .dayrow,
  ha-card.fixed-height .timerow,
  ha-card.fixed-height .warning {
    flex-shrink: 0;
  }
  /* flex-shrink 4 against the stage's 1: the export absorbs the squeeze
     first, and only once it sits on its floor does the stage give up a
     pixel. The wrapper takes the flex, the panel inside it scrolls, so the
     panel's border stays put while its rows move. The panel's 12 px
     padding keeps the focus rings inside the clip at either end of the
     scroll. In between, Tab scrolls a control only until its border meets
     the edge, which would cut its ring (2 px at a 2 px offset), so
     scroll-padding-block keeps 6 px clear. */
  ha-card.fixed-height .export {
    display: flex;
    flex-direction: column;
    flex: 0 4 auto;
    min-block-size: 140px;
  }
  ha-card.fixed-height .export-panel {
    flex: 1 1 auto;
    min-block-size: 0;
    overflow-y: auto;
    scroll-padding-block: 6px;
  }

  ha-card {
    overflow: hidden;
  }

  /* --- stage ------------------------------------------------------- */

  .stage {
    position: relative;
    width: 100%;
    aspect-ratio: var(--wtl-aspect);
    background: #000;
    overflow: hidden;
    /* For the export crop, which sizes itself to the letterboxed frame
       in cq units. Safe as size containment: the stage's height comes
       from its width and aspect-ratio, never from what is inside it. */
    container-type: size;
    container-name: wtl-stage;
  }

  /* The frame as object-fit: contain draws it inside the stage, so the
     crop window can be placed in percentages of the picture itself. */
  .crop-frame {
    position: absolute;
    inset: 0;
    margin: auto;
    width: min(100cqw, calc(100cqh * var(--wtl-frame-ratio)));
    height: min(100cqh, calc(100cqw / var(--wtl-frame-ratio)));
    overflow: hidden;
    pointer-events: none;
  }

  /* What the video keeps. The rest of the picture is dimmed by the
     window's own shadow, clipped to the frame above — one element, so
     the bright part and the dim part can never drift apart. */
  .crop-window {
    position: absolute;
    box-sizing: border-box;
    border: 2px solid var(--wtl-accent);
    box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.55);
    pointer-events: auto;
    touch-action: none;
  }

  .crop-window.x {
    cursor: ew-resize;
  }

  .crop-window.y {
    cursor: ns-resize;
  }

  /* Wrapper whose only job is to be a stacking context.

     revealFrame() writes z-index onto the two layers so the incoming
     frame paints over the outgoing one. Without this wrapper that
     z-index competes with every other child of .stage — the timestamp,
     the live/gap badge, the sensor readout, the error panel — all of
     which are positioned at z-index auto and had been relying on DOM
     order to paint on top. Adding z-index to the images silently pushed
     the whole overlay underneath an opaque photo.

     position + a numeric z-index makes this element a stacking context,
     so the layers' z-index is scoped to this subtree and can only ever
     rank the two images against each other. */
  .layers {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    cursor: pointer;
  }

  /* Inset, because the layers fill the stage — an outset ring would be
     clipped away by the stage's own overflow and the focus state would
     be invisible exactly where it matters most. */
  .layers:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: -2px;
  }

  /* opacity, z-index and transition are set imperatively by
     revealFrame() and are deliberately absent here.

     They used to live in this block as a symmetric crossfade: outgoing
     1 -> 0 while incoming 0 -> 1. That is not a crossfade. Two stacked
     elements with independent opacities do not composite to an opaque
     result — at the midpoint the stage renders

         0.5*new + 0.25*old + 0.25*background

     and this background is #000, so every frame transition dipped ~25%
     toward black. A per-frame luminance pulse is exactly the artifact
     the deflicker pass exists to remove.

     The fix holds the outgoing frame fully opaque underneath and fades
     only the incoming one in on top of it, compositing to

         b*new + (1-b)*old

     with no background term. That needs z-order to follow which layer
     is incoming, and DOM order cannot express it: layer b always paints
     over layer a. Hence z-index, hence inline.

     Gap dimming is folded into --wtl-frame-filter rather than opacity,
     so it cannot collide with the fade. */
  .layer {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    opacity: 0;
    filter: var(--wtl-frame-filter, none);
  }

  .empty .detail {
    font-size: var(--ha-font-size-s, 12px);
    opacity: 0.75;
    max-width: 34ch;
  }

  .empty {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    gap: 8px;
    padding: 16px;
    text-align: center;
    color: var(--wtl-muted);
    font-size: var(--ha-font-size-m, 14px);
  }

  /* --- overlays ---------------------------------------------------- */

  /* The overlays' scrims are flat on purpose: no backdrop-filter. Five
     blurred scrims over the picture cost a wall tablet (Galaxy Tab A8)
     about 10 points of CPU whenever anything on screen animated, the
     card's own playback and minute fade included, because the WebView
     redraws the whole frame and re-blurs each one every time. A flat
     60 % scrim keeps the text as legible at none of that cost.

     Passive labels, so they must not eat the click that opens the
     camera's more-info dialog — they sit over the picture and would
     otherwise punch two dead rectangles into it. */
  .stamp,
  .badge {
    pointer-events: none;
    position: absolute;
    padding: 4px 8px;
    border-radius: 6px;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-size: var(--ha-font-size-s, 12px);
    /* Digits must not shift width as the clock ticks. */
    font-variant-numeric: tabular-nums;
  }

  /* Top-left, because the controls now own the bottom of the stage. */
  .stamp {
    left: 8px;
    top: 8px;
  }

  .badge {
    right: 8px;
    top: 8px;
    letter-spacing: 0.06em;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  .badge.live {
    background: var(--wtl-accent);
  }

  .badge.gap {
    background: var(--wtl-gap);
  }

  /* Generates no box, so the blocks inside it position themselves
     against .stage exactly as they did when there was only ever one.
     It becomes a real element only in the narrow pair layout, and only
     through .pair — see the container query below. */
  .readouts {
    display: contents;
  }

  /* Back on the bottom-right corner. It shares that edge with the centred
     control pill, which is fine while there is room between them — the
     container query below moves it to the top before the two can meet. */
  .readout {
    position: absolute;
    right: 8px;
    bottom: 8px;
    display: grid;
    gap: 2px;
    padding: 8px 10px;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-variant-numeric: tabular-nums;
    /* Taller than the picture, the readings scroll inside it instead of
       running off the stage, where the stage's clip cut them away. The
       cap keeps the block clear of the badge row at the top, and does
       nothing while the readings fit. Contained, so reaching the end does
       not scroll the dashboard behind the card. Border-box, so the caps
       and max-width here and below include the padding; under content-box
       the block runs 16 px past its cap, onto the pill, and 20 px past its
       max-width. */
    box-sizing: border-box;
    max-block-size: calc(100% - 48px);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.4) transparent;
  }

  /* The second block takes the opposite corner. Nothing else changes:
     the block that was already there keeps the rule above untouched, so
     adding this one cannot move it. */
  .readout.left {
    right: auto;
    left: 8px;
  }

  /* Folded to the eye alone. The scrim shrinks with it — a block that
     kept its padding would leave a dark square on the picture, which is
     the thing folding it away was meant to clear. */
  .readout.folded {
    padding: 2px;
    /* The button alone never overflows, and a scroll clip 2 px out would
       cut its focus ring. */
    overflow: visible;
  }

  /* Heading and fold control on one line. The heading is optional, so
     the row is justified from the end: with no title the eye still
     lands on the block's trailing edge instead of its leading one. */
  .readout-head {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    margin-bottom: 2px;
  }

  /* Opt-in heading for the readings block. Only rendered when the config
     carries a non-empty string, so the default look is unchanged. */
  .readout-title {
    font-size: var(--ha-font-size-s, 12px);
    font-weight: var(--ha-font-weight-medium, 500);
    color: rgba(255, 255, 255, 0.95);
    /* Takes the slack so the eye is pushed to the far edge, and keeps
       the heading over the labels it introduces: the block is
       right-aligned against the frame, and a heading that hugged the
       same edge would drift away from them. */
    flex: 1;
    text-align: left;
  }

  /* Sized down hard from the 48px default — this sits inside an overlay
     that is only a few rows tall, and the pill's 40px would dominate the
     block it belongs to. 24px is the WCAG 2.5.8 minimum, and the floor.

     Every icon-button size here is set twice. Home Assistant's
     ha-icon-button moved onto ha-button, which reads
     --ha-icon-button-size; older frontends read --mdc-icon-button-size.
     Setting only the old one left every button at the new 48px default.

     Quiet until wanted: it matches .readout-name's weight so it reads as
     part of the block's furniture rather than competing with the values,
     and comes up to full white on hover and focus like the rows do. */
  .readout-fold {
    flex: none;
    color: rgba(255, 255, 255, 0.75);
    --ha-icon-button-size: 24px;
    --mdc-icon-button-size: 24px;
    --ha-icon-button-padding-inline: 0;
    --mdc-icon-size: 16px;
  }

  /* Overhangs the heading row instead of setting its height. The 24px
     target is what WCAG asks for, not what the row needs: left to size
     the row it made the heading twice as tall as a reading. The negative
     margin stays inside the block's own padding, so nothing it overlaps
     is another control. A folded block is the button alone and keeps
     its full size. */
  .readout-head .readout-fold {
    margin-block: -4px;
    margin-inline-end: -6px;
  }

  /* :focus-within, not :focus-visible. ha-icon-button puts outline:none
     on its host and keeps focus on the button inside its shadow root, so
     a :focus-visible rule aimed at the host never matches. The ring
     itself comes from mwc-icon-button either way — this is only the
     colour coming up to meet the hover state. */
  .readout-fold:hover,
  .readout-fold:focus-within {
    color: #fff;
  }

  .readout-row {
    display: flex;
    align-items: baseline;
    gap: 8px;
    cursor: pointer;
    border-radius: 4px;
    font-size: var(--ha-font-size-s, 12px);
    /* Pinned so the icon has a known box to be centred against. With an
       inherited line-height the row's height varies with the theme, and
       a centred icon drifts off the text by however much it differs. */
    line-height: 1.25;
    /* In readings that scroll, focus brings the row in to this margin
       rather than flush with the edge, so its 3 px ring (below) stays
       inside the scroller's clip. */
    scroll-margin-block: 4px;
  }

  /* display is explicit because a custom element is inline by default,
     and width/height on an inline box are ignored — the icon then sized
     itself from --mdc-icon-size alone and sat on the text baseline
     rather than beside it.

     The row is baseline-aligned for the text, so the icon opts out with
     align-self and centres on the line box instead. At 1.25 line-height
     the box is 1.25em and the icon 1.05em, putting its centre 0.625em
     down; the text's optical centre (baseline at ~1.03em, cap height
     ~0.7em) lands at ~0.68em. Close enough to read as aligned, and it
     holds at any font size because every term is in em. */
  .readout-icon {
    display: block;
    --mdc-icon-size: 1.05em;
    width: 1.05em;
    height: 1.05em;
    flex: none;
    align-self: center;
    /* Optical nudge, not geometry. Centring on the line box is correct to
       within half a pixel, but the row's cross size is set by the text's
       descenders, which sit lower than anything in an MDI glyph — so a
       mathematically centred icon still reads slightly low. Bottom margin
       lifts a centre-aligned item by half its value. */
    margin-bottom: 0.16em;
  }

  .readout-name {
    color: rgba(255, 255, 255, 0.75);
  }

  .readout-value {
    margin-left: auto;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  .readout-row.stale .readout-value {
    opacity: 0.55;
  }

  /* Outset here, unlike the layers: the readout sits inside the stage
     with room around it, so the ring reads better outside the text than
     cutting through it. */
  .readout-row:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 1px;
  }

  .readout-row:hover .readout-name {
    color: #fff;
  }

  .spark-wrap {
    margin: 2px 0 4px;
    color: rgba(255, 255, 255, 0.7);
  }

  .spark {
    display: block;
    width: 100%;
    height: 34px;
  }

  /* Night behind the line. Deliberately faint: it is context for the
     reading, not a series of its own, and it has to stay readable over
     an arbitrary photograph in both a bright frame and a dark one.
     currentColor picks up .spark-wrap's white, so it darkens nothing —
     it lifts the night, which is the only direction that works on a
     scrim that is already black. */
  .spark-night {
    fill: currentColor;
    opacity: 0.12;
  }

  /* The chart's units. Lives in HTML rather than inside the SVG because
     the SVG is preserveAspectRatio="none" — an in-chart <text> would be
     stretched horizontally by whatever width the block happens to be, and
     that width is content-driven in the corner layout and near
     full-bleed in the stacked one.

     Ends pushed apart: how far it moved reads against the chart's
     vertical extent, how long over reads against its horizontal one, so
     each label sits on the axis it describes. */
  .spark-scale {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-top: 1px;
    font-size: var(--ha-font-size-xs, 10px);
    line-height: 1.2;
    color: rgba(255, 255, 255, 0.6);
    white-space: nowrap;
  }

  .readout-at {
    font-size: var(--ha-font-size-xs, 10px);
    color: rgba(255, 255, 255, 0.6);
  }

  /* --- controls ---------------------------------------------------- */

  /* A pill over the frame instead of a bar under it. Removing the row
     from the flow is most of the height this card saves, and the
     controls belong to the picture anyway. Same dark scrim as the other
     stage overlays so it stays legible over any frame. */
  .controls {
    position: absolute;
    left: 50%;
    bottom: 8px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 2px 6px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    /* Smaller than the 48px default so the pill stays slim, still well
       over the 24px WCAG 2.5.8 minimum target. */
    --ha-icon-button-size: 40px;
    --mdc-icon-button-size: 40px;
    --mdc-icon-size: 20px;
  }

  /* The one control people reach for without looking, so it carries the
     extra weight. Size is the whole signal — no accent colour, which
     would compete with the LIVE badge for the eye. */
  .controls .play {
    --ha-icon-button-size: 46px;
    --mdc-icon-button-size: 46px;
    --mdc-icon-size: 26px;
  }

  /* Divides transport from the controls that are not transport. A hairline
     rather than a gap: the gap alone reads as a rendering accident at this
     size, and the eye needs the group boundary to be deliberate. */
  .sep {
    width: 1px;
    height: 18px;
    margin: 0 5px;
    background: rgba(255, 255, 255, 0.28);
  }

  .speed {
    min-width: 40px;
    min-block-size: 36px;
    padding: 6px 8px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }

  .speed:hover {
    background: rgba(255, 255, 255, 0.18);
  }

  .speed:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 2px;
  }

  /* Below 320 px the full pill (six 40 px controls and the 46 px play
     button) would run past the stage's edges. The step buttons go first:
     the scrubber and the arrow keys still step one frame, and what stays
     keeps a 36 px target, the play button 40 px. Measured against the
     stage, which is the pill's containing block, not the card. */
  @container wtl-stage (inline-size < 320px) {
    .controls {
      gap: 0;
      padding: 2px 4px;
      --ha-icon-button-size: 36px;
      --mdc-icon-button-size: 36px;
      --mdc-icon-size: 18px;
    }

    .controls .step {
      display: none;
    }

    .controls .play {
      --ha-icon-button-size: 40px;
      --mdc-icon-button-size: 40px;
      --mdc-icon-size: 22px;
    }

    .speed {
      min-width: 36px;
      padding: 6px 4px;
    }
  }

  /* --- name ------------------------------------------------------- */

  /* The card's title or the camera's name, one line above the picture.
     Not the ha-card header: its large type wraps a two-word name onto
     two lines on a phone and costs the picture a row. */
  .name {
    padding: 6px 12px;
    overflow: hidden;
    color: var(--wtl-text);
    font-weight: 500;
    line-height: 1.3;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .name.small {
    font-size: var(--ha-font-size-m, 14px);
  }

  .name.medium {
    font-size: var(--ha-font-size-l, 16px);
  }

  .name.large {
    font-size: var(--ha-font-size-xl, 20px);
  }

  /* --- day timeline ---------------------------------------------- */

  /* Two rows under the picture instead of the pill over it: the day with
     the buttons that are not transport, then transport and the scrubber.
     On the card surface, so theme colours rather than the stage's white
     on black. */
  .dayrow,
  .timerow {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 0 6px;
    color: var(--wtl-text);
    --ha-icon-button-size: 40px;
    --mdc-icon-button-size: 40px;
    --mdc-icon-size: 22px;
  }

  /* Wraps rather than overflows: on a narrow card the buttons drop under
     the date instead of pushing the row past the edge. */
  .dayrow {
    flex-wrap: wrap;
    padding-top: 6px;
    /* Slimmer than the transport: a phone in portrait has to fit the
       date and all four buttons on one line. Still over the 24 px
       WCAG 2.5.8 minimum. */
    --ha-icon-button-size: 36px;
    --mdc-icon-button-size: 36px;
    --mdc-icon-size: 20px;
  }

  .grow {
    flex: 1;
  }

  /* The native picker: a calendar on every phone for free, and the
     keyboard and screen reader handling that comes with it. */
  .day-picker {
    block-size: 32px;
    box-sizing: border-box;
    padding: 0 6px;
    border: 1px solid var(--wtl-divider);
    border-radius: 8px;
    background: var(--wtl-surface);
    color: var(--wtl-text);
    font: inherit;
    font-size: var(--ha-font-size-m, 14px);
  }

  .day-picker:focus-visible,
  .now:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 2px;
  }

  /* On the card surface the speed button needs the border the pill's
     scrim gave it for free. */
  .dayrow .speed {
    min-block-size: 32px;
    border: 1px solid var(--wtl-divider);
    border-radius: 8px;
  }

  .dayrow .speed:hover {
    background: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
  }

  /* Back to the live edge. Filled while the picture is live, so the
     button doubles as the answer to "am I looking at now?". */
  .now {
    min-block-size: 32px;
    padding: 0 10px;
    border: 1px solid var(--wtl-divider);
    border-radius: 8px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--ha-font-size-s, 12px);
    font-weight: 500;
    text-transform: uppercase;
    cursor: pointer;
  }

  /* Lit while the playback repeats, the way .now is lit while live. */
  .loop.on {
    color: var(--wtl-accent);
  }

  .now.on {
    border-color: var(--wtl-accent);
    background: var(--wtl-accent);
    color: var(--text-primary-color, #fff);
  }

  .timerow .play {
    --ha-icon-button-size: 44px;
    --mdc-icon-button-size: 44px;
    --mdc-icon-size: 28px;
  }

  /* The scrubber takes what the buttons leave. min-inline-size 0, or the
     flex item keeps its content's width and the clock is pushed off. */
  .timerow .timeline {
    flex: 1;
    min-inline-size: 0;
    margin: 4px 6px;
  }

  /* The end padding keeps the time off the card's edge on a phone,
     where the row's own padding shrinks to 2px. */
  .clock {
    min-inline-size: 3em;
    padding-inline-end: 6px;
    text-align: end;
    font-size: var(--ha-font-size-m, 14px);
    font-variant-numeric: tabular-nums;
  }

  /* A narrow phone: the date and the buttons tighten up, and below
     300 px the step buttons go, as on the pill; the scrubber and the
     arrow keys still step one frame. */
  @container wtl-card (inline-size < 380px) {
    .dayrow,
    .timerow {
      padding: 0 2px;
      gap: 0;
    }

    .dayrow {
      padding-top: 6px;
    }

    .day-picker {
      padding: 0 2px;
      font-size: var(--ha-font-size-s, 12px);
    }

    .now {
      padding: 0 6px;
    }

    .dayrow .speed {
      min-width: 34px;
      padding: 0 4px;
    }
  }

  @container wtl-card (inline-size < 300px) {
    .timerow .step {
      display: none;
    }
  }

  /* --- exported video ---------------------------------------------- */

  /* Over everything on the stage, the controls included. Last in DOM
     order, so it paints on top without a z-index of its own (see
     .layers). Black like the stage, so a video cropped to another shape
     letterboxes into the same frame. */
  .player {
    position: absolute;
    inset: 0;
    background: #000;
  }

  .player video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  /* The badges' corner and scrim. Top right, where the video's own
     controls never sit. Full screen's close looks the same, at 44 px: it
     is the one way out on a phone, over whatever the picture shows. */
  .player-close,
  .fullscreen-close {
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
  }
  .player-close {
    position: absolute;
    top: 8px;
    right: 8px;
    --ha-icon-button-size: 40px;
    --mdc-icon-button-size: 40px;
    --mdc-icon-size: 20px;
  }
  .fullscreen-close {
    --ha-icon-button-size: 44px;
    --mdc-icon-button-size: 44px;
    --mdc-icon-size: 24px;
  }

  /* --- scrubber ---------------------------------------------------- */

  /* Dates, bar and clock times as one block. The bands are in normal
     flow and the marks live inside the track, so all three are keyed off
     the same percentage and cannot drift apart. */
  /* The top margin is load-bearing: the date band is the first thing
     under the frame, and with no gap the labels read as part of the
     picture rather than as the timeline's heading. */
  .timeline {
    margin: 12px 12px 8px;
  }

  .band {
    position: relative;
    height: 12px;
  }

  .band.dates {
    margin-bottom: 1px;
  }

  .band.times {
    margin-top: 1px;
  }

  .track {
    position: relative;
    height: 40px; /* WCAG 2.5.8 target size, kept even though the bar is thin */
  }

  /* Behind the bar, not beside it. Paint order is DOM order — the marks
     render before the rail — because a z-index here would re-enter the
     stacking competition .layers exists to contain. */
  /* Night behind the scrubber, in the same faint-band language the charts
     use — learned once, read in both places. First child of .track, so
     paint order puts it under the marks, the rail and the fill without
     anyone reaching for z-index.

     Deliberately not a curve of solar elevation. A sine would be prettier
     and would say less: the scrubber is a control, and what it owes the
     viewer is which stretches of the archive are dark frames not worth
     scrubbing to. Elevation is not that, and a ripple through a bar that
     already carries day ticks, gap runs and a fill would read as texture
     rather than as information. */
  .nights {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* currentColor, not a fixed tone: unlike the overlay bands this sits on
     the card surface, which follows the Home Assistant theme and may be
     light. Tying it to the text colour means night darkens a light theme
     and lifts a dark one, which is the only direction that works on
     each. Fainter than the chart's for the same reason — there is no
     black scrim here to compete with. */
  .night {
    position: absolute;
    top: 0;
    bottom: 0;
    background: currentColor;
    opacity: 0.07;
  }

  /* The stretch of the timeline an export would cover. The same idiom
     as the night bands — a tinted span behind the bar, placed by DOM
     order rather than z-index — but in the accent colour and far
     stronger: night is context, this is a selection the user made and
     has to be able to see while dragging the playhead to its other end. */
  .export-band {
    position: absolute;
    top: 50%;
    height: 20px;
    /* A one-frame selection still has to be findable on the bar. */
    min-width: 3px;
    transform: translateY(-50%);
    border-radius: 3px;
    background: var(--wtl-accent);
    opacity: 0.25;
    pointer-events: none;
  }

  /* Grips on the band's ends. After the scrubber's input in the DOM, so
     they paint over it and take the pointer from it; the band between
     them stays inert, so a press inside the range still scrubs. */
  .export-handle {
    position: absolute;
    top: 50%;
    width: 10px;
    height: 24px;
    transform: translate(-50%, -50%);
    box-sizing: border-box;
    border: 2px solid var(--wtl-surface);
    border-radius: 4px;
    background: var(--wtl-accent);
    cursor: ew-resize;
    touch-action: none;
  }

  /* A 24 x 40 target for a finger, around a grip drawn narrower so it
     does not hide the frames it sits on. */
  .export-handle::before {
    content: "";
    position: absolute;
    inset: -8px -7px;
  }

  .marks {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* Centred on the rail so each mark reads as a tick the bar runs
     through, showing equally above and below it.

     The marks carry their own colour, deliberately not the rail's. Both
     were --wtl-divider, which is the token for "barely there" — so the
     scale dissolved into the bar it sits behind and read as hidden
     rather than quiet.

     Weight is graded rather than uniform, because the hierarchy is the
     information: minor ticks say the scale is continuous, day boundaries
     are what you actually navigate by, month starts are the rarest and
     strongest. Only 6px of a minor tick clears the 6px rail, so the
     contrast has to do the work the length cannot. */
  .mark {
    position: absolute;
    top: 50%;
    width: 1px;
    height: 18px;
    transform: translate(-50%, -50%);
    background: var(--wtl-muted);
    opacity: 0.5;
  }

  .mark.day {
    height: 26px;
    background: var(--wtl-text);
    opacity: 0.85;
  }

  .mark.month {
    height: 34px;
    width: 2px;
    background: var(--wtl-text);
    opacity: 1;
  }

  .rail,
  .fill,
  .gap-run {
    position: absolute;
    top: 50%;
    height: 6px;
    transform: translateY(-50%);
    border-radius: 3px;
    pointer-events: none;
  }

  .rail {
    left: 0;
    right: 0;
    background: var(--wtl-divider);
  }

  .fill {
    left: 0;
    background: var(--wtl-accent);
    opacity: 0.65;
  }

  .gap-run {
    background: repeating-linear-gradient(
      45deg,
      var(--wtl-gap) 0 3px,
      transparent 3px 6px
    );
    opacity: 0.8;
  }

  input[type="range"] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    background: transparent;
    appearance: none;
    cursor: pointer;
  }

  input[type="range"]:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 2px;
    border-radius: 4px;
  }

  input[type="range"]::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    border: 2px solid var(--wtl-surface);
    border-radius: 50%;
    background: var(--wtl-accent);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  }

  input[type="range"]::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border: 2px solid var(--wtl-surface);
    border-radius: 50%;
    background: var(--wtl-accent);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  }

  /* --- ruler labels ------------------------------------------------ */

  /* Two bands, dates above the bar and clock times below, so the label
     families never have to be thinned against each other — each only
     collides with its own kind. Dates go on top because a day boundary
     is the coarser unit: the eye reads them as headings over the scale.

     line-height is pinned rather than inherited. The bands are fixed
     height, so a label's box height has to be known here; inheriting
     HA's 1.5 made the date box 17px tall in a 12px band and it spilled
     into the marks below. */
  .lab {
    position: absolute;
    left: 0;
    transform: translateX(-50%);
    font-size: var(--ha-font-size-xs, 10px);
    line-height: 1;
    color: var(--wtl-muted);
    white-space: nowrap;
    pointer-events: none;
  }

  .lab.time {
    top: 0;
    /* Clock digits must not shuffle the label's centre as they change. */
    font-variant-numeric: tabular-nums;
    opacity: 0.7;
  }

  /* Slightly stronger than the clock row: it is the heading, and it
     appears far less often, so it can afford the weight without turning
     the timeline into noise. */
  .lab.date {
    bottom: 0;
    font-weight: 500;
    color: var(--wtl-text);
  }

  /* --- video export ------------------------------------------------ */

  /* Under the timeline, in normal flow. Deliberately not a button on the
     control pill: the pill's width is what the narrow-layout breakpoints
     above are derived from, and export is a once-in-a-while action that
     does not belong among the transport controls anyway.

     Every control here is a native element. Home Assistant's own
     (ha-button, ha-switch, ha-select) are loaded lazily by whichever
     core panel needs them first, so in a card they may or may not be
     registered — and an unregistered custom element renders as nothing
     at all, with no error. */
  .export {
    margin: 0 12px 10px;
    font-size: var(--ha-font-size-s, 12px);
  }

  /* The missing-entity alert: under the stage it sits flush against the
     timeline's own top margin; alone in the card it needs the bottom too. */
  .warning {
    padding: 12px 12px 0;
  }
  .warning:last-child {
    padding-bottom: 12px;
  }

  .export button,
  .export-download,
  .export-watch {
    font: inherit;
    cursor: pointer;
  }

  .export button:focus-visible,
  .export-download:focus-visible,
  .export-watch:focus-visible,
  .export-browse:focus-visible,
  .export-check input:focus-visible {
    outline: 2px solid var(--wtl-accent);
    outline-offset: 2px;
  }

  .export-panel {
    display: grid;
    /* minmax(0, …), not the implicit auto track: auto can't shrink below
       the widest row's min-content, and the size slider's is wider than a
       six-column cell, which would push every row past the panel's edge.
       Capped, each row wraps inside the panel instead. */
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    margin-top: 4px;
    padding: 12px;
    border: 1px solid var(--wtl-divider);
    border-radius: 8px;
    color: var(--wtl-text);
  }

  /* From and To side by side while there is room, stacked when not. */
  .export-ends {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 10px 16px;
  }

  .export-end {
    display: grid;
    gap: 4px;
    justify-items: start;
  }

  .export-label {
    color: var(--wtl-muted);
  }

  /* Digits must not shift width as the range is moved. */
  .export-stamp {
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    font-variant-numeric: tabular-nums;
  }

  .export-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
  }

  .export-chip {
    min-height: 28px;
    padding: 4px 10px;
    border: 1px solid var(--wtl-divider);
    border-radius: 999px;
    background: none;
    color: inherit;
    font-variant-numeric: tabular-nums;
  }

  .export-chip:hover {
    border-color: var(--wtl-muted);
  }

  /* The chosen frame rate. Border and tint, not colour alone, so it
     still reads as selected in forced-colours and to anyone who cannot
     tell the accent from the divider. */
  .export-chip[aria-pressed="true"] {
    border-color: var(--wtl-accent);
    border-width: 2px;
    padding: 3px 9px;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  .export-check {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 28px;
    cursor: pointer;
  }

  .export-check input {
    width: 16px;
    height: 16px;
    margin: 0;
    accent-color: var(--wtl-accent);
  }

  .export-summary {
    color: var(--wtl-muted);
    font-variant-numeric: tabular-nums;
  }

  /* Indented under its checkbox, so the size reads as belonging to it. */
  .export-size {
    display: inline-flex;
    /* The slider and its value drop to a second line where the row is
       narrower than the three of them (a six-column cell). */
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-left: 8px;
  }

  /* Undoes the scrubber's rules, which style every range input in the
     card: that one is stretched invisibly over the timeline track and
     draws its own thumb. This one is an ordinary slider in a row. */
  .export-size input[type="range"] {
    position: static;
    inset: auto;
    width: 140px;
    height: auto;
    margin: 0;
    background: none;
    appearance: auto;
    accent-color: var(--wtl-accent);
  }

  /* Fixed width, so the slider does not jump as the number grows a digit. */
  .export-size-value {
    min-width: 11ch;
    color: var(--wtl-muted);
    font-variant-numeric: tabular-nums;
  }

  /* The folder is for finding and tidying up old exports, so it is always
     there — but quiet, and free to break anywhere in a long path. The
     link gets a line of its own, so a narrow card never splits it. */
  .export-folder {
    display: grid;
    gap: 4px;
    justify-items: start;
    color: var(--wtl-muted);
    overflow-wrap: anywhere;
  }

  /* A text link, not a button: it leaves the card for another panel, and
     a second filled control here would compete with the export itself. */
  .export-browse {
    color: var(--wtl-accent);
    white-space: nowrap;
  }

  .export-hint {
    margin: -6px 0 0;
    color: var(--wtl-muted);
    line-height: 1.45;
  }

  .export-format {
    display: grid;
    gap: 8px;
  }

  .export-format .export-hint {
    margin: 0;
  }

  .export-tiles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
    gap: 8px;
  }

  /* Larger than the chips: the format decides the shape of everything
     else, and the icon is the quickest way to read which one is which. */
  .export-tile {
    display: grid;
    justify-items: center;
    gap: 2px;
    min-height: 64px;
    padding: 8px 4px;
    border: 1px solid var(--wtl-divider);
    border-radius: 10px;
    background: none;
    color: inherit;
    --mdc-icon-size: 22px;
  }

  .export-tile:hover {
    border-color: var(--wtl-muted);
  }

  .export-tile[aria-pressed="true"] {
    border: 2px solid var(--wtl-accent);
    padding: 7px 3px;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  .export-tile:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .export-ratio {
    min-height: 1.2em;
    color: var(--wtl-muted);
    font-size: var(--ha-font-size-xs, 10px);
    font-weight: normal;
    font-variant-numeric: tabular-nums;
  }

  .export-crop {
    display: grid;
    grid-template-columns: auto minmax(100px, 1fr) auto;
    align-items: center;
    gap: 4px 10px;
  }

  .export-crop input[type="range"] {
    position: static;
    inset: auto;
    width: 100%;
    height: auto;
    margin: 0;
    background: none;
    appearance: auto;
    accent-color: var(--wtl-accent);
  }

  .export-crop-ends {
    grid-column: 2;
    display: flex;
    justify-content: space-between;
    color: var(--wtl-muted);
    font-size: var(--ha-font-size-xs, 10px);
  }

  .export-note {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 0;
    padding: 8px 10px;
    border: 1px solid var(--wtl-accent);
    border-radius: 8px;
    line-height: 1.45;
    --mdc-icon-size: 18px;
  }

  .export-note ha-icon {
    flex: none;
    color: var(--wtl-accent);
  }

  .export-stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
  }

  .export-stats div {
    display: grid;
    gap: 2px;
  }

  .export-stats dt {
    color: var(--wtl-muted);
  }

  .export-stats dd {
    margin: 0;
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    font-variant-numeric: tabular-nums;
  }

  .export-warning {
    margin: 0;
    padding: 8px 10px;
    border: 1px solid var(--wtl-gap);
    border-radius: 8px;
    color: var(--wtl-gap);
    line-height: 1.45;
  }

  .export-links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  /* Download stays the filled one; watching is the lighter errand. */
  .export-watch {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 6px 18px;
    border: 1px solid var(--wtl-accent);
    border-radius: 999px;
    background: none;
    color: var(--wtl-accent);
    font-weight: var(--ha-font-weight-medium, 500);
    text-decoration: none;
    --mdc-icon-size: 18px;
  }

  .export-go,
  .export-download {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 6px 18px;
    border: 0;
    border-radius: 999px;
    background: var(--wtl-accent);
    color: var(--text-primary-color, #fff);
    font-weight: var(--ha-font-weight-medium, 500);
    text-decoration: none;
    --mdc-icon-size: 18px;
  }

  /* While an export runs the form is locked, and has to look it:
     a control that ignores a press without saying why reads as a
     broken card. */
  .export-go:disabled,
  .export-chip:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .export-chip:disabled:hover {
    border-color: var(--wtl-divider);
  }

  .export-status {
    display: grid;
    gap: 8px;
    justify-items: start;
  }

  .export-status .detail {
    color: var(--wtl-muted);
    overflow-wrap: anywhere;
  }

  .export-error {
    color: var(--wtl-gap);
  }

  .export-progress {
    width: 100%;
    height: 6px;
    border-radius: 3px;
    background: var(--wtl-divider);
    overflow: hidden;
  }

  .export-progress span {
    display: block;
    height: 100%;
    background: var(--wtl-accent);
  }

  /* --- editor ------------------------------------------------------ */

  /* The editor is laid out by HA's own pieces — ha-form and
     ha-expansion-panel — and these rules only space them. Nothing here
     sets a colour HA's theme does not already own. */
  .ed {
    display: grid;
    gap: 16px;
  }

  .ed-groups {
    display: grid;
    gap: 8px;
  }

  .ed-body {
    display: grid;
    gap: 12px;
    padding: 4px 0 8px;
  }

  .ed-hint {
    margin: 0;
    color: var(--secondary-text-color);
    font-size: var(--ha-font-size-s, 12px);
    line-height: 1.45;
  }

  /* The readings as one list in one outline, rows divided by a rule —
     the shape of HA's own entity lists, and quieter than a box per row. */
  .ed-rows {
    margin: 0;
    padding: 0;
    list-style: none;
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-border-radius-md, 8px);
    overflow: hidden;
  }

  .ed-row + .ed-row {
    border-top: 1px solid var(--divider-color);
  }

  .ed-row-head {
    display: flex;
    align-items: center;
    gap: 0;
    padding-inline-end: 4px;
    color: var(--secondary-text-color);
  }

  /* The whole name area opens the row: a big target, a real button. */
  .ed-row-main {
    display: flex;
    flex: 1;
    min-width: 0;
    min-height: 56px;
    align-items: center;
    gap: 12px;
    padding: 8px 8px 8px 12px;
    border: 0;
    background: none;
    color: var(--primary-text-color);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  .ed-row-main:hover {
    background: color-mix(in srgb, var(--primary-color) 6%, transparent);
  }

  .ed-row-main:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: -2px;
  }

  .ed-row-titles {
    display: grid;
    flex: 1;
    min-width: 0;
  }

  .ed-row-name {
    font-weight: var(--ha-font-weight-medium, 500);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ed-row-summary {
    color: var(--secondary-text-color);
    font-size: var(--ha-font-size-s, 12px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ed-chevron {
    flex: none;
    color: var(--secondary-text-color);
  }

  .ed-row.open .ed-chevron {
    transform: rotate(180deg);
  }

  .ed-row-body {
    display: grid;
    gap: 12px;
    padding: 4px 12px 12px;
  }

  /* A reading's colour, so the list can be matched to the overlay. */
  .ed-dot {
    flex: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    box-shadow: 0 0 0 1px var(--divider-color);
  }

  .ed-color {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .swatch {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
  }

  .swatch input[type="color"] {
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid var(--divider-color);
    border-radius: 50%;
    background: none;
    cursor: pointer;
  }

  .swatch input[type="color"]::-webkit-color-swatch-wrapper {
    padding: 4px;
  }

  .swatch input[type="color"]::-webkit-color-swatch {
    border: 0;
    border-radius: 50%;
  }

  .swatch input[type="color"]::-moz-color-swatch {
    border: 0;
    border-radius: 50%;
  }

  .swatch input[type="color"]:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }

  .ed-color-text {
    display: grid;
    gap: 2px;
  }

  .ed-fallback {
    display: grid;
    gap: 8px;
  }

  .ed-fallback h4 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-weight: var(--ha-font-weight-medium, 500);
  }

  /* --- responsive -------------------------------------------------- */

  /* Two blocks run out of room sooner than one, so the pair gets its own
     breakpoint rather than inheriting the number below.

     Re-derived rather than reused: the pill is centred at ~212px, so its
     left edge sits at W/2 - 106. The left-hand block starts 8px in and a
     three-sensor block runs ~230px, putting its right edge at ~238. Those
     meet at W ≈ 688 — the single block's 620 would let the pair overlap
     the pill for most of a phone's width.

     Stacked rather than side by side, because below this width there is
     no arrangement of two blocks along the bottom edge that clears the
     centred pill at all. */
  @container wtl-card (max-width: 700px) {
    /* The wrapper becomes a box only here. Every declaration in this
       block is scoped to .pair, which is what keeps a single block on
       exactly the layout it had before the second one existed. */
    .readouts.pair {
      position: absolute;
      top: 8px;
      left: 8px;
      right: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      /* The stack is the one scroller here, stopping above the control
         pill (a 46 px play button in 2 px of padding, 8 px off the
         bottom) with a gap. */
      max-block-size: calc(100% - 74px);
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: rgba(255, 255, 255, 0.4) transparent;
    }

    /* Back into normal flow so the column can stack them. The corner pins
       are inert on a static box, but the centring transform below is not
       — left unset it would drag both blocks half their width off centre.
       Uncapped, so a block never scrolls inside the scrolling stack. */
    .readouts.pair .readout {
      position: static;
      transform: none;
      max-width: 100%;
      max-block-size: none;
      overflow: visible;
    }

    /* Moved below the right-hand block, against DOM order. That block was
       there first, and is the one a single-block card would have shown on
       its own. By order, not column-reverse: a column-reverse scroller
       starts scrolled to its end, which would hide the top block. */
    .readouts.pair .readout.left {
      order: 1;
    }

  }

  /* Breakpoint set by the collision, not by a round number.

     The control pill is centred and the readout is right-aligned, so the
     two close on each other as the card narrows. The pill is ~212px, and
     a three-sensor readout runs ~230px, which puts the meeting point just
     past 600px — hence 620px, with a little margin because the readout's
     width follows its content. Below that the readout moves to the top
     row, between the timestamp and the badge, and below them on the
     narrowest stages (the wtl-stage query further down). */
  @container wtl-card (max-width: 620px) {
    /* Cleared explicitly: the base rule pins the bottom-right corner, and
       an unset side would leave the box anchored to both. */
    .readout {
      right: auto;
      bottom: auto;
      /* Same top edge as the timestamp and the badge, down to a 480 px
         stage, so the three overlays read as one row across the top of
         the frame instead of three boxes at unrelated heights. Kept in step with .stamp and
         .badge by a test rather than by memory. */
      top: 8px;
      left: 50%;
      transform: translateX(-50%);
      max-width: calc(100% - 16px);
      /* Top-anchored now, so the cap stops it above the control pill
         instead (see .readouts.pair). */
      max-block-size: calc(100% - 74px);
    }

    /* A card configured with only the left block still gets one centred
       block up here. Without this its edge pin outranks the centring
       above — more specific — and it would sit at left: 8px while the
       transform pulled it half its own width off the frame. */
    .readout.left {
      left: 50%;
    }

  }

  /* Below this the timestamp, the readout and the badge no longer fit on
     one row. The stamp ends ~112 px into the stage (8 px offset, ~104 px
     wide) and a typical block is ~230 px, so a centred block keeps 6 px
     clear of it only on a stage of 2 x (112 + 6 + 115) = 466 px or more;
     at 380 px, a phone's section, it would cover the end of the time.
     Measured on the stage, which is what the overlays sit in. The block
     drops below the row instead: the pills end ~34 px down (8 px offset,
     4 px padding each side, an ~18 px line), so 40 px leaves a gap. The
     cap grows by the 32 px the top moved, so the block still stops above
     the control pill. In the pair layout the stack moves; the blocks
     inside it are static and ignore the top. */
  @container wtl-stage (inline-size < 480px) {
    .readout,
    .readouts.pair {
      top: 40px;
      max-block-size: calc(100% - 106px);
    }
  }

  /* prefers-reduced-motion is handled entirely in TypeScript, not here.

     The frame fade's transition is an inline style, and inline beats a
     stylesheet rule regardless of the media query, so a rule in this
     file would look correct and do nothing. fadeDurationMs() returns 0
     instead, and startAutoplayIfRequested() refuses to start playback,
     both via prefersReducedMotion(). */

  @media (forced-colors: active) {
    .fill,
    .gap-run,
    .export-band,
    .export-handle,
    .crop-window,
    .export-progress span {
      forced-color-adjust: none;
    }
  }
`;
