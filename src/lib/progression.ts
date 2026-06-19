import type { ExerciseLog, PerfSummary, PR, WorkoutLog } from '../types'

/** 1RM estimé (Epley). */
export function epley1RM(weightKg: number, reps: number): number {
  if (reps <= 0 || weightKg <= 0) return 0
  if (reps === 1) return weightKg
  return weightKg * (1 + reps / 30)
}

export function parseRepRange(rr: string): { min: number; max: number } {
  const nums = (rr.match(/\d+/g) ?? []).map(Number)
  if (!nums.length) return { min: 0, max: 0 }
  return { min: Math.min(...nums), max: Math.max(...nums) }
}

/** Résumé d'un exercice pour une séance (séries faites & renseignées). */
export function summarizeExerciseLog(log: ExerciseLog, date: string): PerfSummary | null {
  const done = log.sets.filter((s) => s.done && s.weightKg != null && s.reps != null)
  if (!done.length) return null
  let topWeight = 0
  let topReps = 0
  let bestE1rm = 0
  let volume = 0
  for (const s of done) {
    const w = s.weightKg as number
    const r = s.reps as number
    volume += w * r
    if (w > topWeight || (w === topWeight && r > topReps)) {
      topWeight = w
      topReps = r
    }
    bestE1rm = Math.max(bestE1rm, epley1RM(w, r))
  }
  return {
    date,
    topWeight,
    topReps,
    bestE1rm: Math.round(bestE1rm * 10) / 10,
    volume,
  }
}

/** Dernière séance (la plus récente) contenant cet exercice. */
export function lastPerformanceFor(
  workouts: WorkoutLog[],
  exerciseId: string,
): { date: string; log: ExerciseLog } | null {
  for (const w of workouts) {
    const log = w.entries.find((e) => e.exerciseId === exerciseId)
    if (log && log.sets.some((s) => s.weightKg != null && s.reps != null)) {
      return { date: w.date, log }
    }
  }
  return null
}

/** Historique chronologique (croissant) d'un exercice, pour les graphes. */
export function historyFor(workouts: WorkoutLog[], exerciseId: string): PerfSummary[] {
  return workouts
    .map((w) => {
      const log = w.entries.find((e) => e.exerciseId === exerciseId)
      return log ? summarizeExerciseLog(log, w.date) : null
    })
    .filter((s): s is PerfSummary => s != null)
    .sort((a, b) => a.date.localeCompare(b.date))
}

export interface LoadSuggestion {
  weightKg: number
  reps: number
  /** true = on propose d'augmenter la charge. */
  bump: boolean
}

/** Suggestion de charge basée sur la perf précédente (surcharge progressive). */
export function suggestNextSet(
  lastLog: ExerciseLog | null,
  repRange: string,
): LoadSuggestion | null {
  if (!lastLog) return null
  const done = lastLog.sets.filter((s) => s.done && s.weightKg != null && s.reps != null)
  if (!done.length) return null
  const top = done.reduce((a, b) => ((b.weightKg as number) > (a.weightKg as number) ? b : a))
  const { min, max } = parseRepRange(repRange)
  const w = top.weightKg as number
  const r = top.reps as number
  if (max > 0 && r >= max) {
    return { weightKg: Math.round((w + 2.5) * 2) / 2, reps: min || r, bump: true }
  }
  return { weightKg: w, reps: max ? Math.min(r + 1, max) : r + 1, bump: false }
}

/**
 * Suggère une décharge si le 1RM estimé stagne/baisse sur plusieurs exercices
 * (≥2 exos déclinants sur leurs 3 dernières séances).
 */
export function deloadNudge(workouts: WorkoutLog[]): string | null {
  const ids = new Set<string>()
  for (const w of workouts) for (const e of w.entries) ids.add(e.exerciseId)
  let declining = 0
  let tracked = 0
  for (const id of ids) {
    const h = historyFor(workouts, id)
    if (h.length < 3) continue
    tracked++
    const [a, b, c] = h.slice(-3).map((s) => s.bestE1rm)
    if (c < b && b <= a) declining++
  }
  if (tracked >= 2 && declining >= 2) {
    return 'Tes perfs stagnent sur plusieurs exos — peut-être le moment d’une semaine de décharge : −10 % de charge, même technique.'
  }
  return null
}

export interface RepRecord {
  weightKg: number
  reps: number
  date: string
}

/**
 * Record par nombre de répétitions pour un exercice : meilleur poids jamais
 * réalisé à EXACTEMENT N reps. Map<reps, RepRecord>.
 */
export function repRecords(workouts: WorkoutLog[], exerciseId: string): Map<number, RepRecord> {
  const map = new Map<number, RepRecord>()
  for (const w of workouts) {
    for (const e of w.entries) {
      if (e.exerciseId !== exerciseId) continue
      for (const s of e.sets) {
        if (!s.done || s.weightKg == null || s.reps == null || s.reps <= 0) continue
        const cur = map.get(s.reps)
        if (!cur || s.weightKg > cur.weightKg) {
          map.set(s.reps, { weightKg: s.weightKg, reps: s.reps, date: w.date })
        }
      }
    }
  }
  return map
}

export function totalWorkoutVolume(w: WorkoutLog): number {
  let v = 0
  for (const e of w.entries)
    for (const s of e.sets)
      if (s.done && s.weightKg != null && s.reps != null) v += s.weightKg * s.reps
  return v
}

/**
 * Détecte les records battus par `workout` vs `history` (qui NE contient PAS le workout).
 * Un seul PR par exercice (priorité poids > 1RM estimé), et seulement si historique existant.
 */
export function detectPRs(workout: WorkoutLog, history: WorkoutLog[]): PR[] {
  const prs: PR[] = []
  for (const entry of workout.entries) {
    const cur = summarizeExerciseLog(entry, workout.date)
    if (!cur) continue
    const prior = history
      .map((w) => {
        const log = w.entries.find((e) => e.exerciseId === entry.exerciseId)
        return log ? summarizeExerciseLog(log, w.date) : null
      })
      .filter((s): s is PerfSummary => s != null)
    if (!prior.length) continue // pas de PR à la 1re fois

    const bestWeight = Math.max(...prior.map((s) => s.topWeight))
    const bestE1rm = Math.max(...prior.map((s) => s.bestE1rm))

    if (cur.topWeight > bestWeight) {
      prs.push({ exerciseId: entry.exerciseId, name: entry.name, kind: 'weight', value: cur.topWeight, previous: bestWeight })
    } else if (cur.bestE1rm > bestE1rm) {
      prs.push({ exerciseId: entry.exerciseId, name: entry.name, kind: 'e1rm', value: cur.bestE1rm, previous: bestE1rm })
    }
  }
  return prs
}
