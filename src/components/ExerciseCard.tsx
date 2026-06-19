import { useState } from 'react'
import type { Exercise, ExerciseLog, SetLog } from '../types'
import { ExerciseSchema } from './ExerciseSchema'
import { SetRow } from './SetRow'
import { CheckIcon, InfoIcon, PlatesIcon } from './icons'
import { suggestNextSet, summarizeExerciseLog, type RepRecord } from '../lib/progression'
import { relativeDay } from '../lib/util'

export function ExerciseCard({
  exercise,
  sets,
  prevLog,
  prevDate,
  repRecords,
  showRpe,
  onChangeSet,
  onToggleSet,
  onResume,
  onOpenInfo,
  onOpenPlate,
}: {
  exercise: Exercise
  sets: SetLog[]
  prevLog: ExerciseLog | null
  prevDate: string | null
  repRecords: Map<number, RepRecord>
  showRpe: boolean
  onChangeSet: (i: number, patch: Partial<SetLog>) => void
  onToggleSet: (i: number) => void
  onResume: () => void
  onOpenInfo: () => void
  onOpenPlate: (weight: number) => void
}) {
  const [collapsed, setCollapsed] = useState(false)
  const doneCount = sets.filter((s) => s.done).length
  const validated = doneCount === sets.length && sets.length > 0

  const prevSummary = prevLog && prevDate ? summarizeExerciseLog(prevLog, prevDate) : null
  const suggestion = suggestNextSet(prevLog, exercise.repRange)
  const plateWeight =
    sets.find((s) => s.weightKg != null)?.weightKg ?? suggestion?.weightKg ?? prevSummary?.topWeight ?? 60

  return (
    <section
      className="glass overflow-hidden p-4"
      style={{ borderColor: validated ? 'rgba(var(--success-rgb),0.5)' : undefined }}
    >
      {/* En-tête */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenInfo}
          className="glass flex h-14 w-14 shrink-0 items-center justify-center p-2 transition-transform active:scale-95"
          style={{ color: validated ? 'var(--success)' : 'var(--accent)', borderRadius: 16 }}
          aria-label="Voir la fiche"
        >
          <ExerciseSchema schema={exercise.schema} className="h-full w-full" />
        </button>

        <button onClick={() => setCollapsed((c) => !c)} className="min-w-0 flex-1 text-left">
          <h3
            className="truncate text-[17px] font-semibold leading-tight"
            style={validated ? { color: 'var(--text-2)', textDecoration: 'line-through' } : undefined}
          >
            {exercise.name}
          </h3>
          <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            {exercise.sets} séries × {exercise.repRange} · {doneCount}/{sets.length} faites
          </p>
        </button>

        {validated ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-full" style={{ background: 'var(--success)', color: '#fff' }}>
            <CheckIcon width={18} height={18} strokeWidth={2.6} />
          </span>
        ) : (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onOpenPlate(plateWeight)}
              aria-label="Calculateur de disques"
              className="flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-90"
              style={{ color: 'var(--text-2)' }}
            >
              <PlatesIcon width={21} height={21} />
            </button>
            <button
              onClick={onOpenInfo}
              aria-label="Infos exercice"
              className="flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-90"
              style={{ color: 'var(--text-2)' }}
            >
              <InfoIcon width={20} height={20} />
            </button>
          </div>
        )}
      </div>

      {/* Rappel perf précédente + suggestion */}
      {!collapsed && (
        <>
          {(prevSummary || suggestion?.bump) && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {prevSummary && (
                <button
                  onClick={onResume}
                  className="rounded-full px-3 py-1 text-[12.5px] transition-transform active:scale-95"
                  style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--text-2)' }}
                >
                  Dernière fois {prevDate ? `· ${relativeDay(prevDate)}` : ''} :{' '}
                  <span style={{ color: 'var(--text-1)', fontWeight: 600 }}>
                    {prevSummary.topReps} reps @ {prevSummary.topWeight} kg
                  </span>
                  <span style={{ color: 'var(--accent)' }}> · Reprendre</span>
                </button>
              )}
              {suggestion?.bump && (
                <span
                  className="rounded-full px-3 py-1 text-[12.5px] font-semibold"
                  style={{ background: 'rgba(var(--accent-rgb),0.16)', color: 'var(--accent)' }}
                >
                  Objectif : {suggestion.weightKg} kg ↑
                </span>
              )}
            </div>
          )}

          {/* Séries */}
          <div className="mt-3 space-y-1">
            {sets.map((s, i) => (
              <SetRow
                key={i}
                index={i}
                set={s}
                prev={prevLog?.sets[i] ? { weightKg: prevLog.sets[i].weightKg, reps: prevLog.sets[i].reps } : null}
                records={repRecords}
                showRpe={showRpe}
                onChange={(patch) => onChangeSet(i, patch)}
                onToggle={() => onToggleSet(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
