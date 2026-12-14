import { PANTRY, TECHNIQUES } from './guides'
import { LESSONS } from './lessons'
import { LEVEL_LABELS, RECIPES } from './recipes'

export { LESSONS, LEVEL_LABELS, PANTRY, RECIPES, TECHNIQUES }

export const RECIPE_MAP = new Map(RECIPES.map((recipe) => [recipe.id, recipe]))
export const LESSON_MAP = new Map(LESSONS.map((lesson) => [lesson.id, lesson]))
export const TECHNIQUE_MAP = new Map(TECHNIQUES.map((technique) => [technique.id, technique]))
export const PANTRY_MAP = new Map(PANTRY.map((item) => [item.id, item]))
