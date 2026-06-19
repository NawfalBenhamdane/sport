import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { BodyWeightEntry, Meal, WorkoutLog } from '../types'

interface SportDB extends DBSchema {
  workouts: {
    key: string
    value: WorkoutLog
    indexes: { 'by-date': string }
  }
  meals: {
    key: string
    value: Meal
    indexes: { 'by-day': string }
  }
  bodyweight: {
    key: string // day (AAAA-MM-JJ)
    value: BodyWeightEntry
  }
}

let dbPromise: Promise<IDBPDatabase<SportDB>> | null = null

function getDB(): Promise<IDBPDatabase<SportDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SportDB>('sport-db', 1, {
      upgrade(db) {
        const workouts = db.createObjectStore('workouts', { keyPath: 'id' })
        workouts.createIndex('by-date', 'date')
        const meals = db.createObjectStore('meals', { keyPath: 'id' })
        meals.createIndex('by-day', 'day')
        db.createObjectStore('bodyweight', { keyPath: 'day' })
      },
    })
  }
  return dbPromise
}

// ---------- Séances ----------

export async function addWorkout(w: WorkoutLog): Promise<void> {
  const db = await getDB()
  await db.put('workouts', w)
}

/** Toutes les séances, les plus récentes d'abord. */
export async function getWorkouts(): Promise<WorkoutLog[]> {
  const db = await getDB()
  const all = await db.getAllFromIndex('workouts', 'by-date')
  return all.reverse()
}

export async function deleteWorkout(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('workouts', id)
}

// ---------- Repas ----------

export async function addMeal(m: Meal): Promise<void> {
  const db = await getDB()
  await db.put('meals', m)
}

export async function getMealsByDay(day: string): Promise<Meal[]> {
  const db = await getDB()
  const list = await db.getAllFromIndex('meals', 'by-day', day)
  return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export async function getAllMeals(): Promise<Meal[]> {
  const db = await getDB()
  return db.getAll('meals')
}

export async function deleteMeal(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('meals', id)
}

// ---------- Poids de corps ----------

export async function setBodyWeight(entry: BodyWeightEntry): Promise<void> {
  const db = await getDB()
  await db.put('bodyweight', entry)
}

export async function getBodyWeights(): Promise<BodyWeightEntry[]> {
  const db = await getDB()
  const all = await db.getAll('bodyweight')
  return all.sort((a, b) => a.day.localeCompare(b.day))
}

// ---------- Export / import (brique 7) ----------

export interface ExportBundle {
  workouts: WorkoutLog[]
  meals: Meal[]
  bodyweight: BodyWeightEntry[]
}

export async function exportAll(): Promise<ExportBundle> {
  const db = await getDB()
  const [workouts, meals, bodyweight] = await Promise.all([
    db.getAll('workouts'),
    db.getAll('meals'),
    db.getAll('bodyweight'),
  ])
  return { workouts, meals, bodyweight }
}

export async function importAll(bundle: Partial<ExportBundle>, replace = false): Promise<void> {
  const db = await getDB()
  const tx = db.transaction(['workouts', 'meals', 'bodyweight'], 'readwrite')
  if (replace) {
    await Promise.all([tx.objectStore('workouts').clear(), tx.objectStore('meals').clear(), tx.objectStore('bodyweight').clear()])
  }
  for (const w of bundle.workouts ?? []) await tx.objectStore('workouts').put(w)
  for (const m of bundle.meals ?? []) await tx.objectStore('meals').put(m)
  for (const b of bundle.bodyweight ?? []) await tx.objectStore('bodyweight').put(b)
  await tx.done
}
