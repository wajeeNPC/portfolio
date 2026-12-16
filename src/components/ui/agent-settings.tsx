import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Settings } from '../../icons'
import { AGENT_STATES, setAgentState, useAgentState } from '../../lib/agent-state'
import { cn } from '../../lib/utils'

/**
 * Settings cog in the header: pick what the hero's particle figure is doing.
 *
 * Motion: the cog turns a sixth of a revolution as the menu opens (a cog turning is what it means), and
 * the menu unfolds out of the cog's corner with a clip reveal. No fade-and-scale pop.
 * The menu stays open while you try states; Escape, a click outside, or the cog closes it.
 */
function AgentSettings({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const state = useAgentState()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const headingId = useId()

  // Close on a click outside or Escape (Escape hands focus back to the cog).
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // On open, put focus on the chosen state so the arrow keys work straight away.
  useEffect(() => {
    if (open) list.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()
  }, [open])

  // Radio-group keys: arrows move and select (in reading order), Home/End jump to the ends.
  const onListKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End']
    if (!keys.includes(e.key)) return
    e.preventDefault()
    const i = AGENT_STATES.findIndex((s) => s.id === state)
    const last = AGENT_STATES.length - 1
    const forward = e.key === 'ArrowDown' || e.key === 'ArrowRight'
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? last : forward ? (i + 1) % (last + 1) : (i + last) % (last + 1)
    setAgentState(AGENT_STATES[next].id)
    list.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus()
  }

  return (
    <div ref={root} className={cn('relative', className)}>
      <button
        ref={button}
        type="button"
        aria-label="Figure settings"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="grid size-11 cursor-pointer place-items-center rounded-full text-ink transition-opacity hover:opacity-60"
      >
        <Settings
          size={20}
          className={cn(
            'transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
            open && 'rotate-60',
          )}
        />
      </button>

      <div
        id={menuId}
        role="dialog"
        aria-labelledby={headingId}
        inert={!open}
        className={cn(
          'absolute top-full right-0 z-50 mt-2 w-72 rounded-xl border border-line bg-surface p-1.5 shadow-lg shadow-black/5 backdrop-blur-md',
          'transition-[clip-path,visibility] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
          open ? 'visible [clip-path:inset(0_0_0_0_round_12px)]' : 'invisible [clip-path:inset(0_0_100%_100%_round_12px)]',
        )}
      >
        <p id={headingId} className="px-2.5 pt-1.5 pb-2 font-montserrat text-xs font-semibold tracking-wide text-muted uppercase">
          Figure state
        </p>
        <div ref={list} role="radiogroup" aria-labelledby={headingId} onKeyDown={onListKey} className="grid grid-cols-2 gap-0.5">
          {AGENT_STATES.map(({ id, label, note }) => {
            const active = state === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-description={note}
                tabIndex={active ? 0 : -1}
                onClick={() => setAgentState(id)}
                className={cn(
                  'flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-left font-montserrat text-sm transition-colors duration-200',
                  active ? 'bg-ink/[0.06] font-medium text-ink' : 'text-ink/75 hover:bg-ink/[0.04] focus-visible:bg-ink/[0.04]',
                )}
              >
                {/* The chosen state is marked with the site's pink dot */}
                <span
                  aria-hidden="true"
                  className={cn('size-1.5 shrink-0 rounded-full transition-colors', active ? 'bg-accent' : 'bg-ink/15')}
                />
                {label}
              </button>
            )
          })}
        </div>
        {/* What the chosen state shows */}
        <p aria-hidden="true" className="mt-1.5 border-t border-line px-2.5 pt-2 pb-1.5 font-montserrat text-xs text-muted">
          {AGENT_STATES.find((s) => s.id === state)?.note}
        </p>
      </div>
    </div>
  )
}

export default AgentSettings
