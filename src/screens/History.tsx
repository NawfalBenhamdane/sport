import { useEffect, useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Screen } from '../components/ui/Screen'
import { BodyMap } from '../components/BodyMap'
import { CloseIcon } from '../components/icons'
import { deleteWorkout, getBodyWeights, getWorkouts } from '../lib/db'
import { historyFor } from '../lib/progression'
import { balanceData, muscleVolume, normalize, streakWeeks } from '../lib/stats'
import { formatDateFr } from '../lib/util'
import type { BodyWeightEntry, WorkoutLog } from '../types'

const ACCENT = '#0a84ff'
const GREEN = '#34c759'
const AXIS = '#9aa0aa'

export function History() {
  const [workouts, setWorkouts] = useState<WorkoutLog[]>([])
  const [bws, setBws] = useState<BodyWeightEntry[]>([])
  const [exId, setExId] = useState<string>('')

  async function refresh() {
    const [w, b] = await Promise.all([getWorkouts(), getBodyWeights()])
    setWorkouts(w)
    setBws(b)
  }
  useEffect(() => {
    void refresh()
  }, [])

  const exercises = useMemo(() => {
    const map = new Map<string, string>()
    for (const w of workouts)
      for (const e of w.entries)
        if (!map.has(e.exerciseId) && e.sets.some((s) => s.weightKg != null)) map.set(e.exerciseId, e.name)
    return [...map.entries()].map(([id, name]) => ({ id, name }))
  }, [workouts])

  useEffect(() => {
    if (exercises.length && !exercises.some((e) => e.id === exId)) setExId(exercises[0].id)
  }, [exercises, exId])

  const heat = useMemo(() => normalize(muscleVolume(workouts, 7)), [workouts])
  const radar = useMemo(() => balanceData(workouts, 14), [workouts])
  const exChart = useMemo(
    () =>
      historyFor(workouts, exId).map((s) => ({
        label: formatDateFr(s.date),
        e1rm: Math.round(s.bestE1rm),
        kg: s.topWeight,
      })),
    [workouts, exId],
  )
  const bwChart = useMemo(() => bws.map((b) => ({ label: formatDateFr(b.day), kg: b.kg })), [bws])

  if (!workouts.length) {
    return (
      <Screen title="Progrès" subtitle="Historique & progression">
        <div className="glass p-6 text-center">
          <p className="text-[15px]" style={{ color: 'var(--text-2)' }}>
            Termine une séance et tes graphes de progression, ta heatmap musculaire et ton radar
            d’équilibre apparaîtront ici.
          </p>
        </div>
      </Screen>
    )
  }

  return (
    <Screen title="Progrès">
      {/* Stats */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Stat value={`${workouts.length}`} label="séances" />
        <Stat value={`${streakWeeks(workouts)}`} label="sem. de suite" />
        <Stat value={`${workouts.filter((w) => new Date(w.date) > new Date(Date.now() - 7 * 864e5)).length}`} label="cette sem." />
      </div>

      {/* Heatmap de récupération */}
      <section className="glass mb-4 p-5">
        <h2 className="mb-1 text-[15px] font-bold">Récupération (7 j)</h2>
        <p className="mb-2 text-[13px]" style={{ color: 'var(--text-2)' }}>
          Plus c’est coloré, plus le muscle a été sollicité récemment.
        </p>
        <div style={{ color: 'var(--text-1)' }}>
          <BodyMap highlight={heat} className="mx-auto h-44 w-full" />
        </div>
      </section>

      {/* Radar d'équilibre */}
      <section className="glass mb-4 p-5">
        <h2 className="mb-2 text-[15px] font-bold">Équilibre (14 j)</h2>
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer>
            <RadarChart data={radar} outerRadius="72%">
              <PolarGrid stroke={AXIS} strokeOpacity={0.3} />
              <PolarAngleAxis dataKey="axis" tick={{ fill: AXIS, fontSize: 12 }} />
              <Radar dataKey="value" stroke={ACCENT} fill={ACCENT} fillOpacity={0.35} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Progression par exercice */}
      {exercises.length > 0 && (
        <section className="glass mb-4 p-5">
          <h2 className="mb-2 text-[15px] font-bold">Progression</h2>
          <select
            className="field mb-3"
            value={exId}
            onChange={(e) => setExId(e.target.value)}
            style={{ appearance: 'none' }}
          >
            {exercises.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <LineChart data={exChart} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid stroke={AXIS} strokeOpacity={0.15} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: AXIS, fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: AXIS, fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="e1rm" name="1RM est." stroke={ACCENT} strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="kg" name="Charge max" stroke={GREEN} strokeWidth={2} dot={{ r: 2 }} strokeDasharray="4 3" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Poids de corps */}
      {bwChart.length > 1 && (
        <section className="glass mb-4 p-5">
          <h2 className="mb-2 text-[15px] font-bold">Poids de corps</h2>
          <div style={{ width: '100%', height: 180 }}>
            <ResponsiveContainer>
              <LineChart data={bwChart} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid stroke={AXIS} strokeOpacity={0.15} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: AXIS, fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fill: AXIS, fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="kg" name="kg" stroke={ACCENT} strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Historique des séances */}
      <h2 className="mb-2 px-1 text-[14px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-2)' }}>
        Séances passées
      </h2>
      <div className="space-y-2">
        {workouts.map((w) => {
          const done = w.entries.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0)
          return (
            <div key={w.id} className="glass flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-semibold">{w.sessionName}</p>
                <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
                  {formatDateFr(w.date)} · {done} séries
                  {w.durationSec ? ` · ${Math.round(w.durationSec / 60)} min` : ''}
                </p>
              </div>
              <button
                onClick={async () => {
                  await deleteWorkout(w.id)
                  await refresh()
                }}
                aria-label="Supprimer la séance"
                className="flex h-8 w-8 items-center justify-center rounded-full transition-transform active:scale-90"
                style={{ color: 'var(--text-2)' }}
              >
                <CloseIcon width={17} height={17} />
              </button>
            </div>
          )
        })}
      </div>
    </Screen>
  )
}

const tooltipStyle: React.CSSProperties = {
  background: 'var(--glass-strong)',
  border: '1px solid var(--glass-border)',
  borderRadius: 14,
  backdropFilter: 'blur(20px)',
  color: 'var(--text-1)',
  fontSize: 13,
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="glass flex flex-col items-center justify-center py-3">
      <span className="text-[24px] font-bold tabular-nums leading-none" style={{ color: 'var(--accent)' }}>
        {value}
      </span>
      <span className="mt-1 text-center text-[11px]" style={{ color: 'var(--text-2)' }}>
        {label}
      </span>
    </div>
  )
}
