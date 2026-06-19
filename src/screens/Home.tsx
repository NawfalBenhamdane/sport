import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../components/ui/Screen'
import { ProgressRing } from '../components/ui/ProgressRing'
import { ChevronRightIcon } from '../components/icons'
import { loadProgram } from '../lib/program'
import { getMealsByDay, getWorkouts } from '../lib/db'
import { lastDoneBySession, sessionsThisWeek, suggestNextSessionId } from '../lib/suggest'
import { deloadNudge } from '../lib/progression'
import { relativeDay, dayKey } from '../lib/util'
import type { Settings } from '../lib/storage'
import type { WorkoutLog } from '../types'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 6) return 'Bonne nuit'
  if (h < 12) return 'Bonjour'
  if (h < 18) return 'Bel après-midi'
  return 'Bonsoir'
}

const WEEK_TARGET = 4

export function Home({ settings }: { settings: Settings }) {
  const navigate = useNavigate()
  const program = useMemo(() => loadProgram(), [])
  const [workouts, setWorkouts] = useState<WorkoutLog[]>([])
  const [proteinToday, setProteinToday] = useState(0)

  useEffect(() => {
    void getWorkouts().then(setWorkouts)
    void getMealsByDay(dayKey()).then((meals) =>
      setProteinToday(meals.reduce((a, m) => a + (m.proteinG || 0), 0)),
    )
  }, [])

  const suggestedId = useMemo(() => suggestNextSessionId(program, workouts), [program, workouts])
  const lastDone = useMemo(() => lastDoneBySession(workouts), [workouts])
  const weekCount = sessionsThisWeek(workouts)
  const proteinTarget = settings.proteinTargetG ?? 0
  const nudge = useMemo(() => deloadNudge(workouts), [workouts])

  return (
    <Screen title={greeting()} subtitle="Prêt à bouger ?">
      {/* Carte « Aujourd'hui » — anneaux */}
      <section className="glass mb-5 flex items-center justify-around gap-2 p-5">
        <div className="flex flex-col items-center">
          <ProgressRing value={weekCount} max={WEEK_TARGET} size={104} stroke={11}>
            <span className="text-[22px] font-bold leading-none">{weekCount}</span>
            <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>
              /{WEEK_TARGET} sem.
            </span>
          </ProgressRing>
          <span className="mt-2 text-[12px] font-medium" style={{ color: 'var(--text-2)' }}>
            Séances
          </span>
        </div>

        <div className="flex flex-col items-center">
          <ProgressRing
            value={proteinToday}
            max={proteinTarget || 1}
            size={104}
            stroke={11}
            color="var(--success)"
          >
            <span className="text-[20px] font-bold leading-none">{proteinToday}</span>
            <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>
              {proteinTarget ? `/${proteinTarget} g` : 'g'}
            </span>
          </ProgressRing>
          <span className="mt-2 text-[12px] font-medium" style={{ color: 'var(--text-2)' }}>
            Protéines
          </span>
        </div>
      </section>

      {nudge && (
        <div
          className="glass mb-5 p-4 text-[14px] leading-snug"
          style={{ borderColor: 'rgba(var(--accent-rgb),0.4)' }}
        >
          <span className="font-semibold" style={{ color: 'var(--accent)' }}>
            💡 Conseil ·{' '}
          </span>
          {nudge}
        </div>
      )}

      <h2 className="mb-2 px-1 text-[14px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-2)' }}>
        Séances
      </h2>
      <div className="space-y-3">
        {program.sessions.map((s) => {
          const suggested = s.id === suggestedId
          const last = lastDone[s.id]
          return (
            <button
              key={s.id}
              onClick={() => navigate(`/workout/${s.id}`)}
              className="glass flex w-full items-center justify-between p-5 text-left transition-transform active:scale-[0.98]"
              style={suggested ? { borderColor: 'rgba(var(--accent-rgb),0.55)' } : undefined}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="text-[20px] font-semibold tracking-tight">{s.name}</span>
                  {suggested && (
                    <span
                      className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                      style={{ background: 'var(--accent)', color: '#fff' }}
                    >
                      Suggérée
                    </span>
                  )}
                </span>
                <span className="block truncate text-[13.5px]" style={{ color: 'var(--text-2)' }}>
                  {s.focus} · {last ? `fait ${relativeDay(last)}` : 'jamais faite'}
                </span>
              </span>
              <ChevronRightIcon width={22} height={22} style={{ color: 'var(--text-2)' }} />
            </button>
          )
        })}
      </div>
    </Screen>
  )
}
