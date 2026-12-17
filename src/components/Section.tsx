import { useRef, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { INTRO_EASE } from '../lib/intro-timeline'
import { revealDone } from '../lib/reveal'
import RevealHeading from './ui/reveal-heading'

/** Page section with the pink-dot heading. The id links it to the side rail. */
function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string
  title?: string
  intro?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24 py-16 md:py-24">
      {title && <SectionHeader title={title} intro={intro} />}
      {children}
    </section>
  )
}

/** The pink-dot heading on its own, for sections laid out by hand (e.g. full-width ones). */
export function SectionHeader({ title, intro, center = false }: { title: string; intro?: string; center?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const shown = useInView(ref, { once: true, amount: 0.6 })
  const reduceMotion = useReducedMotion()
  return (
    <header ref={ref} className={center ? 'mx-auto mb-10 max-w-2xl text-center' : 'mb-10 max-w-2xl'}>
      <RevealHeading text={title} shown={shown} className="text-3xl font-semibold tracking-tight md:text-4xl" />
      {/* The intro line follows once the headline's words are in */}
      {intro && (
        <motion.p
          className="mt-3 font-montserrat text-base text-muted"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
          animate={shown ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.7, ease: INTRO_EASE, delay: reduceMotion ? 0 : revealDone(title) }}
        >
          {intro}
        </motion.p>
      )}
    </header>
  )
}

/** Dashed box for sections that are designed but not built yet. */
export function Placeholder({ label }: { label: string }) {
  return (
    <div className="grid min-h-48 place-items-center rounded-3xl border-2 border-dashed border-line p-8 text-center font-montserrat text-sm text-muted">
      {label}
    </div>
  )
}

export default Section
