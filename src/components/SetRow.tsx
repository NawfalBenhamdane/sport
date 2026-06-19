import type { SetLog } from '../types'
import type { RepRecord } from '../lib/progression'
import { parseNum } from '../lib/util'
import { CheckIcon } from './icons'

export function SetRow({
  index,
  set,
  prev,
  records,
  showRpe,
  onChange,
  onToggle,
}: {
  index: number
  set: SetLog
  prev: { weightKg: number | null; reps: number | null } | null
  records: Map<number, RepRecord>
  showRpe: boolean
  onChange: (patch: Partial<SetLog>) => void
  onToggle: () => void
}) {
  // Record pour le nombre de reps en cours de saisie
  const rec = set.reps != null ? records.get(set.reps) : undefined
  const beaten = rec != null && set.weightKg != null && set.weightKg > rec.weightKg
  // 1re fois à ce nombre de reps (pas d'historique) mais valeurs saisies
  const firstAtReps = rec == null && set.reps != null && set.weightKg != null

  return (
    <div
      className="rounded-2xl px-1 py-1.5"
      style={{
        background: set.done ? 'rgba(var(--success-rgb),0.14)' : 'transparent',
        transition: 'background 0.2s ease',
      }}
    >
      <div className="flex items-center gap-2">
        <span className="w-5 shrink-0 text-center text-[14px] font-bold" style={{ color: 'var(--text-2)' }}>
          {index + 1}
        </span>

        <input
          className="set-input flex-1"
          type="text"
          inputMode="decimal"
          aria-label={`Poids série ${index + 1}`}
          placeholder={prev?.weightKg != null ? String(prev.weightKg) : 'kg'}
          value={set.weightKg ?? ''}
          onChange={(e) => onChange({ weightKg: parseNum(e.target.value) })}
        />
        <span className="text-[14px]" style={{ color: 'var(--text-2)' }}>
          ×
        </span>
        <input
          className="set-input flex-1"
          type="text"
          inputMode="numeric"
          aria-label={`Répétitions série ${index + 1}`}
          placeholder={prev?.reps != null ? String(prev.reps) : 'reps'}
          value={set.reps ?? ''}
          onChange={(e) => onChange({ reps: parseNum(e.target.value) })}
        />

        {showRpe && (
          <input
            className="set-input w-14 shrink-0"
            type="text"
            inputMode="decimal"
            aria-label={`RPE série ${index + 1}`}
            placeholder="RPE"
            value={set.rpe ?? ''}
            onChange={(e) => onChange({ rpe: parseNum(e.target.value) })}
          />
        )}

        <button
          onClick={onToggle}
          aria-label={set.done ? 'Série faite' : 'Marquer la série'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90"
          style={
            set.done
              ? { background: 'var(--success)', color: '#fff' }
              : { border: '2px solid var(--glass-border)', color: 'transparent' }
          }
        >
          <CheckIcon width={20} height={20} strokeWidth={2.6} />
        </button>
      </div>

      {/* Record à ce nombre de reps */}
      {(rec || firstAtReps) && (
        <div className="mt-0.5 pl-7 text-[12px] leading-tight">
          {beaten ? (
            <span style={{ color: 'var(--success)', fontWeight: 600 }}>
              ★ Record battu à {set.reps} reps ! (avant {rec!.weightKg} kg)
            </span>
          ) : firstAtReps ? (
            <span style={{ color: 'var(--accent)' }}>Premier record à {set.reps} reps 🎯</span>
          ) : (
            <span style={{ color: 'var(--text-2)' }}>
              Record à {set.reps} reps :{' '}
              <span style={{ color: 'var(--text-1)', fontWeight: 600 }}>{rec!.weightKg} kg</span>
            </span>
          )}
        </div>
      )}
    </div>
  )
}
