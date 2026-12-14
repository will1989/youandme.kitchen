export type IngredientCategoryId = 'dairy' | 'veg' | 'meat' | 'staple' | 'flavor'

export type Tone = 'tomato' | 'plum' | 'gold' | 'herb' | 'mint'

export type Difficulty = 1 | 2 | 3

export type RecipeFilter = 'all' | 'ready' | 'quick' | 'veg' | 'favorites'

export interface IngredientCategory {
  id: IngredientCategoryId
  label: string
  emoji: string
}

export interface Ingredient {
  id: string
  name: string
  emoji: string
  category: IngredientCategoryId
}

export interface IngredientPreset {
  id: string
  name: string
  emoji: string
  ingredientIds: string[]
}

export interface RecipeIngredient {
  id: string
  amount: string
  optional?: boolean
}

export interface Recipe {
  id: string
  name: string
  emoji: string
  description: string
  time: number
  difficulty: Difficulty
  category: string
  vegetarian: boolean
  servings: number
  tone: Tone
  ingredients: RecipeIngredient[]
  steps: string[]
  tip: string
}

/** A recipe scored against the ingredients currently in the fridge. */
export interface RecipeMatch {
  recipe: Recipe
  matchedIds: string[]
  requiredCount: number
  matchedCount: number
  missingCount: number
  matchPercent: number
  score: number
  missing: RecipeIngredient[]
  optionalMissing: RecipeIngredient[]
  canMake: boolean
}

export interface ShoppingItem {
  ingredientId: string
  amounts: string[]
  checked: boolean
}

/** Everything that gets persisted to localStorage. */
export interface FridgeState {
  ownedIds: string[]
  favoriteIds: string[]
  shopping: ShoppingItem[]
}
