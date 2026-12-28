import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { SITE_PATHS, renderDiscoveryFiles } from '../../src/school/discovery.ts'
import {
  LESSONS,
  LESSON_MAP,
  PANTRY,
  PANTRY_MAP,
  RECIPES,
  RECIPE_MAP,
  TECHNIQUES,
  TECHNIQUE_MAP,
} from '../../src/school/data.ts'
import { WOK_HEAT_GUIDE } from '../../src/school/wokHeat.ts'
import {
  RECIPE_FILTERS,
  STORAGE_KEY,
  countRecipes,
  emptyProgress,
  formatTimer,
  listRecipes,
  matchesRecipeFilter,
  nextLesson,
  nextRecipeToCook,
  parseProgress,
  practicedTechniques,
  searchRecipes,
  stripDiacritics,
} from '../../src/school/logic.ts'
import {
  HERITAGE_CONCEPTS,
  HERITAGE_MAP,
  HERITAGE_PRINCIPLES,
  HERITAGE_RECIPES,
  HERITAGE_SOURCES,
} from '../../src/school/heritage.ts'
import {
  emailFeedbackUrl,
  FEEDBACK_EMAIL,
  FEEDBACK_TEMPLATES,
  githubIssueUrl,
  recipeIssueUrl,
} from '../../src/school/feedback.ts'

