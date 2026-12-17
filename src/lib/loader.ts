import { gsap } from 'gsap'

/*
 * The page loader lives in index.html (it has to paint before this bundle arrives).
 * This module decides when the page is ready, plays the exit with GSAP, then removes it.
 *
 * Exit: the trace finishes into the full mark, the wordmark lifts away, and the mark zooms out
 * past the viewer while the backdrop fades, so the site appears through it.
 */

/** Never hold the visitor longer than this, even if something on the page is still loading. */
const MAX_WAIT_MS = 5000
/** Keep the loader up at least this long (from navigation start) so it never just flickers. */
const MIN_SHOW_MS = 900

let done = false
const listeners = new Set<() => void>()

/** True once the loader has gone (or there was none). */
export function isLoaderDone() {
  return done
}

/** Calls `fn` when the loader finishes. Returns an unsubscribe function. */
export function onLoaderDone(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

function finish(loader: HTMLElement | null) {
  loader?.remove()
  document.documentElement.classList.remove('is-loading')
  done = true
  listeners.forEach((fn) => fn())
  listeners.clear()
}

function pageReady() {
  const loaded =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }))
  const fonts = document.fonts?.ready.then(() => undefined) ?? Promise.resolve()
  const minShow = new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, MIN_SHOW_MS - performance.now())))
  const ready = Promise.all([loaded, fonts, minShow]).then(() => undefined)
  const cap = new Promise<void>((resolve) => setTimeout(resolve, MAX_WAIT_MS))
  return Promise.race([ready, cap])
}

/** The logo's cut falls 0.3125 for every 1 across; the halves part at right angles to it. */
const CUT_SLOPE = 0.3125

/** A move of `distance` px straight away from the cut: up-left for the top half (pass a negative distance). */
function awayFromCut(distance: number) {
  const length = Math.hypot(CUT_SLOPE, 1)
  return { x: (CUT_SLOPE / length) * distance, y: distance / length }
}

function playExit(loader: HTMLElement) {
  const top = loader.querySelector<HTMLElement>('.loader-top')
  const bottom = loader.querySelector<HTMLElement>('.loader-bottom')
  const traces = Array.from(loader.querySelectorAll<SVGPathElement>('.loader-trace'))
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  loader.setAttribute('aria-busy', 'false')

  if (reduceMotion || !top || !bottom) {
    gsap.to(loader, { autoAlpha: 0, duration: 0.25, ease: 'none', onComplete: () => finish(loader) })
    return
  }

  // Freeze the CSS loop where it is, then let GSAP take the stroke the rest of the way.
  traces.forEach((path) => {
    const offset = parseFloat(getComputedStyle(path).strokeDashoffset) || 0
    path.style.animation = 'none'
    // Mid-wipe (negative offset), restart from empty so the mark always draws in forward.
    path.style.strokeDashoffset = String(offset < 0 ? 1 : offset)
  })

  // Far enough that the top panel's lowest corner (left edge, below centre on the slant) clears the screen.
  const clear = window.innerHeight / 2 + window.innerWidth * (CUT_SLOPE / 2) + 48

  gsap
    .timeline({ defaults: { ease: 'power2.out' }, onComplete: () => finish(loader) })
    // 1. The logo completes.
    .to(traces, { strokeDashoffset: 0, duration: 0.55, stagger: 0.08 })
    // 2. A crack: the halves ease a few pixels apart along the cut, so the split reads before it happens.
    .to(top, { ...awayFromCut(-7), duration: 0.35 }, '+=0.1')
    .to(bottom, { ...awayFromCut(7), duration: 0.35 }, '<')
    // 3. The split: both halves slide off, the page revealed through the widening gap.
    .to(top, { ...awayFromCut(-clear), duration: 0.85, ease: 'power4.inOut' }, '+=0.08')
    .to(bottom, { ...awayFromCut(clear), duration: 0.85, ease: 'power4.inOut' }, '<')
}

/** Starts the loader's exit once the page is ready. Safe to call more than once. */
export function startLoader() {
  const loader = document.getElementById('loader')
  if (!loader) {
    finish(null)
    return
  }
  if (loader.dataset.started) return
  loader.dataset.started = 'true'
  loader.setAttribute('aria-busy', 'true')
  pageReady().then(() => playExit(loader))
}
