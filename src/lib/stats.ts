import type { MuscleGroup, WorkoutLog } from '../types'
import { daysSince } from './util'

const ALL_MUSCLES: MuscleGroup[] = [
  'chest', 'shoulders', 'rear-delts', 'triceps', 'biceps', 'forearms',
  'lats', 'upper-back', 'lower-back', 'quads', 'hamstrings', 'glutes', 'calves', 'abs',
]

/** Volume (kg) par groupe musculaire sur les `sinceDays` derniers jours. */
export function muscleVolume(workouts: WorkoutLog[], sinceDays = 7): Record<MuscleGroup, number> {
  const vol = Object.fromEntries(ALL_MUSCLES.map((m) => [m, 0])) as Record<MuscleGroup, number>
  for (const w of workouts) {
    if (daysSince(w.date) >= sinceDays) continue
    for (const e of w.entries) {
      let v = 0
      for (const s of e.sets) if (s.done && s.weightKg != null && s.reps != null) v += s.weightKg * s.reps
      if (v <= 0 || !e.muscles) continue
      for (const m of e.muscles.primary) vol[m] += v
      for (const m of e.muscles.secondary ?? []) vol[m] += v * 0.5
    }
  }
  return vol
}

/** Normalise en 0→1 (pour la heatmap). */
export function normalize(vol: Record<MuscleGroup, number>): Partial<Record<MuscleGroup, number>> {
  const max = Math.max(1, ...Object.values(vol))
  const out: Partial<Record<MuscleGroup, number>> = {}
  for (const [k, v] of Object.entries(vol)) out[k as MuscleGroup] = v / max
  return out
}

const AXES: { label: string; groups: MuscleGroup[] }[] = [
  { label: 'Pecs', groups: ['chest'] },
  { label: 'Dos', groups: ['lats', 'upper-back', 'lower-back'] },
  { label: 'Épaules', groups: ['shoulders', 'rear-delts'] },
  { label: 'Bras', groups: ['biceps', 'triceps', 'forearms'] },
  { label: 'Jambes', groups: ['quads', 'hamstrings', 'glutes', 'calves'] },
  { label: 'Core', groups: ['abs'] },
]

/** Volume agrégé par grand groupe, pour le radar d'équilibre. */
export function balanceData(workouts: WorkoutLog[], sinceDays = 14): { axis: string; value: number }[] {
  const vol = muscleVolume(workouts, sinceDays)
  return AXES.map((a) => ({
    axis: a.label,
    value: Math.round(a.groups.reduce((sum, g) => sum + vol[g], 0)),
  }))
}

export function totalSessions(workouts: WorkoutLog[]): number {
  return workouts.length
}

/** Série de semaines consécutives avec ≥1 séance (semaine courante tolérée si vide). */
export function streakWeeks(workouts: WorkoutLog[]): number {
  let streak = 0
  for (let w = 0; w < 520; w++) {
    const has = workouts.some((x) => {
      const d = daysSince(x.date)
      return d >= w * 7 && d < (w + 1) * 7
    })
    if (has) streak++
    else if (w === 0) continue
    else break
  }
  return streak
}