describe('You & Me Kitchen data integrity', () => {
  it('ships the promised course and cookbook counts', () => {
    assert.equal(RECIPES.length, 20)
    assert.equal(LESSONS.length, 6)
    assert.equal(TECHNIQUES.length, 11)
    assert.equal(PANTRY.length, 15)
    assert.equal(RECIPES.filter((recipe) => recipe.starter).length, 6)
    assert.equal(RECIPES.filter((recipe) => recipe.time <= 20).length, 11)
    assert.equal(RECIPES.filter((recipe) => recipe.vegetarian).length, 8)
    assert.equal(PANTRY.filter((item) => item.starter).length, 8)
  })

  it('adds the three requested regional classics to the cookbook', () => {
    const additions = [
      ['fish-fragrant-pork', '鱼香肉丝', 2],
      ['kung-pao-chicken', '宫保鸡丁', 2],
      ['sweet-sour-pork-tenderloin', '糖醋里脊', 3],
    ] as const
    for (const [id, chinese, level] of additions) {
      const recipe = RECIPE_MAP.get(id)
      assert.ok(recipe, `missing recipe ${id}`)
      assert.equal(recipe.chinese, chinese)
      assert.equal(recipe.level, level)
      assert.equal(recipe.starter, false)
      assert.equal(recipe.vegetarian, false)
      assert.ok(recipe.techniques.includes('velvet'))
    }
  })

  it('adds the requested winter hot pot dipping sauce with a balanced, testable formula', () => {
    const sauce = RECIPE_MAP.get('hot-pot-dipping-sauce')
    assert.ok(sauce, 'missing recipe hot-pot-dipping-sauce')
    assert.equal(sauce.name, 'Hot Pot Dipping Sauce')
    assert.equal(sauce.chinese, '火锅蘸料')
    assert.equal(sauce.time, 5)
    assert.equal(sauce.level, 1)
    assert.equal(sauce.starter, false)
    assert.equal(sauce.vegetarian, false)
    assert.equal(sauce.category, 'Hot pot')
    assert.equal(sauce.ingredients.length, 9)
    assert.equal(sauce.steps.length, 4)
    assert.deepEqual(sauce.techniques, ['mise', 'balance'])

    const amounts = Object.fromEntries(sauce.ingredients.map(({ name, amount }) => [name, amount]))
    assert.equal(amounts['toasted sesame oil'], '3 tbsp (45 ml)')
    assert.equal(amounts['rice vinegar'], '½ tbsp (7.5 ml)')
    assert.equal(amounts['oyster sauce'], '1 tbsp (15 ml)')
    assert.equal(amounts['toasted sesame seeds'], '1 tsp')
    assert.equal(amounts['crushed roasted peanuts'], '1 tbsp')
    assert.match(sauce.tip, /coriander/)
    assert.match(sauce.tip, /vegetarian mushroom stir-fry sauce/)
  })
  it('keeps every id unique and reachable through its lookup map', () => {
    for (const [items, map] of [
      [RECIPES, RECIPE_MAP],
      [LESSONS, LESSON_MAP],
      [TECHNIQUES, TECHNIQUE_MAP],
      [PANTRY, PANTRY_MAP],
    ] as const) {
      const ids = items.map((item) => item.id)
      assert.equal(new Set(ids).size, ids.length)
      for (const id of ids) assert.ok(map.has(id), `missing map entry for ${id}`)
    }
  })

  it('gives every recipe real content and valid reference ids', () => {
    for (const recipe of RECIPES) {
      for (const key of ['name', 'chinese', 'pinyin', 'emoji', 'description', 'why', 'tip', 'category'] as const) {
        assert.ok(recipe[key].trim().length > 0, `${recipe.id} has an empty ${key}`)
      }
      assert.ok(recipe.time > 0)
      assert.ok(recipe.servings > 0)
      assert.ok(recipe.equipment.length > 0)
      assert.ok(recipe.ingredients.length >= 3)
      assert.ok(recipe.steps.length >= 3)
      assert.ok(recipe.techniques.length > 0)
      for (const ingredient of recipe.ingredients) {
        assert.ok(ingredient.name.trim().length > 0)
        assert.ok(ingredient.amount.trim().length > 0)
        if (ingredient.pantryId) {
          assert.ok(PANTRY_MAP.has(ingredient.pantryId), `${recipe.id}: unknown pantry id ${ingredient.pantryId}`)
        }
      }
      for (const step of recipe.steps) {
        assert.ok(step.text.trim().length > 0)
        if (step.timerSeconds !== undefined) assert.ok(step.timerSeconds > 0)
      }
      for (const techniqueId of recipe.techniques) {
        assert.ok(TECHNIQUE_MAP.has(techniqueId), `${recipe.id}: unknown technique ${techniqueId}`)
      }
    }
  })

  it('gives the wok-heat lesson a complete, safety-minded quick answer with real practice links', () => {
    const heat = LESSON_MAP.get('heat')
    assert.ok(heat)
    assert.equal(heat.searchTitle, "How hot should a wok be? Read your wok's heat")
    assert.equal(heat.quickGuide, WOK_HEAT_GUIDE)
    assert.deepEqual(
      LESSONS.filter((lesson) => lesson.quickGuide).map((lesson) => lesson.id),
      ['heat'],
    )
    assert.equal(WOK_HEAT_GUIDE.question, 'How hot should a wok be?')
    assert.match(WOK_HEAT_GUIDE.answer, /there is no single dial number/i)
    assert.match(WOK_HEAT_GUIDE.answer, /bead of water.*sizzles/i)
    assert.equal(WOK_HEAT_GUIDE.cues.length, 3)
    assert.equal(WOK_HEAT_GUIDE.rescues.length, 2)
    for (const cue of [...WOK_HEAT_GUIDE.cues, ...WOK_HEAT_GUIDE.rescues]) {
      assert.ok(cue.label.trim() && cue.means.trim() && cue.next.trim())
    }
    assert.match(WOK_HEAT_GUIDE.safety, /dry wok/i)
    assert.match(WOK_HEAT_GUIDE.safety, /Never pour water into hot oil/i)
    for (const id of WOK_HEAT_GUIDE.practiceRecipeIds) assert.ok(RECIPE_MAP.has(id), `missing heat practice recipe ${id}`)
    assert.equal(WOK_HEAT_GUIDE.practiceRecipeIds.length, 3)
  })

  it('keeps every practice recipe and every technique reference valid', () => {
    for (const lesson of LESSONS) {
      assert.ok(RECIPE_MAP.has(lesson.practiceRecipeId), `${lesson.id}: missing practice recipe`)
      assert.ok(lesson.sections.length >= 3)
      assert.ok(lesson.quiz.options.length >= 3)
      assert.ok(lesson.quiz.answer >= 0 && lesson.quiz.answer < lesson.quiz.options.length)
      assert.ok(lesson.rule.do.trim().length > 0)
      assert.ok(lesson.rule.dont.trim().length > 0)
    }
    for (const technique of TECHNIQUES) {
      assert.ok(RECIPE_MAP.has(technique.practiceRecipeId), `${technique.id}: missing practice recipe`)
      assert.ok(technique.cue.trim().length > 0)
    }
    for (const item of PANTRY) {
      for (const key of ['name', 'chinese', 'pinyin', 'pronunciation', 'family', 'what', 'tastes', 'useIn', 'swap'] as const) {
        assert.ok(item[key].trim().length > 0, `${item.id}: empty ${key}`)
      }
    }
  })

  it('orders the course and exposes the expected lesson quiz answers', () => {
    assert.deepEqual(
      LESSONS.map((lesson) => lesson.id),
      ['setup', 'heat', 'aromatics', 'soy', 'rhythm', 'balance'],
    )
    assert.deepEqual(
      LESSONS.map((lesson) => lesson.quiz.answer),
      [1, 2, 1, 1, 1, 0],
    )
    assert.deepEqual(
      LESSONS.map((lesson) => lesson.order),
      [1, 2, 3, 4, 5, 6],
    )
  })
})

