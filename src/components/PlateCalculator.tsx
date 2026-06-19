import { useMemo, useState } from 'react'
import { Sheet } from './ui/Sheet'
import { parseNum } from '../lib/util'

const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25]
const BARS = [20, 15, 10, 0]

function platesPerSide(target: number, bar: number): number[] {
  let perSide = (target - bar) / 2
  const out: number[] = []
  if (perSide <= 0) return out
  for (const p of PLATES) {
    while (perSide >= p - 1e-6) {
      out.push(p)
      perSide = Math.round((perSide - p) * 100) / 100
    }
  }
  return out
}

// Hauteur visuelle du disque selon son poids
const plateHeight = (w: number) => 26 + (w / 25) * 64

export function PlateCalculator({
  open,
  onClose,
  initialWeight = 60,
}: {
  open: boolean
  onClose: () => void
  initialWeight?: number
}) {
  const [weight, setWeight] = useState(String(initialWeight))
  const [bar, setBar] = useState(20)

  const target = parseNum(weight) ?? 0
  const side = useMemo(() => platesPerSide(target, bar), [target, bar])
  const loadable = target >= bar
  const leftover = loadable ? Math.round((target - bar - side.reduce((a, b) => a + b, 0) * 2) * 100) / 100 : 0

  return (
    <Sheet open={open} onClose={onClose} title="Calculateur de disques">
      <label className="mb-3 block">
        <span className="mb-1.5 block text-[14px]" style={{ color: 'var(--text-2)' }}>
          Poids cible (kg)
        </span>
        <input
          className="field text-[20px] font-semibold"
          type="text"
          inputMode="decimal"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
        />
      </label>

      <div className="mb-4">
        <span className="mb-1.5 block text-[14px]" style={{ color: 'var(--text-2)' }}>
          Barre
        </span>
        <div className="grid grid-cols-4 gap-2">
          {BARS.map((b) => (
            <button
              key={b}
              onClick={() => setBar(b)}
              className="btn h-11 min-h-0 text-[15px]"
              style={
                bar === b
                  ? { background: 'var(--accent)', color: '#fff' }
                  : { background: 'var(--glass-bg)', color: 'var(--text-1)', border: '1px solid var(--glass-border)' }
              }
            >
              {b === 0 ? 'Sans' : `${b} kg`}
            </button>
          ))}
        </div>
      </div>

      {/* Barre chargée (SVG) */}
      <div className="glass mb-4 flex items-center justify-center overflow-hidden p-4" style={{ minHeight: 120 }}>
        {loadable && side.length > 0 ? (
          <svg viewBox="0 0 320 120" className="w-full" style={{ color: 'var(--accent)' }}>
            {/* barre */}
            <line x1={20} y1={60} x2={300} y2={60} stroke="var(--text-2)" strokeWidth={6} strokeLinecap="round" />
            <line x1={150} y1={52} x2={150} y2={68} stroke="var(--text-2)" strokeWidth={10} />
            {(() => {
              let x = 156
              return side.map((p, i) => {
                const h = plateHeight(p)
                const w = 11
                const rect = (
                  <g key={i}>
                    <rect x={x} y={60 - h / 2} width={w} height={h} rx={3} fill="currentColor" opacity={0.85} />
                    <text x={x + w / 2} y={60} fontSize={9} fontWeight={700} fill="#fff" textAnchor="middle" dominantBaseline="middle">
                      {p}
                    </text>
                  </g>
                )
                x += w + 3
                return rect
              })
            })()}
          </svg>
        ) : (
          <p className="text-[15px]" style={{ color: 'var(--text-2)' }}>
            {loadable ? 'Barre à vide.' : 'Poids inférieur à la barre.'}
          </p>
        )}
      </div>

      <div className="glass p-4">
        <p className="text-[13px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-2)' }}>
          Par côté
        </p>
        {side.length > 0 ? (
          <p className="mt-1 text-[17px] font-semibold">{side.map((p) => `${p}`).join('  +  ')} kg</p>
        ) : (
          <p className="mt-1 text-[15px]" style={{ color: 'var(--text-2)' }}>
            —
          </p>
        )}
        {leftover > 0 && (
          <p className="mt-1 text-[13px]" style={{ color: 'var(--danger)' }}>
            Reste {leftover} kg non chargeable avec ces disques.
          </p>
        )}
      </div>
    </Sheet>
  )
}
