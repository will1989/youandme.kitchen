import { expect, test, type Page } from '@playwright/test'

let browserErrors: string[] = []

test.beforeEach(async ({ page }) => {
  browserErrors = []
  page.on('pageerror', (error) => browserErrors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(`console: ${message.text()}`)
  })
})

test.afterEach(() => {
  expect(browserErrors, '浏览器控制台 / 页面异常').toEqual([])
})

async function waitForHydration(page: Page) {
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === 'true')
}

async function openApp(page: Page, path = '/') {
  await page.goto(path)
  await waitForHydration(page)
}

async function chooseIngredients(page: Page, names: string[]) {
  for (const name of names) {
    const chip = page.getByRole('button', { name, exact: true })
    await chip.click()
    await expect(chip).toHaveAttribute('aria-pressed', 'true')
  }
}

function cardFor(page: Page, title: string) {
  return page.locator('article.recipe-card').filter({
    has: page.locator('.recipe-name').filter({ hasText: title }),
  })
}

test('选食材后只推荐用得上的菜，缺料入清单再买回冰箱', async ({ page }) => {
  await openApp(page)
  await expect(page.locator('.hero h1')).toHaveText('打开冰箱，今晚有着落了。')

  await chooseIngredients(page, ['番茄', '鸡蛋'])

  await expect(page.locator('.tonight-ticket h2')).toHaveText('番茄炒蛋')
  await expect(page.locator('.recipe-card').first().locator('.recipe-name')).toHaveText('番茄炒蛋')
  await expect(page.locator('.recipe-card.is-ready')).toHaveCount(1)
  await expect(page.locator('.filter-chip .filter-count')).toHaveText(['34', '1', '27', '19', '0'])

  // 先只给用得上的菜，避免几十道 0% 的菜把菜单淹没。
  const focusedCount = await page.locator('.recipe-card').count()
  expect(focusedCount).toBeGreaterThan(0)
  expect(focusedCount).toBeLessThan(34)
  await expect(page.locator('.menu-more')).toContainText('展开全部菜谱')

  await page.getByRole('button', { name: /展开全部菜谱/ }).click()
  await expect(page.locator('.recipe-card')).toHaveCount(34)
  await expect(page.locator('.menu-more')).toHaveCount(0)

  const pepperPotato = cardFor(page, '青椒土豆丝')
  await expect(pepperPotato).toHaveCount(1)
  await pepperPotato.getByRole('button', { name: /缺料入清单/ }).click()
  await expect(page.locator('.toast').filter({ hasText: '已把 2 样缺料加入买菜清单' })).toBeVisible()
  await expect(page.getByRole('button', { name: '打开买菜清单，共 2 样' })).toBeVisible()

  await page.getByRole('button', { name: '打开买菜清单，共 2 样' }).click()
  const drawer = page.getByRole('dialog', { name: '买菜清单' })
  await expect(drawer).toBeVisible()
  await expect(drawer.locator('.shopping-row')).toHaveCount(2)
  await expect(drawer).toContainText('土豆')
  await expect(drawer).toContainText('青椒')

  const potatoRow = drawer.locator('.shopping-row').filter({ hasText: '土豆' })
  const potatoBought = potatoRow.locator('.shop-check')
  await potatoBought.click()
  await expect(potatoBought).toBeChecked()
  await expect(potatoBought).toHaveAttribute('aria-label', '取消已买标记：土豆')
  await drawer.getByRole('button', { name: /把已买的放进冰箱（1）/ }).click()

  await expect(drawer.locator('.shopping-row')).toHaveCount(1)
  await expect(drawer).toContainText('青椒')
  await expect(drawer).not.toContainText('土豆')
  await expect(page.locator('.toast').filter({ hasText: /已把 1 样食材放进冰箱/ })).toBeVisible()

  await drawer.getByRole('button', { name: '关闭买菜清单' }).click()
  await expect(drawer).toHaveCount(0)
  await expect(page.locator('.pantry-token')).toHaveCount(3)
  await expect(page.getByRole('button', { name: '把 土豆 从冰箱拿出来' })).toBeVisible()
  await expect(pepperPotato).toContainText('已在清单')

  const stored = await page.evaluate(() => {
    const raw = window.localStorage.getItem('fridge-cleaner:v1')
    return (raw ? JSON.parse(raw) : null) as {
      ownedIds?: string[]
      shopping?: { ingredientId: string }[]
    } | null
  })
  expect(stored?.ownedIds).toEqual(['tomato', 'egg', 'potato'])
  expect(stored?.shopping?.map((item) => item.ingredientId)).toEqual(['green-pepper'])

  // 抽屉可以用键盘关闭，并把焦点还给触发按钮。
  const cart = page.getByRole('button', { name: '打开买菜清单，共 1 样' })
  await cart.focus()
  await cart.click()
  await expect(drawer).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
  await expect(cart).toBeFocused()
})

