import { INGREDIENT_MAP, RECIPES } from './data'
import type {
  FridgeState,
  Recipe,
  RecipeFilter,
  RecipeIngredient,
  RecipeMatch,
  ShoppingItem,
} from './types'

export const STORAGE_KEY = 'fridge-cleaner:v1'

/** Required ingredients are the ones that count toward "can I cook this tonight". */
export function requiredIngredients(recipe: Recipe): RecipeIngredient[] {
  return recipe.ingredients.filter((item) => !item.optional)
}

/**
 * Score = how much of the recipe is already covered, minus a penalty per
 * missing ingredient. A recipe that needs nothing extra always beats one
 * that does, and a recipe using more of what you already own wins ties.
 */
export function matchRecipe(recipe: Recipe, owned: ReadonlySet<string>): RecipeMatch {
  const required = requiredIngredients(recipe)
  const matched = required.filter((item) => owned.has(item.id))
  const missing = required.filter((item) => !owned.has(item.id))
  const optionalMissing = recipe.ingredients.filter(
    (item) => item.optional && !owned.has(item.id),
  )
  const matchedCount = matched.length
  const requiredCount = required.length
  const missingCount = missing.length
  const matchPercent =
    requiredCount === 0 ? 100 : Math.round((matchedCount / requiredCount) * 100)
  const score = (requiredCount === 0 ? 100 : (matchedCount / requiredCount) * 100) - missingCount * 12

  return {
    recipe,
    matchedIds: matched.map((item) => item.id),
    requiredCount,
    matchedCount,
    missingCount,
    matchPercent,
    score,
    missing,
    optionalMissing,
    canMake: missingCount === 0,
  }
}

export function scoreRecipes(recipes: readonly Recipe[], owned: ReadonlySet<string>): RecipeMatch[] {
  return recipes
    .map((recipe) => matchRecipe(recipe, owned))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      if (b.matchedCount !== a.matchedCount) return b.matchedCount - a.matchedCount
      if (a.missingCount !== b.missingCount) return a.missingCount - b.missingCount
      if (a.recipe.time !== b.recipe.time) return a.recipe.time - b.recipe.time
      return a.recipe.name.localeCompare(b.recipe.name, 'zh-Hans-CN')
    })
}

export function matchesFilter(
  match: RecipeMatch,
  filter: RecipeFilter,
  favoriteIds: ReadonlySet<string>,
): boolean {
  switch (filter) {
    case 'ready':
      return match.canMake
    case 'quick':
      return match.recipe.time <= 20
    case 'veg':
      return match.recipe.vegetarian
    case 'favorites':
      return favoriteIds.has(match.recipe.id)
    default:
      return true
  }
}

export function rankRecipes(
  recipes: readonly Recipe[],
  owned: ReadonlySet<string>,
  filter: RecipeFilter = 'all',
  favoriteIds: ReadonlySet<string> = new Set(),
): RecipeMatch[] {
  return scoreRecipes(recipes, owned).filter((match) => matchesFilter(match, filter, favoriteIds))
}

/** Recipes that can be cooked right now with what is in the fridge. */
export function readyToCook(owned: ReadonlySet<string>, recipes: readonly Recipe[] = RECIPES): Recipe[] {
  return scoreRecipes(recipes, owned)
    .filter((match) => match.canMake)
    .map((match) => match.recipe)
}

