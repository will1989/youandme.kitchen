import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { LESSONS, RECIPES } from '../../src/school/data.ts'
import { SITE_PATHS } from '../../src/school/discovery.ts'
import { HERITAGE_RECIPES } from '../../src/school/heritage.ts'
import {
  STATIC_PAGE_META,
  heritageHead,
  lessonHead,
  recipeHead,
  staticPageHead,
  type StaticPagePath,
} from '../../src/school/pageMeta.ts'

type HeadData = ReturnType<typeof recipeHead>

function titleOf(head: HeadData): string {
  const entry = head.meta.find((item) => 'title' in item)
  assert.ok(entry && 'title' in entry)
  return entry.title
}

function descriptionOf(head: HeadData): string {
  const entry = head.meta.find((item) => 'name' in item && item.name === 'description')
  assert.ok(entry && 'content' in entry)
  return entry.content
}

function allPageHeads(): Array<{ path: string; head: HeadData }> {
  const staticPaths = Object.keys(STATIC_PAGE_META) as StaticPagePath[]
  return [
    ...staticPaths.map((path) => ({ path, head: staticPageHead(path) })),
    ...RECIPES.map((recipe) => ({ path: `/cook/${recipe.id}/`, head: recipeHead(recipe.id) })),
    ...LESSONS.map((lesson) => ({ path: `/learn/${lesson.id}/`, head: lessonHead(lesson.id) })),
    ...HERITAGE_RECIPES.map((recipe) => ({ path: `/heritage/${recipe.id}/`, head: heritageHead(recipe.id) })),
  ]
}

describe('Page metadata', () => {
  it('gives all 40 pages a unique title and a unique description', () => {
    const pages = allPageHeads()
    assert.equal(pages.length, 40)
    assert.deepEqual(
      pages.map((page) => page.path).sort(),
      [...SITE_PATHS].sort(),
    )
    assert.equal(new Set(pages.map((page) => titleOf(page.head))).size, pages.length)
    assert.equal(new Set(pages.map((page) => descriptionOf(page.head))).size, pages.length)
    for (const page of pages) assert.ok(descriptionOf(page.head).length >= 70)
    const details = pages.filter((page) => /^\/(cook|learn|heritage)\/.+\/$/.test(page.path))
    assert.equal(details.length, 33)
    assert.equal(new Set(details.map((page) => titleOf(page.head))).size, details.length)
  })

  it('gives every recipe, lesson, and heritage story metadata from its own record', () => {
    for (const recipe of RECIPES) {
      const head = recipeHead(recipe.id)
      assert.equal(titleOf(head), `${recipe.name} Recipe · Wokwise`)
      assert.equal(descriptionOf(head), recipe.description)
    }
    for (const lesson of LESSONS) {
      const head = lessonHead(lesson.id)
      assert.equal(titleOf(head), `Lesson ${lesson.order}: ${lesson.title} · Wokwise`)
      assert.equal(descriptionOf(head), `${lesson.kicker}. ${lesson.bigIdea}`)
    }
    for (const recipe of HERITAGE_RECIPES) {
      const head = heritageHead(recipe.id)
      assert.equal(titleOf(head), `${recipe.name} · Food as care · Wokwise`)
      assert.equal(descriptionOf(head), recipe.description)
    }
  })

  it('points one absolute canonical URL and matching og:url at every page', () => {
    for (const page of allPageHeads()) {
      const expected = `https://youandme.pub${page.path}`
      const canonicals = page.head.links.filter((link) => link.rel === 'canonical')
      assert.deepEqual(
        canonicals.map((link) => link.href),
        [expected],
      )
      const ogUrls = page.head.meta.filter((entry) => 'property' in entry && entry.property === 'og:url')
      assert.equal(ogUrls.length, 1)
      const ogUrl = ogUrls[0]
      assert.ok('content' in ogUrl)
      assert.equal(ogUrl.content, expected)
    }
  })

  it('does not advertise an unknown recipe, lesson, or story with a canonical URL', () => {
    for (const head of [recipeHead('not-a-recipe'), lessonHead('not-a-lesson'), heritageHead('not-a-story')]) {
      assert.match(titleOf(head), /not found/i)
      assert.equal(head.links.length, 0)
      assert.equal(
        head.meta.some((entry) => 'property' in entry && entry.property === 'og:url'),
        false,
      )
    }
  })
})
