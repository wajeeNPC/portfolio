import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowRight } from '../../icons'
import { SITE } from '../../data/site'
import { useLoaderDone } from '../../hooks/useLoaderDone'
import { useAgentState } from '../../lib/agent-state'
import { lazy, Suspense, useEffect, useState } from 'react'
import { INTRO as ACT, INTRO_DURATION, INTRO_EASE } from '../../lib/intro-timeline'
import FlipText from '../ui/flip-text'
import Doodle from '../ui/doodle'
import thought from '../../assets/doodles/thoughts, dreams, clouds, thought bubble, 11.png'
import heartLoop from '../../assets/doodles/arrow, hand drawn, scribble, doodle, heart, reload, refresh, loop, 65.png'
import spark from '../../assets/doodles/spark, sparkle, 26.png'
import braceOpen from '../../assets/doodles/braces, curly braces, symbol, open, character, line.png'
import braceClose from '../../assets/doodles/braces, curly braces, symbol, close, character, line.png'
import wave from '../../assets/doodles/beach, wave, doodle, water, sea, ocean, 2.png'
import speech from '../../assets/doodles/speech bubble, chat, chat bubble, talk, speak, message,  2.png'
import swirl from '../../assets/doodles/swirl, spiral, doodle, scribble, 117.png'
import dots from '../../assets/doodles/snow, rain, drops, weather, sparkle, pattern.png'
import curlyArrow from '../../assets/doodles/arrow, hand drawn, scribble, doodle, down, curvy, curly, down, right, 71.png'
import linkedin from '../../assets/icons/linkedin.svg'
import github from '../../assets/icons/github.svg'
import gmail from '../../assets/icons/gmail.svg'
import whatsapp from '../../assets/icons/whatsapp.svg'

// The particle figure is WebGL plus a large shader: its own chunk, fetched while the loader is up and
// mounted when it lifts, so it never weighs on first paint.
const ParticleAgent = lazy(() => import('../ui/particle-agent'))

/** How tall the particle figure is, as a share of the hero's height. 0.8 = the normal size; 1 = larger (testing). */
const FIGURE_SIZE = 1

/** Seconds the dust takes to gather into the figure. Higher = slower. 0 = the component's original quick snap. */
const FIGURE_ARRIVAL = 3.2

const ROLE = SITE.title
const INTRO =
  'From the first line of code to the last pixel, I build full-stack platforms and intelligent systems that solve real problems, not just demos.'

const SOCIALS = [
  { label: 'LinkedIn', href: SITE.socials.linkedin, icon: linkedin },
  { label: 'GitHub', href: SITE.socials.github, icon: github },
  { label: 'Email', href: `mailto:${SITE.email}`, icon: gmail },
  { label: 'WhatsApp', href: SITE.socials.whatsapp, icon: whatsapp },
]

/*
 * Entrance: acts 2–4 of the intro story (lib/intro-timeline). After the header, the figure gathers;
 * once it has taken shape the text is introduced in reading order (seconds after ACT.TEXT):
 *   greeting 0 · name letters .25+ · role 1.0 · intro 1.25 · button 1.5 (its arrow with it) · socials 1.75
 * and the doodles are sketched into the margins last, from ACT.DOODLES.
 */
const TEXT = { greeting: 0, name: 0.25, role: 1.0, intro: 1.25, actions: 1.5, socials: 1.75 } as const

function useEnter(delay: number, distance = 14) {
  const reduceMotion = useReducedMotion()
  // Held hidden until the page loader lifts, so the entrance plays in view.
  const ready = useLoaderDone()
  const hidden = { opacity: 0, y: reduceMotion ? 0 : distance }
  return {
    initial: hidden,
    animate: ready ? { opacity: 1, y: 0 } : hidden,
    transition: { duration: INTRO_DURATION, ease: INTRO_EASE, delay: reduceMotion ? 0 : ACT.TEXT + delay },
  }
}

/** True `seconds` after `start` turns true (at once under reduced motion). */
function useAfter(start: boolean, seconds: number) {
  const reduceMotion = useReducedMotion()
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!start || done) return
    const id = setTimeout(() => setDone(true), reduceMotion ? 0 : seconds * 1000)
    return () => clearTimeout(id)
  }, [start, done, seconds, reduceMotion])
  return done
}

