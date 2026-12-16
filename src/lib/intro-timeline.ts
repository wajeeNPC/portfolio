/*
 * The first-visit story, in seconds after the page loader lifts. Each act starts as the one before it
 * is settling, so it reads as one slow sequence instead of everything at once:
 *
 *   1. HEADER   the frame of the page settles in: logo, then the links left to right, then the controls
 *   2. FIGURE   the particle figure gathers itself out of loose dust behind where the name will be
 *   3. TEXT     once it has taken shape it is introduced: greeting, name, role, intro, button, socials
 *   4. DOODLES  the margins get sketched in last, like notes added around a finished page
 *
 * Tune the pacing here; every piece reads from these. Reduced motion skips all delays.
 */
export const INTRO = {
  HEADER: 0,
  FIGURE: 1.0,
  // The figure gathers slowly (Hero's FIGURE_ARRIVAL), so the text waits until it has mostly formed.
  TEXT: 3.2,
  DOODLES: 5.1,
} as const

/** Slow and soft: a long ease-out with no snap at the end. */
export const INTRO_EASE = [0.22, 1, 0.36, 1] as const

/** How long each piece takes to settle. Longer than a UI transition on purpose: this is the opening. */
export const INTRO_DURATION = 0.9
