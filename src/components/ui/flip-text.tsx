import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../../lib/utils'

/*
 * Letter-flip label (motion borrowed from the LocoPickUp site's top-bar button).
 * Two copies of the label share one grid cell. When the nearest `group` (the link or button around it)
 * is hovered on a real pointer, or keyboard-focused, the resting letters flip forward and drop out one
 * after another while the same letters flip in from above, the icon last. Transitions, not keyframes,
 * so a quick hover-out reverses from wherever the letters are. Styles: .flip-text in index.css.
 *
 * The letters are hidden from screen readers; give the parent link or button its accessible name.
 */

function Letters({ text }: { text: string }) {
  return [...text].map((char, i) => (
    <span key={i} className="flip-l" style={{ '--i': i } as CSSProperties}>
      {char}
    </span>
  ))
}

function FlipText({
  text,
  icon,
  hoverIcon,
  className,
}: {
  text: string
  /** Sits after the label at rest; flips out last. */
  icon?: ReactNode
  /** Flips in last on hover, in the icon's place. Defaults to the resting icon. */
  hoverIcon?: ReactNode
  className?: string
}) {
  const last = [...text].length
  const iconCell = (node: ReactNode) => (
    <span className="flip-l flip-icon" style={{ '--i': last } as CSSProperties}>
      {node}
    </span>
  )
  return (
    <span aria-hidden="true" className={cn('flip-text', className)}>
      <span className="flip-layer flip-out">
        <Letters text={text} />
        {icon && iconCell(icon)}
      </span>
      <span className="flip-layer flip-in">
        <Letters text={text} />
        {(hoverIcon ?? icon) && iconCell(hoverIcon ?? icon)}
      </span>
    </span>
  )
}

export default FlipText