test('菜谱详情：备料分组、步骤打勾、收藏与刷新后的本地记忆', async ({ page }) => {
  await openApp(page)
  await chooseIngredients(page, ['番茄', '鸡蛋'])
  await page.locator('.recipe-card').first().getByRole('link', { name: '番茄炒蛋', exact: true }).click()
  await page.waitForURL('**/recipe/tomato-egg')

  await expect(page.locator('.detail h1')).toHaveText('番茄炒蛋')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('.detail-stamp')).toContainText('100%')
  await expect(page.locator('.ing-group--have')).toContainText('番茄')
  await expect(page.locator('.ing-group--have')).toContainText('鸡蛋')
  await expect(page.locator('.ing-group--have')).not.toContainText('小葱')
  await expect(page.locator('.ing-group--optional')).toContainText('小葱')
  await expect(page.locator('.ing-group--missing')).toHaveCount(0)

  const steps = page.locator('.step-button')
  await expect(steps).toHaveCount(4)
  await steps.nth(0).click()
  await steps.nth(1).click()
  await expect(page.locator('.steps-progress')).toContainText('2 / 4 步完成')
  await expect(steps.nth(0)).toHaveAttribute('aria-pressed', 'true')
  await expect(steps.nth(2)).toHaveAttribute('aria-pressed', 'false')

  await page.getByRole('button', { name: '重新开始' }).click()
  await expect(page.locator('.steps-progress')).toContainText('0 / 4 步完成')
  for (let index = 0; index < 4; index += 1) {
    await steps.nth(index).click()
    await expect(steps.nth(index)).toHaveAttribute('aria-pressed', 'true')
  }
  await expect(page.locator('.steps-progress')).toContainText('4 / 4 步完成')
  await expect(page.locator('.cooked-note')).toContainText('步骤全部打勾，开饭啦！')

  const favorite = page.getByRole('button', { name: '收藏「番茄炒蛋」', exact: true })
  await favorite.click()
  const unfavorite = page.getByRole('button', { name: '取消收藏「番茄炒蛋」', exact: true })
  await expect(unfavorite).toHaveAttribute('aria-pressed', 'true')

  await page.reload()
  await waitForHydration(page)
  await expect(page.locator('.detail h1')).toHaveText('番茄炒蛋')
  await expect(unfavorite).toHaveAttribute('aria-pressed', 'true')

  await page.locator('.header-link').click()
  await page.waitForURL((url) => url.pathname === '/')
  await expect(page.locator('.detail')).toHaveCount(0)
  await expect(page.locator('.hero h1')).toHaveText('打开冰箱，今晚有着落了。')
  await expect(page.locator('.pantry-token')).toHaveCount(2)

  await page.locator('.filter-chip').filter({ hasText: '我的收藏' }).click()
  await expect(page.locator('.filter-chip').filter({ hasText: '我的收藏' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.recipe-card')).toHaveCount(1)
  await expect(page.locator('.recipe-card .recipe-name')).toHaveText('番茄炒蛋')
})

test('预设、筛选、清空、搜索与分类、收藏空态', async ({ page }) => {
  await openApp(page)
  await expect(page.locator('.menu-empty--start h3')).toHaveText('今晚吃什么，先看你有什么。')
  await expect(page.locator('.recipe-card')).toHaveCount(0)

  await page.locator('.preset-button').filter({ hasText: '家常四件套' }).click()
  await expect(page.locator('.pantry-token')).toHaveCount(4)
  await expect(page.locator('.recipe-card.is-ready')).toHaveCount(2)
  await expect(page.locator('.recipe-card').first().locator('.recipe-name')).toHaveText('番茄炒蛋')
  await expect(page.locator('.filter-chip .filter-count')).toHaveText(['34', '2', '27', '19', '0'])

  await page.locator('.filter-chip').filter({ hasText: '现在就能做' }).click()
  await expect(page.locator('.filter-chip').filter({ hasText: '现在就能做' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.recipe-card')).toHaveCount(2)
  await expect(page.locator('.recipe-card.is-ready')).toHaveCount(2)

  await page.getByRole('button', { name: '清空', exact: true }).click()
  await expect(page.locator('.menu-empty--start h3')).toBeVisible()
  await expect(page.locator('.pantry-token')).toHaveCount(0)

  const search = page.getByRole('searchbox', { name: '搜索食材' })
  await search.fill('土豆')
  await expect(page.locator('.ingredient-chip')).toHaveCount(1)
  await expect(page.locator('.ingredient-chip')).toContainText('土豆')
  await expect(page.locator('.search-hint')).toHaveText('在全部食材里搜索「土豆」')
  await page.locator('.search-clear').click()
  await expect(page.locator('.ingredient-chip')).toHaveCount(45)

  await search.fill('不存在的食材')
  await expect(page.locator('.ingredient-empty')).toContainText('没找到「不存在的食材」')
  await page.locator('.ingredient-empty').getByRole('button', { name: '清空搜索' }).click()
  await expect(page.locator('.ingredient-chip')).toHaveCount(45)

  await page.locator('.category-chip').filter({ hasText: '肉禽水产' }).click()
  await expect(page.locator('.category-chip').filter({ hasText: '肉禽水产' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.ingredient-chip').filter({ hasText: '猪里脊' })).toHaveCount(1)
  await expect(page.locator('.ingredient-chip').filter({ hasText: '番茄' })).toHaveCount(0)
  await page.locator('.category-chip').filter({ hasText: '全部' }).click()
  await expect(page.locator('.ingredient-chip')).toHaveCount(45)

  await page.locator('.filter-chip').filter({ hasText: '我的收藏' }).click()
  await expect(page.locator('.menu-empty h3')).toHaveText('还没有收藏的菜谱')
  await page.getByRole('button', { name: /去挑几道喜欢的/ }).click()
  await expect(page.locator('.menu-empty--start h3')).toBeVisible()

  await page.locator('.preset-button--dice').click()
  await expect.poll(async () => page.locator('.pantry-token').count()).toBeGreaterThan(0)
  // A random pick always makes its own recipe ready; some ingredient sets can complete more than one.
  await expect.poll(async () => page.locator('.recipe-card.is-ready').count()).toBeGreaterThan(0)
})

test('无效菜谱地址和损坏的本地存储都有友好兜底', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem('fridge-cleaner:v1', '{not-valid-json')
    } catch {
      // localStorage is unavailable on opaque origins; the test only needs it on the app origin.
    }
  })

  await openApp(page)
  await expect(page.locator('.hero h1')).toHaveText('打开冰箱，今晚有着落了。')
  await expect(page.locator('.menu-empty--start')).toBeVisible()
  await expect(page.locator('.pantry-token')).toHaveCount(0)

  await openApp(page, '/recipe/not-a-real-recipe')
  await expect(page.locator('h1')).toHaveText('这道菜不在今晚的菜单里')
  await page.getByRole('link', { name: '回到今晚的菜单', exact: true }).click()
  await expect(page.locator('.hero h1')).toHaveText('打开冰箱，今晚有着落了。')
  await expect(page.locator('.menu-empty--start')).toBeVisible()
})

test.describe('手机窄屏', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('每样食材的名字都能完整显示，选菜到详情没有横向溢出', async ({ page }) => {
    await openApp(page)
    await expect(page.locator('.hero h1')).toBeVisible()

    const clippedNames = await page.locator('.ingredient-name').evaluateAll((nodes) =>
      nodes
        .filter((node) => node instanceof HTMLElement && node.scrollWidth > node.clientWidth + 1)
        .map((node) => node.textContent),
    )
    expect(clippedNames).toEqual([])

    const isWithinViewport = () =>
      page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    expect(await isWithinViewport()).toBe(true)

    await chooseIngredients(page, ['番茄', '鸡蛋'])
    await expect(page.locator('.recipe-card').first().locator('.recipe-name')).toHaveText('番茄炒蛋')
    expect(await isWithinViewport()).toBe(true)

    const clippedAfterSelecting = await page.locator('.ingredient-name').evaluateAll((nodes) =>
      nodes.filter((node) => node instanceof HTMLElement && node.scrollWidth > node.clientWidth + 1).length,
    )
    expect(clippedAfterSelecting).toBe(0)

    await page.locator('.recipe-card').first().getByRole('link', { name: '番茄炒蛋', exact: true }).click()
    await page.waitForURL('**/recipe/tomato-egg')
    await expect(page.locator('.detail h1')).toHaveText('番茄炒蛋')
    expect(await isWithinViewport()).toBe(true)
  })
})

test.describe('深色模式', () => {
  test.use({ colorScheme: 'dark' })

  test('跟随系统切换深色 tokens，主要文字仍清晰可读', async ({ page }, testInfo) => {
    await openApp(page)
    await expect(page.locator('.hero h1')).toBeVisible()

    const theme = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement)
      return {
        dark: window.matchMedia('(prefers-color-scheme: dark)').matches,
        paper: root.getPropertyValue('--a7s-paper').trim(),
        ink: root.getPropertyValue('--a7s-ink').trim(),
      }
    })
    expect(theme.dark).toBe(true)
    expect(theme.paper.toLowerCase()).toBe('#17130f')
    expect(theme.ink.toLowerCase()).toBe('#f4ecdb')

    await page.screenshot({ path: testInfo.outputPath('dark-home.png'), fullPage: true })
  })
})
