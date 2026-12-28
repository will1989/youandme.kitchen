import { expect, test, type Locator, type Page } from '@playwright/test'

interface StoredProgress {
  completedLessonIds: string[]
  cookedRecipeIds: string[]
  savedRecipeIds: string[]
}

const errorsByPage = new WeakMap<Page, string[]>()
const allowsNotFoundByPage = new WeakSet<Page>()
const UNESCO_URL =
  'https://ich.unesco.org/en/RL/chinese-cuisine-knowledge-and-practices-of-the-chinese-people-regarding-the-preparation-and-enjoyment-of-food-02444'

test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  errorsByPage.set(page, errors)
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
})

test.afterEach(async ({ page }) => {
  const errors = errorsByPage.get(page) ?? []
  const unexpected = allowsNotFoundByPage.has(page)
    ? errors.filter((error) => !error.includes('Failed to load resource: the server responded with a status of 404'))
    : errors
  expect(unexpected).toEqual([])
})

async function waitForHydration(page: Page) {
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === 'true')
}

async function openApp(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' })
  await waitForHydration(page)
  await page.waitForTimeout(250)
}

async function readProgress(page: Page): Promise<StoredProgress | null> {
  return page.evaluate(() => JSON.parse(window.localStorage.getItem('wokwise:v1') ?? 'null') as StoredProgress | null)
}

async function chipLabels(page: Page): Promise<string[]> {
  return page
    .locator('.filter-chip')
    .evaluateAll((nodes) =>
      nodes.map((node) => {
        const label = node.firstChild?.textContent?.trim() ?? ''
        const count = node.querySelector('.filter-count')?.textContent?.trim() ?? ''
        return `${label} ${count}`
      }),
    )
}

async function layoutAudit(page: Page) {
  return page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }))
}

async function clickAtCenter(page: Page, locator: Locator) {
  await locator.scrollIntoViewIfNeeded()
  const box = await locator.boundingBox()
  if (!box) throw new Error('Expected the element to have a bounding box.')
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
}

test('home page introduces You & Me Kitchen and links into the first lesson', async ({ page }) => {
  await openApp(page, '/')
  await expect(page).toHaveTitle('You & Me Kitchen — Chinese cooking, finally made clear.')
  await expect(page.locator('h1')).toContainText('Chinese cooking,')
  await expect(page.locator('h1')).toContainText('finally made clear.')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /20 everyday dishes/)
  await expect(page.locator('.site-header .brand-name')).toHaveText('You & Me Kitchen')
  await expect(page.locator('.site-header .brand-sub')).toHaveText('Chinese cooking, made clear')
  await expect(page.locator('.hero-lead')).toHaveText(
    'You & Me Kitchen is a public kitchen for learning authentic Chinese home cooking. Clear techniques, honest recipes, and a seat at the table for every curious cook.',
  )
  await expect(page.locator('.brand-table-title')).toHaveText('You and Me, One Table, One World.')
  await expect(page.locator('.brand-table-lead')).toContainText('Rooted in the living heritage of Chinese cuisine')
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'You & Me Kitchen')
  await expect(page.locator('.site-footer .footer-heritage')).toHaveText('Chinese Cuisine · Intangible Cultural Heritage')
  await expect(page.locator('.kitchen-count')).toHaveText('0/6')
  await expect(page.locator('.kitchen-count-unit')).toHaveText('lessons')
  await expect(page.locator('.kitchen-count-unit')).toBeVisible()
  await expect(page.locator('.stat-number')).toHaveText(['06', '20', '11', '00'])
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://youandme.pub/og/you-and-me-kitchen-og.png',
  )
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://youandme.pub/')
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    'content',
    'https://youandme.pub/og/you-and-me-kitchen-og.png',
  )
  await expect(page.getByRole('link', { name: /Start Lesson 01/ }).first()).toHaveAttribute('href', '/learn/setup')
  await expect(page.locator('.heritage-band')).toContainText('December 2026')
  await expect(page.locator('.heritage-band')).toContainText('not affiliated with UNESCO')
  await expect(page.locator('.heritage-link:not(.heritage-link--local)')).toHaveAttribute('href', UNESCO_URL)
  await expect(page.getByRole('link', { name: 'Explore food as care' })).toHaveAttribute('href', '/heritage')
  await expect(page.locator('a.path-card')).toHaveCount(3)
  await expect(page.locator('a.path-card').nth(0)).toHaveAttribute('href', '/learn')
  await expect(page.locator('a.path-card').nth(1)).toHaveAttribute('href', '/pantry')
  await expect(page.locator('a.path-card').nth(2)).toHaveAttribute('href', '/cook')
  await expect(page.locator('a.path-card').nth(2)).toContainText('20 carefully written recipes')
  await expect(page.locator('.site-footer').getByRole('link', { name: 'Feedback & issues' })).toHaveAttribute(
    'href',
    '/feedback',
  )
})

