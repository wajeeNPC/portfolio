import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'motion/react'
import { SITES, type Site } from '../../data/sites'
import { ArrowUpRight } from '../../icons'
import { SafariFrame } from '../ui/safari-frame'

const EASE = [0.22, 1, 0.36, 1] as const

/** A site's home page in LocoPick's Safari frame. */
function BrowserCard({
  site,
  index,
  rotateY,
  skewY,
  scale,
  wasDragged,
}: {
  site: Site
  index: number
  rotateY: MotionValue<number>
  skewY: MotionValue<number>
  scale: MotionValue<number>
  wasDragged: () => boolean
}) {
  const reduceMotion = useReducedMotion()
  // A drag that ends over the card must not also open the site.
  const guard = (e: React.MouseEvent) => {
    if (wasDragged()) e.preventDefault()
  }
  const frame = <SafariFrame src={site.image} alt={`${site.name} home page`} url={site.address} video={site.video} />
  return (
    <motion.figure
      // Sized like LocoPick's "Real screens": by the window's height at the Safari frame's shape
      // (1203 × 753), so the cards either side peek in. Phones: 84vw, leaving a peek each side.
      className="w-[84vw] shrink-0 [perspective:1400px] md:w-[min(84vw,calc(clamp(300px,58vh,580px)*1203/753))]"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: EASE, delay: reduceMotion ? 0 : index * 0.1 }}
    >
      {/* Inner layer carries the drag tilt; the figure carries the scroll-in rise. */}
      <motion.div style={{ rotateY, skewY, scale }} className="origin-center will-change-transform">
        {site.url ? (
          <a
            href={site.url}
            target="_blank"
            rel="noopener"
            draggable={false}
            onClick={guard}
            aria-label={`${site.name}, opens the live site`}
            className="block select-none"
          >
            {frame}
          </a>
        ) : (
          <div className="select-none">{frame}</div>
        )}
      </motion.div>

      <figcaption className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center">
        <span className="font-montserrat text-sm font-semibold text-ink">{site.name}</span>
        <span className="font-montserrat text-sm text-muted">{site.summary}</span>
        {site.url ? (
          <a
            href={site.url}
            target="_blank"
            rel="noopener"
            draggable={false}
            onClick={guard}
            className="inline-flex items-center gap-1 font-montserrat text-sm font-semibold text-ink underline-offset-4 hover:text-accent hover:underline"
          >
            Visit
            <ArrowUpRight className="size-4" />
          </a>
        ) : (
          <span className="font-montserrat text-sm font-semibold text-muted">Not live yet</span>
        )}
      </figcaption>
    </motion.figure>
  )
}

/**
 * Websites I've built, each as its home page in a browser window, on a row you drag sideways
 * (like LocoPick's "Real screens"). The row keeps its momentum, then settles with a card in the
 * middle; past either end it stretches and springs back. While it moves, the cards lean in 3D in
 * the direction of travel, more the faster it goes. With one site, the drag just stretches and
 * springs back. Reduced motion: no tilt.
 */
function LiveSites() {
  const reduceMotion = useReducedMotion()
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)

  // Tilt from the row's speed, eased so it never jitters, straightening as it slows.
  const velocity = useVelocity(x)
  const tiltTarget = useTransform(velocity, [-2400, 0, 2400], reduceMotion ? [0, 0, 0] : [-16, 0, 16])
  const rotateY = useSpring(tiltTarget, { stiffness: 220, damping: 30 })
  const skewY = useTransform(rotateY, (t) => t * -0.18)
  const scale = useTransform(rotateY, (t) => 1 - Math.abs(t) * 0.004)

  // The row is padded so x = 0 centres the first card (Motion resets x to 0 when the drag mounts,
  // so the centring can't live in x). The row may go from 0 down to the x that centres the last card.
  const [bounds, setBounds] = useState({ left: 0, right: 0, step: 0, pad: 0 })
  // Which card sits in the middle, so a resize keeps it there.
  const current = useRef(0)
  useEffect(() => {
    let last = { step: 0 }
    const measure = () => {
      const viewport = viewportRef.current
      const track = trackRef.current
      const first = track?.firstElementChild as HTMLElement | null
      if (!viewport || !track || !first) return
      const cardW = first.offsetWidth
      // One card plus the gap, measured (the gap scales with the window).
      const second = first.nextElementSibling as HTMLElement | null
      const step = second ? second.offsetLeft - first.offsetLeft : cardW
      const pad = (viewport.offsetWidth - cardW) / 2
      // Read the centred card from the old layout, then keep it in the middle of the new one.
      if (last.step) current.current = Math.min(SITES.length - 1, Math.max(0, Math.round(-x.get() / last.step)))
      last = { step }
      setBounds({ left: -step * (SITES.length - 1), right: 0, step, pad })
      x.set(-current.current * step)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (viewportRef.current) ro.observe(viewportRef.current)
    // Card width follows the window's height too, which the observer above doesn't see.
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [x])

  // Settle on the nearest card once the momentum runs out.
  const snap = (target: number) => {
    if (!bounds.step) return target
    const i = Math.round((bounds.right - target) / bounds.step)
    return bounds.right - Math.min(SITES.length - 1, Math.max(0, i)) * bounds.step
  }

  // Remember whether the last press turned into a drag, so it doesn't also count as a click.
  const dragged = useRef(false)

  return (
    <div ref={viewportRef} className="w-full overflow-x-clip py-2">
      <motion.div
        ref={trackRef}
        drag="x"
        style={{ x, touchAction: 'pan-y', paddingInline: bounds.pad }}
        dragConstraints={{ left: bounds.left, right: bounds.right }}
        dragElastic={0.35}
        dragTransition={{ power: 0.25, timeConstant: 260, modifyTarget: snap, bounceStiffness: 260, bounceDamping: 28 }}
        onPointerDown={() => (dragged.current = false)}
        onDragStart={() => (dragged.current = true)}
        className="flex w-max cursor-grab gap-[clamp(1rem,2.4vw,2.25rem)] select-none active:cursor-grabbing"
      >
        {SITES.map((site, i) => (
          <BrowserCard
            key={site.name}
            site={site}
            index={i}
            rotateY={rotateY}
            skewY={skewY}
            scale={scale}
            wasDragged={() => dragged.current}
          />
        ))}
      </motion.div>

      <p className="mt-8 text-center font-montserrat text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
        {SITES.length > 1 ? 'Drag to browse' : 'Drag it'}
        {SITES.some((s) => s.url) && ' · Click to visit'}
      </p>
    </div>
  )
}

export default LiveSites