describe('progress parsing and storage', () => {
  it('uses the versioned wokwise storage key', () => {
    assert.equal(STORAGE_KEY, 'wokwise:v1')
  })

  it('falls back to a fresh start for missing, broken or non-object data', () => {
    for (const raw of [null, undefined, '', '{bad-json', '[]', '"hello"', '42', 'true']) {
      assert.deepEqual(parseProgress(raw), emptyProgress())
    }
  })

  it('keeps only clean unique strings from each progress bucket', () => {
    assert.deepEqual(
      parseProgress(
        JSON.stringify({
          completedLessonIds: ['setup', 'setup', '', '  ', 7, 'heat'],
          cookedRecipeIds: ['tomato-egg', null],
          savedRecipeIds: 'not-an-array',
        }),
      ),
      { completedLessonIds: ['setup', 'heat'], cookedRecipeIds: ['tomato-egg'], savedRecipeIds: [] },
    )
  })
})

describe('recipe search', () => {
  it('searches pinyin without requiring tone marks', () => {
    assert.equal(stripDiacritics('fānqié chǎo dàn'), 'fanqie chao dan')
    assert.deepEqual(
      searchRecipes(RECIPES, 'fanqie').map((recipe) => recipe.id),
      ['tomato-egg', 'tomato-tofu-soup'],
    )
  })

  it('is case-insensitive and looks across ingredients and techniques', () => {
    assert.deepEqual(
      searchRecipes(RECIPES, 'WOK HEI').map((recipe) => recipe.id),
      ['hand-torn-cabbage'],
    )
    assert.ok(searchRecipes(RECIPES, 'SICHUAN').some((recipe) => recipe.id === 'mapo-tofu'))
    assert.deepEqual(
      searchRecipes(RECIPES, 'velvet').map((recipe) => recipe.id),
      [
        'pepper-pork',
        'shrimp-scrambled-eggs',
        'fish-fragrant-pork',
        'kung-pao-chicken',
        'sweet-sour-pork-tenderloin',
      ],
    )
  })

  it('returns all recipes for a blank query and none for nonsense', () => {
    assert.equal(searchRecipes(RECIPES, '   ').length, RECIPES.length)
    assert.equal(searchRecipes(RECIPES, 'unicorn tears').length, 0)
  })
})

describe('cookbook filters and counts', () => {
  it('exposes the five expected filters', () => {
    assert.deepEqual(
      RECIPE_FILTERS.map((filter) => filter.id),
      ['all', 'saved', 'start', 'quick', 'vegetarian'],
    )
  })

  it('counts all, starter, quick, vegetarian and saved recipes', () => {
    assert.deepEqual(countRecipes(RECIPES, new Set()), { all: 20, start: 6, quick: 11, vegetarian: 8, saved: 0 })
    assert.deepEqual(countRecipes(RECIPES, new Set(['tomato-egg', 'not-a-recipe'])), {
      all: 20,
      start: 6,
      quick: 11,
      vegetarian: 8,
      saved: 1,
    })
  })

  it('filters by each individual rule', () => {
    const saved = new Set(['mapo-tofu'])
    const options = { query: '', savedIds: saved }
    assert.equal(listRecipes(RECIPES, { ...options, filter: 'all' }).length, 20)
    assert.equal(listRecipes(RECIPES, { ...options, filter: 'start' }).length, 6)
    assert.equal(listRecipes(RECIPES, { ...options, filter: 'quick' }).length, 11)
    assert.equal(listRecipes(RECIPES, { ...options, filter: 'vegetarian' }).length, 8)
    assert.deepEqual(
      listRecipes(RECIPES, { ...options, filter: 'saved' }).map((recipe) => recipe.id),
      ['mapo-tofu'],
    )
    for (const recipe of RECIPES) {
      assert.equal(matchesRecipeFilter(recipe, 'quick', saved), recipe.time <= 20)
      assert.equal(matchesRecipeFilter(recipe, 'vegetarian', saved), recipe.vegetarian)
      assert.equal(matchesRecipeFilter(recipe, 'start', saved), recipe.starter)
    }
  })

  it('combines a search query with the active filter', () => {
    const results = listRecipes(RECIPES, { query: 'tofu', filter: 'vegetarian', savedIds: new Set() })
    assert.deepEqual(
      results.map((recipe) => recipe.id),
      ['tomato-tofu-soup'],
    )
    assert.deepEqual(
      listRecipes(RECIPES, { query: 'tofu', filter: 'saved', savedIds: new Set(['mapo-tofu']) }).map(
        (recipe) => recipe.id,
      ),
      ['mapo-tofu'],
    )
  })
})

