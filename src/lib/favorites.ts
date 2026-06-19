import type { Meal } from '../types'

export interface Favorite {
  text: string
  proteinG: number
}

const KEY = 'sport.favorites.v1'

const DEFAULTS: Favorite[] = [
  { text: 'Blanc de poulet', proteinG: 30 },
  { text: 'Shaker whey', proteinG: 25 },
  { text: '3 œufs', proteinG: 18 },
  { text: 'Skyr', proteinG: 17 },
  { text: 'Thon (boîte)', proteinG: 25 },
  { text: 'Fromage blanc', proteinG: 12 },
]

export function loadFavorites(): Favorite[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Favorite[]
  } catch {
    /* ignore */
  }
  return DEFAULTS
}

export function saveFavorites(favs: Favorite[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(favs))
  } catch {
    /* ignore */
  }
}

export function addFavorite(fav: Favorite): Favorite[] {
  const favs = loadFavorites()
  if (favs.some((f) => f.text.toLowerCase() === fav.text.toLowerCase())) return favs
  const next = [fav, ...favs].slice(0, 12)
  saveFavorites(next)
  return next
}

export function removeFavorite(text: string): Favorite[] {
  const next = loadFavorites().filter((f) => f.text.toLowerCase() !== text.toLowerCase())
  saveFavorites(next)
  return next
}

/** Repas récents distincts (appris de l'historique), hors favoris. */
export function recentMeals(all: Meal[], favs: Favorite[], limit = 6): Favorite[] {
  const favSet = new Set(favs.map((f) => f.text.toLowerCase()))
  const seen = new Set<string>()
  const out: Favorite[] = []
  for (const m of [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const key = m.text.trim().toLowerCase()
    if (!key || seen.has(key) || favSet.has(key)) continue
    seen.add(key)
    out.push({ text: m.text, proteinG: m.proteinG })
    if (out.length >= limit) break
  }
  return out
}
