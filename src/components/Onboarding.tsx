import { useEffect, useState } from 'react'
import type { ThemePref } from '../lib/storage'
import { defaultProteinTarget } from '../lib/storage'

interface OnboardingResult {
  theme: ThemePref
  bodyWeightKg: number | null
  proteinTargetG: number | null
}

const THEMES: { value: ThemePref; label: string }[] = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'system', label: 'Auto' },
]

export function Onboarding({ onDone }: { onDone: (r: OnboardingResult) => void }) {
  const [theme, setTheme] = useState<ThemePref>('system')
  const [weight, setWeight] = useState('')
  const [protein, setProtein] = useState('')
  const [proteinTouched, setProteinTouched] = useState(false)

  // Aperçu du thème en direct pendant l'onboarding
  useEffect(() => {
    const dark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }, [theme])

  // Pré-remplit la cible protéines depuis le poids tant que l'utilisateur n'y a pas touché
  useEffect(() => {
    if (proteinTouched) return
    const w = parseFloat(weight.replace(',', '.'))
    setProtein(Number.isFinite(w) && w > 0 ? String(defaultProteinTarget(w)) : '')
  }, [weight, proteinTouched])

  function finish() {
    const w = parseFloat(weight.replace(',', '.'))
    const p = parseFloat(protein.replace(',', '.'))
    onDone({
      theme,
      bodyWeightKg: Number.isFinite(w) && w > 0 ? w : null,
      proteinTargetG: Number.isFinite(p) && p > 0 ? Math.round(p) : null,
    })
  }

  return (
    <div
      className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-6"
      style={{
        paddingTop: 'max(env(safe-area-inset-top), 20px)',
        paddingBottom: 'max(env(safe-area-inset-bottom), 20px)',
      }}
    >
      <div className="mb-7 text-center">
        <div
          className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[22px] shadow-lg"
          style={{ background: 'linear-gradient(135deg,#0a84ff,#0b5fe0)' }}
        >
          <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#fff" strokeWidth={1.9} strokeLinecap="round">
            <path d="M6.5 8.5v7M3.5 10v4M17.5 8.5v7M20.5 10v4M6.5 12h11" />
          </svg>
        </div>
        <h1 className="text-[30px] font-bold tracking-tight">Bienvenue 👋</h1>
        <p className="mx-auto mt-2 max-w-xs text-[15px]" style={{ color: 'var(--text-2)' }}>
          Ton carnet de muscu et de nutrition, rien que pour toi. Deux infos pour commencer.
        </p>
      </div>

      <div className="glass space-y-5 p-6">
        <label className="block">
          <span className="mb-1.5 block text-[14px] font-medium" style={{ color: 'var(--text-2)' }}>
            Poids de corps (kg)
          </span>
          <input
            className="field"
            type="text"
            inputMode="decimal"
            placeholder="ex. 75"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[14px] font-medium" style={{ color: 'var(--text-2)' }}>
            Objectif protéines (g/jour) · suggéré ~1,8 g/kg
          </span>
          <input
            className="field"
            type="text"
            inputMode="numeric"
            placeholder="ex. 135"
            value={protein}
            onChange={(e) => {
              setProteinTouched(true)
              setProtein(e.target.value)
            }}
          />
        </label>

        <div>
          <span className="mb-2 block text-[14px] font-medium" style={{ color: 'var(--text-2)' }}>
            Apparence
          </span>
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((t) => {
              const active = theme === t.value
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTheme(t.value)}
                  className="btn h-12 min-h-0 text-[15px]"
                  style={
                    active
                      ? { background: 'var(--accent)', color: '#fff' }
                      : {
                          background: 'var(--glass-bg)',
                          color: 'var(--text-1)',
                          border: '1px solid var(--glass-border)',
                        }
                  }
                >
                  {t.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <button className="btn btn-accent mt-6 w-full" onClick={finish}>
        Commencer
      </button>
      <p className="mt-3 text-center text-[13px]" style={{ color: 'var(--text-2)' }}>
        Tout reste sur ton téléphone. Modifiable à tout moment dans Réglages.
      </p>
    </div>
  )
}
