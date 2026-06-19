import { Sheet } from './ui/Sheet'
import { ExerciseSchema } from './ExerciseSchema'
import { BodyMap, muscleLabel } from './BodyMap'
import type { Exercise, MuscleGroup } from '../types'

const CUE_LABELS = ['Setup', 'Exécution', 'À éviter']

export function ExerciseSheet({
  open,
  onClose,
  exercise,
}: {
  open: boolean
  onClose: () => void
  exercise: Exercise | null
}) {
  if (!exercise) return null

  const highlight: Partial<Record<MuscleGroup, number>> = {}
  for (const m of exercise.muscles?.primary ?? []) highlight[m] = 1
  for (const m of exercise.muscles?.secondary ?? []) highlight[m] = Math.max(highlight[m] ?? 0, 0.45)

  const primary = exercise.muscles?.primary ?? []
  const secondary = exercise.muscles?.secondary ?? []

  return (
    <Sheet open={open} onClose={onClose} title={exercise.name}>
      <div className="mb-4 flex items-center justify-center gap-4">
        <div
          className="glass flex h-32 w-32 items-center justify-center p-3"
          style={{ color: 'var(--accent)' }}
        >
          <ExerciseSchema schema={exercise.schema} animated className="h-full w-full" />
        </div>
        {(primary.length > 0 || secondary.length > 0) && (
          <div className="h-32 w-32" style={{ color: 'var(--text-1)' }}>
            <BodyMap highlight={highlight} className="h-full w-full" />
          </div>
        )}
      </div>

      <div className="mb-4 flex flex-wrap justify-center gap-2 text-[13px]">
        <span className="rounded-full px-3 py-1" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
          {exercise.sets} × {exercise.repRange}
        </span>
        {exercise.tempo && (
          <span className="rounded-full px-3 py-1" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
            Tempo {exercise.tempo}
          </span>
        )}
      </div>

      {(primary.length > 0 || secondary.length > 0) && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          {primary.map((m) => (
            <span key={m} className="rounded-full px-3 py-1 text-[13px] font-medium" style={{ background: 'rgb(var(--accent-rgb))', color: '#fff' }}>
              {muscleLabel(m)}
            </span>
          ))}
          {secondary.map((m) => (
            <span key={m} className="rounded-full px-3 py-1 text-[13px]" style={{ background: 'rgba(var(--accent-rgb),0.16)', color: 'var(--accent)' }}>
              {muscleLabel(m)}
            </span>
          ))}
        </div>
      )}

      {exercise.cues && exercise.cues.length > 0 && (
        <div className="glass space-y-3 p-4">
          {exercise.cues.map((cue, i) => (
            <div key={i} className="flex gap-3">
              <span
                className="mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
                style={{ background: 'var(--glass-bg)', color: 'var(--text-2)', border: '1px solid var(--glass-border)' }}
              >
                {CUE_LABELS[i] ?? '•'}
              </span>
              <p className="text-[15px] leading-snug">{cue}</p>
            </div>
          ))}
        </div>
      )}

      <p className="mt-3 text-center text-[12px]" style={{ color: 'var(--text-2)' }}>
        Repère mémoire — un slot photo/vidéo perso arrivera ici.
      </p>
    </Sheet>
  )
}
