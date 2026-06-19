import type { Program, WorkoutLog } from '../types'
import { daysSince } from './util'

/** Séance suggérée = la suivante dans la rotation après la dernière faite. */
export function suggestNextSessionId(program: Program, workouts: WorkoutLog[]): string {
  if (!program.sessions.length) return ''
  if (!workouts.length) return program.sessions[0].id
  const lastId = workouts[0].sessionId // workouts triés du + récent au + ancien
  const idx = program.sessions.findIndex((s) => s.id === lastId)
  if (idx === -1) return program.sessions[0].id
  return program.sessions[(idx + 1) % program.sessions.length].id
}

/** Date ISO de la dernière fois que chaque séance a été faite. */
export function lastDoneBySession(workouts: WorkoutLog[]): Record<string, string> {
  const map: Record<string, string> = {}
  for (const w of workouts) {
    if (!map[w.sessionId]) map[w.sessionId] = w.date
  }
  return map
}

/** Nombre de séances sur les 7 derniers jours. */
export function sessionsThisWeek(workouts: WorkoutLog[]): number {
  return workouts.filter((w) => daysSince(w.date) < 7).length
}
