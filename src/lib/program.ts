import { DEFAULT_PROGRAM } from '../data/program'
import type { Program, ProgramSession } from '../types'

const KEY = 'sport.program.v1'

export function loadProgram(): Program {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Program
  } catch {
    /* ignore */
  }
  return DEFAULT_PROGRAM
}

export function saveProgram(p: Program): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* ignore */
  }
}

export function resetProgram(): Program {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
  return DEFAULT_PROGRAM
}

export function findSession(p: Program, id: string | undefined): ProgramSession | undefined {
  return p.sessions.find((s) => s.id === id)
}
