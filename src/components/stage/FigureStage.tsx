import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLoaderDone } from '../../hooks/useLoaderDone'
import { createRig, HUG_CUT, UNITS_PER_SLOT, type Rig } from '../../lib/figure-rig'
import { INTRO, INTRO_EASE } from '../../lib/intro-timeline'
import type { ParticleAgentState } from '../ui/particle-agent'

gsap.registerPlugin(ScrollTrigger)

// WebGL plus a large shader: its own chunk, fetched while the loader is up, mounted when it lifts.
const ParticleAgent = lazy(() => import('../ui/particle-agent'))

/** How tall the figure is in the hero, as a share of the hero's height. 0.8 = the normal size; 1 = larger (testing). */
const FIGURE_SIZE = 1

/** Seconds the dust takes to gather into the figure on arrival. Higher = slower. */
const FIGURE_ARRIVAL = 3.2

/** On the intro video: the head's size as a share of the screen height (kept between 64 and 130px). */
const INTRO_HEAD = 0.12

/** Gap in pixels between the video's edge and the frame of dust the figure wraps round it. */
const HUG_GAP = 6
/** The video box's corner radius (rounded-[28px]), so the frame's corners follow it. */
const VIDEO_RADIUS = 28

/**
 * Lying in from a screen edge (Proof on the left, Skills on the right): the head's size as a share of
 * the screen height, how far it is laid over (radians; π/2 ≈ 1.57 is flat on its side), and how far in
 * from the edge the top of the head reaches (share of the screen width). The rest of it is off screen.
 */
const SIDE_HEAD = 0.28
const SIDE_TILT = 1.4
const SIDE_REACH = 0.14

/**
 * THE TELEPORT runs with the scroll (a GSAP ScrollTrigger scrub). It starts as soon as the next section
 * comes up over the figure (its top at TELEPORT_START down the screen) and is done by TELEPORT_END: the
 * first half beams the figure out of where it is (drawn up a column of light), the second beams it into
 * the next place (dropping out of the column into the body). Scroll back and it runs backwards.
 * SCRUB is how many seconds the figure takes to catch up with the scroll (0 = locked to it).
 */
const TELEPORT_START = 'top 85%'
const TELEPORT_END = 'top 35%'
const SCRUB = 0.5

/**
 * On the side, the figure is held on screen while its section scrolls by: it comes up with the section's
 * top (HOLD_DROP below it), stays HOLD_AT down the screen, and leaves with the section's bottom.
 */
const HOLD_DROP = 0.25
const HOLD_AT = 0.4

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

/** Where the figure stands in a scene; `hug` is a rectangle it wraps itself round, if any. */
type Place = Pick<Rig, 'x' | 'y' | 'u' | 'spin'> & { hug?: DOMRect }

interface Scene {
  /** The element that marks the scene. Its section's top arriving sets off the teleport here. */
  find: () => HTMLElement | null
  /** Where to stand, from that element's box (viewport pixels). */
  place: (box: DOMRect, vw: number, vh: number) => Place
  /** The teleport's scroll range, when not the usual TELEPORT_START → TELEPORT_END on the section. */
  range?: { trigger: (mark: HTMLElement) => Element; start: string; end: string }
  /** Drawn in front of the scene's own backdrop (the footer's gradient would hide it), not behind the page. */
  front?: boolean
}

/** On its side, the top of its head `SIDE_REACH` in from the left (side -1) or right (side 1) edge. */
function lying(side: -1 | 1, y: number, vw: number, vh: number): Place {
  const u = clamp(vh * SIDE_HEAD, 120, 300)
  // Turned so the head points in toward the page; the crown is 1.05 units up the figure from its centre.
  const spin = side * SIDE_TILT
  const reach = 1.05 * u * Math.sin(SIDE_TILT)
  const edge = side < 0 ? vw * SIDE_REACH : vw * (1 - SIDE_REACH)
  return { x: edge + side * reach, y, u, spin }
}

/** Lying in from one edge of a section's box, held on screen while the section scrolls by. */
function held(side: -1 | 1, b: DOMRect, vw: number, vh: number): Place {
  const y = Math.min(Math.max(b.top + vh * HOLD_DROP, vh * HOLD_AT), b.bottom - vh * HOLD_DROP)
  return lying(side, y, vw, vh)
}

/** A section further down, by its id. */
function section(id: string, side: -1 | 1): Scene {
  return { find: () => document.getElementById(id), place: (b, vw, vh) => held(side, b, vw, vh) }
}

