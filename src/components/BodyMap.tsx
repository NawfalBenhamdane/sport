import type { CSSProperties } from 'react'
import type { MuscleGroup } from '../types'

// Deux silhouettes minimalistes (avant + arrière). Chaque groupe musculaire
// est un overlay dont l'opacité reflète l'intensité (0→1). Réutilisé par la
// fiche exo (muscles ciblés) et la heatmap de récupération (brique 6).

type Highlight = Partial<Record<MuscleGroup, number>>

const ACCENT = 'rgb(var(--accent-rgb))'
const BASE = 'var(--text-2)'

export function BodyMap({
  highlight = {},
  className,
}: {
  highlight?: Highlight
  className?: string
}) {
  const region = (g: MuscleGroup): CSSProperties => ({
    fill: ACCENT,
    opacity: Math.max(0, Math.min(1, highlight[g] ?? 0)) * 0.9,
    transition: 'opacity 0.35s ease',
  })

  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
      {/* ---------- Silhouette de base (avant + arrière) ---------- */}
      <g style={{ fill: BASE, opacity: 0.16 }} stroke="none">
        {/* AVANT */}
        <circle cx={60} cy={18} r={10} />
        <rect x={44} y={30} width={32} height={48} rx={12} />
        <rect x={32} y={32} width={11} height={40} rx={5} />
        <rect x={77} y={32} width={11} height={40} rx={5} />
        <rect x={47} y={78} width={12} height={54} rx={6} />
        <rect x={61} y={78} width={12} height={54} rx={6} />
        {/* ARRIÈRE */}
        <circle cx={180} cy={18} r={10} />
        <rect x={164} y={30} width={32} height={48} rx={12} />
        <rect x={152} y={32} width={11} height={40} rx={5} />
        <rect x={197} y={32} width={11} height={40} rx={5} />
        <rect x={167} y={78} width={12} height={54} rx={6} />
        <rect x={181} y={78} width={12} height={54} rx={6} />
      </g>

      {/* ---------- Overlays AVANT ---------- */}
      <ellipse cx={48} cy={36} rx={7} ry={5} style={region('shoulders')} />
      <ellipse cx={72} cy={36} rx={7} ry={5} style={region('shoulders')} />
      <ellipse cx={60} cy={44} rx={13} ry={8} style={region('chest')} />
      <ellipse cx={60} cy={62} rx={10} ry={9} style={region('abs')} />
      <ellipse cx={37} cy={50} rx={5} ry={8} style={region('biceps')} />
      <ellipse cx={83} cy={50} rx={5} ry={8} style={region('biceps')} />
      <ellipse cx={37} cy={66} rx={4} ry={7} style={region('forearms')} />
      <ellipse cx={83} cy={66} rx={4} ry={7} style={region('forearms')} />
      <ellipse cx={53} cy={96} rx={6} ry={12} style={region('quads')} />
      <ellipse cx={67} cy={96} rx={6} ry={12} style={region('quads')} />
      <ellipse cx={53} cy={120} rx={5} ry={9} style={region('calves')} />
      <ellipse cx={67} cy={120} rx={5} ry={9} style={region('calves')} />

      {/* ---------- Overlays ARRIÈRE ---------- */}
      <ellipse cx={168} cy={36} rx={7} ry={5} style={region('rear-delts')} />
      <ellipse cx={192} cy={36} rx={7} ry={5} style={region('rear-delts')} />
      <ellipse cx={180} cy={42} rx={13} ry={7} style={region('upper-back')} />
      <ellipse cx={180} cy={56} rx={12} ry={9} style={region('lats')} />
      <ellipse cx={157} cy={50} rx={5} ry={8} style={region('triceps')} />
      <ellipse cx={203} cy={50} rx={5} ry={8} style={region('triceps')} />
      <ellipse cx={180} cy={70} rx={9} ry={5} style={region('lower-back')} />
      <ellipse cx={173} cy={84} rx={6} ry={6} style={region('glutes')} />
      <ellipse cx={187} cy={84} rx={6} ry={6} style={region('glutes')} />
      <ellipse cx={173} cy={102} rx={6} ry={11} style={region('hamstrings')} />
      <ellipse cx={187} cy={102} rx={6} ry={11} style={region('hamstrings')} />
      <ellipse cx={173} cy={122} rx={5} ry={8} style={region('calves')} />
      <ellipse cx={187} cy={122} rx={5} ry={8} style={region('calves')} />
    </svg>
  )
}

const LABELS: Record<MuscleGroup, string> = {
  chest: 'Pectoraux',
  shoulders: 'Épaules',
  'rear-delts': 'Arrière d’épaules',
  triceps: 'Triceps',
  biceps: 'Biceps',
  forearms: 'Avant-bras',
  lats: 'Grand dorsal',
  'upper-back': 'Haut du dos',
  'lower-back': 'Lombaires',
  quads: 'Quadriceps',
  hamstrings: 'Ischios',
  glutes: 'Fessiers',
  calves: 'Mollets',
  abs: 'Abdos',
}

export function muscleLabel(g: MuscleGroup): string {
  return LABELS[g] ?? g
}
