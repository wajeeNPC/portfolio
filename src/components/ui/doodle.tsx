import { motion, useReducedMotion } from 'motion/react'
import { cn } from '../../lib/utils'

/*
 * A hand-drawn doodle from src/assets/doodles. The PNGs are black line art, so they're used as a mask
 * over `currentColor`: tint them with a text colour (text-ink, text-accent) and they work in dark mode too.
 * Position it with absolute classes.
 *
 * Entrance: when `shown` turns on (after `delay` seconds), the doodle is sketched in, revealed left to
 * right in a few quick stepped strokes, the way a pen would put it down, rather than fading or popping.
 * Then it holds still. Reduced motion: it simply appears.
 */

/** Seven discrete strokes instead of a smooth sweep: reads as drawn, not slid. */
const SKETCH_STEPS = 7
const sketchEase = (t: number) => Math.ceil(t * SKETCH_STEPS) / SKETCH_STEPS

function Doodle({
  src,
  shown,
  delay,
  rotate = 0,
  float = false,
  flip = false,
  className,
  children,
}: {
  src: string
  shown: boolean
  delay: number
  rotate?: number
  float?: boolean
  /** Mirror the drawing left-to-right (text inside stays readable) */
  flip?: boolean
  className?: string
  children?: React.ReactNode
}) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.span
      aria-hidden="true"
      initial={false}
      style={{ rotate }}
      animate={
        reduceMotion
          ? { opacity: shown ? 1 : 0 }
          : { clipPath: shown ? 'inset(-10% -10% -10% -10%)' : 'inset(-10% 110% -10% -10%)' }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.55, delay: shown ? delay : 0, ease: shown ? sketchEase : 'linear' }
      }
      className={cn('pointer-events-none absolute block aspect-square', className)}
    >
      <span
        className={cn('block size-full bg-current', float && 'animate-float', flip && '-scale-x-100')}
        style={{
          maskImage: `url("${src}")`,
          WebkitMaskImage: `url("${src}")`,
          maskSize: 'contain',
          WebkitMaskSize: 'contain',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
        }}
      />
      {children}
    </motion.span>
  )
}

export default Doodle
