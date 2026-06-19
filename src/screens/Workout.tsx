import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Screen } from '../components/ui/Screen'
import { ExerciseCard } from '../components/ExerciseCard'
import { RestTimer } from '../components/RestTimer'
import { PlateCalculator } from '../components/PlateCalculator'
import { ExerciseSheet } from '../components/ExerciseSheet'
import { SessionSummary, type SummaryData } from '../components/SessionSummary'
import { findSession, loadProgram } from '../lib/program'
import { addWorkout, getWorkouts } from '../lib/db'
import { detectPRs, parseRepRange, repRecords, totalWorkoutVolume, type RepRecord } from '../lib/progression'
import { uid } from '../lib/util'
import { useWakeLock } from '../hooks/useWakeLock'
import { unlockAudio } from '../lib/sound'
import type { Exercise, ExerciseLog, SetLog, WorkoutLog } from '../types'

function freshSets(n: number): SetLog[] {
  return Array.from({ length: n }, () => ({ weightKg: null, reps: null, done: false }))
}

/** Repos conseillé selon l'intensité (gros compounds = plus long). */
function restFor(ex: Exercise): number {
  const { min } = parseRepRange(ex.repRange)
  if (min > 0 && min <= 6) return 150
  if (min > 0 && min <= 10) return 120
  return 75
}

