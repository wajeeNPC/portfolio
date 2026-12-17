import { useId } from 'react'
import { cn } from '../../lib/utils'

/*
 * The split-window mark (same geometry as the page loader in index.html): a gradient top-left half and an
 * ink bottom-right half, cut on one slant. The ink half follows `currentColor`, so it flips with the theme.
 * Inside a `group`, hovering the group eases the halves apart along the cut, like the loader's exit.
 */
function LogoMark({ className }: { className?: string }) {
  // useId can contain characters that break url(#…) references; keep it to safe ones.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const grad = `logo-grad-${id}`
  const cutTop = `logo-cut-top-${id}`
  const cutBottom = `logo-cut-bottom-${id}`
  const half = 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'

  return (
    <svg viewBox="34 34 96 88" aria-hidden="true" focusable="false" className={cn('overflow-visible', className)}>
      <defs>
        <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1="40" y1="44" x2="123" y2="72">
          <stop offset="0" stopColor="#ffc56f" />
          <stop offset="0.55" stopColor="#ff7bca" />
          <stop offset="1" stopColor="#f22fb0" />
        </linearGradient>
        <clipPath id={cutTop}>
          <polygon points="0,0 160,0 160,52.57 0,102.57" />
        </clipPath>
        <clipPath id={cutBottom}>
          <polygon points="0,104.98 160,54.98 160,160 0,160" />
        </clipPath>
      </defs>
      {/* Halves part at right angles to the cut (slope 0.3125): about 3 units each way. */}
      <g clipPath={`url(#${cutTop})`} className={cn(half, 'group-hover:translate-x-[-0.9px] group-hover:translate-y-[-2.9px]')}>
        <path
          d="M47.1 110V55.05A8 8 0 0 1 55.1 47.05H111.75A8 8 0 0 1 119.75 55.05V80"
          fill="none"
          stroke={`url(#${grad})`}
          strokeWidth="6.2"
        />
      </g>
      <g clipPath={`url(#${cutBottom})`} className={cn(half, 'group-hover:translate-x-[0.9px] group-hover:translate-y-[2.9px]')}>
        <path
          d="M116.35 56V101.4A8 8 0 0 1 108.35 109.4H51.6A8 8 0 0 1 43.6 101.4V82"
          fill="none"
          stroke="currentColor"
          strokeWidth="6.2"
        />
      </g>
    </svg>
  )
}

export default LogoMark