/*
 * THE SCENES, in page order. Add a section by adding one here: something to find, and where to stand.
 * Down the page it lies in from alternate edges, so every teleport crosses the screen.
 *   hero    centred behind the headline, at rest, its head following the cursor
 *   intro   standing on top of the video, its body poured round it as a frame
 *   proof   left edge, over the numbers
 *   skills  right edge, beside the stack
 *   sites   left · work right · lab left · blog right · contact left
 */
const SCENES: Record<'hero' | 'intro' | 'proof' | 'skills' | 'sites' | 'work' | 'lab' | 'blog' | 'contact' | 'footer', Scene> = {
  hero: {
    find: () => document.querySelector('[data-figure="hero"]'),
    place: (b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2, u: (b.height * FIGURE_SIZE) / UNITS_PER_SLOT, spin: 0 }),
  },
  intro: {
    find: () => document.querySelector('[data-figure="intro"]'),
    place: (b, _vw, vh) => {
      const u = clamp(vh * INTRO_HEAD, 64, 130)
      const hug = new DOMRect(b.left - HUG_GAP, b.top - HUG_GAP, b.width + HUG_GAP * 2, b.height + HUG_GAP * 2)
      // Standing with its cut line on the video's top edge.
      return { x: hug.left + hug.width / 2, y: hug.top + HUG_CUT * u, u, spin: 0, hug }
    },
  },
  proof: {
    find: () => document.querySelector('[data-figure="proof"]'),
    place: (b, vw, vh) => held(-1, b, vw, vh),
  },
  skills: section('skills', 1),
  sites: section('sites', -1),
  work: section('work', 1),
  lab: section('lab', -1),
  blog: section('blog', 1),
  contact: section('contact', -1),
  footer: {
    find: () => document.querySelector('[data-figure="footer"]'),
    // Upright, shoulders on the bottom edge of the page, head rising into the gradient.
    place: (b) => {
      const u = b.height / 1.9
      return { x: b.left + b.width / 2, y: b.bottom - 0.55 * u, u, spin: 0 }
    },
    // From the footer's top coming up to the very end of the page, so it always lands, however tall the screen.
    range: { trigger: (mark) => mark.closest('footer') ?? mark, start: 'top 90%', end: 'bottom bottom' },
    front: true,
  },
}
type SceneId = keyof typeof SCENES
const ORDER: SceneId[] = ['hero', 'intro', 'proof', 'skills', 'sites', 'work', 'lab', 'blog', 'contact', 'footer']

/** In the footer the figure shows off: a new state every FOOTER_EVERY seconds, round this list. */
const FOOTER_STATES: ParticleAgentState[] = [
  'idle',
  'listening',
  'thinking',
  'research',
  'review',
  'analyse',
  'voice',
  'reading',
  'speaking',
  'streaming',
  'asleep',
]
const FOOTER_EVERY = 2

/** What the figure is doing in each scene. */
function stateFor(scene: SceneId, playing: boolean, tick: number): ParticleAgentState {
  switch (scene) {
    case 'hero':
      return 'idle' // at rest, the head turning toward the cursor
    case 'intro':
      return playing ? 'voice' : 'listening'
    case 'proof':
      return 'analyse' // columns rising and falling, over the numbers
    case 'skills':
      return 'thinking' // bands of light circling the head: working it through
    case 'sites':
      return 'research' // a turning grid of latitude and longitude: the web
    case 'work':
      return 'review' // a beam reading down the front, leaving lines of text: the case studies
    case 'lab':
      return 'streaming' // grains streaming off the head: learning in public
    case 'blog':
      return 'reading' // eyes open and flick along the lines: the books
    case 'contact':
      return 'speaking' // a voice line where a mouth would be: let's talk
    case 'footer':
      return FOOTER_STATES[tick % FOOTER_STATES.length] // everything it can do, in turn
  }
}

/**
 * THE FIGURE'S STAGE. One particle figure for the page, on a fixed full-screen layer behind the content.
 * It gets from scene to scene by teleporting, scrubbed with the scroll (a ScrollTrigger per section):
 * as soon as the next section comes up over it, it beams out of one place and down into the next.
 * In between, it follows its spot as the page scrolls (held on screen on the sides).
 */