export function Workout() {
  const { sessionId } = useParams()
  const navigate = useNavigate()

  const program = useMemo(() => loadProgram(), [])
  const session = useMemo(() => findSession(program, sessionId), [program, sessionId])

  const [history, setHistory] = useState<WorkoutLog[]>([])
  const [sets, setSets] = useState<Record<string, SetLog[]>>({})
  const [showRpe, setShowRpe] = useState(false)
  const startedAt = useRef<number>(Date.now())

  // Timer de repos
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null)
  const [restTotal, setRestTotal] = useState(90)
  // Calculateur de disques
  const [plate, setPlate] = useState<{ open: boolean; weight: number }>({ open: false, weight: 60 })
  // Fiche exo
  const [info, setInfo] = useState<Exercise | null>(null)
  // Récap
  const [summary, setSummary] = useState<SummaryData | null>(null)

  useWakeLock(true)

  useEffect(() => {
    if (session) {
      const init: Record<string, SetLog[]> = {}
      for (const ex of session.exercises) init[ex.id] = freshSets(ex.sets)
      setSets(init)
      startedAt.current = Date.now()
    }
  }, [session])

  useEffect(() => {
    void getWorkouts().then(setHistory)
  }, [])

  const prevByExercise = useMemo(() => {
    const map: Record<string, { log: ExerciseLog; date: string } | null> = {}
    if (!session) return map
    for (const ex of session.exercises) {
      let found: { log: ExerciseLog; date: string } | null = null
      for (const w of history) {
        const log = w.entries.find((e) => e.exerciseId === ex.id)
        if (log && log.sets.some((s) => s.weightKg != null && s.reps != null)) {
          found = { log, date: w.date }
          break
        }
      }
      map[ex.id] = found
    }
    return map
  }, [session, history])

  const repRecordsByExercise = useMemo(() => {
    const map: Record<string, Map<number, RepRecord>> = {}
    if (!session) return map
    for (const ex of session.exercises) map[ex.id] = repRecords(history, ex.id)
    return map
  }, [session, history])

  const changeSet = useCallback((exId: string, i: number, patch: Partial<SetLog>) => {
    setSets((prev) => {
      const arr = prev[exId].slice()
      arr[i] = { ...arr[i], ...patch }
      return { ...prev, [exId]: arr }
    })
  }, [])

  const startRest = useCallback((sec: number) => {
    setRestTotal(sec)
    setRestEndsAt(Date.now() + sec * 1000)
  }, [])

  const toggleSet = useCallback(
    (ex: Exercise, i: number) => {
      unlockAudio()
      setSets((prev) => {
        const arr = prev[ex.id].slice()
        const cur = arr[i]
        const willBeDone = !cur.done
        let next = { ...cur, done: willBeDone }
        // Auto-remplissage depuis la perf précédente si vide
        if (willBeDone && (next.weightKg == null || next.reps == null)) {
          const p = prevByExercise[ex.id]?.log.sets[i]
          if (p) {
            next = {
              ...next,
              weightKg: next.weightKg ?? p.weightKg,
              reps: next.reps ?? p.reps,
            }
          }
        }
        arr[i] = next
        return { ...prev, [ex.id]: arr }
      })
      // Démarre le repos quand on coche (pas quand on décoche)
      const wasDone = sets[ex.id]?.[i]?.done
      if (!wasDone) startRest(restFor(ex))
    },
    [prevByExercise, sets, startRest],
  )

  const resume = useCallback(
    (ex: Exercise) => {
      const p = prevByExercise[ex.id]?.log
      if (!p) return
      setSets((prev) => {
        const arr = prev[ex.id].map((s, i) => {
          const ps = p.sets[i]
          return ps ? { ...s, weightKg: ps.weightKg, reps: ps.reps } : s
        })
        return { ...prev, [ex.id]: arr }
      })
    },
    [prevByExercise],
  )

  const adjustRest = useCallback((delta: number) => {
    setRestEndsAt((e) => (e == null ? e : Math.max(Date.now(), e + delta * 1000)))
    setRestTotal((t) => Math.max(15, t + delta))
  }, [])

  const totals = useMemo(() => {
    let total = 0
    let done = 0
    for (const arr of Object.values(sets)) {
      total += arr.length
      done += arr.filter((s) => s.done).length
    }
    return { total, done }
  }, [sets])

  const finish = useCallback(async () => {
    if (!session) return
    const entries: ExerciseLog[] = session.exercises.map((ex) => ({
      exerciseId: ex.id,
      name: ex.name,
      schema: ex.schema,
      muscles: ex.muscles,
      sets: sets[ex.id] ?? [],
    }))
    const workout: WorkoutLog = {
      id: uid(),
      sessionId: session.id,
      sessionName: session.name,
      date: new Date().toISOString(),
      durationSec: Math.round((Date.now() - startedAt.current) / 1000),
      entries,
    }
    const prs = detectPRs(workout, history)
    await addWorkout(workout)
    setRestEndsAt(null)
    setSummary({
      sessionName: session.name,
      durationSec: workout.durationSec ?? 0,
      totalVolume: totalWorkoutVolume(workout),
      setsDone: totals.done,
      totalSets: totals.total,
      prs,
    })
  }, [session, sets, history, totals])

  if (!session) {
    return (
      <Screen title="Séance introuvable">
        <button className="btn btn-accent w-full" onClick={() => navigate('/')}>
          Retour à l’accueil
        </button>
      </Screen>
    )
  }

  const pct = totals.total > 0 ? totals.done / totals.total : 0

  return (
    <>
      <Screen
        title={session.name}
        action={
          <button
            onClick={() => setShowRpe((v) => !v)}
            className="btn btn-glass h-9 min-h-0 px-3 text-[13px]"
            style={showRpe ? { background: 'var(--accent)', color: '#fff' } : undefined}
          >
            RPE
          </button>
        }
      >
        {/* En-tête « liquid progress » */}
        <div className="glass relative mb-5 overflow-hidden p-5">
          <div
            className="absolute inset-x-0 bottom-0 -z-0"
            style={{
              height: `${pct * 100}%`,
              background: 'linear-gradient(to top, rgba(var(--accent-rgb),0.30), rgba(var(--accent-rgb),0.12))',
              transition: 'height 0.5s cubic-bezier(0.22,1,0.36,1)',
              borderTopLeftRadius: 40,
              borderTopRightRadius: 40,
            }}
          />
          <div className="relative flex items-end justify-between">
            <div>
              <p className="text-[13px]" style={{ color: 'var(--text-2)' }}>
                {session.focus}
              </p>
              <p className="text-[28px] font-bold leading-tight">
                {totals.done}
                <span className="text-[18px]" style={{ color: 'var(--text-2)' }}>
                  {' '}
                  / {totals.total} séries
                </span>
              </p>
            </div>
            <span className="text-[15px] font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
              {Math.round(pct * 100)}%
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {session.exercises.map((ex) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              sets={sets[ex.id] ?? []}
              prevLog={prevByExercise[ex.id]?.log ?? null}
              prevDate={prevByExercise[ex.id]?.date ?? null}
              repRecords={repRecordsByExercise[ex.id] ?? new Map()}
              showRpe={showRpe}
              onChangeSet={(i, patch) => changeSet(ex.id, i, patch)}
              onToggleSet={(i) => toggleSet(ex, i)}
              onResume={() => resume(ex)}
              onOpenInfo={() => setInfo(ex)}
              onOpenPlate={(w) => setPlate({ open: true, weight: w })}
            />
          ))}
        </div>

        <button
          className="btn btn-accent mt-6 w-full disabled:opacity-40"
          disabled={totals.done === 0}
          onClick={finish}
        >
          Terminer la séance
        </button>
      </Screen>

      <RestTimer
        endsAt={restEndsAt}
        totalSec={restTotal}
        onAdjust={adjustRest}
        onDismiss={() => setRestEndsAt(null)}
      />
      <PlateCalculator
        open={plate.open}
        initialWeight={plate.weight}
        onClose={() => setPlate((p) => ({ ...p, open: false }))}
      />
      <ExerciseSheet
        open={info != null}
        exercise={info}
        repRecords={info ? (repRecordsByExercise[info.id] ?? new Map()) : undefined}
        onClose={() => setInfo(null)}
      />
      <SessionSummary
        open={summary != null}
        data={summary}
        onClose={() => {
          setSummary(null)
          navigate('/history')
        }}
      />
    </>
  )
}