/** How many recipes each ingredient would unlock right now? Helpful for suggestions. */
export function mostUsefulMissing(owned: ReadonlySet<string>, limit = 4): string[] {
  const counts = new Map<string, number>()
  for (const recipe of RECIPES) {
    for (const item of recipe.ingredients) {
      if (item.optional || owned.has(item.id)) continue
      counts.set(item.id, (counts.get(item.id) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([id]) => id)
}

export function ingredientName(id: string): string {
  return INGREDIENT_MAP.get(id)?.name ?? id
}

/** Adds every missing required ingredient of a recipe to the shopping list. */
export function addMissingToShopping(items: readonly ShoppingItem[], match: RecipeMatch): ShoppingItem[] {
  const next = items.map((item) => ({ ...item, amounts: [...item.amounts] }))
  for (const missing of match.missing) {
    const existing = next.find((item) => item.ingredientId === missing.id)
    if (existing) {
      if (!existing.amounts.includes(missing.amount)) existing.amounts.push(missing.amount)
    } else {
      next.push({ ingredientId: missing.id, amounts: [missing.amount], checked: false })
    }
  }
  return next
}

export function toggleShoppingItem(items: readonly ShoppingItem[], ingredientId: string): ShoppingItem[] {
  return items.map((item) =>
    item.ingredientId === ingredientId ? { ...item, checked: !item.checked } : item,
  )
}

export function removeShoppingItem(items: readonly ShoppingItem[], ingredientId: string): ShoppingItem[] {
  return items.filter((item) => item.ingredientId !== ingredientId)
}

/** Moves everything ticked off the shopping list into the fridge and removes it from the list. */
export function moveCheckedToFridge(state: FridgeState): FridgeState {
  const bought = state.shopping.filter((item) => item.checked).map((item) => item.ingredientId)
  if (bought.length === 0) return state
  const owned = new Set(state.ownedIds)
  for (const id of bought) owned.add(id)
  return {
    ...state,
    ownedIds: [...owned],
    shopping: state.shopping.filter((item) => !item.checked),
  }
}

export function toggleOwned(ownedIds: readonly string[], id: string): string[] {
  return ownedIds.includes(id) ? ownedIds.filter((item) => item !== id) : [...ownedIds, id]
}

export function toggleFavorite(favoriteIds: readonly string[], id: string): string[] {
  return favoriteIds.includes(id) ? favoriteIds.filter((item) => item !== id) : [...favoriteIds, id]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const RECIPE_IDS = new Set(RECIPES.map((recipe) => recipe.id))

/**
 * Defensive hydration for localStorage: anything unknown or malformed is
 * dropped, so a stale or hand-edited value can never crash the page.
 */
export function parseStoredState(raw: string | null | undefined): FridgeState {
  const empty: FridgeState = { ownedIds: [], favoriteIds: [], shopping: [] }
  if (!raw) return empty
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return empty
  }
  if (!isRecord(data)) return empty

  const ownedIds = Array.isArray(data.ownedIds)
    ? [...new Set(data.ownedIds.filter((id): id is string => typeof id === 'string' && INGREDIENT_MAP.has(id)))]
    : []
  const favoriteIds = Array.isArray(data.favoriteIds)
    ? [...new Set(data.favoriteIds.filter((id): id is string => typeof id === 'string' && RECIPE_IDS.has(id)))]
    : []

  const shoppingSeen = new Set<string>()
  const shopping: ShoppingItem[] = []
  if (Array.isArray(data.shopping)) {
    for (const entry of data.shopping) {
      if (!isRecord(entry)) continue
      const ingredientId = entry.ingredientId
      if (typeof ingredientId !== 'string' || !INGREDIENT_MAP.has(ingredientId) || shoppingSeen.has(ingredientId)) continue
      shoppingSeen.add(ingredientId)
      const amounts = Array.isArray(entry.amounts)
        ? entry.amounts.filter((amount): amount is string => typeof amount === 'string').slice(0, 12)
        : []
      shopping.push({ ingredientId, amounts, checked: entry.checked === true })
    }
  }
  return { ownedIds, favoriteIds, shopping }
}

export interface FilterCounts {
  all: number
  ready: number
  quick: number
  veg: number
  favorites: number
}

export function countByFilter(matches: readonly RecipeMatch[], favoriteIds: ReadonlySet<string>): FilterCounts {
  const counts: FilterCounts = { all: matches.length, ready: 0, quick: 0, veg: 0, favorites: 0 }
  for (const match of matches) {
    if (match.canMake) counts.ready += 1
    if (match.recipe.time <= 20) counts.quick += 1
    if (match.recipe.vegetarian) counts.veg += 1
    if (favoriteIds.has(match.recipe.id)) counts.favorites += 1
  }
  return counts
}
