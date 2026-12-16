import { useSyncExternalStore } from 'react'
import type { ParticleAgentState } from '../components/ui/particle-agent'

/*
 * Which state the hero's particle figure is in, chosen by the visitor from the header's settings cog.
 * A tiny shared store (the header writes it, the hero reads it), remembered across visits.
 *
 * The list lives here, not in particle-agent.tsx, so the header can show it without pulling the WebGL
 * figure into the main bundle (the type import above is erased at build time).
 */

export const AGENT_STATES: { id: ParticleAgentState; label: string; note: string }[] = [
  { id: 'idle', label: 'Idle', note: 'At rest. Looks at your cursor.' },
  { id: 'listening', label: 'Listening', note: 'Leans in, face brightens.' },
  { id: 'thinking', label: 'Thinking', note: 'Bands of light circle the head.' },
  { id: 'voice', label: 'Voice', note: 'Rings spread from both ears.' },
  { id: 'research', label: 'Research', note: 'A turning grid of lines.' },
  { id: 'review', label: 'Review', note: 'A beam writes lines of text.' },
  { id: 'analyse', label: 'Analyse', note: 'Columns rise and fall.' },
  { id: 'reading', label: 'Reading', note: 'Eyes open and scan.' },
  { id: 'speaking', label: 'Speaking', note: 'A voice line where a mouth would be.' },
  { id: 'streaming', label: 'Streaming', note: 'Particles stream off the head.' },
  { id: 'error', label: 'Error', note: 'Slices slip sideways.' },
  { id: 'asleep', label: 'Asleep', note: 'Head down, breathing slowly.' },
]

const KEY = 'agent-state'
const VALID = new Set<string>(AGENT_STATES.map((s) => s.id))

function read(): ParticleAgentState {
  try {
    const saved = localStorage.getItem(KEY)
    // Only accept a known id: storage is visitor-controlled.
    if (saved && VALID.has(saved)) return saved as ParticleAgentState
  } catch {
    // Storage blocked (private mode, policy): fall back to the default.
  }
  return 'idle'
}

let current: ParticleAgentState = typeof window === 'undefined' ? 'idle' : read()
const listeners = new Set<() => void>()

export function setAgentState(next: ParticleAgentState) {
  if (!VALID.has(next) || next === current) return
  current = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Not remembered, but still applied for this visit.
  }
  listeners.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function useAgentState(): ParticleAgentState {
  return useSyncExternalStore(subscribe, () => current, () => 'idle')
}
