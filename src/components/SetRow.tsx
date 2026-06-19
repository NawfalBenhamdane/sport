import type { SetLog } from '../types'
import { parseNum } from '../lib/util'
import { CheckIcon } from './icons'

export function SetRow({
  index,
  set,
  prev,
  showRpe,
  onChange,
  onToggle,
}: {
  index: number
  set: SetLog
  prev: { weightKg: number | null; reps: number | null } | null
  showRpe: boolean
  onChange: (patch: Partial<SetLog>) => void
  onToggle: () => void
}) {
  return (
    <div
      className="flex items-center gap-2 rounded-2xl px-1 py-1.5"
      style={{
        background: set.done ? 'rgba(var(--success-rgb),0.14)' : 'transparent',
        transition: 'background 0.2s ease',
      }}
    >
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
  )
}
