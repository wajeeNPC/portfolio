import { motion, useReducedMotion } from 'motion/react'
import { useTheme } from '../hooks/useTheme'
import { useLoaderDone } from '../hooks/useLoaderDone'
import { INTRO, INTRO_DURATION, INTRO_EASE } from '../lib/intro-timeline'
import { useActiveSection } from '../hooks/useActiveSection'
import { NAV_ITEMS } from '../data/site'
import { AnimatedThemeToggler } from './ui/animated-theme-toggler'
import { ArrowRight, MessageCircle } from '../icons'
import LogoMark from './ui/logo-mark'
import FlipText from './ui/flip-text'
import AgentSettings from './ui/agent-settings'

const SECTION_IDS = NAV_ITEMS.map((item) => item.id)

/**
 * Act 1 of the intro: each header piece settles down from just above, left to right, once the loader
 * lifts (see lib/intro-timeline). Reduced motion: it simply appears.
 */
function useHeaderEnter() {
  const ready = useLoaderDone()
  const reduceMotion = useReducedMotion()
  return (delay: number) => {
    const hidden = { opacity: 0, y: reduceMotion ? 0 : -12 }
    return {
      initial: hidden,
      animate: ready ? { opacity: 1, y: 0 } : hidden,
      transition: { duration: INTRO_DURATION, ease: INTRO_EASE, delay: reduceMotion ? 0 : INTRO.HEADER + delay },
    }
  }
}

/**
 * Top bar: logo on the left, section links (text only) in the centre, theme toggle and Let's Talk on the
 * right. The centre links show from lg up; below that the floating bottom bar (SideRail) carries them.
 */
function Navbar() {
  const { theme, setTheme } = useTheme()
  const active = useActiveSection(SECTION_IDS)
  const enter = useHeaderEnter()

  // Scrolls away with the page (not sticky).
  return (
    <header className="relative z-40">
      <nav className="mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_auto] items-center gap-6 px-5 py-4 md:px-10 lg:grid-cols-[1fr_auto_1fr]">
        <motion.a
          href="#about"
          className="group flex items-center gap-2.5 justify-self-start text-2xl font-bold tracking-tight text-ink"
          {...enter(0)}
        >
          <LogoMark className="h-7 w-auto shrink-0" />
          <span>
            Wajee<span className="text-accent">.</span>
          </span>
        </motion.a>

        {/* Section links: the same letter flip as the buttons; the current section is ink, the rest muted */}
        <ul aria-label="Sections" className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map(({ id, label }, i) => {
            const isActive = active === id
            return (
              <motion.li key={id} {...enter(0.15 + i * 0.07)}>
                <a
                  href={`#${id}`}
                  aria-label={label}
                  aria-current={isActive ? 'true' : undefined}
                  className={`group inline-flex min-h-11 items-center font-montserrat text-sm font-medium transition-colors duration-300 ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink focus-visible:text-ink'
                  }`}
                >
                  <FlipText text={label} />
                </a>
              </motion.li>
            )
          })}
        </ul>

        <motion.div className="flex items-center gap-1 justify-self-end" {...enter(0.6)}>
          {/* Settings cog: choose what the hero's particle figure is doing */}
          <AgentSettings />
          <AnimatedThemeToggler
            theme={theme}
            onThemeChange={setTheme}
            className="grid size-11 cursor-pointer place-items-center rounded-full text-ink transition-opacity hover:opacity-60 [&_svg]:size-5"
          />
          <a
            href="#contact"
            aria-label="Let's Talk"
            className="group ml-2 inline-flex items-center rounded-lg bg-ink px-5 py-3 font-montserrat text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            {/* The letters flip over on hover; the chat bubble flips last, into an arrow */}
            <FlipText
              text={'Let’s Talk'}
              icon={<MessageCircle size={18} />}
              hoverIcon={<ArrowRight size={18} />}
            />
          </a>
        </motion.div>
      </nav>
    </header>
  )
}

export default Navbar