test('cookieless analytics is mounted and crawlers get robots.txt and the full sitemap', async ({ page, request }) => {
  await openApp(page, '/')
  await expect(page.locator('script[data-sdkn="@vercel/analytics/react"]')).toHaveCount(1)
  expect(await page.evaluate(() => typeof window.va)).toBe('function')
  await expect(page.locator('.site-footer')).toContainText('No cookies.')
  await expect(page.locator('.site-footer')).toContainText('cookieless, aggregate page views')

  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  expect(robots.headers()['content-type']).toContain('text/plain')
  expect(await robots.text()).toContain('Sitemap: https://youandme.pub/sitemap.xml')

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  expect(sitemap.headers()['content-type']).toContain('xml')
  const xml = await sitemap.text()
  expect(xml.match(/<loc>/g)).toHaveLength(41)
  expect(xml).toContain('<loc>https://youandme.pub/cook/fish-fragrant-pork/</loc>')

  const googleVerification = await request.get('/google98a3de22e9cbcf3d.html')
  expect(googleVerification.status()).toBe(200)
  expect((await googleVerification.text()).trim()).toBe('google-site-verification: google98a3de22e9cbcf3d.html')

  const indexNowKey = await request.get('/76324cc5afb9091ad33f79e18bb25133.txt')
  expect(indexNowKey.status()).toBe(200)
  expect(await indexNowKey.text()).toBe('76324cc5afb9091ad33f79e18bb25133')
})

test('feedback page offers guided GitHub issues and a no-account email route', async ({ page }) => {
  await openApp(page, '/feedback')
  await expect(page).toHaveTitle('Feedback & issues · You & Me Kitchen')
  await expect(page.locator('.feedback-page h1')).toContainText('Tell us what tripped you up.')
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    'https://youandme.pub/feedback/',
  )
  await expect(page.locator('.feedback-issue-link')).toHaveCount(3)
  const issueHrefs = await page
    .locator('.feedback-issue-link')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))
  expect(issueHrefs).toEqual([
    'https://github.com/will1989/youandme.kitchen/issues/new?template=bug-report.yml',
    'https://github.com/will1989/youandme.kitchen/issues/new?template=recipe-feedback.yml',
    'https://github.com/will1989/youandme.kitchen/issues/new?template=content-suggestion.yml',
  ])
  await expect(page.locator('.feedback-issue-link').first()).toHaveAttribute('target', '_blank')

  const emailHref = await page.locator('.feedback-email-cta').getAttribute('href')
  expect(emailHref).toBeTruthy()
  const emailUrl = new URL(emailHref ?? '')
  expect(emailUrl.protocol).toBe('mailto:')
  expect(emailUrl.pathname).toBe('zfw1989@gmail.com')
  expect(emailUrl.searchParams.get('subject')).toBe('You & Me Kitchen feedback')
  expect(emailUrl.searchParams.get('body')).toContain('Sent from You & Me Kitchen')
  await expect(page.locator('.feedback-email-address').getByRole('link')).toHaveAttribute(
    'href',
    'mailto:zfw1989@gmail.com',
  )
  await expect(page.locator('.feedback-notes')).toContainText('passwords, payment details')
})

test('recipe and heritage pages link to contextual feedback', async ({ page }) => {
  await openApp(page, '/cook/tomato-egg')
  await expect(page.locator('.recipe-feedback')).toContainText('Found a mistake')
  await expect(page.locator('.recipe-feedback a')).toHaveCount(2)
  const recipeIssue = new URL((await page.locator('.recipe-feedback a').first().getAttribute('href')) ?? '')
  expect(recipeIssue.searchParams.get('template')).toBe('recipe-feedback.yml')
  expect(recipeIssue.searchParams.get('title')).toBe('[Recipe] Tomato & Egg Stir-Fry')
  const recipeEmail = new URL((await page.locator('.recipe-feedback a').nth(1).getAttribute('href')) ?? '')
  expect(recipeEmail.protocol).toBe('mailto:')
  expect(recipeEmail.searchParams.get('body')).toContain('Recipe: Tomato & Egg Stir-Fry')
  expect(recipeEmail.searchParams.get('body')).toContain('https://youandme.pub/cook/tomato-egg/')

  await openApp(page, '/heritage/yam-lotus-congee')
  await expect(page.locator('.recipe-feedback')).toContainText('safety concern')
  await expect(page.locator('.recipe-feedback a')).toHaveCount(2)
  const heritageEmail = new URL((await page.locator('.recipe-feedback a').nth(1).getAttribute('href')) ?? '')
  expect(heritageEmail.searchParams.get('body')).toContain(
    'https://youandme.pub/heritage/yam-lotus-congee/',
  )
})

