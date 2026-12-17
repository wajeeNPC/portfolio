import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { INTRO_EASE } from '../../lib/intro-timeline'
import { DOT_AFTER, WORD_GAP, WORD_RISE } from '../../lib/reveal'

/**
 * A section headline that writes itself in as it scrolls into view: each word rises up out of its own
 * clipped line, one after another, and the pink full stop drops in last, landing on the baseline like
 * the stop at the end of a sentence. Plays once. Screen readers get the plain heading.
 *
 * `shown` plays it from outside (e.g. a whole header coming into view); left out, it watches itself.
 */
function RevealHeading({ text, className, shown }: { text: string; className?: string; shown?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduceMotion = useReducedMotion()
  const show = shown ?? inView
  const words = text.split(/\s+/)

  return (
    <h2 ref={ref} className={className}>
      <span className="sr-only">{text}.</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          // The clip line: padded below (and pulled back up) so descenders like g and p are not cut off.
          <span key={i} className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              initial={reduceMotion ? { opacity: 0 } : { y: '110%' }}
              animate={show ? (reduceMotion ? { opacity: 1 } : { y: '0%' }) : undefined}
              transition={{ duration: reduceMotion ? 0.3 : WORD_RISE, ease: INTRO_EASE, delay: reduceMotion ? 0 : i * WORD_GAP }}
            >
              {word}
              {i < words.length - 1 && ' '}
            </motion.span>
          </span>
        ))}
        <motion.span
          className="inline-block text-accent"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: '-0.7em' }}
          animate={show ? { opacity: 1, y: 0 } : undefined}
          transition={
            reduceMotion
              ? { duration: 0.3 }
              : { type: 'spring', stiffness: 520, damping: 22, delay: words.length * WORD_GAP + WORD_RISE * 0.5 + DOT_AFTER }
          }
        >
          .
        </motion.span>
      </span>
    </h2>
  )
}

export default RevealHeading
