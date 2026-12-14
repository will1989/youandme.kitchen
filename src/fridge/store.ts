import { useSyncExternalStore } from 'react'
import {
  STORAGE_KEY,
  addMissingToShopping,
  moveCheckedToFridge as moveCheckedInState,
  parseStoredState,
  removeShoppingItem,
  toggleFavorite,
  toggleOwned,
  toggleShoppingItem,
} from './logic'
import type { FridgeState, RecipeMatch } from './types'

const EMPTY_STATE: FridgeState = { ownedIds: [], favoriteIds: [], shopping: [] }

let state: FridgeState = EMPTY_STATE
let storageLoaded = false
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): FridgeState {
  return state
}

function getServerSnapshot(): FridgeState {
  return EMPTY_STATE
}

/** Reads the saved fridge once, on the client, after hydration. */
export function hydrateFridge(): void {
  if (typeof window === 'undefined' || storageLoaded) return
  storageLoaded = true
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    raw = null
  }
  state = parseStoredState(raw)
  emit()
}

function commit(next: FridgeState): void {
  storageLoaded = true
  state = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private mode or a full quota: the app keeps working for this visit.
  }
  emit()
}

export function useFridge(): FridgeState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function toggleOwnedIngredient(id: string): void {
  commit({ ...state, ownedIds: toggleOwned(state.ownedIds, id) })
}

export function addOwnedIngredients(ids: readonly string[]): void {
  commit({ ...state, ownedIds: [...new Set([...state.ownedIds, ...ids])] })
}

export function setOwnedIngredients(ids: readonly string[]): void {
  commit({ ...state, ownedIds: [...new Set(ids)] })
}

export function clearOwnedIngredients(): void {
  commit({ ...state, ownedIds: [] })
}

export function toggleFavoriteRecipe(id: string): void {
  commit({ ...state, favoriteIds: toggleFavorite(state.favoriteIds, id) })
}

/**
 * Adds only what a recipe is missing to the shopping list.
 * Returns how many brand-new lines were created (0 when already listed).
 */
export function addMatchToShopping(match: RecipeMatch): number {
  const had = new Set(state.shopping.map((item) => item.ingredientId))
  const shopping = addMissingToShopping(state.shopping, match)
  const added = shopping.filter((item) => !had.has(item.ingredientId)).length
  commit({ ...state, shopping })
  return added
}

export function toggleShopping(ingredientId: string): void {
  commit({ ...state, shopping: toggleShoppingItem(state.shopping, ingredientId) })
}

export function removeFromShopping(ingredientId: string): void {
  commit({ ...state, shopping: removeShoppingItem(state.shopping, ingredientId) })
}

/** Moves ticked items into the fridge; returns how many were moved. */
export function moveBoughtToFridge(): number {
  const bought = state.shopping.filter((item) => item.checked).map((item) => item.ingredientId)
  if (bought.length === 0) return 0
  commit(moveCheckedInState(state))
  return bought.length
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

export interface ToastMessage {
  id: number
  message: string
}

const EMPTY_TOASTS: readonly ToastMessage[] = []
let toasts: readonly ToastMessage[] = []
let toastSequence = 0
const toastListeners = new Set<() => void>()

function emitToasts() {
  for (const listener of toastListeners) listener()
}

function subscribeToasts(listener: () => void): () => void {
  toastListeners.add(listener)
  return () => {
    toastListeners.delete(listener)
  }
}

export function dismissToast(id: number): void {
  toasts = toasts.filter((item) => item.id !== id)
  emitToasts()
}

export function toast(message: string): void {
  toastSequence += 1
  const id = toastSequence
  toasts = [...toasts.slice(-2), { id, message }]
  emitToasts()
  if (typeof window !== 'undefined') {
    window.setTimeout(() => dismissToast(id), 3200)
  }
}

export function useToasts(): readonly ToastMessage[] {
  return useSyncExternalStore(subscribeToasts, () => toasts, () => EMPTY_TOASTS)
}

/* ------------------------------------------------------------------ */
/* Shopping drawer                                                     */
/* ------------------------------------------------------------------ */

let drawerOpen = false
const drawerListeners = new Set<() => void>()

function emitDrawer() {
  for (const listener of drawerListeners) listener()
}

function subscribeDrawer(listener: () => void): () => void {
  drawerListeners.add(listener)
  return () => {
    drawerListeners.delete(listener)
  }
}

export function openShoppingDrawer(): void {
  if (drawerOpen) return
  drawerOpen = true
  emitDrawer()
}

export function closeShoppingDrawer(): void {
  if (!drawerOpen) return
  drawerOpen = false
  emitDrawer()
}

export function useShoppingDrawerOpen(): boolean {
  return useSyncExternalStore(
    subscribeDrawer,
    () => drawerOpen,
    () => false,
  )
}