describe('next steps and practice', () => {
  it('suggests the next unfinished lesson in order', () => {
    assert.equal(nextLesson(LESSONS, [])?.id, 'setup')
    assert.equal(nextLesson(LESSONS, ['setup'])?.id, 'heat')
    assert.equal(nextLesson(LESSONS, ['heat', 'setup'])?.id, 'aromatics')
    assert.equal(nextLesson(LESSONS, LESSONS.map((lesson) => lesson.id)), null)
  })

  it('suggests the next uncooked dish in cookbook order', () => {
    assert.equal(nextRecipeToCook(RECIPES, [])?.id, 'tomato-egg')
    assert.equal(nextRecipeToCook(RECIPES, ['tomato-egg'])?.id, 'egg-fried-rice')
    assert.equal(nextRecipeToCook(RECIPES, RECIPES.map((recipe) => recipe.id)), null)
  })

  it('collects practised techniques in order without duplicates', () => {
    assert.deepEqual(practicedTechniques(RECIPES, []), [])
    assert.deepEqual(practicedTechniques(RECIPES, ['tomato-egg']), ['mise', 'heat', 'balance'])
    assert.deepEqual(practicedTechniques(RECIPES, ['tomato-egg', 'egg-fried-rice']), [
      'mise',
      'heat',
      'balance',
      'wok-hei',
    ])
    assert.deepEqual(practicedTechniques(RECIPES, ['unknown-recipe']), [])
  })

  it('formats timer values safely as mm:ss', () => {
    assert.equal(formatTimer(0), '00:00')
    assert.equal(formatTimer(-10), '00:00')
    assert.equal(formatTimer(59.9), '00:59')
    assert.equal(formatTimer(65), '01:05')
    assert.equal(formatTimer(3599), '59:59')
    assert.equal(formatTimer(3600), '60:00')
  })
})

describe('The Heritage Kitchen data', () => {
  it('ships eight unique food stories with lookup entries and valid tones', () => {
    assert.equal(HERITAGE_RECIPES.length, 8)
    const ids = HERITAGE_RECIPES.map((recipe) => recipe.id)
    assert.equal(new Set(ids).size, ids.length)
    for (const id of ids) assert.equal(HERITAGE_MAP.get(id)?.id, id)
    for (const recipe of HERITAGE_RECIPES) {
      assert.ok(['tomato', 'jade', 'gold', 'clay', 'plum'].includes(recipe.tone))
      assert.ok(recipe.time > 0)
      assert.ok(recipe.servings > 0)
    }
  })

  it('gives every story real content, practical steps and kitchen safety notes', () => {
    for (const recipe of HERITAGE_RECIPES) {
      for (const key of ['name', 'chinese', 'pinyin', 'emoji', 'category', 'description', 'diet', 'tradition', 'reality', 'tip'] as const) {
        assert.ok(recipe[key].trim().length > 0, `${recipe.id} has an empty ${key}`)
      }
      assert.ok(recipe.story.length >= 2, `${recipe.id} needs a fuller story`)
      assert.ok(recipe.ingredients.length >= 4, `${recipe.id} needs a useful ingredient list`)
      assert.ok(recipe.steps.length >= 3, `${recipe.id} needs real steps`)
      assert.ok(recipe.safety.length >= 3, `${recipe.id} needs kitchen safety notes`)
      for (const ingredient of recipe.ingredients) {
        assert.ok(ingredient.name.trim().length > 0)
        assert.ok(ingredient.amount.trim().length > 0)
      }
      for (const step of recipe.steps) assert.ok(step.text.trim().length > 0)
      for (const note of recipe.safety) assert.ok(note.trim().length > 0)
    }
  })

  it('frames the collection as cultural heritage with principles and sources, not treatment advice', () => {
    assert.equal(HERITAGE_CONCEPTS.length, 4)
    assert.equal(HERITAGE_PRINCIPLES.length, 5)
    assert.equal(HERITAGE_SOURCES.length, 4)
    for (const principle of HERITAGE_PRINCIPLES) {
      assert.ok(principle.title.trim().length > 0)
      assert.ok(principle.text.trim().length > 0)
    }
    for (const concept of HERITAGE_CONCEPTS) {
      assert.ok(concept.term.trim().length > 0)
      assert.ok(concept.chinese.trim().length > 0)
      assert.ok(concept.pinyin.trim().length > 0)
      assert.ok(concept.gloss.trim().length > 0)
      assert.ok(concept.text.trim().length > 0)
    }
    for (const source of HERITAGE_SOURCES) {
      assert.ok(source.title.trim().length > 0)
      assert.ok(source.publisher.trim().length > 0)
      assert.ok(source.href.startsWith('https://'))
      assert.ok(source.note.trim().length > 0)
    }
  })
})

