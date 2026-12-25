import { LESSON_MAP, RECIPE_MAP, RECIPES } from './data'
import { HERITAGE_MAP } from './heritage'
import { SITE_ORIGIN, shareMeta } from './share'

const DEFAULT_TITLE = 'Wokwise — Chinese cooking, finally made clear.'

export interface PageHeadInput {
  title: string
  description: string
  /** Canonical trailing-slash path on the primary domain. Omit for missing records. */
  path?: string
}

/**
 * One head contract for every route: title, description, social cards and a
 * single canonical URL. Absolute URLs are required because crawlers do not
 * resolve relative links in metadata.
 */
export function pageHead({ title, description, path }: PageHeadInput) {
  const canonical = path ? `${SITE_ORIGIN}${path}` : undefined
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      ...shareMeta({ title, description, path }),
    ],
    links: canonical ? [{ rel: 'canonical', href: canonical }] : [],
  }
}

/** Titles and descriptions for the seven static pages (other pages derive theirs from course data). */
export const STATIC_PAGE_META = {
  '/': {
    title: DEFAULT_TITLE,
    description:
      `Learn the small techniques behind Chinese home cooking. 6 short lessons, ${RECIPES.length} everyday dishes and a practical pantry guide. English-first, free of accounts, and saved only on your device.`,
  },
  '/learn/': {
    title: 'The little course · Wokwise',
    description:
      'Six short, practical lessons in the moves behind Chinese home cooking: preparation, heat, aromatics, soy sauce, stir-fry rhythm and balance.',
  },
  '/cook/': {
    title: 'The cookbook · Wokwise',
    description:
      `${RECIPES.length} tested everyday Chinese dishes to cook at home. Search by dish, ingredient or technique, then cook along one clear step at a time.`,
  },
  '/heritage/': {
    title: 'Food as care · The Heritage Kitchen · Wokwise',
    description:
      'A small English-language collection on shiyang, the Chinese tradition of eating with care: eight everyday recipes with their stories, honest context and safety notes.',
  },
  '/pantry/': {
    title: 'Pantry & techniques · Wokwise',
    description:
      'A practical guide to fifteen Chinese pantry staples and eleven kitchen techniques, with pronunciation, swaps and the cues to look for.',
  },
  '/my-kitchen/': {
    title: 'My kitchen · Wokwise',
    description:
      'Your Wokwise progress: completed lessons, dishes you have cooked, dishes saved for later and techniques you have practised.',
  },
  '/feedback/': {
    title: 'Feedback & issues · Wokwise',
    description:
      'Tell us what worked, what confused you, or what you would like to see next. Open a GitHub issue or send a private email note—no GitHub account needed.',
  },
} as const

export type StaticPagePath = keyof typeof STATIC_PAGE_META

export function staticPageHead(path: StaticPagePath) {
  const { title, description } = STATIC_PAGE_META[path]
  return pageHead({ title, description, path })
}

export function recipeHead(recipeId: string) {
  const recipe = RECIPE_MAP.get(recipeId)
  if (!recipe) {
    return pageHead({
      title: 'Recipe not found · Wokwise',
      description: 'This recipe is not in the Wokwise cookbook. Browse the cookbook for an everyday Chinese dish.',
    })
  }
  return pageHead({
    title: `${recipe.name} Recipe · Wokwise`,
    description: recipe.description,
    path: `/cook/${recipe.id}/`,
  })
}

export function lessonHead(lessonId: string) {
  const lesson = LESSON_MAP.get(lessonId)
  if (!lesson) {
    return pageHead({
      title: 'Lesson not found · Wokwise',
      description: 'This lesson is not in the Wokwise course. Browse six short lessons in the moves behind Chinese home cooking.',
    })
  }
  return pageHead({
    title: `Lesson ${lesson.order}: ${lesson.title} · Wokwise`,
    description: `${lesson.kicker}. ${lesson.bigIdea}`,
    path: `/learn/${lesson.id}/`,
  })
}

export function heritageHead(heritageId: string) {
  const recipe = HERITAGE_MAP.get(heritageId)
  if (!recipe) {
    return pageHead({
      title: 'Story not found · Wokwise',
      description: 'This story is not in the Wokwise Food as care collection. Browse the Heritage Kitchen for stories and everyday recipes.',
    })
  }
  return pageHead({
    title: `${recipe.name} · Food as care · Wokwise`,
    description: recipe.description,
    path: `/heritage/${recipe.id}/`,
  })
}
