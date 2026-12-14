import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { INGREDIENT_CATEGORIES, INGREDIENT_MAP, INGREDIENTS, PRESETS, RECIPES } from '../../src/fridge/data.ts'
import {
  addMissingToShopping,
  countByFilter,
  matchRecipe,
  moveCheckedToFridge,
  parseStoredState,
  rankRecipes,
  readyToCook,
  removeShoppingItem,
  requiredIngredients,
  scoreRecipes,
  toggleFavorite,
  toggleOwned,
  toggleShoppingItem,
  mostUsefulMissing,
} from '../../src/fridge/logic.ts'
import type { FridgeState, Recipe, RecipeMatch } from '../../src/fridge/types.ts'

const set = (...ids: string[]) => new Set(ids)
const recipeById = (id: string) => {
  const recipe = RECIPES.find((item) => item.id === id)
  assert.ok(recipe, `missing recipe ${id}`)
  return recipe
}

describe('食材与菜谱数据', () => {
  it('食材 id 唯一且分类有效', () => {
    assert.equal(new Set(INGREDIENTS.map((item) => item.id)).size, INGREDIENTS.length)
    const categoryIds = new Set(INGREDIENT_CATEGORIES.map((item) => item.id))
    for (const ingredient of INGREDIENTS) {
      assert.ok(categoryIds.has(ingredient.category), ingredient.id)
      assert.ok(ingredient.name.length > 0)
    }
    assert.equal(INGREDIENT_CATEGORIES.length, 5)
    assert.ok(INGREDIENTS.length >= 40)
  })

  it('菜谱 id 唯一、步骤完整，所有食材都能在目录里找到', () => {
    assert.equal(new Set(RECIPES.map((item) => item.id)).size, RECIPES.length)
    assert.ok(RECIPES.length >= 28)
    const tones = new Set(['tomato', 'plum', 'gold', 'herb', 'mint'])
    for (const recipe of RECIPES) {
      assert.ok(recipe.name && recipe.description && recipe.tip, recipe.id)
      assert.ok(recipe.steps.length >= 3, recipe.id)
      assert.ok(recipe.time > 0 && recipe.time <= 60, recipe.id)
      assert.ok(recipe.servings >= 1, recipe.id)
      assert.ok(tones.has(recipe.tone), recipe.id)
      assert.ok(requiredIngredients(recipe).length >= 1, recipe.id)
      for (const item of recipe.ingredients) {
        assert.ok(INGREDIENT_MAP.has(item.id), `${recipe.id}: unknown ingredient ${item.id}`)
        assert.ok(item.amount.length > 0, `${recipe.id}: empty amount`)
      }
    }
  })

  it('每道菜都有新手友好的起点，也有素菜和快手选择', () => {
    assert.ok(RECIPES.some((item) => item.difficulty === 1))
    assert.ok(RECIPES.some((item) => item.vegetarian))
    assert.ok(RECIPES.some((item) => item.time <= 20))
    assert.ok(RECIPES.some((item) => !item.vegetarian))
  })

  it('预设组合和收藏筛选引用的 id 都是真实存在的', () => {
    for (const preset of PRESETS) {
      assert.ok(preset.ingredientIds.length > 0)
      for (const id of preset.ingredientIds) assert.ok(INGREDIENT_MAP.has(id), `${preset.id}: ${id}`)
    }
  })
})