test('a lesson quiz marks the lesson complete only on the right answer and persists it', async ({ page }) => {
  await openApp(page, '/learn')
  await expect(page.locator('.learn-hero .page-lead')).toContainText('mark the lesson complete')
  await expect(page.locator('.lesson-row')).toHaveCount(6)
  await expect(page.locator('.lesson-row').first()).toHaveClass(/is-next/)
  await expect(page.locator('.course-summary [role="progressbar"]')).toBeVisible()
  await page.locator('.lesson-row').first().click()
  await page.waitForURL('**/learn/setup')
  await expect(page.locator('.lesson-page h1')).toHaveText('Set up like a home cook')

  const radios = page.getByRole('radio')
  await expect(radios).toHaveCount(3)
  await radios.nth(0).check()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.locator('.quiz-try-again')).toContainText('Not quite')
  await expect(page.locator('.kitchen-count')).toHaveText('0/6')
  expect((await readProgress(page))?.completedLessonIds ?? []).toEqual([])

  await radios.nth(1).check()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.locator('.quiz-feedback')).toContainText('Exactly right. Lesson marked complete.')
  await expect(page.locator('.kitchen-count')).toHaveText('1/6')
  await expect(page.locator('.kitchen-count-unit')).toHaveText('lessons')
  expect((await readProgress(page))?.completedLessonIds).toEqual(['setup'])
  await expect(page.getByRole('link', { name: /Next lesson: Read your wok's heat/ })).toHaveAttribute('href', '/learn/heat')
  await expect(page.locator('a.practice-card')).toHaveAttribute('href', '/cook/tomato-egg')
  await expect(radios.nth(2)).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Check answer' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('.quiz-feedback')).toHaveCount(0)
  await expect(radios.nth(2)).toBeEnabled()
  await expect(radios.first()).toBeFocused()

  await page.reload({ waitUntil: 'networkidle' })
  await waitForHydration(page)
  await expect(page.locator('.lesson-done-banner')).toBeVisible()
  await expect(page.locator('.kitchen-count')).toHaveText('1/6')
  expect((await readProgress(page))?.completedLessonIds).toEqual(['setup'])
})

test('the wok-heat lesson answers the search question first and links to its cheat sheet', async ({ page, request }) => {
  await openApp(page, '/learn/heat')
  await expect(page).toHaveTitle("How hot should a wok be? Read your wok's heat · You & Me Kitchen")
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^Wok too hot or not hot enough\?/)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /bead of water.*sizzles away in about a second/i)
  await expect(page.locator('.lesson-page h1')).toHaveText("Read your wok's heat")

  const guide = page.locator('.quick-guide')
  await expect(guide).toHaveCount(1)
  await expect(guide.locator('h2')).toHaveText('How hot should a wok be?')
  await expect(guide.locator('.quick-guide-lead')).toContainText('there is no single dial number')
  await expect(guide.locator('.quick-guide-lead')).toContainText('bead of water')
  await expect(guide.locator('.quick-cue')).toHaveCount(3)
  await expect(guide.locator('.quick-cue-label')).toHaveText([/The dry wok$/, /The oil$/, /The scallion test$/])
  await expect(guide.locator('.quick-rescue')).toHaveCount(2)
  await expect(guide.locator('.quick-rescue').first()).toContainText('Never add water to hot oil.')
  await expect(guide.locator('.quick-guide-safety')).toContainText('Use the water test only in a dry wok before adding oil.')
  await expect(guide.locator('.quick-guide-practice-link')).toHaveCount(3)
  expect(
    await guide
      .locator('.quick-guide-practice-link')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href'))),
  ).toEqual(['/cook/egg-fried-rice', '/cook/hand-torn-cabbage', '/cook/pepper-pork'])

  await page.locator('.aside-quick-link').click()
  await expect(page).toHaveURL(/#lesson-quick-answer$/)
  await expect(guide.locator('h2')).toBeInViewport()

  const sheetHref = await page.locator('.quick-guide-sheet').getAttribute('href')
  expect(sheetHref).toBe('/guides/wok-heat-cheat-sheet.png')
  const sheet = await request.get(sheetHref ?? '')
  expect(sheet.status()).toBe(200)
  expect(sheet.headers()['content-type']).toContain('image/png')
  expect((await sheet.body()).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')

  await page.setViewportSize({ width: 390, height: 844 })
  await openApp(page, '/learn/heat')
  await expect(page.locator('.quick-guide')).toBeVisible()
  await expect(page.locator('.quick-guide h2')).toBeVisible()
  expect(await layoutAudit(page)).toEqual({ width: 390, viewport: 390 })
})
test('the cookbook can search by pinyin, filter, and save a dish', async ({ page }) => {
  await openApp(page, '/cook')
  await expect(page).toHaveTitle('The cookbook · You & Me Kitchen')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^20 tested everyday Chinese dishes/)
  await expect(page.locator('.cookbook-hero-copy')).toContainText('20 dishes from across the Chinese home table')
  await expect(page.locator('.dish-card')).toHaveCount(20)
  await expect(page.locator('a.dish-title-link')).toHaveCount(20)
  await expect(page.locator('a.dish-link')).toHaveCount(0)
  expect(await chipLabels(page)).toEqual([
    'All dishes 20',
    'Saved 0',
    'Start here 6',
    'Under 20 min 11',
    'Vegetarian 8',
  ])

  await page.getByRole('searchbox', { name: 'Search dishes, ingredients or techniques' }).fill('fanqie')
  await expect(page.locator('.dish-card')).toHaveCount(2)
  await expect(page.locator('.dish-name')).toHaveText(['Tomato & Egg Stir-Fry', 'Tomato & Soft Tofu Soup'])
  await page.getByRole('button', { name: 'Clear search', exact: true }).click()
  await expect(page.locator('.dish-card')).toHaveCount(20)

  await page.locator('.filter-chip', { hasText: 'Start here' }).click()
  await expect(page.locator('.dish-card')).toHaveCount(6)
  await page.locator('.filter-chip', { hasText: 'Vegetarian' }).click()
  await expect(page.locator('.dish-card')).toHaveCount(8)
  await page.locator('.filter-chip', { hasText: 'Saved' }).click()
  await expect(page.locator('.empty-state')).toContainText('Nothing saved yet.')
  await page.locator('.filter-chip', { hasText: 'All dishes' }).click()
  await expect(page.locator('.dish-card')).toHaveCount(20)

  await page.getByRole('button', { name: 'Save Tomato & Egg Stir-Fry' }).click()
  await expect(page).toHaveURL(/\/cook$/)
  await expect(page.locator('.filter-chip', { hasText: 'Saved' })).toContainText('1')
  expect((await readProgress(page))?.savedRecipeIds).toEqual(['tomato-egg'])
  await page.locator('.filter-chip', { hasText: 'Saved' }).click()
  await expect(page.locator('.dish-card')).toHaveCount(1)

  await page.reload({ waitUntil: 'networkidle' })
  await waitForHydration(page)
  await expect(page.locator('.dish-card').first()).toBeVisible()
  await expect(
    page.locator('.dish-card').first().getByRole('button', { name: 'Remove Tomato & Egg Stir-Fry from saved' }),
  ).toBeVisible()

  await page.getByRole('searchbox', { name: 'Search dishes, ingredients or techniques' }).fill('wok hei')
  await expect(page.locator('.dish-card')).toHaveCount(1)
  await expect(page.locator('.dish-name')).toHaveText(['Hand-Torn Cabbage with Black Vinegar'])

  await page.getByRole('link', { name: 'Hand-Torn Cabbage with Black Vinegar', exact: true }).click()
  await expect(page).toHaveURL(/\/cook\/hand-torn-cabbage$/)
  await expect(page.locator('.recipe-hero h1')).toHaveText('Hand-Torn Cabbage with Black Vinegar')
})

