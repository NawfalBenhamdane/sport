import { useRef, useState } from 'react'
import { Screen } from '../components/ui/Screen'
import { ProgramEditor } from '../components/ProgramEditor'
import { ChevronRightIcon } from '../components/icons'
import { defaultProteinTarget, type Settings, type ThemePref } from '../lib/storage'
import { downloadBackup, importFromJson } from '../lib/backup'

const THEMES: { value: ThemePref; label: string }[] = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'system', label: 'Auto' },
]

export function SettingsScreen({
  settings,
  onUpdate,
}: {
  settings: Settings
  onUpdate: (patch: Partial<Settings>) => void
}) {
  const [weight, setWeight] = useState(settings.bodyWeightKg?.toString() ?? '')
  const [protein, setProtein] = useState(settings.proteinTargetG?.toString() ?? '')
  const [editorOpen, setEditorOpen] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function commitWeight() {
    const w = parseFloat(weight.replace(',', '.'))
    onUpdate({ bodyWeightKg: Number.isFinite(w) && w > 0 ? w : null })
  }
  function commitProtein() {
    const p = parseFloat(protein.replace(',', '.'))
    onUpdate({ proteinTargetG: Number.isFinite(p) && p > 0 ? Math.round(p) : null })
  }

  async function onImportFile(file: File) {
    try {
      await importFromJson(await file.text())
      setMsg('Import réussi, rechargement…')
      setTimeout(() => location.reload(), 600)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Import impossible.')
    }
  }

  return (
    <Screen title="Réglages">
      {/* Apparence */}
      <section className="glass mb-4 p-5">
        <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-2)' }}>
          Apparence
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map((t) => {
            const active = settings.theme === t.value
            return (
              <button
                key={t.value}
                onClick={() => onUpdate({ theme: t.value })}
                className="btn h-12 min-h-0 text-[15px]"
                style={
                  active
                    ? { background: 'var(--accent)', color: '#fff' }
                    : { background: 'var(--glass-bg)', color: 'var(--text-1)', border: '1px solid var(--glass-border)' }
                }
              >
                {t.label}
              </button>
            )
          })}
        </div>
      </section>

      {/* Profil & objectif */}
      <section className="glass mb-4 space-y-4 p-5">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-2)' }}>
          Profil & objectif
        </h2>
        <label className="block">
          <span className="mb-1.5 block text-[14px]" style={{ color: 'var(--text-2)' }}>
            Poids de corps (kg)
          </span>
          <input className="field" type="text" inputMode="decimal" placeholder="ex. 75" value={weight} onChange={(e) => setWeight(e.target.value)} onBlur={commitWeight} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[14px]" style={{ color: 'var(--text-2)' }}>
            Objectif protéines (g/jour)
          </span>
          <input className="field" type="text" inputMode="numeric" placeholder="ex. 135" value={protein} onChange={(e) => setProtein(e.target.value)} onBlur={commitProtein} />
        </label>
        {settings.bodyWeightKg && (
          <button
            className="text-[14px] font-medium"
            style={{ color: 'var(--accent)' }}
            onClick={() => {
              const v = defaultProteinTarget(settings.bodyWeightKg!)
              setProtein(String(v))
              onUpdate({ proteinTargetG: v })
            }}
          >
            Recalculer ~1,8 g/kg ({defaultProteinTarget(settings.bodyWeightKg)} g)
          </button>
        )}
      </section>

      {/* Programme */}
      <section className="glass mb-4 p-2">
        <button
          onClick={() => setEditorOpen(true)}
          className="flex w-full items-center justify-between rounded-2xl p-3 transition-transform active:scale-[0.99]"
        >
          <span className="text-[16px] font-medium">Éditer le programme</span>
          <ChevronRightIcon width={20} height={20} style={{ color: 'var(--text-2)' }} />
        </button>
      </section>

      {/* Données */}
      <section className="glass p-5">
        <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-2)' }}>
          Données
        </h2>
        <p className="mb-3 text-[13.5px]" style={{ color: 'var(--text-2)' }}>
          Tout est stocké sur ton téléphone. Exporte régulièrement : iOS peut purger les données
          locales sous pression de stockage.
        </p>
        <div className="flex gap-2">
          <button className="btn btn-accent flex-1" onClick={() => void downloadBackup()}>
            Exporter (JSON)
          </button>
          <button className="btn btn-glass flex-1" onClick={() => fileRef.current?.click()}>
            Importer
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void onImportFile(f)
            e.target.value = ''
          }}
        />
        {msg && (
          <p className="mt-3 text-[13.5px]" style={{ color: 'var(--accent)' }}>
            {msg}
          </p>
        )}
      </section>

      <p className="mt-6 text-center text-[12px]" style={{ color: 'var(--text-2)' }}>
        Sport · carnet local · {settings.bodyWeightKg ? `${settings.bodyWeightKg} kg` : 'PWA'}
      </p>

      <ProgramEditor open={editorOpen} onClose={() => setEditorOpen(false)} />
    </Screen>
  )
}
