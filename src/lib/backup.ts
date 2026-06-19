import { exportAll, importAll, type ExportBundle } from './db'
import { loadProgram, saveProgram } from './program'
import { loadSettings, saveSettings, type Settings } from './storage'
import { loadFavorites, saveFavorites, type Favorite } from './favorites'
import type { Program } from '../types'

interface Backup {
  app: 'sport'
  version: number
  exportedAt: string
  settings: Settings
  program: Program
  favorites: Favorite[]
  data: ExportBundle
}

export async function exportToJson(): Promise<string> {
  const backup: Backup = {
    app: 'sport',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: loadSettings(),
    program: loadProgram(),
    favorites: loadFavorites(),
    data: await exportAll(),
  }
  return JSON.stringify(backup, null, 2)
}

/** Déclenche le téléchargement d'un fichier .json. */
export async function downloadBackup(): Promise<void> {
  const json = await exportToJson()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sport-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** Importe une sauvegarde (remplace tout). À faire suivre d'un reload. */
export async function importFromJson(json: string): Promise<void> {
  const parsed = JSON.parse(json) as Partial<Backup>
  if (parsed.app !== 'sport') throw new Error('Fichier de sauvegarde invalide.')
  if (parsed.settings) saveSettings(parsed.settings as Settings)
  if (parsed.program) saveProgram(parsed.program as Program)
  if (parsed.favorites) saveFavorites(parsed.favorites)
  if (parsed.data) await importAll(parsed.data, true)
}