describe('食材匹配与排序', () => {
  it('番茄 + 鸡蛋就能做番茄炒蛋，葱是可选的', () => {
    const match = matchRecipe(recipeById('tomato-egg'), set('tomato', 'egg'))
    assert.equal(match.requiredCount, 2)
    assert.equal(match.matchedCount, 2)
    assert.equal(match.missingCount, 0)
    assert.equal(match.matchPercent, 100)
    assert.equal(match.canMake, true)
    assert.deepEqual(match.missing, [])
    assert.deepEqual(match.optionalMissing.map((item) => item.id), ['scallion'])
    assert.equal(match.score, 100)
  })

  it('缺一样时匹配度按必需食材计算并扣分', () => {
    const match = matchRecipe(recipeById('tomato-egg'), set('egg'))
    assert.equal(match.requiredCount, 2)
    assert.equal(match.matchedCount, 1)
    assert.equal(match.missingCount, 1)
    assert.equal(match.matchPercent, 50)
    assert.equal(match.canMake, false)
    assert.deepEqual(match.missing.map((item) => item.id), ['tomato'])
    assert.equal(match.score, 38)
  })

  it('空冰箱时匹配度为 0，但不会误判为可以做', () => {
    const match = matchRecipe(recipeById('tomato-egg'), set())
    assert.equal(match.matchPercent, 0)
    assert.equal(match.missingCount, 2)
    assert.equal(match.missing.length, 2)
    assert.equal(match.score, -24)
    assert.equal(match.canMake, false)
  })

  it('可选食材缺少时不影响“现在就能做”', () => {
    for (const recipe of RECIPES) {
      const owned = set(...requiredIngredients(recipe).map((item) => item.id))
      const match = matchRecipe(recipe, owned)
      assert.equal(match.canMake, true, recipe.id)
      assert.equal(match.matchPercent, 100, recipe.id)
    }
  })

  it('拥有的食材越多，同一道菜的匹配度不会下降', () => {
    const recipe = recipeById('mapo-tofu')
    let previous = matchRecipe(recipe, set()).matchPercent
    const owned = new Set<string>()
    for (const item of requiredIngredients(recipe)) {
      owned.add(item.id)
      const current = matchRecipe(recipe, owned).matchPercent
      assert.ok(current >= previous)
      previous = current
    }
    assert.equal(previous, 100)
  })

  it('同样能做且分数相同时，用掉更多现有食材的排前面', () => {
    const matches = scoreRecipes(RECIPES, set('egg', 'tomato', 'noodles', 'scallion'))
    assert.equal(matches[0].recipe.id, 'tomato-egg-noodles')
    assert.equal(matches[1].recipe.id, 'tomato-egg')
    assert.equal(matches[0].score, matches[1].score)
    assert.equal(matches[0].matchedCount, 3)
    assert.equal(matches[1].matchedCount, 2)
  })

  it('同样能做、用掉的食材数相同，用时更短的排前面', () => {
    const slow: Recipe = {
      ...recipeById('tomato-egg'),
      id: 'slow-egg',
      name: '慢炖鸡蛋',
      time: 30,
      ingredients: [{ id: 'egg', amount: '2 个' }],
    }
    const fast: Recipe = {
      ...recipeById('tomato-egg'),
      id: 'fast-egg',
      name: '快手鸡蛋',
      time: 8,
      ingredients: [{ id: 'egg', amount: '2 个' }],
    }
    const matches = scoreRecipes([slow, fast], set('egg'))
    assert.equal(matches[0].recipe.id, 'fast-egg')
    assert.equal(matches[0].score, matches[1].score)
    assert.equal(matches[0].matchedCount, matches[1].matchedCount)
  })

  it('排序按分数从高到低，缺得多的菜不会排前面', () => {
    const matches = scoreRecipes(RECIPES, set('egg', 'tomato', 'rice'))
    for (let index = 1; index < matches.length; index += 1) {
      assert.ok(matches[index - 1].score >= matches[index].score)
    }
    const ready = matches.filter((item) => item.canMake)
    assert.ok(ready.length >= 2)
    const firstMissing = matches.findIndex((item) => !item.canMake)
    if (firstMissing !== -1) {
      const worstReady = matches[firstMissing - 1]
      assert.ok(worstReady.canMake)
      assert.ok(matches[firstMissing].score <= worstReady.score)
    }
  })

  it('反复调用排序不会改变输入数据', () => {
    const snapshot = RECIPES.map((item) => item.id).join(',')
    rankRecipes(RECIPES, set('egg', 'tomato'))
    assert.equal(RECIPES.map((item) => item.id).join(','), snapshot)
  })

  it('空冰箱也能拿到完整的 34 道菜，而不是空列表', () => {
    const matches = rankRecipes(RECIPES, set('egg'))
    assert.equal(matches.length, RECIPES.length)
    assert.ok(matches.length >= 28)
  })
})

