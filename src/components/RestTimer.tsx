import { useEffect, useRef, useState } from 'react'
import { beep } from '../lib/sound'
import { CloseIcon } from './icons'

function mmss(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/**
 * Minuteur de repos flottant. Piloté par `endsAt` (timestamp ms) → reste précis
 * même si l'app passe en arrière-plan. Bip à 0.
 */
export function RestTimer({
  endsAt,
  totalSec,
  onAdjust,
  onDismiss,
}: {
  endsAt: number | null
  totalSec: number
  onAdjust: (deltaSec: number) => void
  onDismiss: () => void
}) {
  const [now, setNow] = useState(() => Date.now())
  const beeped = useRef(false)

  useEffect(() => {
    if (endsAt == null) return
    beeped.current = false
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [endsAt])

  // Auto-fermeture peu après la fin
  useEffect(() => {
    if (endsAt == null) return
    const ms = endsAt - Date.now()
    const id = setTimeout(onDismiss, Math.max(0, ms) + 4000)
    return () => clearTimeout(id)
  }, [endsAt, onDismiss])

  if (endsAt == null) return null

  const remainMs = endsAt - now
  const remain = Math.max(0, Math.ceil(remainMs / 1000))
  const done = remainMs <= 0
  if (done && !beeped.current) {
    beeped.current = true
    beep()
  }
  const pct = Math.max(0, Math.min(1, remain / Math.max(1, totalSec)))

  return (
    <div
      className="fixed inset-x-0 z-50 flex justify-center px-5"
      style={{ bottom: 'calc(max(env(safe-area-inset-bottom), 12px) + 86px)' }}
    >
      <div className="glass-strong animate-sheet flex w-full max-w-md items-center gap-3 rounded-3xl p-3">
        <button
          onClick={() => onAdjust(-15)}
          className="btn btn-glass h-11 w-12 min-h-0 p-0 text-[15px] font-semibold"
        >
          −15
        </button>

        <div className="relative flex-1 text-center">
          <div
            className="absolute inset-0 -z-0 origin-left rounded-2xl"
            style={{
              background: done ? 'var(--success)' : 'rgba(var(--accent-rgb),0.18)',
              transform: `scaleX(${done ? 1 : pct})`,
              transition: 'transform 0.25s linear',
              opacity: done ? 0.25 : 1,
            }}
          />
          <div className="relative py-1">
            <div className="text-[22px] font-bold tabular-nums tracking-tight" style={{ color: done ? 'var(--success)' : 'var(--text-1)' }}>
              {done ? 'Repos terminé' : mmss(remain)}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-2)' }}>
              {done ? 'Go !' : 'Repos'}
            </div>
          </div>
        </div>

        <button
          onClick={() => onAdjust(15)}
          className="btn btn-glass h-11 w-12 min-h-0 p-0 text-[15px] font-semibold"
        >
          +15
        </button>
        <button
          onClick={onDismiss}
          aria-label="Passer le repos"
          className="flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-90"
          style={{ color: 'var(--text-2)' }}
        >
          <CloseIcon width={18} height={18} />
        </button>
      </div>
    </div>
  )
}
