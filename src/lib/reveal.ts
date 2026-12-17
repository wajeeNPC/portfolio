/** Headline reveal timing (components/ui/reveal-heading), shared with what follows a headline. */

/** Seconds between words, how long each takes to rise, and the pause before the full stop lands. */
export const WORD_GAP = 0.07
export const WORD_RISE = 0.85
export const DOT_AFTER = 0.12

/** When a headline's words are in, in seconds: for what follows it (an intro line). */
export function revealDone(text: string) {
  return text.split(/\s+/).length * WORD_GAP + WORD_RISE * 0.6
}