/**
 * "Shayeed Wajee." centred on one line where it fits, wrapping between the words (never inside one).
 * Each letter blurs into focus, left to right, carrying on across both words.
 */
function Name() {
  const reduceMotion = useReducedMotion()
  const ready = useLoaderDone()
  const lines = [[...SITE.firstName], [...SITE.lastName, '.']]
  let index = 0 // letter count across both words, for the stagger
  return (
    <h1 className="text-[clamp(44px,7vw,112px)] leading-[1.02] font-normal tracking-tight">
      <span className="sr-only">
        {SITE.firstName} {SITE.lastName}, {ROLE}
      </span>
      {lines.map((chars, line) => (
        <span key={line} aria-hidden="true" className={`inline-block whitespace-nowrap ${line === 0 ? 'mr-[0.28em]' : ''}`}>
          {chars.map((char, i) => {
            const delay = ACT.TEXT + TEXT.name + index++ * 0.045
            const isDot = line === 1 && i === chars.length - 1
            const hidden = reduceMotion ? { opacity: 0 } : { opacity: 0, y: '0.15em', filter: 'blur(10px)' }
            return (
              <motion.span
                key={i}
                className={`inline-block ${isDot ? 'text-accent' : ''}`}
                initial={hidden}
                animate={ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : hidden}
                transition={{ duration: INTRO_DURATION, ease: INTRO_EASE, delay: reduceMotion ? 0 : delay }}
              >
                {char}
              </motion.span>
            )
          })}
        </span>
      ))}
    </h1>
  )
}

/**
 * Hand-drawn doodles scattered in a loose ring around the centred text (src/assets/doodles), kept to the
 * edges so they never sit on a word. Positions are percentages of the hero. On phones only the four
 * corner ones show; the side ones would crowd the text.
 */
function Doodles({ shown }: { shown: boolean }) {
  const size = 'w-[clamp(44px,6vw,92px)]'
  const small = 'w-[clamp(28px,3.4vw,52px)]'
  // Act 4: sketched in one by one, round the page, after the text has landed.
  const at = (i: number) => ACT.DOODLES + i * 0.12
  return (
    <div className="pointer-events-none absolute inset-0">
      {/* Top-left: an empty thought bubble */}
      <Doodle src={thought} shown={shown} delay={at(0)} flip className="top-[6%] left-[4%] w-[clamp(64px,8vw,120px)] text-ink" />
      {/* Top-right: a looping arrow that ties itself into a heart */}
      <Doodle src={heartLoop} shown={shown} delay={at(1)} rotate={-8} className={`top-[8%] right-[8%] text-accent ${size}`} />
      {/* Small spark above the name */}
      <Doodle src={spark} shown={shown} delay={at(2)} rotate={12} className={`top-[14%] left-[30%] hidden text-accent md:block ${small}`} />
      {/* Code braces bracketing the text, mid-left and mid-right */}
      <Doodle src={braceOpen} shown={shown} delay={at(3)} rotate={-8} className={`top-[42%] left-[7%] hidden text-ink/50 md:block ${size}`} />
      <Doodle src={braceClose} shown={shown} delay={at(4)} rotate={8} className={`top-[40%] right-[7%] hidden text-ink/50 md:block ${size}`} />
      {/* Bottom-left: a swirl and a wave */}
      <Doodle src={swirl} shown={shown} delay={at(5)} rotate={-10} className={`top-[68%] left-[16%] hidden text-ink/40 lg:block ${small}`} />
      <Doodle src={wave} shown={shown} delay={at(6)} rotate={-6} className={`bottom-[6%] left-[6%] text-ink/60 ${size}`} />
      {/* Bottom-right: a speech bubble (let's talk) and a sprinkle of dots */}
      <Doodle src={speech} shown={shown} delay={at(7)} className={`right-[6%] bottom-[10%] text-accent ${size}`} />
      <Doodle src={dots} shown={shown} delay={at(8)} className={`top-[66%] right-[18%] hidden text-ink/30 lg:block ${small}`} />
    </div>
  )
}