function FigureStage() {
  const ready = useLoaderDone()
  const reduceMotion = useReducedMotion()
  const [shown, setShown] = useState(false)
  const [scene, setScene] = useState<SceneId>('hero')
  const [playing, setPlaying] = useState(false)
  const rig = useRef(createRig())
  const warp = useRef(0)
  const layer = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  // The footer's state cycle: one step every FOOTER_EVERY seconds while the figure is there.
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (scene !== 'footer') return
    const id = setInterval(() => setTick((t) => t + 1), FOOTER_EVERY * 1000)
    return () => clearInterval(id)
  }, [scene])

  // Act 2 of the intro story: the figure joins once the header has settled.
  useEffect(() => {
    if (!ready || shown) return
    const id = setTimeout(() => setShown(true), reduceMotion ? 0 : INTRO.FIGURE * 1000)
    return () => clearTimeout(id)
  }, [ready, shown, reduceMotion])

  useEffect(() => {
    if (!shown) return
    const marks = ORDER.map((id) => SCENES[id].find())
    if (marks.some((m) => !m)) return
    const video = marks[ORDER.indexOf('intro')] as HTMLElement

    // One scrubbed progress per hand-over: `hops[i]` runs 0 → 1 as the figure teleports into scene i.
    const hops = ORDER.map(() => ({ p: 0 }))
    const ctx = gsap.context(() => {
      ORDER.forEach((_, i) => {
        if (i === 0) return
        const mark = marks[i] as HTMLElement
        const range = SCENES[ORDER[i]].range
        gsap.to(hops[i], {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: range ? range.trigger(mark) : (mark.closest('section') ?? mark),
            start: range?.start ?? TELEPORT_START,
            end: range?.end ?? TELEPORT_END,
            scrub: SCRUB,
          },
        })
      })
    })
    const introAt = ORDER.indexOf('intro')

    let current: SceneId = 'hero'
    let wasPlaying = false
    let visible = true
    const update = () => {
      const r = rig.current
      const vw = window.innerWidth
      const vh = window.innerHeight

      // The scene is the last one more than half beamed into; the beam is brightest (the figure fully
      // gone) at each hand-over's midpoint, which is exactly where the scene switches, so the jump is unseen.
      let index = 0
      let beam = 0
      hops.forEach(({ p }, i) => {
        if (i === 0) return
        if (p >= 0.5) index = i
        const q = 1 - Math.abs(2 * p - 1)
        beam = Math.max(beam, q * q * (3 - 2 * q))
      })
      // With reduced motion it simply moves.
      warp.current = reduceMotion ? 0 : beam
      const scene = ORDER[index]
      if (scene !== current) {
        current = scene
        setScene(scene)
        // Swapped while it is beamed away, so the change of layer is never seen.
        if (stage.current) stage.current.style.zIndex = SCENES[scene].front ? '1' : ''
      }

      const mark = marks[index] as HTMLElement
      const place = SCENES[scene].place(mark.getBoundingClientRect(), vw, vh)
      r.x = place.x
      r.y = place.y
      r.u = place.u
      r.spin = place.spin

      const isPlaying = video.dataset.playing === 'true'
      if (isPlaying !== wasPlaying) {
        wasPlaying = isPlaying
        setPlaying(isPlaying)
      }
      // The frame grows round the video as the figure lands on it, and is drawn back in before it beams away.
      const landed = smooth(0.55, 0.95, hops[introAt].p) * (1 - smooth(0.05, 0.45, hops[introAt + 1]?.p ?? 0))
      r.hug = place.hug ? landed : 0
      if (place.hug) {
        r.hugL = place.hug.left
        r.hugT = place.hug.top
        r.hugR = place.hug.right
        r.hugB = place.hug.bottom
        r.hugRad = VIDEO_RADIUS + HUG_GAP
      }
      // Held still while the video waits; flowing round it while it plays.
      r.hugFlow += ((isPlaying ? 1 : 0) - r.hugFlow) * 0.05

      // Off screen (scrolled well past its scene), the canvas is taken out so its render loop stops.
      const reach = r.u * 1.3 + (warp.current > 0 ? vh : 0)
      const bottom = Math.max(r.y + reach, r.hug > 0.01 ? r.hugB : -Infinity)
      const onScreen = bottom > 0 && r.y - reach < vh
      if (onScreen !== visible && layer.current) {
        visible = onScreen
        layer.current.style.display = onScreen ? '' : 'none'
      }
    }
    update()
    gsap.ticker.add(update)
    return () => {
      gsap.ticker.remove(update)
      ctx.revert()
    }
  }, [shown, reduceMotion])

  if (!shown) return null

  return (
    <motion.div
      ref={stage}
      aria-hidden
      // -z-[1]: behind all content, alongside the paper grain (body::before), and drawn over it.
      className="pointer-events-none fixed inset-0 -z-[1]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2.4, ease: INTRO_EASE }}
    >
      <div ref={layer} className="absolute inset-0">
        <Suspense fallback={null}>
          <ParticleAgent
            state={stateFor(scene, playing, tick)}
            arrival={FIGURE_ARRIVAL}
            rig={rig}
            warp={warp}
            className="absolute inset-0 text-accent opacity-60 dark:opacity-80"
          />
        </Suspense>
      </div>
    </motion.div>
  )
}

export default FigureStage