describe('Feedback routes', () => {
  it('builds encoded issue-form links for each feedback type', () => {
    for (const template of Object.values(FEEDBACK_TEMPLATES)) {
      const url = new URL(githubIssueUrl(template))
      assert.equal(url.origin, 'https://github.com')
      assert.equal(url.pathname, '/will1989/youandme.kitchen/issues/new')
      assert.equal(url.searchParams.get('template'), template)
      assert.equal(url.searchParams.has('title'), false)
    }

    const recipeUrl = new URL(recipeIssueUrl('Tomato & Egg Stir-Fry'))
    assert.equal(recipeUrl.searchParams.get('template'), 'recipe-feedback.yml')
    assert.equal(recipeUrl.searchParams.get('title'), '[Recipe] Tomato & Egg Stir-Fry')
  })

  it('prepares a private email with useful recipe and page context', () => {
    const href = emailFeedbackUrl({ recipeName: 'Tomato & Egg Stir-Fry', path: '/cook/tomato-egg/' })
    const url = new URL(href)
    assert.equal(url.protocol, 'mailto:')
    assert.equal(url.pathname, FEEDBACK_EMAIL)
    assert.equal(url.searchParams.get('subject'), 'You & Me Kitchen recipe note: Tomato & Egg Stir-Fry')
    const body = url.searchParams.get('body') ?? ''
    assert.match(body, /Hi Will,/)
    assert.match(body, /Recipe: Tomato & Egg Stir-Fry/)
    assert.match(body, /Page: https:\/\/youandme\.pub\/cook\/tomato-egg\//)
    assert.match(body, /Sent from You & Me Kitchen/)
    assert.doesNotMatch(body, /undefined|null/)

    const generic = new URL(emailFeedbackUrl())
    assert.equal(generic.searchParams.get('subject'), 'You & Me Kitchen feedback')
    assert.doesNotMatch(generic.searchParams.get('body') ?? '', /Recipe:|Page:/)
  })
})

describe('Search discovery files', () => {
  it('lists every canonical page once and matches the committed sitemap', () => {
    const sitemap = renderDiscoveryFiles()['sitemap.xml']
    assert.equal(SITE_PATHS.length, 41)
    assert.equal(new Set(SITE_PATHS).size, SITE_PATHS.length)
    for (const path of SITE_PATHS) {
      assert.ok(path.startsWith('/') && path.endsWith('/'), path)
      assert.ok(sitemap.includes(`<loc>https://youandme.pub${path}</loc>`), path)
    }
    assert.equal((sitemap.match(/<url>/g) ?? []).length, SITE_PATHS.length)
    assert.match(sitemap, /<loc>https:\/\/youandme\.pub\/cook\/fish-fragrant-pork\/<\/loc>/)
    assert.equal(readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8'), sitemap)
  })

  it('allows crawlers and points at the canonical sitemap', () => {
    const robots = renderDiscoveryFiles()['robots.txt']
    assert.match(robots, /^User-agent: \*$/m)
    assert.match(robots, /^Allow: \/$/m)
    assert.doesNotMatch(robots, /^Disallow: \/$/m)
    assert.match(robots, /^Sitemap: https:\/\/youandme\.pub\/sitemap\.xml$/m)
    assert.equal(readFileSync(new URL('../../public/robots.txt', import.meta.url), 'utf8'), robots)
  })
})
