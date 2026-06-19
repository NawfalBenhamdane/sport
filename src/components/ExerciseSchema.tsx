import type { ReactNode } from 'react'

// Schémas SVG minimalistes, profil, trait épais arrondi, currentColor.
// Chaque mouvement = parties fixes (shared) + 2 poses (a = départ, b = fin).
// Animé = crossfade a↔b en boucle (cf. .pose-a-anim / .pose-b-anim dans index.css).

interface Pose {
  shared?: ReactNode
  a: ReactNode
  b: ReactNode
}

const disc = (cx: number, cy: number, r = 6) => (
  <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />
)
const head = (cx: number, cy: number, r = 7) => (
  <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />
)

const ArrowUp = ({ x, y1, y2 }: { x: number; y1: number; y2: number }) => (
  <g strokeWidth={3.5} opacity={0.55}>
    <line x1={x} y1={y1} x2={x} y2={y2} />
    <polyline points={`${x - 5},${y2 + 6} ${x},${y2} ${x + 5},${y2 + 6}`} />
  </g>
)
const ArrowDown = ({ x, y1, y2 }: { x: number; y1: number; y2: number }) => (
  <g strokeWidth={3.5} opacity={0.55}>
    <line x1={x} y1={y1} x2={x} y2={y2} />
    <polyline points={`${x - 5},${y2 - 6} ${x},${y2} ${x + 5},${y2 - 6}`} />
  </g>
)

