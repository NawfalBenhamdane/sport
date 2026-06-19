// Petits utilitaires partagés.

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}

/** Clé jour local AAAA-MM-JJ. */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Nombre de jours entiers écoulés depuis une date ISO (0 = aujourd'hui). */
export function daysSince(iso: string): number {
  const then = new Date(iso)
  const a = new Date(then.getFullYear(), then.getMonth(), then.getDate())
  const now = new Date()
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((b.getTime() - a.getTime()) / 86_400_000)
}

export function relativeDay(iso: string): string {
  const d = daysSince(iso)
  if (d <= 0) return "aujourd'hui"
  if (d === 1) return 'hier'
  if (d < 7) return `il y a ${d} jours`
  if (d < 14) return 'il y a 1 sem.'
  return `il y a ${Math.floor(d / 7)} sem.`
}

export function formatDateFr(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

/** Arrondi au pas de 0,5 kg. */
export function roundLoad(w: number): number {
  return Math.round(w * 2) / 2
}

export function parseNum(s: string): number | null {
  const n = parseFloat(s.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}