describe('筛选与统计', () => {
  it('20 分钟内筛选只保留用时不超过 20 分钟的菜', () => {
    const matches = rankRecipes(RECIPES, set('egg'), 'quick')
    assert.ok(matches.length > 0)
    assert.ok(matches.every((item) => item.recipe.time <= 20))
  })

  it('现在就能做只保留零缺料的菜', () => {
    const matches = rankRecipes(RECIPES, set('egg', 'tomato'), 'ready')
    assert.ok(matches.length > 0)
    assert.ok(matches.every((item) => item.canMake))
    assert.ok(matches.some((item) => item.recipe.id === 'tomato-egg'))
  })

  it('素菜筛选只返回素食菜谱', () => {
    const matches = rankRecipes(RECIPES, set('egg'), 'veg')
    assert.ok(matches.length > 10)
    assert.ok(matches.every((item) => item.recipe.vegetarian))
  })

  it('我的收藏只返回收藏过的菜', () => {
    const favorites = set('mapo-tofu', 'tomato-egg')
    const matches = rankRecipes(RECIPES, set('egg'), 'favorites', favorites)
    assert.deepEqual(new Set(matches.map((item) => item.recipe.id)), favorites)
  })

  it('筛选计数与对应筛选结果一致', () => {
    const favorites = set('tomato-egg')
    const matches = scoreRecipes(RECIPES, set('egg', 'tomato'))
    const counts = countByFilter(matches, favorites)
    assert.equal(counts.all, RECIPES.length)
    assert.equal(counts.ready, rankRecipes(RECIPES, set('egg', 'tomato'), 'ready').length)
    assert.equal(counts.quick, RECIPES.filter((item) => item.time <= 20).length)
    assert.equal(counts.veg, RECIPES.filter((item) => item.vegetarian).length)
    assert.equal(counts.favorites, 1)
  })

  it('readyToCook 返回能直接开火的菜，空冰箱时是空的', () => {
    assert.ok(readyToCook(set('egg', 'tomato')).some((item) => item.id === 'tomato-egg'))
    assert.equal(readyToCook(set()).length, 0)
  })

  it('冰箱全满时所有菜都能做，提示缺少食材返回空', () => {
    const all = new Set(INGREDIENTS.map((item) => item.id))
    const matches = scoreRecipes(RECIPES, all)
    assert.ok(matches.every((item) => item.canMake && item.matchPercent === 100))
    assert.deepEqual(mostUsefulMissing(all), [])
  })

  it('空冰箱时推荐最有用的四样食材，不能重复', () => {
    const suggestions = mostUsefulMissing(set())
    assert.equal(suggestions.length, 4)
    assert.equal(new Set(suggestions).size, 4)
    assert.ok(suggestions.every((id) => INGREDIENT_MAP.has(id)))
  })
})

