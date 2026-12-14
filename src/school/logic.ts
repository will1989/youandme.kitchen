import type { Lesson, ProgressState, Recipe, RecipeFilter } from './types'

export const STORAGE_KEY = 'wokwise:v1'

export const RECIPE_FILTERS: { id: RecipeFilter; label: string }[] = [
  { id: 'all', label: 'All dishes' },
  { id: 'start', label: 'Start here' },
  { id: 'quick', label: 'Under 20 min' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'saved', label: 'Saved' },
]

export function emptyProgress(): ProgressState {
  return { completedLessonIds: [], cookedRecipeIds: [], savedRecipeIds: [] }
}

function uniqueStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  for (const item of value) {
    if (typeof item === 'string' && item.trim().length > 0) seen.add(item)
  }
  return [...seen]
}

export function parseProgress(raw: string | null | undefined): ProgressState {
  if (!raw) return emptyProgress()
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return emptyProgress()
    const record = parsed as Record<string, unknown>
    return {
      completedLessonIds: uniqueStrings(record.completedLessonIds),
      cookedRecipeIds: uniqueStrings(record.cookedRecipeIds),
      savedRecipeIds: uniqueStrings(record.savedRecipeIds),
    }
  } catch {
    return emptyProgress()
  }
}

/** Remove tone marks so "fanqie" finds "fānqié" — helpful for learners without a pinyin keyboard. */
export function stripDiacritics(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function normalize(value: string): string {
  return stripDiacritics(value.toLocaleLowerCase()).replace(/\s+/g, ' ').trim()
}

export function searchRecipes(recipes: Recipe[], query: string): Recipe[] {
  const needle = normalize(query)
  if (!needle) return recipes
  return recipes.filter((recipe) => {
    const haystack = normalize(
      [
        recipe.name,
        recipe.chinese,
        recipe.pinyin,
        recipe.description,
        recipe.category,
        recipe.why,
        ...recipe.ingredients.map((item) => item.name),
        ...recipe.techniques,
      ].join(' '),
    )
    return haystack.includes(needle)
  })
}

export function matchesRecipeFilter(
  recipe: Recipe,
  filter: RecipeFilter,
  savedIds: ReadonlySet<string>,
): boolean {
  switch (filter) {
    case 'start':
      return recipe.starter
    case 'quick':
      return recipe.time <= 20
    case 'vegetarian':
      return recipe.vegetarian
    case 'saved':
      return savedIds.has(recipe.id)
    default:
      return true
  }
}

export interface RecipeQuery {
  query: string
  filter: RecipeFilter
  savedIds: ReadonlySet<string>
}

export function listRecipes(recipes: Recipe[], options: RecipeQuery): Recipe[] {
  return searchRecipes(recipes, options.query).filter((recipe) =>
    matchesRecipeFilter(recipe, options.filter, options.savedIds),
  )
}

export function countRecipes(recipes: Recipe[], savedIds: ReadonlySet<string>): Record<RecipeFilter, number> {
  const counts: Record<RecipeFilter, number> = {
    all: recipes.length,
    start: 0,
    quick: 0,
    vegetarian: 0,
    saved: 0,
  }
  for (const recipe of recipes) {
    if (recipe.starter) counts.start += 1
    if (recipe.time <= 20) counts.quick += 1
    if (recipe.vegetarian) counts.vegetarian += 1
    if (savedIds.has(recipe.id)) counts.saved += 1
  }
  return counts
}

export function nextLesson(lessons: Lesson[], completedIds: readonly string[]): Lesson | null {
  const completed = new Set(completedIds)
  return lessons.find((lesson) => !completed.has(lesson.id)) ?? null
}

export function nextRecipeToCook(recipes: Recipe[], cookedIds: readonly string[]): Recipe | null {
  const cooked = new Set(cookedIds)
  return recipes.find((recipe) => !cooked.has(recipe.id)) ?? null
}

export function practicedTechniques(recipes: Recipe[], cookedIds: readonly string[]): string[] {
  const cooked = new Set(cookedIds)
  const seen = new Set<string>()
  const practiced: string[] = []
  for (const recipe of recipes) {
    if (!cooked.has(recipe.id)) continue
    for (const techniqueId of recipe.techniques) {
      if (!seen.has(techniqueId)) {
        seen.add(techniqueId)
        practiced.push(techniqueId)
      }
    }
  }
  return practiced
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