test('the three new regional classics are searchable and open their complete recipes', async ({ page }) => {
  await openApp(page, '/cook')
  const classics = [
    { id: 'fish-fragrant-pork', name: 'Fish-Fragrant Pork Strips', query: 'yuxiang rousi', steps: 6 },
    { id: 'kung-pao-chicken', name: 'Kung Pao Chicken', query: 'gongbao jiding', steps: 5 },
    { id: 'sweet-sour-pork-tenderloin', name: 'Sweet & Sour Pork Tenderloin', query: 'tangcu liji', steps: 6 },
  ]
  for (const dish of classics) {
    await page.getByRole('searchbox', { name: 'Search dishes, ingredients or techniques' }).fill(dish.query)
    await expect(page.locator('.dish-card')).toHaveCount(1)
    await expect(page.locator('.dish-name')).toHaveText(dish.name)
    await page.getByRole('link', { name: dish.name, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/cook/${dish.id}$`))
    await expect(page.locator('.recipe-hero h1')).toHaveText(dish.name)
    await expect(page.locator('.cook-overview li')).toHaveCount(dish.steps)
    await page.goBack()
    await expect(page).toHaveURL(/\/cook$/)
  }
})

test('the hot pot dipping sauce is searchable and opens its four-step recipe', async ({ page }) => {
  await openApp(page, '/cook')
  await page.getByRole('searchbox', { name: 'Search dishes, ingredients or techniques' }).fill('huoguo zhanliao')
  await expect(page.locator('.dish-card')).toHaveCount(1)
  await expect(page.locator('.dish-name')).toHaveText('Hot Pot Dipping Sauce')
  await page.getByRole('link', { name: 'Hot Pot Dipping Sauce', exact: true }).click()
  await expect(page).toHaveURL(/\/cook\/hot-pot-dipping-sauce$/)
  await expect(page.locator('.recipe-hero h1')).toHaveText('Hot Pot Dipping Sauce')
  await expect(page.locator('.recipe-hero')).toContainText('5 min')
  await expect(page.locator('.cook-overview li')).toHaveCount(4)
  await expect(page.locator('.ingredient-row')).toHaveCount(9)
  await page.goBack()
  await expect(page).toHaveURL(/\/cook$/)
})

test('the whole cookbook card opens its recipe while Save stays an independent control', async ({ page }) => {
  await openApp(page, '/cook')
  await expect(page.locator('.dish-card')).toHaveCount(20)

  await clickAtCenter(page, page.locator('.dish-card').first().locator('.dish-desc'))
  await expect(page).toHaveURL(/\/cook\/tomato-egg$/)
  await expect(page.locator('.recipe-hero h1')).toHaveText('Tomato & Egg Stir-Fry')

  await page.goBack()
  await expect(page).toHaveURL(/\/cook$/)
  await expect(page.locator('.dish-card')).toHaveCount(20)
  await page.getByRole('button', { name: 'Save Tomato & Egg Stir-Fry' }).click()
  await expect(page).toHaveURL(/\/cook$/)
  await expect(page.getByRole('button', { name: 'Remove Tomato & Egg Stir-Fry from saved' })).toBeVisible()

  await openApp(page, '/cook')
  await page.locator('.dish-title-link').first().focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/cook\/tomato-egg$/)
})

test('My kitchen next-step cards are whole-card links', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'wokwise:v1',
      JSON.stringify({
        completedLessonIds: ['setup'],
        cookedRecipeIds: [],
        savedRecipeIds: [],
      }),
    )
  })
  await openApp(page, '/my-kitchen')
  await expect(page.locator('.kitchen-next-card')).toHaveCount(2)
  await clickAtCenter(page, page.locator('.kitchen-next-card').first().locator('h3'))
  await expect(page).toHaveURL(/\/learn\/heat$/)
  await expect(page.locator('.lesson-page h1')).toHaveText("Read your wok's heat")
})

test('recipe cook-along runs through steps, timer, save and cook completion', async ({ page }) => {
  await openApp(page, '/cook/tomato-egg')
  await expect(page.locator('h1')).toHaveText('Tomato & Egg Stir-Fry')
  await expect(page.locator('.ing-ready-count')).toHaveText('0 of 6 ready')
  await page.locator('.ingredient-row').first().click()
  await expect(page.locator('.ing-ready-count')).toHaveText('1 of 6 ready')

  await page.getByRole('button', { name: 'Save Tomato & Egg Stir-Fry' }).click()
  await expect(page.getByRole('button', { name: 'Remove Tomato & Egg Stir-Fry from saved' })).toContainText('Saved')
  await page.getByRole('button', { name: /Start cooking/ }).click()
  await expect(page.locator('.cook-count')).toContainText('Step 1 of 5')
  await expect(page.locator('.cook-step-card')).toBeFocused()
  await page.getByRole('button', { name: 'View all steps' }).click()
  await expect(page.getByRole('button', { name: 'Start cook-along' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ready when you are.' })).toBeFocused()
  await page.getByRole('button', { name: 'Start cook-along' }).click()
  await expect(page.locator('.cook-count')).toContainText('Step 1 of 5')
  await expect(page.locator('.cook-step-card')).toBeFocused()

  await page.getByRole('button', { name: 'Next step' }).click()
  await expect(page.locator('.cook-count')).toContainText('Step 2 of 5')
  await expect(page.locator('.timer-digits')).toHaveText('00:40')
  await page.getByRole('button', { name: 'Start timer' }).click()
  await expect(page.locator('.timer-digits')).not.toHaveText('00:40', { timeout: 5000 })
  await page.getByRole('button', { name: 'Pause timer' }).click()
  const pausedAt = await page.locator('.timer-digits').innerText()
  await page.waitForTimeout(700)
  await expect(page.locator('.timer-digits')).toHaveText(pausedAt)

  for (let step = 0; step < 8; step += 1) {
    const finish = page.getByRole('button', { name: 'Finish & mark cooked' })
    if (await finish.count()) {
      await finish.click()
      break
    }
    await page.getByRole('button', { name: 'Next step' }).click()
  }
  await expect(page.locator('.cook-done h2')).toHaveText('Gōngxǐ! You made it.')
  await expect(page.locator('.cook-done h2')).toBeFocused()
  expect((await readProgress(page))?.cookedRecipeIds).toEqual(['tomato-egg'])
  expect((await readProgress(page))?.savedRecipeIds).toEqual(['tomato-egg'])

  await page.locator('.recipe-actions .btn--primary').click()
  await expect(page.locator('.cook-count')).toContainText('Step 1 of 5')
  await expect(page.locator('.cook-done')).toHaveCount(0)
  await expect(page.locator('.cook-step-card')).toBeFocused()

  await page.reload({ waitUntil: 'networkidle' })
  await waitForHydration(page)
  await expect(page.locator('.meta-cooked')).toContainText('Cooked before')
  await expect(page.locator('.cook-start-btn')).toContainText('Cook it again')
  await expect(page.locator('.technique-chip')).toHaveCount(3)
})

test('pantry guide filters ingredients and links techniques to recipes', async ({ page }) => {
  await openApp(page, '/pantry')
  await expect(page.locator('.pantry-card')).toHaveCount(15)
  await expect(page.locator('.technique-card')).toHaveCount(11)
  await expect(page.locator('#pantry-title')).toHaveText("What's in the bottle?")
  await expect(page.locator('#techniques-title')).toHaveText('The moves behind the meal.')

  await page.locator('.pantry-filter .filter-chip', { hasText: 'Starter shelf' }).click()
  await expect(page.locator('.pantry-card')).toHaveCount(8)
  await page.locator('.pantry-filter .filter-chip', { hasText: 'All pantry' }).click()
  await expect(page.locator('.pantry-card')).toHaveCount(15)

  await page.getByRole('link', { name: 'Technique handbook' }).click()
  await expect(page).toHaveURL(/#techniques$/)
  await expect(page.locator('#steam .technique-practice')).toHaveAttribute('href', '/cook/steamed-sea-bass')
  await page.locator('#steam .technique-practice').click()
  await page.waitForURL('**/cook/steamed-sea-bass')
  await expect(page.locator('.recipe-page h1')).toHaveText('Cantonese Steamed Sea Bass')
})

test('unknown lesson and dish routes show the branded missing states', async ({ page }) => {
  allowsNotFoundByPage.add(page)
  await openApp(page, '/learn/not-a-lesson')
  await expect(page.locator('.missing-card h1')).toHaveText("That page isn't in the lesson plan.")
  await expect(page.getByRole('link', { name: 'See all lessons' })).toHaveAttribute('href', '/learn')

  await openApp(page, '/cook/not-a-dish')
  await expect(page.locator('.missing-card h1')).toHaveText("That dish isn't on the menu tonight.")
  await expect(page.getByRole('link', { name: 'Back to the cookbook' })).toHaveAttribute('href', '/cook')
})

test('my kitchen reflects progress and resets only after confirmation', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'wokwise:v1',
      JSON.stringify({
        completedLessonIds: ['setup'],
        cookedRecipeIds: ['tomato-egg'],
        savedRecipeIds: ['tomato-egg'],
      }),
    )
  })
  await openApp(page, '/my-kitchen')
  await expect(page.locator('.stat-number')).toHaveText(['01', '01', '01', '03'])
  await expect(page.locator('.kitchen-count')).toHaveText('1/6')
  await expect(page.locator('.kitchen-next-grid')).toContainText("Read your wok's heat")
  await expect(page.locator('.kitchen-next-grid')).toContainText('Egg Fried Rice')
  await expect(page.locator('.kitchen-progress-note')).toBeVisible()
  await expect(page.locator('.kitchen-progress-note')).toContainText('counts completed lessons only')
  await expect(page.locator('.kitchen-progress-note')).toContainText('Ingredient ticks are just for the moment.')
  await expect(page.locator('.kitchen-library').first().locator('.dish-card')).toHaveCount(1)

  await page.getByRole('button', { name: 'Reset my progress' }).click()
  await expect(page.getByRole('button', { name: 'Keep my progress' })).toBeFocused()
  await expect(page.getByRole('button', { name: 'Yes, reset everything' })).toBeVisible()
  await page.getByRole('button', { name: 'Keep my progress' }).click()
  await expect(page.getByRole('button', { name: 'Reset my progress' })).toBeFocused()
  expect((await readProgress(page))?.completedLessonIds).toEqual(['setup'])

  await page.getByRole('button', { name: 'Reset my progress' }).click()
  await page.getByRole('button', { name: 'Yes, reset everything' }).click()
  await expect(page.locator('.kitchen-reset-note')).toContainText('Your kitchen is fresh again.')
  await expect(page.getByRole('button', { name: 'Reset my progress' })).toHaveCount(0)
  await expect(page.locator('.stat-number')).toHaveText(['00', '00', '00', '00'])
  await expect(page.locator('.kitchen-count')).toHaveText('0/6')
  expect(await readProgress(page)).toEqual({ completedLessonIds: [], cookedRecipeIds: [], savedRecipeIds: [] })
})

test('malformed local progress falls back to a fresh kitchen without crashing', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('wokwise:v1', '{this-is-not-json')
  })
  await openApp(page, '/')
  await expect(page.locator('.kitchen-count')).toHaveText('0/6')
  await expect(page.locator('.hero h1')).toContainText('Chinese cooking,')
  await openApp(page, '/my-kitchen')
  await expect(page.locator('.stat-number')).toHaveText(['00', '00', '00', '00'])
})

test('the Heritage Kitchen opens eight food stories with safety notes and a checkable mise en place', async ({ page }) => {
  await openApp(page, '/heritage')
  await expect(page).toHaveTitle('Food as care · The Heritage Kitchen · You & Me Kitchen')
  await expect(page.locator('.heritage-page h1')).toContainText('Food as care.')
  await expect(page.locator('.care-notice')).toContainText('Food, not a prescription.')
  await expect(page.locator('.care-dish-grid .dish-card')).toHaveCount(8)
  await expect(page.locator('.care-dish-grid a.dish-title-link')).toHaveCount(8)
  await expect(page.locator('.care-dish-grid a.dish-link')).toHaveCount(0)
  await expect(page.locator('.care-concept-card')).toHaveCount(4)
  await expect(page.locator('.care-principle-list li')).toHaveCount(5)
  await expect(page.locator('.care-source-card')).toHaveCount(4)
  await expect(page.getByRole('link', { name: 'Chinese Yam & Lotus Seed Congee', exact: true })).toHaveAttribute(
    'href',
    '/heritage/yam-lotus-congee',
  )

  await clickAtCenter(page, page.locator('.care-dish-grid .dish-card').first().locator('.dish-desc'))
  await page.waitForURL('**/heritage/yam-lotus-congee')
  await expect(page.locator('.heritage-recipe-page h1')).toHaveText('Chinese Yam & Lotus Seed Congee')
  await expect(page.locator('.care-safety-panel')).toContainText('Before you serve it.')
  expect(await page.locator('.care-safety-list li').count()).toBeGreaterThan(0)
  await expect(page.locator('.care-reality-panel')).toContainText('What tradition says')
  await expect(page.locator('.ing-ready-count')).toHaveText(/^0 of \d+ ready$/)
  await page.locator('.ingredient-row').first().click()
  await expect(page.locator('.ing-ready-count')).toHaveText(/^1 of \d+ ready$/)

  await page.locator('.care-more-head a.text-link').click()
  await page.waitForURL('**/heritage')
  allowsNotFoundByPage.add(page)
  await openApp(page, '/heritage/not-a-story')
  await expect(page.locator('.missing-card h1')).toHaveText("That story isn't at this table.")
  await page.getByRole('link', { name: 'Back to Food as care' }).click()
  await page.waitForURL('**/heritage')
  await expect(page.locator('.heritage-page h1')).toContainText('Food as care.')
})

test.describe('mobile layout', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the mobile menu navigates and pages do not overflow horizontally', async ({ page }) => {
    await openApp(page, '/')
    expect(await layoutAudit(page)).toEqual({ width: 390, viewport: 390 })
    await expect(page.locator('.site-header .brand-name')).toHaveText('You & Me Kitchen')
    await expect(page.locator('.site-header .brand-sub')).toBeHidden()
    expect(
      await page.locator('.site-header').evaluate((header) => header.scrollWidth === header.clientWidth),
    ).toBe(true)
    await expect(page.locator('.kitchen-count-unit')).toBeVisible()
    await expect(page.locator('.kitchen-count-unit')).toHaveText('lessons')
    const toggle = page.locator('.menu-toggle')
    await expect(toggle).toHaveAttribute('aria-label', 'Open menu')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#mobile-nav')).toBeVisible()
    await expect(page.locator('.mobile-nav-link')).toHaveCount(5)
    await expect(page.locator('main')).toHaveAttribute('inert', '')

    await page.locator('.mobile-nav-link', { hasText: 'Cookbook' }).click()
    await page.waitForURL('**/cook')
    await expect(page.locator('#mobile-nav')).toHaveCount(0)
    await expect(page.locator('main')).not.toHaveAttribute('inert', '')
    await expect(page.locator('.dish-card')).toHaveCount(20)
    expect(await layoutAudit(page)).toEqual({ width: 390, viewport: 390 })

    await page.locator('.dish-name a').first().click()
    await page.waitForURL('**/cook/tomato-egg')
    await expect(page.locator('.recipe-page h1')).toHaveText('Tomato & Egg Stir-Fry')
    expect(await layoutAudit(page)).toEqual({ width: 390, viewport: 390 })

    for (const path of ['/learn', '/learn/setup', '/pantry', '/my-kitchen', '/heritage', '/heritage/yam-lotus-congee', '/feedback']) {
      await openApp(page, path)
      expect(await layoutAudit(page)).toEqual({ width: 390, viewport: 390 })
    }
  })
})

test.describe('dark appearance', () => {
  test.use({ colorScheme: 'dark' })

  test('dark tokens are applied to the landing page', async ({ page }) => {
    await openApp(page, '/')
    const appearance = await page.evaluate(() => {
      const styles = getComputedStyle(document.documentElement)
      return {
        prefersDark: window.matchMedia('(prefers-color-scheme: dark)').matches,
        paper: styles.getPropertyValue('--a7s-paper').trim(),
        ink: styles.getPropertyValue('--a7s-ink').trim(),
      }
    })
    expect(appearance).toEqual({ prefersDark: true, paper: '#16120e', ink: '#f3e9d8' })
    await expect(page.locator('.hero')).toBeVisible()
  })

  test('the Heritage Kitchen renders in dark mode', async ({ page }) => {
    await openApp(page, '/heritage')
    await expect(page.locator('.care-hero h1')).toContainText('Food as care.')
    await expect(page.locator('.care-dish-grid .dish-card')).toHaveCount(8)
  })
})

test('cookbook, lesson, and heritage detail pages carry their own canonical and share metadata', async ({ page }) => {
  const cases = [
    { path: '/cook/tomato-egg', title: 'Tomato & Egg Stir-Fry Recipe · You & Me Kitchen' },
    {
      path: '/learn/heat',
      title: "How hot should a wok be? Read your wok's heat · You & Me Kitchen",
    },
    { path: '/heritage/yam-lotus-congee', title: 'Chinese Yam & Lotus Seed Congee · Food as care · You & Me Kitchen' },
  ]
  for (const { path, title } of cases) {
    await openApp(page, path)
    await expect(page).toHaveTitle(title)
    const canonical = `https://youandme.pub${path}/`
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical)
  }
})
