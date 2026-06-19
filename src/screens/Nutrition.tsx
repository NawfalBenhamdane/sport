import { useEffect, useMemo, useState } from 'react'
import { Screen } from '../components/ui/Screen'
import { ProgressRing } from '../components/ui/ProgressRing'
import { CloseIcon } from '../components/icons'
import { addMeal, deleteMeal, getAllMeals, getBodyWeights, getMealsByDay, setBodyWeight } from '../lib/db'
import { addFavorite, loadFavorites, recentMeals, type Favorite } from '../lib/favorites'
import { dayKey, parseNum, uid } from '../lib/util'
import type { Settings } from '../lib/storage'
import type { BodyWeightEntry, Meal } from '../types'

export function Nutrition({ settings }: { settings: Settings }) {
  const today = dayKey()
  const [meals, setMeals] = useState<Meal[]>([])
  const [favs, setFavs] = useState<Favorite[]>([])
  const [recents, setRecents] = useState<Favorite[]>([])
  const [text, setText] = useState('')
  const [protein, setProtein] = useState('')
  const [bw, setBw] = useState('')
  const [lastBw, setLastBw] = useState<BodyWeightEntry | null>(null)

  const target = settings.proteinTargetG ?? 0
  const total = useMemo(() => meals.reduce((a, m) => a + (m.proteinG || 0), 0), [meals])
  const remaining = Math.max(0, target - total)

  async function refresh() {
    const [today_, all, bws] = await Promise.all([getMealsByDay(today), getAllMeals(), getBodyWeights()])
    setMeals(today_)
    const f = loadFavorites()
    setFavs(f)
    setRecents(recentMeals(all, f))
    setLastBw(bws.length ? bws[bws.length - 1] : null)
  }

  useEffect(() => {
    void refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function add(t: string, p: number) {
    if (p <= 0 && !t.trim()) return
    const meal: Meal = { id: uid(), day: today, createdAt: new Date().toISOString(), text: t.trim(), proteinG: Math.round(p) }
    await addMeal(meal)
    setText('')
    setProtein('')
    await refresh()
  }

  async function remove(id: string) {
    await deleteMeal(id)
    await refresh()
  }

  async function saveBodyWeight() {
    const kg = parseNum(bw)
    if (kg == null || kg <= 0) return
    await setBodyWeight({ day: today, kg })
    setBw('')
    await refresh()
  }

  return (
    <Screen title="Nutrition" subtitle="Protéines du jour">
      {/* Anneau protéines */}
      <section className="glass mb-5 flex flex-col items-center p-6">
        <ProgressRing value={total} max={target || 1} size={172} stroke={16} color="var(--success)">
          <span className="text-[40px] font-bold leading-none tabular-nums">{total}</span>
          <span className="text-[13px]" style={{ color: 'var(--text-2)' }}>
            {target ? `/ ${target} g` : 'g protéines'}
          </span>
        </ProgressRing>
        {target > 0 && (
          <p className="mt-3 text-[14px]" style={{ color: 'var(--text-2)' }}>
            {remaining > 0 ? (
              <>
                Encore <span style={{ color: 'var(--text-1)', fontWeight: 600 }}>{remaining} g</span> pour l’objectif
              </>
            ) : (
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>Objectif atteint 🎉</span>
            )}
          </p>
        )}
      </section>

      {/* Saisie rapide */}
      <section className="glass mb-4 p-4">
        <div className="flex gap-2">
          <input
            className="field flex-1"
            type="text"
            placeholder="Repas (ex. poulet riz)"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <input
            className="field w-24 text-center"
            type="text"
            inputMode="numeric"
            placeholder="g prot."
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
          />
        </div>
        <div className="mt-2 flex gap-2">
          <button className="btn btn-accent flex-1" onClick={() => add(text, parseNum(protein) ?? 0)}>
            Ajouter
          </button>
          {(parseNum(protein) ?? 0) > 0 && text.trim() && (
            <button
              className="btn btn-glass px-4"
              onClick={() => setFavs(addFavorite({ text: text.trim(), proteinG: Math.round(parseNum(protein) ?? 0) }))}
            >
              ★ Favori
            </button>
          )}
        </div>

        {/* Favoris + récents en un tap */}
        {(favs.length > 0 || recents.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {[...favs, ...recents].slice(0, 12).map((f) => (
              <button
                key={f.text}
                onClick={() => add(f.text, f.proteinG)}
                className="rounded-full px-3 py-1.5 text-[13px] transition-transform active:scale-95"
                style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}
              >
                {f.text} <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{f.proteinG}g</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Repas du jour */}
      {meals.length > 0 && (
        <section className="glass mb-4 divide-y" style={{ borderColor: 'var(--glass-border)' }}>
          {meals.map((m) => (
            <div key={m.id} className="flex items-center gap-3 px-4 py-3" style={{ borderColor: 'var(--glass-border)' }}>
              <span className="min-w-0 flex-1 truncate text-[15px]">{m.text || 'Repas'}</span>
              <span className="shrink-0 font-semibold" style={{ color: 'var(--success)' }}>
                {m.proteinG} g
              </span>
              <button
                onClick={() => remove(m.id)}
                aria-label="Supprimer"
                className="flex h-7 w-7 items-center justify-center rounded-full transition-transform active:scale-90"
                style={{ color: 'var(--text-2)' }}
              >
                <CloseIcon width={16} height={16} />
              </button>
            </div>
          ))}
        </section>
      )}

      {/* Poids de corps du jour */}
      <section className="glass p-4">
        <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-2)' }}>
          Poids de corps
        </h2>
        <div className="flex gap-2">
          <input
            className="field flex-1"
            type="text"
            inputMode="decimal"
            placeholder={lastBw ? `${lastBw.kg} kg (dernier)` : 'kg'}
            value={bw}
            onChange={(e) => setBw(e.target.value)}
          />
          <button className="btn btn-glass px-5" onClick={saveBodyWeight}>
            Noter
          </button>
        </div>
        <p className="mt-2 text-[13px]" style={{ color: 'var(--text-2)' }}>
          La courbe de tendance est dans l’onglet Progrès.
        </p>
      </section>
    </Screen>
  )
}