describe('购物清单与持久化', () => {
  const tomatoEggOwned = set('egg')
  const tomatoEgg = matchRecipe(recipeById('tomato-egg'), tomatoEggOwned)

  it('加入购物清单时只加缺少的必需食材，并保留数量', () => {
    const list = addMissingToShopping([], tomatoEgg)
    assert.equal(list.length, 1)
    assert.equal(list[0].ingredientId, 'tomato')
    assert.deepEqual(list[0].amounts, ['2 个'])
    assert.equal(list[0].checked, false)
  })

  it('同一个食材不会重复加行，重复加入同数量也不重复', () => {
    const once = addMissingToShopping([], tomatoEgg)
    const twice = addMissingToShopping(once, tomatoEgg)
    assert.equal(twice.length, 1)
    assert.deepEqual(twice[0].amounts, ['2 个'])
  })

  it('多道菜缺同一种食材时合并在同一行，数量追加', () => {
    const other: RecipeMatch = {
      ...tomatoEgg,
      missing: [{ id: 'tomato', amount: '1 个' }],
    }
    const list = addMissingToShopping(addMissingToShopping([], tomatoEgg), other)
    assert.equal(list.length, 1)
    assert.deepEqual(list[0].amounts, ['2 个', '1 个'])
  })

  it('不修改传入的购物清单（纯函数）', () => {
    const original = addMissingToShopping([], tomatoEgg)
    const snapshot = JSON.stringify(original)
    toggleShoppingItem(original, 'tomato')
    removeShoppingItem(original, 'tomato')
    addMissingToShopping(original, tomatoEgg)
    assert.equal(JSON.stringify(original), snapshot)
  })

  it('勾选切换的是对应那一行', () => {
    const list = addMissingToShopping(addMissingToShopping([], tomatoEgg), matchRecipe(recipeById('tomato-egg-noodles'), set('egg')))
    const toggled = toggleShoppingItem(list, 'tomato')
    assert.equal(toggled.find((item) => item.ingredientId === 'tomato')?.checked, true)
    assert.equal(toggled.find((item) => item.ingredientId === 'noodles')?.checked, false)
    assert.equal(toggleShoppingItem(toggled, 'tomato').find((item) => item.ingredientId === 'tomato')?.checked, false)
  })

  it('删除购物项只删指定食材', () => {
    const list = addMissingToShopping([], matchRecipe(recipeById('tomato-egg'), set()))
    const after = removeShoppingItem(list, 'tomato')
    assert.deepEqual(after.map((item) => item.ingredientId), ['egg'])
  })

  it('把已买的放进冰箱：只移动已勾选的，并去重', () => {
    const state: FridgeState = {
      ownedIds: ['egg'],
      favoriteIds: [],
      shopping: [
        { ingredientId: 'tomato', amounts: ['2 个'], checked: true },
        { ingredientId: 'noodles', amounts: ['1 把'], checked: false },
        { ingredientId: 'egg', amounts: ['3 个'], checked: true },
      ],
    }
    const next = moveCheckedToFridge(state)
    assert.deepEqual(new Set(next.ownedIds), new Set(['egg', 'tomato']))
    assert.deepEqual(next.shopping.map((item) => item.ingredientId), ['noodles'])
    assert.deepEqual(state.ownedIds, ['egg'])
    assert.equal(state.shopping.length, 3)
  })

  it('没有勾选任何东西时状态对象保持不变', () => {
    const state: FridgeState = {
      ownedIds: [],
      favoriteIds: [],
      shopping: [{ ingredientId: 'tomato', amounts: ['2 个'], checked: false }],
    }
    assert.equal(moveCheckedToFridge(state), state)
  })

  it('切换冰箱食材和收藏都是可逆的', () => {
    assert.deepEqual(toggleOwned(['egg'], 'tomato'), ['egg', 'tomato'])
    assert.deepEqual(toggleOwned(['egg', 'tomato'], 'egg'), ['tomato'])
    assert.deepEqual(toggleFavorite([], 'mapo-tofu'), ['mapo-tofu'])
    assert.deepEqual(toggleFavorite(['mapo-tofu'], 'mapo-tofu'), [])
  })

  it('本地存储是空或损坏时安全回退到空状态', () => {
    for (const raw of [null, undefined, '', 'not-json', '[]', 'null', '42', '{"ownedIds":"egg"}']) {
      const state = parseStoredState(raw)
      assert.deepEqual(state.ownedIds, [])
      assert.deepEqual(state.favoriteIds, [])
      assert.deepEqual(state.shopping, [])
    }
  })

  it('读取本地存储时丢弃未知 id、重复项和坏条目', () => {
    const raw = JSON.stringify({
      ownedIds: ['egg', 'egg', 'unknown-food', 123, null],
      favoriteIds: ['tomato-egg', 'not-a-recipe', 'tomato-egg'],
      shopping: [
        { ingredientId: 'tomato', amounts: ['2 个', 9], checked: true },
        { ingredientId: 'tomato', amounts: ['1 个'], checked: false },
        { ingredientId: 'unknown-food', amounts: ['1 个'], checked: true },
        { ingredientId: 'egg', amounts: '3 个', checked: 'yes' },
        'bad-entry',
        null,
      ],
    })
    const state = parseStoredState(raw)
    assert.deepEqual(state.ownedIds, ['egg'])
    assert.deepEqual(state.favoriteIds, ['tomato-egg'])
    assert.equal(state.shopping.length, 2)
    assert.deepEqual(state.shopping[0], { ingredientId: 'tomato', amounts: ['2 个'], checked: true })
    assert.deepEqual(state.shopping[1], { ingredientId: 'egg', amounts: [], checked: false })
  })

  it('正常状态写入后再读出保持一致', () => {
    const state: FridgeState = {
      ownedIds: ['egg', 'tomato'],
      favoriteIds: ['tomato-egg'],
      shopping: [{ ingredientId: 'noodles', amounts: ['1 把'], checked: false }],
    }
    assert.deepEqual(parseStoredState(JSON.stringify(state)), state)
  })
})

describe('菜谱数据满足界面假设', () => {
  it('同一道菜里不会重复出现同一种必需食材', () => {
    for (const recipe of RECIPES) {
      const ids = requiredIngredients(recipe).map((item) => item.id)
      assert.equal(new Set(ids).size, ids.length, recipe.id)
    }
  })

  it('每道菜的步骤不是复制粘贴的占位文本', () => {
    for (const recipe of RECIPES) {
      assert.equal(new Set(recipe.steps).size, recipe.steps.length, recipe.id)
      assert.ok(recipe.steps.every((step) => step.length >= 8), recipe.id)
    }
  })

  it('不依赖任何不在目录里的食材 id（包括基础调味）', () => {
    const used = new Set(RECIPES.flatMap((recipe) => recipe.ingredients.map((item) => item.id)))
    for (const id of used) assert.ok(INGREDIENT_MAP.has(id), id)
  })

  it('至少有一道菜在只拥有其必需食材时可直接开做', () => {
    const recipe: Recipe = recipeById('tomato-egg')
    assert.ok(matchRecipe(recipe, set('egg', 'tomato')).canMake)
  })
})
