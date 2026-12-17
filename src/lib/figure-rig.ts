/*
 * The particle figure's RIG: where it stands, how big it is, and what its arms and body are doing.
 * Kept apart from the WebGL component so the page can drive it without pulling in that chunk.
 *
 * EVERY POSITION IS IN CSS PIXELS OF THE CANVAS. The engine converts them to its own units each frame,
 * so a page can aim the figure at an element just by measuring it. Weights run 0..1 and are eased by
 * the page: the engine draws exactly what it is given.
 *
 * Arms are named by the side of the screen they are on: `r` is the arm on the viewer's right, `l` the
 * one on the left. Per arm:
 *   Reach    0 hanging at the side, 1 hand at (Hx, Hy)
 *   Bend     how far the elbow bows out, as a fraction of the arm's length
 *   Line     0..1: the hand's grains run out to (Ex, Ey) as a line
 *   Ring     0..1: they ring the rectangle Rect{L,T,R,B}, starting at its left middle
 *   Dust     0..1: some of them drift off the hand and fade
 *   Warm     0..1: the hand's grains turn from the tint to a warm amber
 *   Occlude  0..1: the arm is hidden behind the `occ` rectangle too
 */

/** Figure units below its centre where the body is cut off to make the hug's frame. */
export const HUG_CUT = -0.72

/** How many figure units of height a slot holds; the bust is ~2.1. */
export const UNITS_PER_SLOT = 2.25

export interface Rig {
  /** The figure's centre, and how many pixels one unit (a head) spans. */
  x: number
  y: number
  u: number
  /**
   * The whole figure turned in the plane of the screen, in radians about its centre: positive tips the
   * head to the left (counter-clockwise), negative to the right. ±π/2 lays it on its side.
   */
  spin: number
  /** Extra head turn, in radians, on top of the state's own pose. */
  yaw: number
  pitch: number
  roll: number
  /**
   * A rectangle the figure is BEHIND: the bust is not drawn inside it while `occOn` is 1. Arms with
   * `occlude` set are hidden inside it too, except in a band `occInset` pixels wide along its edges.
   */
  occL: number
  occT: number
  occR: number
  occB: number
  occOn: number
  occInset: number
  /**
   * THE HUG. At `hug` 1 the figure's chest has poured out round the rectangle `hug{L,T,R,B}` as a frame
   * of dust, growing from the top middle; stand the figure with its cut line (`HUG_CUT` units below its
   * centre) on the rectangle's top edge and it sits on what it holds. `hugScan` 0..1 draws a line across
   * the rectangle at `hugScanY`. `hugFlow` 0 holds the frame still, 1 lets it flow; `hugRad` is its
   * corner radius in pixels, to match what it holds.
   */
  hug: number
  hugL: number
  hugT: number
  hugR: number
  hugB: number
  hugScan: number
  hugScanY: number
  hugFlow: number
  hugRad: number
  rReach: number
  rHx: number
  rHy: number
  rBend: number
  rEx: number
  rEy: number
  rLine: number
  rRing: number
  rRectL: number
  rRectT: number
  rRectR: number
  rRectB: number
  rDust: number
  rWarm: number
  rOcclude: number
  lReach: number
  lHx: number
  lHy: number
  lBend: number
  lEx: number
  lEy: number
  lLine: number
  lRing: number
  lRectL: number
  lRectT: number
  lRectR: number
  lRectB: number
  lDust: number
  lWarm: number
  lOcclude: number
}

/** A rig at rest: arms hanging, nothing held, nothing hidden. */
export function createRig(): Rig {
  const zero = 0
  return {
    x: 0, y: 0, u: 100, spin: zero, yaw: zero, pitch: zero, roll: zero,
    occL: zero, occT: zero, occR: zero, occB: zero, occOn: zero, occInset: zero,
    hug: zero, hugL: zero, hugT: zero, hugR: zero, hugB: zero, hugScan: zero, hugScanY: zero, hugFlow: zero, hugRad: 14,
    rReach: zero, rHx: zero, rHy: zero, rBend: zero, rEx: zero, rEy: zero, rLine: zero, rRing: zero,
    rRectL: zero, rRectT: zero, rRectR: zero, rRectB: zero, rDust: zero, rWarm: zero, rOcclude: zero,
    lReach: zero, lHx: zero, lHy: zero, lBend: zero, lEx: zero, lEy: zero, lLine: zero, lRing: zero,
    lRectL: zero, lRectT: zero, lRectR: zero, lRectB: zero, lDust: zero, lWarm: zero, lOcclude: zero,
  }
}
