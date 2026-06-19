import { useMemo } from 'react'
import { createPortal } from 'react-dom'

const COLORS = ['#007aff', '#34c759', '#ff9f0a', '#ff375f', '#5e5ce6', '#64d2ff']

/** Pluie de confettis légère (pur CSS), affichée quand `show` est vrai. */
export function Confetti({ show, count = 70 }: { show: boolean; count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.6 + Math.random() * 1.6,
        color: COLORS[i % COLORS.length],
        scale: 0.7 + Math.random() * 0.8,
        rotate: Math.random() * 360,
      })),
    [count],
  )

  if (!show) return null

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `scale(${p.scale}) rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>,
    document.body,
  )
}
