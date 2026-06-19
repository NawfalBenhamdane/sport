import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { loadSettings, saveSettings, type Settings } from './lib/storage'
import { TabBar } from './components/TabBar'
import { Onboarding } from './components/Onboarding'
import { InstallHint } from './components/InstallHint'
import { Home } from './screens/Home'
import { Workout } from './screens/Workout'
import { Nutrition } from './screens/Nutrition'
import { SettingsScreen } from './screens/Settings'

// Écran Progrès lazy-loadé : isole recharts hors du chemin critique (séance/accueil).
const History = lazy(() => import('./screens/History').then((m) => ({ default: m.History })))

function applyTheme(pref: Settings['theme']) {
  const dark =
    pref === 'dark' ||
    (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  document.documentElement.style.setProperty('color-scheme', dark ? 'dark' : 'light')
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())

  useEffect(() => {
    applyTheme(settings.theme)
  }, [settings.theme])

  // Suit le réglage système quand le thème est "Auto"
  useEffect(() => {
    if (settings.theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => applyTheme('system')
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [settings.theme])

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  if (!settings.onboarded) {
    return <Onboarding onDone={(r) => update({ ...r, onboarded: true })} />
  }

  return (
    <HashRouter>
      <div className="min-h-full">
        <Routes>
          <Route path="/" element={<Home settings={settings} />} />
          <Route path="/workout/:sessionId" element={<Workout />} />
          <Route path="/nutrition" element={<Nutrition settings={settings} />} />
          <Route
            path="/history"
            element={
              <Suspense
                fallback={
                  <div className="flex h-[60vh] items-center justify-center text-[15px]" style={{ color: 'var(--text-2)' }}>
                    Chargement…
                  </div>
                }
              >
                <History />
              </Suspense>
            }
          />
          <Route
            path="/settings"
            element={<SettingsScreen settings={settings} onUpdate={update} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <TabBar />
        <InstallHint />
      </div>
    </HashRouter>
  )
}
