import type { ReactNode } from 'react'

// Schémas SVG : figure humaine de profil construite à partir d'articulations
// (tête, tronc, bras coude/main, jambe genou/pied) + matériel. Trait épais
// arrondi, currentColor. Chaque mouvement = décor fixe (shared) + 2 poses
// (a = départ, b = fin) animées en crossfade (.pose-a-anim / .pose-b-anim).

type P = [number, number]

interface J {
  head: P
  neck: P
  hip: P
  elbow: P
  hand: P
  knee: P
  foot: P
}

const seg = (a: P, b: P) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
const dot = (p: P, r = 7) => <circle cx={p[0]} cy={p[1]} r={r} fill="currentColor" stroke="none" />

/** Corps : tête, tronc, bras (épaule→coude→main), jambe (hanche→genou→pied). */
function fig(j: J): ReactNode {
  return (
    <>
      {dot(j.head, 7)}
      {seg(j.neck, j.hip)}
      {seg(j.neck, j.elbow)}
      {seg(j.elbow, j.hand)}
      {seg(j.hip, j.knee)}
      {seg(j.knee, j.foot)}
    </>
  )
}

const barbell = (h: P, half = 15, r = 6) => (
  <>
    {seg([h[0] - half, h[1]], [h[0] + half, h[1]])}
    {dot([h[0] - half, h[1]], r)}
    {dot([h[0] + half, h[1]], r)}
  </>
)
const dumbbell = (h: P) => (
  <>
    {seg([h[0] - 8, h[1]], [h[0] + 8, h[1]])}
    {dot([h[0] - 8, h[1]], 4)}
    {dot([h[0] + 8, h[1]], 4)}
  </>
)
const thin = (a: P, b: P) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={3} />

const ArrowUp = ({ x, y1, y2 }: { x: number; y1: number; y2: number }) => (
  <g strokeWidth={3.5} opacity={0.5}>
    <line x1={x} y1={y1} x2={x} y2={y2} />
    <polyline points={`${x - 5},${y2 + 6} ${x},${y2} ${x + 5},${y2 + 6}`} />
  </g>
)
const ArrowDown = ({ x, y1, y2 }: { x: number; y1: number; y2: number }) => (
  <g strokeWidth={3.5} opacity={0.5}>
    <line x1={x} y1={y1} x2={x} y2={y2} />
    <polyline points={`${x - 5},${y2 - 6} ${x},${y2} ${x + 5},${y2 - 6}`} />
  </g>
)

interface Pose {
  shared?: ReactNode
  a: ReactNode
  b: ReactNode
}

