import { useEffect, useState } from 'react'
import { Sheet } from './ui/Sheet'
import { SCHEMA_KEYS } from './ExerciseSchema'
import { CloseIcon } from './icons'
import { loadProgram, resetProgram, saveProgram } from '../lib/program'
import { clamp, uid } from '../lib/util'
import type { Program } from '../types'

function clone(p: Program): Program {
  return JSON.parse(JSON.stringify(p)) as Program
}

export function ProgramEditor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [prog, setProg] = useState<Program>(() => clone(loadProgram()))

  useEffect(() => {
    if (open) setProg(clone(loadProgram()))
  }, [open])

  function mutate(fn: (p: Program) => void) {
    setProg((prev) => {
      const next = clone(prev)
      fn(next)
      return next
    })
  }

  function save() {
    saveProgram(prog)
    onClose()
    // Recharge pour que tous les écrans relisent le programme
    location.reload()
  }

  return (
    <Sheet open={open} onClose={onClose} title="Éditer le programme">
      <div className="space-y-5">
        {prog.sessions.map((session, si) => (
          <div key={session.id}>
            <h3 className="mb-2 text-[16px] font-bold">{session.name}</h3>
            <div className="space-y-2">
              {session.exercises.map((ex, ei) => (
                <div key={ex.id} className="glass flex items-center gap-2 p-2.5">
                  <input
                    className="set-input flex-1 text-left"
                    style={{ fontWeight: 500, textAlign: 'left' }}
                    value={ex.name}
                    onChange={(e) => mutate((p) => void (p.sessions[si].exercises[ei].name = e.target.value))}
                  />
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      className="flex h-8 w-8 items-center justify-center rounded-full"
                      style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}
                      onClick={() => mutate((p) => void (p.sessions[si].exercises[ei].sets = clamp(ex.sets - 1, 1, 10)))}
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-[15px] font-semibold tabular-nums">{ex.sets}</span>
                    <button
                      className="flex h-8 w-8 items-center justify-center rounded-full"
                      style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}
                      onClick={() => mutate((p) => void (p.sessions[si].exercises[ei].sets = clamp(ex.sets + 1, 1, 10)))}
                    >
                      +
                    </button>
                  </div>
                  <input
                    className="set-input w-16 shrink-0"
                    value={ex.repRange}
                    onChange={(e) => mutate((p) => void (p.sessions[si].exercises[ei].repRange = e.target.value))}
                  />
                  <button
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    style={{ color: 'var(--danger)' }}
                    onClick={() => mutate((p) => void p.sessions[si].exercises.splice(ei, 1))}
                    aria-label="Retirer"
                  >
                    <CloseIcon width={16} height={16} />
                  </button>
                </div>
              ))}
            </div>
            <AddExercise
              onAdd={(name, sets, reps, schema) =>
                mutate((p) =>
                  void p.sessions[si].exercises.push({ id: uid(), name, sets, repRange: reps, schema }),
                )
              }
            />
          </div>
        ))}

        <div className="flex gap-2 pt-2">
          <button
            className="btn btn-glass flex-1"
            onClick={() => {
              if (confirm('Réinitialiser le programme par défaut ?')) setProg(clone(resetProgram()))
            }}
          >
            Réinitialiser
          </button>
          <button className="btn btn-accent flex-1" onClick={save}>
            Enregistrer
          </button>
        </div>
      </div>
    </Sheet>
  )
}

function AddExercise({
  onAdd,
}: {
  onAdd: (name: string, sets: number, reps: string, schema: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [sets, setSets] = useState('3')
  const [reps, setReps] = useState('10')
  const [schema, setSchema] = useState(SCHEMA_KEYS[0] ?? 'bench-press')

  if (!open) {
    return (
      <button className="mt-2 text-[14px] font-medium" style={{ color: 'var(--accent)' }} onClick={() => setOpen(true)}>
        + Ajouter un exercice
      </button>
    )
  }

  return (
    <div className="glass mt-2 space-y-2 p-3">
      <input className="field" placeholder="Nom de l’exercice" value={name} onChange={(e) => setName(e.target.value)} />
      <div className="flex gap-2">
        <input className="field w-20 text-center" inputMode="numeric" value={sets} onChange={(e) => setSets(e.target.value)} aria-label="Séries" />
        <input className="field w-24 text-center" value={reps} onChange={(e) => setReps(e.target.value)} aria-label="Reps" />
        <select className="field flex-1" value={schema} onChange={(e) => setSchema(e.target.value)} style={{ appearance: 'none' }}>
          {SCHEMA_KEYS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <button className="btn btn-glass flex-1" onClick={() => setOpen(false)}>
          Annuler
        </button>
        <button
          className="btn btn-accent flex-1"
          onClick={() => {
            if (!name.trim()) return
            onAdd(name.trim(), clamp(parseInt(sets) || 3, 1, 10), reps.trim() || '10', schema)
            setName('')
            setOpen(false)
          }}
        >
          Ajouter
        </button>
      </div>
    </div>
  )
}
