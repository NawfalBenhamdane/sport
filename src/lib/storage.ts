// Réglages légers stockés dans localStorage (le gros volume ira dans IndexedDB en brique 2).

export type ThemePref = 'light' | 'dark' | 'system'

export interface Settings {
  onboarded: boolean
  theme: ThemePref
  bodyWeightKg: number | null
  proteinTargetG: number | null
  accent: string
}

const KEY = 'sport.settings.v1'

export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  theme: 'system',
  bodyWeightKg: null,
  proteinTargetG: null,
  accent: '#007aff',
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT_SETTINGS }
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* quota / mode privé : on ignore silencieusement */
  }
}

/** Cible protéines par défaut ≈ 1,8 g/kg de poids de corps. */
export function defaultProteinTarget(bodyWeightKg: number): number {
  return Math.round(bodyWeightKg * 1.8)
}
