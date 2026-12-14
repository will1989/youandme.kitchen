import { useSyncExternalStore } from 'react'
import { STORAGE_KEY, emptyProgress, parseProgress } from './logic'
import type { ProgressState } from './types'

const INITIAL_PROGRESS: ProgressState = emptyProgress()
let state: ProgressState = INITIAL_PROGRESS
let hydrated = false
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function persist(next: ProgressState) {
  state = next
  hydrated = true
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private browsing or a full storage quota should never stop the lesson.
  }
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Called once from the root document after React hydrates. */
export function hydrateProgress() {
  if (typeof window === 'undefined' || hydrated) return
  hydrated = true
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    // Treat unavailable storage as a fresh start.
  }
  state = parseProgress(raw)
  emit()
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL_PROGRESS,
  )
}

export function completeLesson(lessonId: string) {
  if (state.completedLessonIds.includes(lessonId)) return
  persist({ ...state, completedLessonIds: [...state.completedLessonIds, lessonId] })
}

export function toggleSavedRecipe(recipeId: string) {
  const saved = state.savedRecipeIds.includes(recipeId)
  persist({
    ...state,
    savedRecipeIds: saved
      ? state.savedRecipeIds.filter((id) => id !== recipeId)
      : [...state.savedRecipeIds, recipeId],
  })
}

export function markRecipeCooked(recipeId: string) {
  if (state.cookedRecipeIds.includes(recipeId)) return
  persist({ ...state, cookedRecipeIds: [...state.cookedRecipeIds, recipeId] })
}

export function resetProgress() {
  persist(emptyProgress())
}
