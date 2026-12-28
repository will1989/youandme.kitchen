export type Tone = 'tomato' | 'jade' | 'gold' | 'clay' | 'plum'

export type Level = 1 | 2 | 3

export type RecipeFilter = 'all' | 'start' | 'quick' | 'vegetarian' | 'saved'

export interface RecipeIngredient {
  name: string
  amount: string
  note?: string
  optional?: boolean
  pantryId?: string
}

export interface CookStep {
  text: string
  cue?: string
  timerSeconds?: number
}

export interface Recipe {
  id: string
  name: string
  chinese: string
  pinyin: string
  emoji: string
  tone: Tone
  description: string
  time: number
  servings: number
  level: Level
  starter: boolean
  category: string
  vegetarian: boolean
  why: string
  equipment: string[]
  ingredients: RecipeIngredient[]
  steps: CookStep[]
  tip: string
  techniques: string[]
}

export interface Technique {
  id: string
  name: string
  chinese: string
  pinyin: string
  summary: string
  cue: string
  useWhen: string
  practiceRecipeId: string
}

export interface PantryItem {
  id: string
  name: string
  chinese: string
  pinyin: string
  pronunciation: string
  family: string
  starter: boolean
  what: string
  tastes: string
  useIn: string
  swap: string
  contains?: string
}

export interface LessonSection {
  title: string
  body: string
  list?: string[]
  cue?: string
}

export interface LessonRule {
  do: string
  dont: string
}

export interface LessonQuiz {
  question: string
  options: string[]
  answer: number
  explain: string
}

export interface KitchenQuickCue {
  label: string
  means: string
  next: string
}

export interface KitchenQuickRescue {
  label: string
  means: string
  next: string
}

/** Optional answer-first card for a lesson that solves one concrete kitchen question. */
export interface KitchenQuickGuide {
  question: string
  answer: string
  cues: KitchenQuickCue[]
  rescues: KitchenQuickRescue[]
  safety: string
  practiceRecipeIds: string[]
}

export interface Lesson {
  id: string
  order: number
  title: string
  kicker: string
  minutes: number
  bigIdea: string
  intro: string
  sections: LessonSection[]
  rule: LessonRule
  quiz: LessonQuiz
  practiceRecipeId: string
  /** Search-facing headline (without brand suffix) when it differs from the lesson title. */
  searchTitle?: string
  /** Search-facing description that leads with the answer. */
  searchDescription?: string
  quickGuide?: KitchenQuickGuide
}

export interface ProgressState {
  completedLessonIds: string[]
  cookedRecipeIds: string[]
  savedRecipeIds: string[]
}