/**
 * Hero, centred: greeting, name, role, intro, the See My Work button and socials, stacked down the middle
 * with the pink/amber glow in the top-right corner.
 */
function Hero() {
  const ready = useLoaderDone()
  const agentState = useAgentState() // picked from the header's settings cog
  // Act 2: the figure joins once the header has settled.
  const figureIn = useAfter(ready, ACT.FIGURE)
  return (
    <div className="relative grid place-items-center py-10 lg:min-h-[calc(100svh-7rem)]">
      {/* The particle figure stands behind the headline in the accent pink. Its grains start as loose dust
          and gather into the bust; the dust itself eases up from nothing over that time, so the first
          frame never flashes a full cloud. Its head turns toward the cursor. It takes no clicks. */}
      {figureIn && (
        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2.4, ease: INTRO_EASE }}
        >
          <Suspense fallback={null}>
            <ParticleAgent
              state={agentState}
              size={FIGURE_SIZE}
              arrival={FIGURE_ARRIVAL}
              className="absolute inset-0 text-accent opacity-60 dark:opacity-80"
              // The dust draws edge to edge of the screen and from the top of the page (behind the header),
              // so it drifts in from beyond the viewport with no box around it. The bottom edge sits
              // mid-page, so it fades out instead of cutting off.
              canvasClassName="-top-32 -bottom-24 left-1/2 w-screen -translate-x-1/2 [mask-image:linear-gradient(to_bottom,black_80%,transparent)]"
            />
          </Suspense>
        </motion.div>
      )}

      <Doodles shown={ready} />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.p className="text-[clamp(22px,2.4vw,36px)] font-light text-muted" {...useEnter(TEXT.greeting)}>
          Hi, I am
        </motion.p>
        {/* The name block shrinks to the name's width, so the role lines up with the right edge of "Wajee." */}
        <div className="flex flex-col items-end">
          <Name />
          <motion.p className="mt-7 font-montserrat text-base text-muted italic sm:text-lg" {...useEnter(TEXT.role, 8)}>
            {ROLE}
          </motion.p>
        </div>

        <motion.p
          className="mt-8 max-w-xl font-montserrat text-base leading-relaxed text-muted sm:text-lg"
          {...useEnter(TEXT.intro, 10)}
        >
          {INTRO}
        </motion.p>

        <motion.div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4" {...useEnter(TEXT.actions, 10)}>
          <span className="relative">
          {/* A curly arrow swooping in toward the button from the upper left */}
          <Doodle
            src={curlyArrow}
            shown={ready}
            delay={ACT.TEXT + TEXT.actions + 0.4}
            className="top-[-70%] right-[calc(100%+6px)] hidden w-14 text-ink sm:block"
          />
          {/* Outline button with the same letter flip as Let's Talk; the side arrow flips last, into a down arrow (it scrolls down the page) */}
          <a
            href="#work"
            aria-label="See My Work"
            className="group inline-flex min-h-11 items-center rounded-lg border border-ink/20 px-6 py-3 font-montserrat text-sm font-semibold text-ink transition-[background-color,border-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-ink/40 hover:bg-ink/[0.04] focus-visible:border-ink/40 focus-visible:bg-ink/[0.04]"
          >
            <FlipText text="See My Work" icon={<ArrowRight size={16} />} hoverIcon={<ArrowDown size={16} />} />
          </a>
          </span>
        </motion.div>

        <motion.div className="mt-12 flex flex-col items-center" {...useEnter(TEXT.socials, 10)}>
          <p className="font-semibold">
            Socials<span className="text-accent">.</span>
          </p>
          <ul className="mt-3 flex items-center justify-center gap-2">
            {SOCIALS.map(({ label, href, icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  aria-label={label}
                  className="grid size-11 place-items-center rounded-xl transition-colors hover:bg-ink/5"
                >
                  <img src={icon} alt="" className={`size-7 ${label === 'GitHub' ? 'dark:invert' : ''}`} />
                </a>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </div>
  )
}

export default Hero