const SCHEMAS: Record<string, Pose> = {
  // Allongé sur banc, pousse vertical
  'bench-press': {
    shared: (
      <>
        {thin([18, 92], [104, 92])}
        {thin([30, 92], [30, 106])}
        {thin([92, 92], [92, 106])}
        <ArrowUp x={108} y1={70} y2={44} />
      </>
    ),
    a: (
      <>
        {fig({ head: [32, 70], neck: [42, 73], hip: [88, 78], elbow: [60, 62], hand: [60, 46], knee: [100, 84], foot: [112, 80] })}
        {barbell([60, 46])}
      </>
    ),
    b: (
      <>
        {fig({ head: [32, 70], neck: [42, 73], hip: [88, 78], elbow: [58, 66], hand: [60, 58], knee: [100, 84], foot: [112, 80] })}
        {barbell([60, 58])}
      </>
    ),
  },

  // Banc incliné, haltères
  'incline-press': {
    shared: (
      <>
        {thin([30, 104], [86, 54])}
        {thin([30, 104], [44, 104])}
        <ArrowUp x={104} y1={68} y2={42} />
      </>
    ),
    a: (
      <>
        {fig({ head: [80, 50], neck: [72, 57], hip: [44, 88], elbow: [66, 44], hand: [74, 32], knee: [30, 96], foot: [22, 104] })}
        {dumbbell([74, 32])}
      </>
    ),
    b: (
      <>
        {fig({ head: [80, 50], neck: [72, 57], hip: [44, 88], elbow: [64, 52], hand: [70, 52], knee: [30, 96], foot: [22, 104] })}
        {dumbbell([70, 52])}
      </>
    ),
  },

  // Développé militaire debout
  'overhead-press': {
    shared: <ArrowUp x={96} y1={52} y2={24} />,
    a: (
      <>
        {fig({ head: [60, 30], neck: [60, 38], hip: [60, 74], elbow: [60, 30], hand: [60, 22], knee: [58, 96], foot: [54, 112] })}
        {barbell([60, 22])}
      </>
    ),
    b: (
      <>
        {fig({ head: [60, 30], neck: [60, 38], hip: [60, 74], elbow: [50, 46], hand: [60, 44], knee: [58, 96], foot: [54, 112] })}
        {barbell([60, 44])}
      </>
    ),
  },

  // Élévations latérales
  'lateral-raise': {
    shared: <ArrowUp x={98} y1={70} y2={44} />,
    a: (
      <>
        {fig({ head: [60, 30], neck: [60, 38], hip: [60, 76], elbow: [70, 56], hand: [76, 74], knee: [58, 98], foot: [54, 114] })}
        {dumbbell([76, 74])}
      </>
    ),
    b: (
      <>
        {fig({ head: [60, 30], neck: [60, 38], hip: [60, 76], elbow: [78, 44], hand: [94, 42], knee: [58, 98], foot: [54, 114] })}
        {dumbbell([94, 42])}
      </>
    ),
  },

  // Dips aux barres parallèles
  dips: {
    shared: (
      <>
        {thin([44, 44], [44, 96])}
        {thin([76, 44], [76, 96])}
        {thin([40, 46], [56, 46])}
        {thin([64, 46], [80, 46])}
        <ArrowUp x={102} y1={78} y2={54} />
      </>
    ),
    a: (
      <>
        {fig({ head: [60, 40], neck: [60, 48], hip: [60, 80], elbow: [54, 54], hand: [48, 46], knee: [64, 98], foot: [66, 112] })}
      </>
    ),
    b: (
      <>
        {fig({ head: [60, 52], neck: [60, 60], hip: [60, 92], elbow: [50, 56], hand: [48, 46], knee: [64, 108], foot: [66, 120] })}
      </>
    ),
  },

  // Extension triceps à la poulie
  'triceps-pushdown': {
    shared: (
      <>
        {thin([70, 14], [70, 40])}
        {dot([70, 14], 4)}
        <ArrowDown x={96} y1={52} y2={80} />
      </>
    ),
    a: (
      <>
        {fig({ head: [50, 36], neck: [50, 44], hip: [50, 84], elbow: [58, 64], hand: [66, 52], knee: [48, 104], foot: [44, 116] })}
        {thin([70, 16], [66, 52])}
        {dot([66, 52], 4)}
      </>
    ),
    b: (
      <>
        {fig({ head: [50, 36], neck: [50, 44], hip: [50, 84], elbow: [58, 64], hand: [66, 84], knee: [48, 104], foot: [44, 116] })}
        {thin([70, 16], [66, 84])}
        {dot([66, 84], 4)}
      </>
    ),
  },

  // Tirage vertical assis
  'lat-pulldown': {
    shared: (
      <>
        {thin([60, 10], [60, 18])}
        <ArrowDown x={100} y1={40} y2={66} />
      </>
    ),
    a: (
      <>
        {fig({ head: [60, 50], neck: [60, 57], hip: [60, 84], elbow: [52, 40], hand: [50, 24], knee: [82, 84], foot: [86, 102] })}
        {barbell([60, 22], 22, 5)}
        {thin([60, 18], [60, 22])}
      </>
    ),
    b: (
      <>
        {fig({ head: [60, 50], neck: [60, 57], hip: [60, 84], elbow: [54, 50], hand: [56, 44], knee: [82, 84], foot: [86, 102] })}
        {barbell([60, 42], 18, 5)}
        {thin([60, 18], [60, 42])}
      </>
    ),
  },

  // Rowing barre penché
  'barbell-row': {
    shared: <ArrowUp x={104} y1={88} y2={62} />,
    a: (
      <>
        {fig({ head: [32, 46], neck: [42, 50], hip: [80, 66], elbow: [60, 74], hand: [62, 90], knee: [86, 90], foot: [94, 104] })}
        {barbell([62, 90])}
      </>
    ),
    b: (
      <>
        {fig({ head: [32, 46], neck: [42, 50], hip: [80, 66], elbow: [58, 60], hand: [58, 68], knee: [86, 90], foot: [94, 104] })}
        {barbell([58, 68])}
      </>
    ),
  },

  // Tirage horizontal assis
  'seated-row': {
    shared: (
      <>
        {thin([92, 28], [92, 88])}
        {thin([24, 88], [44, 88])}
        <ArrowUp x={16} y1={70} y2={48} />
      </>
    ),
    a: (
      <>
        {fig({ head: [42, 44], neck: [42, 51], hip: [42, 82], elbow: [60, 60], hand: [78, 62], knee: [66, 82], foot: [66, 96] })}
        {thin([90, 40], [78, 62])}
        {dot([78, 62], 4)}
      </>
    ),
    b: (
      <>
        {fig({ head: [40, 44], neck: [40, 51], hip: [40, 82], elbow: [46, 58], hand: [58, 62], knee: [66, 82], foot: [66, 96] })}
        {thin([90, 40], [58, 62])}
        {dot([58, 62], 4)}
      </>
    ),
  },

  // Face pull
  'face-pull': {
    shared: (
      <>
        {thin([92, 24], [92, 36])}
        {dot([92, 24], 4)}
        <ArrowUp x={18} y1={64} y2={44} />
      </>
    ),
    a: (
      <>
        {fig({ head: [50, 44], neck: [50, 52], hip: [50, 86], elbow: [64, 50], hand: [80, 44], knee: [48, 104], foot: [44, 116] })}
        {thin([92, 30], [80, 44])}
        {dot([80, 44], 4)}
      </>
    ),
    b: (
      <>
        {fig({ head: [50, 44], neck: [50, 52], hip: [50, 86], elbow: [56, 44], hand: [62, 38], knee: [48, 104], foot: [44, 116] })}
        {thin([92, 30], [62, 38])}
        {dot([62, 38], 4)}
      </>
    ),
  },

  // Curl barre debout
  'biceps-curl': {
    shared: <ArrowUp x={94} y1={76} y2={52} />,
    a: (
      <>
        {fig({ head: [60, 30], neck: [60, 38], hip: [60, 76], elbow: [60, 58], hand: [64, 80], knee: [58, 98], foot: [54, 114] })}
        {barbell([64, 80], 13, 5)}
      </>
    ),
    b: (
      <>
        {fig({ head: [60, 30], neck: [60, 38], hip: [60, 76], elbow: [60, 58], hand: [56, 50], knee: [58, 98], foot: [54, 114] })}
        {barbell([56, 50], 13, 5)}
      </>
    ),
  },

  // Curl incliné assis
  'incline-curl': {
    shared: (
      <>
        {thin([34, 104], [80, 56])}
        {thin([34, 104], [48, 104])}
        <ArrowUp x={102} y1={92} y2={66} />
      </>
    ),
    a: (
      <>
        {fig({ head: [76, 52], neck: [70, 58], hip: [46, 90], elbow: [68, 64], hand: [72, 88], knee: [32, 98], foot: [24, 106] })}
        {dumbbell([72, 88])}
      </>
    ),
    b: (
      <>
        {fig({ head: [76, 52], neck: [70, 58], hip: [46, 90], elbow: [68, 64], hand: [76, 66], knee: [32, 98], foot: [24, 106] })}
        {dumbbell([76, 66])}
      </>
    ),
  },

  // Squat barre
  squat: {
    shared: <ArrowUp x={98} y1={84} y2={56} />,
    a: (
      <>
        {fig({ head: [60, 28], neck: [60, 36], hip: [60, 72], elbow: [50, 44], hand: [44, 40], knee: [58, 94], foot: [56, 112] })}
        {barbell([60, 38])}
      </>
    ),
    b: (
      <>
        {fig({ head: [58, 44], neck: [58, 52], hip: [54, 82], elbow: [48, 58], hand: [42, 54], knee: [42, 84], foot: [48, 112] })}
        {barbell([58, 54])}
      </>
    ),
  },

  // Soulevé de terre roumain
  rdl: {
    shared: <ArrowUp x={100} y1={84} y2={56} />,
    a: (
      <>
        {fig({ head: [60, 28], neck: [60, 36], hip: [60, 74], elbow: [60, 54], hand: [60, 70], knee: [60, 96], foot: [58, 114] })}
        {barbell([60, 70])}
      </>
    ),
    b: (
      <>
        {fig({ head: [38, 52], neck: [46, 56], hip: [76, 70], elbow: [54, 70], hand: [56, 88], knee: [72, 94], foot: [70, 112] })}
        {barbell([56, 88])}
      </>
    ),
  },

  // Presse à cuisses
  'leg-press': {
    shared: (
      <>
        {thin([18, 56], [18, 92])}
        {thin([18, 92], [40, 92])}
        <ArrowUp x={104} y1={68} y2={42} />
      </>
    ),
    a: (
      <>
        {fig({ head: [28, 70], neck: [34, 74], hip: [54, 82], elbow: [40, 78], hand: [30, 78], knee: [78, 62], foot: [92, 46] })}
        {thin([86, 40], [98, 54])}
      </>
    ),
    b: (
      <>
        {fig({ head: [28, 70], neck: [34, 74], hip: [54, 82], elbow: [40, 78], hand: [30, 78], knee: [70, 72], foot: [76, 58] })}
        {thin([70, 52], [82, 66])}
      </>
    ),
  },

  // Leg curl allongé
  'leg-curl': {
    shared: (
      <>
        {thin([22, 66], [82, 66])}
        <ArrowUp x={100} y1={92} y2={66} />
      </>
    ),
    a: (
      <>
        {fig({ head: [26, 58], neck: [34, 62], hip: [70, 66], elbow: [44, 60], hand: [30, 60], knee: [80, 66], foot: [92, 86] })}
        {dumbbell([92, 86])}
      </>
    ),
    b: (
      <>
        {fig({ head: [26, 58], neck: [34, 62], hip: [70, 66], elbow: [44, 60], hand: [30, 60], knee: [80, 66], foot: [74, 46] })}
        {dumbbell([74, 46])}
      </>
    ),
  },

  // Mollets debout
  'calf-raise': {
    shared: <ArrowUp x={94} y1={86} y2={62} />,
    a: (
      <>
        {fig({ head: [60, 32], neck: [60, 40], hip: [60, 76], elbow: [66, 58], hand: [72, 78], knee: [60, 98], foot: [60, 110] })}
        {dumbbell([72, 78])}
      </>
    ),
    b: (
      <>
        {fig({ head: [60, 24], neck: [60, 32], hip: [60, 68], elbow: [66, 50], hand: [72, 70], knee: [60, 90], foot: [62, 100] })}
        {dumbbell([72, 70])}
      </>
    ),
  },
}

const FALLBACK: Pose = {
  shared: (
    <>
      {dot([60, 40], 7)}
      {seg([60, 47], [60, 84])}
      {seg([60, 60], [44, 74])}
      {seg([60, 60], [76, 74])}
      {seg([60, 84], [48, 108])}
      {seg([60, 84], [72, 108])}
    </>
  ),
  a: (
    <text x={84} y={36} fontSize={26} fontWeight={700} fill="currentColor" stroke="none">
      ?
    </text>
  ),
  b: <></>,
}

export function ExerciseSchema({
  schema,
  animated = false,
  className,
}: {
  schema: string
  animated?: boolean
  className?: string
}) {
  const def = SCHEMAS[schema] ?? FALLBACK
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {def.shared}
      <g className={animated ? 'pose-a-anim' : undefined}>{def.a}</g>
      {animated && <g className="pose-b-anim">{def.b}</g>}
    </svg>
  )
}

export const hasSchema = (key: string): boolean => key in SCHEMAS
export const SCHEMA_KEYS: string[] = Object.keys(SCHEMAS)