const SCHEMAS: Record<string, Pose> = {
  'bench-press': {
    shared: (
      <>
        <line x1={20} y1={96} x2={100} y2={96} />
        <line x1={30} y1={96} x2={30} y2={110} />
        <line x1={90} y1={96} x2={90} y2={110} />
        {head(30, 82)}
        <line x1={37} y1={85} x2={94} y2={89} />
        <ArrowUp x={104} y1={74} y2={46} />
      </>
    ),
    a: (
      <>
        <line x1={60} y1={87} x2={62} y2={52} />
        <line x1={44} y1={50} x2={80} y2={50} />
        {disc(44, 50)}
        {disc(80, 50)}
      </>
    ),
    b: (
      <>
        <line x1={60} y1={87} x2={58} y2={68} />
        <line x1={42} y1={66} x2={78} y2={66} />
        {disc(42, 66)}
        {disc(78, 66)}
      </>
    ),
  },

  'incline-press': {
    shared: (
      <>
        <line x1={28} y1={104} x2={86} y2={52} />
        <line x1={28} y1={104} x2={40} y2={104} />
        {head(82, 48)}
        <line x1={76} y1={54} x2={44} y2={92} />
        <ArrowUp x={104} y1={70} y2={40} />
      </>
    ),
    a: (
      <>
        <line x1={72} y1={58} x2={80} y2={32} />
        <line x1={74} y1={32} x2={86} y2={32} />
        {disc(74, 32, 5)}
        {disc(86, 32, 5)}
      </>
    ),
    b: (
      <>
        <line x1={72} y1={58} x2={74} y2={50} />
        <line x1={68} y1={50} x2={80} y2={50} />
        {disc(68, 50, 5)}
        {disc(80, 50, 5)}
      </>
    ),
  },

  'overhead-press': {
    shared: (
      <>
        {head(60, 40)}
        <line x1={60} y1={47} x2={60} y2={86} />
        <line x1={60} y1={86} x2={50} y2={108} />
        <line x1={60} y1={86} x2={70} y2={108} />
        <ArrowUp x={98} y1={56} y2={28} />
      </>
    ),
    a: (
      <>
        <line x1={60} y1={56} x2={58} y2={26} />
        <line x1={42} y1={24} x2={78} y2={24} />
        {disc(42, 24)}
        {disc(78, 24)}
      </>
    ),
    b: (
      <>
        <line x1={60} y1={56} x2={56} y2={48} />
        <line x1={42} y1={46} x2={78} y2={46} />
        {disc(42, 46)}
        {disc(78, 46)}
      </>
    ),
  },

  'lateral-raise': {
    shared: (
      <>
        {head(60, 36)}
        <line x1={60} y1={43} x2={60} y2={84} />
        <line x1={60} y1={84} x2={50} y2={106} />
        <line x1={60} y1={84} x2={70} y2={106} />
        <ArrowUp x={94} y1={70} y2={48} />
        <ArrowUp x={26} y1={70} y2={48} />
      </>
    ),
    a: (
      <>
        <line x1={60} y1={56} x2={44} y2={70} />
        <line x1={60} y1={56} x2={76} y2={70} />
        {disc(42, 71, 5)}
        {disc(78, 71, 5)}
      </>
    ),
    b: (
      <>
        <line x1={60} y1={54} x2={40} y2={50} />
        <line x1={60} y1={54} x2={80} y2={50} />
        {disc(38, 50, 5)}
        {disc(82, 50, 5)}
      </>
    ),
  },

  dips: {
    shared: (
      <>
        <line x1={30} y1={40} x2={30} y2={96} />
        <line x1={90} y1={40} x2={90} y2={96} />
        <line x1={30} y1={48} x2={48} y2={48} />
        <line x1={90} y1={48} x2={72} y2={48} />
        <ArrowUp x={104} y1={78} y2={54} />
      </>
    ),
    a: (
      <>
        {head(58, 40)}
        <line x1={60} y1={47} x2={62} y2={84} />
        <line x1={60} y1={50} x2={48} y2={48} />
        <line x1={60} y1={50} x2={72} y2={48} />
        <line x1={62} y1={84} x2={58} y2={104} />
      </>
    ),
    b: (
      <>
        {head(58, 56)}
        <line x1={60} y1={63} x2={62} y2={96} />
        <line x1={60} y1={66} x2={48} y2={48} />
        <line x1={60} y1={66} x2={72} y2={48} />
        <line x1={62} y1={96} x2={58} y2={112} />
      </>
    ),
  },

  'triceps-pushdown': {
    shared: (
      <>
        <line x1={70} y1={14} x2={70} y2={40} />
        {head(52, 40)}
        <line x1={52} y1={47} x2={52} y2={86} />
        <line x1={52} y1={86} x2={44} y2={108} />
        <line x1={52} y1={86} x2={60} y2={108} />
        <line x1={52} y1={54} x2={66} y2={50} />
        <ArrowDown x={92} y1={52} y2={78} />
      </>
    ),
    a: (
      <>
        <line x1={66} y1={50} x2={70} y2={66} />
        <line x1={64} y1={66} x2={76} y2={66} />
      </>
    ),
    b: (
      <>
        <line x1={66} y1={50} x2={70} y2={88} />
        <line x1={64} y1={88} x2={76} y2={88} />
      </>
    ),
  },

  'lat-pulldown': {
    shared: (
      <>
        <line x1={35} y1={18} x2={85} y2={18} />
        {disc(35, 18, 5)}
        {disc(85, 18, 5)}
        {head(60, 50)}
        <line x1={60} y1={57} x2={60} y2={86} />
        <line x1={60} y1={86} x2={82} y2={86} />
        <line x1={60} y1={86} x2={54} y2={106} />
        <ArrowDown x={100} y1={40} y2={66} />
      </>
    ),
    a: (
      <>
        <line x1={56} y1={48} x2={42} y2={24} />
        <line x1={64} y1={48} x2={78} y2={24} />
        <line x1={40} y1={22} x2={80} y2={22} />
      </>
    ),
    b: (
      <>
        <line x1={56} y1={50} x2={46} y2={40} />
        <line x1={64} y1={50} x2={74} y2={40} />
        <line x1={44} y1={38} x2={76} y2={38} />
      </>
    ),
  },

  'barbell-row': {
    shared: (
      <>
        {head(34, 44)}
        <line x1={40} y1={48} x2={86} y2={66} />
        <line x1={86} y1={66} x2={86} y2={104} />
        <ArrowUp x={104} y1={86} y2={62} />
      </>
    ),
    a: (
      <>
        <line x1={74} y1={62} x2={74} y2={92} />
        <line x1={58} y1={92} x2={90} y2={92} />
        {disc(58, 92)}
        {disc(90, 92)}
      </>
    ),
    b: (
      <>
        <line x1={74} y1={62} x2={74} y2={70} />
        <line x1={58} y1={70} x2={90} y2={70} />
        {disc(58, 70)}
        {disc(90, 70)}
      </>
    ),
  },

  'seated-row': {
    shared: (
      <>
        {head(36, 46)}
        <line x1={36} y1={53} x2={36} y2={82} />
        <line x1={36} y1={82} x2={66} y2={82} />
        <line x1={66} y1={82} x2={66} y2={98} />
        <line x1={88} y1={30} x2={88} y2={86} />
        <ArrowUp x={16} y1={66} y2={44} />
      </>
    ),
    a: (
      <>
        <line x1={40} y1={58} x2={84} y2={64} />
        <line x1={82} y1={58} x2={82} y2={70} />
      </>
    ),
    b: (
      <>
        <line x1={40} y1={58} x2={56} y2={62} />
        <line x1={54} y1={56} x2={54} y2={68} />
      </>
    ),
  },

  'face-pull': {
    shared: (
      <>
        <line x1={92} y1={28} x2={92} y2={40} />
        {head(48, 46)}
        <line x1={48} y1={53} x2={48} y2={88} />
        <line x1={48} y1={88} x2={40} y2={108} />
        <line x1={48} y1={88} x2={56} y2={108} />
        <ArrowUp x={20} y1={64} y2={46} />
      </>
    ),
    a: (
      <>
        <line x1={50} y1={56} x2={74} y2={44} />
        <line x1={50} y1={58} x2={74} y2={50} />
        <line x1={74} y1={40} x2={74} y2={54} />
      </>
    ),
    b: (
      <>
        <line x1={50} y1={56} x2={62} y2={36} />
        <line x1={50} y1={58} x2={62} y2={56} />
        <line x1={60} y1={32} x2={60} y2={60} />
      </>
    ),
  },

  'biceps-curl': {
    shared: (
      <>
        {head(60, 32)}
        <line x1={60} y1={39} x2={60} y2={82} />
        <line x1={60} y1={82} x2={50} y2={106} />
        <line x1={60} y1={82} x2={70} y2={106} />
        <line x1={60} y1={52} x2={56} y2={74} />
        <ArrowUp x={92} y1={74} y2={50} />
      </>
    ),
    a: (
      <>
        <line x1={56} y1={74} x2={70} y2={78} />
        <line x1={64} y1={78} x2={78} y2={78} />
        {disc(64, 78, 5)}
        {disc(78, 78, 5)}
      </>
    ),
    b: (
      <>
        <line x1={56} y1={74} x2={66} y2={52} />
        <line x1={60} y1={50} x2={74} y2={52} />
        {disc(60, 50, 5)}
        {disc(74, 52, 5)}
      </>
    ),
  },

  'incline-curl': {
    shared: (
      <>
        <line x1={34} y1={104} x2={78} y2={56} />
        <line x1={34} y1={104} x2={46} y2={104} />
        {head(74, 52)}
        <line x1={70} y1={56} x2={46} y2={92} />
        <ArrowUp x={100} y1={92} y2={66} />
      </>
    ),
    a: (
      <>
        <line x1={66} y1={62} x2={70} y2={90} />
        <line x1={64} y1={90} x2={78} y2={90} />
        {disc(64, 90, 5)}
        {disc(78, 90, 5)}
      </>
    ),
    b: (
      <>
        <line x1={66} y1={62} x2={72} y2={66} />
        <line x1={66} y1={64} x2={80} y2={66} />
        {disc(66, 64, 5)}
        {disc(80, 66, 5)}
      </>
    ),
  },

  squat: {
    shared: (
      <>
        <ArrowUp x={100} y1={86} y2={56} />
      </>
    ),
    a: (
      <>
        {head(60, 30)}
        <line x1={60} y1={37} x2={60} y2={66} />
        <line x1={60} y1={66} x2={58} y2={88} />
        <line x1={58} y1={88} x2={64} y2={108} />
        <line x1={44} y1={40} x2={76} y2={40} />
        {disc(44, 40)}
        {disc(76, 40)}
      </>
    ),
    b: (
      <>
        {head(58, 48)}
        <line x1={58} y1={55} x2={56} y2={78} />
        <line x1={56} y1={78} x2={42} y2={86} />
        <line x1={42} y1={86} x2={48} y2={108} />
        <line x1={42} y1={56} x2={74} y2={56} />
        {disc(42, 56)}
        {disc(74, 56)}
      </>
    ),
  },

  rdl: {
    shared: (
      <>
        <ArrowUp x={102} y1={84} y2={56} />
        <line x1={60} y1={84} x2={62} y2={108} />
      </>
    ),
    a: (
      <>
        {head(60, 34)}
        <line x1={60} y1={41} x2={60} y2={84} />
        <line x1={60} y1={60} x2={58} y2={86} />
        <line x1={44} y1={88} x2={76} y2={88} />
        {disc(44, 88)}
        {disc(76, 88)}
      </>
    ),
    b: (
      <>
        {head(40, 56)}
        <line x1={46} y1={58} x2={62} y2={78} />
        <line x1={50} y1={66} x2={50} y2={92} />
        <line x1={36} y1={94} x2={68} y2={94} />
        {disc(36, 94)}
        {disc(68, 94)}
      </>
    ),
  },

  'leg-press': {
    shared: (
      <>
        <line x1={20} y1={96} x2={56} y2={96} />
        {head(28, 84)}
        <line x1={34} y1={88} x2={58} y2={86} />
        <line x1={88} y1={26} x2={88} y2={70} />
        <ArrowUp x={104} y1={70} y2={44} />
      </>
    ),
    a: (
      <>
        <line x1={58} y1={86} x2={74} y2={64} />
        <line x1={74} y1={64} x2={82} y2={44} />
        <line x1={78} y1={40} x2={90} y2={48} />
      </>
    ),
    b: (
      <>
        <line x1={58} y1={86} x2={70} y2={74} />
        <line x1={70} y1={74} x2={72} y2={60} />
        <line x1={66} y1={58} x2={78} y2={64} />
      </>
    ),
  },

  'leg-curl': {
    shared: (
      <>
        <line x1={22} y1={64} x2={78} y2={64} />
        {head(28, 56)}
        <line x1={34} y1={64} x2={78} y2={64} />
        <ArrowUp x={100} y1={92} y2={64} />
      </>
    ),
    a: (
      <>
        <line x1={78} y1={64} x2={86} y2={92} />
        {disc(86, 94, 5)}
      </>
    ),
    b: (
      <>
        <line x1={78} y1={64} x2={70} y2={50} />
        {disc(68, 48, 5)}
      </>
    ),
  },

  'calf-raise': {
    shared: (
      <>
        {head(60, 30)}
        <line x1={60} y1={37} x2={60} y2={74} />
        <line x1={60} y1={50} x2={48} y2={46} />
        <line x1={60} y1={50} x2={72} y2={46} />
        {disc(46, 46, 5)}
        {disc(74, 46, 5)}
        <ArrowUp x={96} y1={86} y2={62} />
      </>
    ),
    a: (
      <>
        <line x1={60} y1={74} x2={60} y2={100} />
        <line x1={54} y1={100} x2={68} y2={100} />
      </>
    ),
    b: (
      <>
        <line x1={60} y1={66} x2={60} y2={92} />
        <line x1={56} y1={92} x2={66} y2={100} />
      </>
    ),
  },
}

const FALLBACK: Pose = {
  shared: (
    <>
      {head(60, 40)}
      <line x1={60} y1={47} x2={60} y2={84} />
      <line x1={60} y1={60} x2={44} y2={74} />
      <line x1={60} y1={60} x2={76} y2={74} />
      <line x1={60} y1={84} x2={48} y2={108} />
      <line x1={60} y1={84} x2={72} y2={108} />
    </>
  ),
  a: (
    <text x={86} y={36} fontSize={26} fontWeight={700} fill="currentColor" stroke="none">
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
