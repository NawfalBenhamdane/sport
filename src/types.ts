// Modèle de données du domaine.

export type MuscleGroup =
  | 'chest'
  | 'shoulders'
  | 'rear-delts'
  | 'triceps'
  | 'biceps'
  | 'forearms'
  | 'lats'
  | 'upper-back'
  | 'lower-back'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs'

export interface Exercise {
  id: string
  name: string
  sets: number
  repRange: string
  /** Clé du schéma SVG (voir ExerciseSchema). */
  schema: string
  /** Conseils coachés affichés dans la fiche exo. */
  cues?: string[]
  muscles?: { primary: MuscleGroup[]; secondary?: MuscleGroup[] }
  tempo?: string
}

export interface ProgramSession {
  id: string
  name: string
  /** Sous-titre court (groupes musculaires). */
  focus?: string
  exercises: Exercise[]
}

export interface Program {
  name: string
  sessions: ProgramSession[]
}

// ---------- Historique (IndexedDB) ----------

export interface SetLog {
  weightKg: number | null
  reps: number | null
  rpe?: number | null
  done: boolean
}

export interface ExerciseLog {
  exerciseId: string
  /** Snapshots dénormalisés : l'historique survit à l'édition du programme. */
  name: string
  schema: string
  muscles?: { primary: MuscleGroup[]; secondary?: MuscleGroup[] }
  sets: SetLog[]
}

export interface WorkoutLog {
  id: string
  sessionId: string
  sessionName: string
  /** ISO datetime. */
  date: string
  durationSec?: number
  notes?: string
  entries: ExerciseLog[]
}

export interface Meal {
  id: string
  /** Jour local YYYY-MM-DD (clé de regroupement). */
  day: string
  createdAt: string
  text: string
  proteinG: number
}

export interface BodyWeightEntry {
  /** YYYY-MM-DD. */
  day: string
  kg: number
}

// ---------- Dérivés / vues ----------

export interface PerfSummary {
  date: string
  topWeight: number
  topReps: number
  bestE1rm: number
  volume: number
}

export interface PR {
  exerciseId: string
  name: string
  kind: 'weight' | 'e1rm' | 'volume' | 'reps'
  value: number
  previous: number | null
}
