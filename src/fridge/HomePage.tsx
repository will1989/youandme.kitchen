import { Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { FavoriteButton } from './components'
import {
  DIFFICULTY_LABELS,
  INGREDIENT_CATEGORIES,
  INGREDIENT_MAP,
  INGREDIENTS,
  PRESETS,
  RECIPES,
  RECIPE_FILTERS,
} from './data'
import {
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  DiceIcon,
  PlusIcon,
  SearchIcon,
  SparkIcon,
} from './icons'
import {
  countByFilter,
  matchesFilter,
  requiredIngredients,
  scoreRecipes,
} from './logic'
import {
  addMatchToShopping,
  addOwnedIngredients,
  clearOwnedIngredients,
  setOwnedIngredients,
  toast,
  toggleOwnedIngredient,
  useFridge,
} from './store'
import type {
  Ingredient,
  IngredientCategoryId,
  IngredientPreset,
  RecipeFilter,
  RecipeMatch,
} from './types'

const QUICKEST_MINUTES = Math.min(...RECIPES.map((recipe) => recipe.time))

export function HomePage() {
  const { ownedIds, favoriteIds, shopping } = useFridge()
  const [filter, setFilter] = useState<RecipeFilter>('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<IngredientCategoryId | 'all'>('all')
  const [browseAll, setBrowseAll] = useState(false)
  const [showAllRecipes, setShowAllRecipes] = useState(false)

  const ownedSet = useMemo(() => new Set(ownedIds), [ownedIds])
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds])
  const allMatches = useMemo(() => scoreRecipes(RECIPES, ownedSet), [ownedSet])
  const counts = useMemo(() => countByFilter(allMatches, favoriteSet), [allMatches, favoriteSet])
  const filteredMatches = useMemo(
    () => allMatches.filter((match) => matchesFilter(match, filter, favoriteSet)),
    [allMatches, filter, favoriteSet],
  )
  // With ingredients in the fridge, lead with recipes that actually use them.
  // The full library stays one click away instead of burying the useful picks.
  const focusOnMatches =
    ownedIds.length > 0 &&
    filter !== 'favorites' &&
    filter !== 'ready' &&
    !showAllRecipes &&
    filteredMatches.some((match) => match.matchedCount > 0)
  const visible = useMemo(
    () => (focusOnMatches ? filteredMatches.filter((match) => match.matchedCount > 0) : filteredMatches),
    [filteredMatches, focusOnMatches],
  )
  const hiddenCount = filteredMatches.length - visible.length

  const trimmedQuery = query.trim()
  const filteredIngredients = useMemo(() => {
    return INGREDIENTS.filter((ingredient) => {
      const inCategory = trimmedQuery.length > 0 || category === 'all' || ingredient.category === category
      const matchesQuery = trimmedQuery.length === 0 || ingredient.name.includes(trimmedQuery)
      return inCategory && matchesQuery
    })
  }, [category, trimmedQuery])

  const categoryCounts = useMemo(() => {
    const result: Record<IngredientCategoryId, number> = { dairy: 0, veg: 0, meat: 0, staple: 0, flavor: 0 }
    for (const id of ownedIds) {
      const ingredient = INGREDIENT_MAP.get(id)
      if (ingredient) result[ingredient.category] += 1
    }
    return result
  }, [ownedIds])

  const topMatch = ownedIds.length > 0 ? allMatches[0] : null

  function changeQuery(value: string) {
    setQuery(value)
    if (value.trim().length > 0) setCategory('all')
  }

  function chooseCategory(next: IngredientCategoryId | 'all') {
    setCategory(next)
    setQuery('')
  }

  function applyPreset(preset: IngredientPreset) {
    setOwnedIngredients(preset.ingredientIds)
    setShowAllRecipes(false)
    toast(`已把「${preset.name}」放进冰箱`)
  }

  function surpriseMe() {
    const recipe = RECIPES[Math.floor(Math.random() * RECIPES.length)]
    setOwnedIngredients(requiredIngredients(recipe).map((item) => item.id))
    setFilter('all')
    setShowAllRecipes(false)
    toast(`随机灵感：今晚做「${recipe.name}」`)
  }

  function clearFridge() {
    clearOwnedIngredients()
    setFilter('all')
    setBrowseAll(false)
    setShowAllRecipes(false)
    toast('冰箱清空了，重新挑几样吧')
  }

  const showStartHere = ownedIds.length === 0 && filter === 'all' && !browseAll

  return (
    <main id="main" className="page">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow eyebrow--line">
              <SparkIcon size={14} />
              <span>DINNER, SOLVED.</span>
            </p>
            <h1 id="hero-title">
              打开冰箱，
              <br />
              <span className="hero-highlight">今晚</span>有着落了。
            </h1>
            <p className="hero-lead">
              不用再想破头。勾一勾手头有的食材，我们按「能用上的多、还缺的少」，替你排好今晚的菜。
            </p>
            <dl className="hero-stats">
              <div>
                <dt>道家常菜谱</dt>
                <dd>{RECIPES.length}</dd>
              </div>
              <div>
                <dt>样可选食材</dt>
                <dd>{INGREDIENTS.length}</dd>
              </div>
              <div>
                <dt>分钟最快开饭</dt>
                <dd>
                  {QUICKEST_MINUTES}
                  <small>min</small>
                </dd>
              </div>
            </dl>
          </div>
          <TonightTicket topMatch={topMatch} />
        </div>
      </section>

      <section id="kitchen" className="kitchen" aria-label="从冰箱到餐桌">
        <div className="workspace">
          <aside className="fridge-panel" aria-labelledby="fridge-title">
            <div className="panel-head">
              <div>
                <p className="eyebrow">MY FRIDGE</p>
                <h2 id="fridge-title">
                  我的冰箱
                  <span className="count-bubble">{ownedIds.length}</span>
                </h2>
              </div>
              {ownedIds.length > 0 && (
                <button type="button" className="text-button" onClick={clearFridge}>
                  清空
                </button>
              )}
            </div>
            <p className="panel-lead">点一下放进冰箱，再点一下放回去。</p>

            <div className="search-box">
              <SearchIcon size={18} className="search-icon" />
              <label htmlFor="ingredient-search" className="sr-only">
                搜索食材
              </label>
              <input
                id="ingredient-search"
                type="search"
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
                placeholder="搜食材，比如：番茄、鸡蛋"
                autoComplete="off"
                spellCheck={false}
              />
              {query.length > 0 && (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="清空搜索"
                  onClick={() => setQuery('')}
                >
                  <CloseIcon size={14} />
                </button>
              )}
            </div>

            <fieldset className="category-row" aria-label="按分类查看食材">
              <button
                type="button"
                className={`category-chip${category === 'all' && trimmedQuery.length === 0 ? ' is-active' : ''}`}
                aria-pressed={category === 'all' && trimmedQuery.length === 0}
                onClick={() => chooseCategory('all')}
              >
                全部
              </button>
              {INGREDIENT_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`category-chip${category === item.id && trimmedQuery.length === 0 ? ' is-active' : ''}`}
                  aria-pressed={category === item.id && trimmedQuery.length === 0}
                  onClick={() => chooseCategory(item.id)}
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  {item.label}
                  {categoryCounts[item.id] > 0 && (
                    <span className="category-count">
                      {categoryCounts[item.id]}
                    </span>
                  )}
                </button>
              ))}
            </fieldset>

            {ownedIds.length > 0 && (
              <div className="pantry-strip">
                <span className="pantry-strip-label">已有</span>
                <div className="pantry-strip-items">
                  {ownedIds.map((id) => {
                    const ingredient = INGREDIENT_MAP.get(id)
                    if (!ingredient) return null
                    return (
                      <button
                        key={id}
                        type="button"
                        className="pantry-token"
                        aria-label={`把 ${ingredient.name} 从冰箱拿出来`}
                        onClick={() => toggleOwnedIngredient(id)}
                      >
                        <span aria-hidden="true">{ingredient.emoji}</span>
                        {ingredient.name}
                        <CloseIcon size={11} />
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {trimmedQuery.length > 0 && (
              <p className="search-hint" role="status">
                在全部食材里搜索「{trimmedQuery}」
              </p>
            )}

            {filteredIngredients.length > 0 ? (
              <fieldset className="ingredient-grid" aria-label="选择冰箱里的食材">
                {filteredIngredients.map((ingredient) => (
                  <IngredientChip
                    key={ingredient.id}
                    ingredient={ingredient}
                    selected={ownedSet.has(ingredient.id)}
                  />
                ))}
              </fieldset>
            ) : (
              <div className="ingredient-empty">
                <span aria-hidden="true">🔍</span>
                <p>没找到「{query.trim()}」</p>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setQuery('')
                    setCategory('all')
                  }}
                >
                  清空搜索
                </button>
              </div>
            )}

            <p className="pantry-note">
              <SparkIcon size={14} />
              <span>盐、食用油、白糖、生抽、老抽、料酒、香醋、淀粉、白胡椒粉、清水默认都有，不用勾。</span>
            </p>

            <div className="preset-block">
              <div className="preset-head">
                <span className="preset-title">不想挑？试试这些搭配</span>
              </div>
              <div className="preset-list">
                {PRESETS.map((preset) => {
                  const active =
                    ownedIds.length === preset.ingredientIds.length &&
                    preset.ingredientIds.every((id) => ownedSet.has(id))
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`preset-button${active ? ' is-active' : ''}`}
                      aria-pressed={active}
                      title={preset.ingredientIds.map((id) => INGREDIENT_MAP.get(id)?.name ?? id).join('、')}
                      onClick={() => applyPreset(preset)}
                    >
                      <span className="preset-emoji" aria-hidden="true">
                        {preset.emoji}
                      </span>
                      {preset.name}
                    </button>
                  )
                })}
                <button
                  type="button"
                  className="preset-button preset-button--dice"
                  onClick={surpriseMe}
                  title="随机挑一道菜，把它需要的食材放进冰箱"
                >
                  <DiceIcon size={15} />
                  随机安排一餐
                </button>
              </div>
            </div>
          </aside>

          <section id="menu" className="menu-panel" aria-labelledby="menu-title">
            <div className="menu-head">
              <div>
                <p className="eyebrow">TONIGHT&apos;S MENU</p>
                <h2 id="menu-title">
                  今晚的菜单
                  <span className="menu-count">
                    {visible.length}
                    <small> 道</small>
                  </span>
                </h2>
              </div>
              <p className="sort-note" title="先保证零缺料的菜最靠前；同等条件下，用掉更多现有食材、缺得更少、用时更短的菜优先。">
                现在能做 → 用得多 → 缺得少 → 更快
              </p>
            </div>
            <p className="menu-sub">
              {ownedIds.length > 0 ? (
                <>
                  按你选的 <strong>{ownedIds.length}</strong> 样食材重新排好了，
                  <strong className="menu-sub-ready">{counts.ready > 0 ? `${counts.ready} 道现在就能做` : '还差一点点就能开饭'}</strong>。
                </>
              ) : (
                '先看看，或者勾几样食材，我们马上替你排一排。'
              )}
            </p>

            <fieldset className="filter-row" aria-label="筛选菜谱">
              {RECIPE_FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`filter-chip${filter === item.id ? ' is-active' : ''}${item.id === 'favorites' ? ' filter-chip--fav' : ''}`}
                  aria-pressed={filter === item.id}
                  onClick={() => {
                    setFilter(item.id)
                    setShowAllRecipes(false)
                  }}
                >
                  {item.id === 'favorites' && (
                    <span className="filter-heart" aria-hidden="true">
                      ♥
                    </span>
                  )}
                  {item.label}
                  <span className="filter-count">{counts[item.id]}</span>
                </button>
              ))}
            </fieldset>

            {filter === 'favorites' && visible.length === 0 ? (
              <MenuEmpty
                art="🌱"
                title="还没有收藏的菜谱"
                copy="在菜谱卡片或详情页点一下小爱心，喜欢的菜就会留在这里。"
                actionLabel="去挑几道喜欢的"
                onAction={() => {
                  setFilter('all')
                  setShowAllRecipes(false)
                }}
              />
            ) : showStartHere ? (
              <StartHere onPickPreset={applyPreset} onBrowseAll={() => setBrowseAll(true)} />
            ) : visible.length === 0 && filter === 'ready' ? (
              <ReadyEmpty
                matches={allMatches}
                onBrowseAll={() => {
                  setFilter('all')
                  setShowAllRecipes(false)
                }}
              />
            ) : visible.length === 0 ? (
              <MenuEmpty
                art="🍽️"
                title="这个筛选下暂时没有菜"
                copy="换个条件看看，或者回首页选几样冰箱里的食材。"
                actionLabel="看看全部菜谱"
                onAction={() => {
                  setFilter('all')
                  setShowAllRecipes(false)
                }}
              />
            ) : (
              <>
                <div className="recipe-grid">
                  {visible.map((match, index) => (
                    <RecipeCard
                      key={match.recipe.id}
                      match={match}
                      index={index}
                      missingInList={
                        match.missing.length > 0 &&
                        match.missing.every((item) =>
                          shopping.some((shopItem) => shopItem.ingredientId === item.id),
                        )
                      }
                    />
                  ))}
                </div>
                {hiddenCount > 0 && (
                  <div className="menu-more">
                    <p>还有 {hiddenCount} 道菜暂时用不到你选的食材，先把眼前的吃完也不迟。</p>
                    <button
                      type="button"
                      className="button button--ghost"
                      onClick={() => setShowAllRecipes(true)}
                    >
                      展开全部菜谱
                      <ArrowRightIcon size={15} />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </section>
    </main>
  )
}

function IngredientChip({ ingredient, selected }: { ingredient: Ingredient; selected: boolean }) {
  return (
    <button
      type="button"
      className={`ingredient-chip${selected ? ' is-selected' : ''}`}
      aria-pressed={selected}
      onClick={() => toggleOwnedIngredient(ingredient.id)}
    >
      <span className="ingredient-emoji" aria-hidden="true">
        {ingredient.emoji}
      </span>
      <span className="ingredient-name">{ingredient.name}</span>
      <span className="ingredient-check" aria-hidden="true">
        {selected ? <CheckIcon size={13} /> : <PlusIcon size={13} />}
      </span>
    </button>
  )
}

function TonightTicket({ topMatch }: { topMatch: RecipeMatch | null }) {
  if (!topMatch) {
    return (
      <aside className="tonight-ticket tonight-ticket--empty" aria-label="今晚首选">
        <span className="ticket-sticker" aria-hidden="true">
          今晚吃什么？
        </span>
        <p className="eyebrow ticket-eyebrow">TONIGHT&apos;S PICK</p>
        <div className="ticket-equation" aria-hidden="true">
          <span className="equation-item">🥚</span>
          <span className="equation-op">+</span>
          <span className="equation-item">🍅</span>
          <span className="equation-op">=</span>
          <span className="equation-item equation-item--result">🍳</span>
        </div>
        <h2>你出食材，我出主意。</h2>
        <p className="ticket-empty-copy">勾几样冰箱里的存货，这里马上出现今晚最值得做的一道菜。</p>
        <a className="ticket-down-link" href="#kitchen">
          从挑食材开始
          <span aria-hidden="true">↓</span>
        </a>
      </aside>
    )
  }

  const { recipe } = topMatch
  return (
    <aside className="tonight-ticket" aria-label="今晚首选">
      <span className="ticket-sticker" aria-hidden="true">
        今晚首选
      </span>
      <p className="eyebrow ticket-eyebrow">
        <SparkIcon size={13} />
        TONIGHT&apos;S PICK
      </p>
      <div className="ticket-main">
        <div className={`ticket-plate tone-${recipe.tone}`} aria-hidden="true">
          <span>{recipe.emoji}</span>
        </div>
        <div className="ticket-copy">
          <h2>{recipe.name}</h2>
          <p>{recipe.description}</p>
        </div>
      </div>
      <div className="ticket-meta-row">
        {topMatch.canMake ? (
          <span className="status-pill status-pill--ready">
            <CheckIcon size={12} />
            现在就能做
          </span>
        ) : (
          <span className="status-pill status-pill--almost">
            还差 {topMatch.missingCount} 样：
            {topMatch.missing
              .slice(0, 3)
              .map((item) => INGREDIENT_MAP.get(item.id)?.name ?? item.id)
              .join('、')}
            {topMatch.missingCount > 3 ? ' 等' : ''}
          </span>
        )}
        <span className="ticket-time">
          {recipe.time} 分钟 · {DIFFICULTY_LABELS[recipe.difficulty]}
        </span>
      </div>
      <Link to="/recipe/$recipeId" params={{ recipeId: recipe.id }} className="ticket-cta">
        <span>看做法</span>
        <ArrowRightIcon size={17} />
      </Link>
    </aside>
  )
}

function MenuEmpty({
  art,
  title,
  copy,
  actionLabel,
  onAction,
}: {
  art: string
  title: string
  copy: string
  actionLabel: string
  onAction: () => void
}) {
  return (
    <div className="menu-empty">
      <span className="menu-empty-art" aria-hidden="true">
        {art}
      </span>
      <h3>{title}</h3>
      <p>{copy}</p>
      <button type="button" className="button button--ghost" onClick={onAction}>
        {actionLabel}
        <ArrowRightIcon size={15} />
      </button>
    </div>
  )
}

function StartHere({
  onPickPreset,
  onBrowseAll,
}: {
  onPickPreset: (preset: IngredientPreset) => void
  onBrowseAll: () => void
}) {
  return (
    <div className="menu-empty menu-empty--start">
      <div className="start-art" aria-hidden="true">
        <span className="start-bowl">🥬</span>
        <span className="start-spark start-spark--one">✦</span>
        <span className="start-spark start-spark--two">✦</span>
      </div>
      <h3>今晚吃什么，先看你有什么。</h3>
      <p>在左边勾几样食材，或者直接选一个搭配，我们马上替你排好菜单。</p>
      <div className="start-presets">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="start-preset"
            onClick={() => onPickPreset(preset)}
          >
            <span className="start-preset-emoji" aria-hidden="true">
              {preset.emoji}
            </span>
            <span className="start-preset-copy">
              <strong>{preset.name}</strong>
              <small>{preset.ingredientIds.map((id) => INGREDIENT_MAP.get(id)?.name ?? id).join(' · ')}</small>
            </span>
            <ArrowRightIcon size={15} />
          </button>
        ))}
      </div>
      <button type="button" className="button button--text" onClick={onBrowseAll}>
        先随便看看全部 {RECIPES.length} 道菜
        <ArrowRightIcon size={15} />
      </button>
    </div>
  )
}

function ReadyEmpty({ matches, onBrowseAll }: { matches: RecipeMatch[]; onBrowseAll: () => void }) {
  const almost = matches.filter((match) => match.missingCount === 1).slice(0, 3)
  return (
    <div className="menu-empty menu-empty--ready">
      <span className="menu-empty-art" aria-hidden="true">
        🛒
      </span>
      <h3>就差一点点，今晚就能开饭</h3>
      {almost.length > 0 ? (
        <>
          <p>补齐下面任意一样，就能解锁一道新菜：</p>
          <ul className="almost-list">
            {almost.map((match) => {
              const missing = match.missing[0]
              const ingredient = INGREDIENT_MAP.get(missing.id)
              if (!ingredient) return null
              return (
                <li key={match.recipe.id}>
                  <button
                    type="button"
                    className="almost-row"
                    onClick={() => {
                      addOwnedIngredients([ingredient.id])
                      toast(`已把 ${ingredient.name} 放进冰箱，解锁「${match.recipe.name}」`)
                    }}
                  >
                    <span className="almost-emoji" aria-hidden="true">
                      {ingredient.emoji}
                    </span>
                    <span className="almost-copy">
                      <strong>
                        加 {ingredient.name}（{missing.amount}）
                      </strong>
                      <small>
                        解锁 {match.recipe.emoji} {match.recipe.name}
                      </small>
                    </span>
                    <span className="almost-add" aria-hidden="true">
                      <PlusIcon size={15} />
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <p>再勾几样食材，就会有更多菜可以做了。</p>
      )}
      <button type="button" className="button button--ghost" onClick={onBrowseAll}>
        看看全部推荐
        <ArrowRightIcon size={15} />
      </button>
    </div>
  )
}

function RecipeCard({
  match,
  index,
  missingInList,
}: {
  match: RecipeMatch
  index: number
  missingInList: boolean
}) {
  const { recipe } = match
  const detailLink = { to: '/recipe/$recipeId', params: { recipeId: recipe.id } } as const
  return (
    <article
      className={`recipe-card${match.canMake ? ' is-ready' : ''}`}
      style={{ animationDelay: `${Math.min(index, 9) * 35}ms` }}
    >
      <div className="recipe-card-head">
        <Link {...detailLink} className={`recipe-art tone-${recipe.tone}`} tabIndex={-1} aria-hidden="true">
          <span>{recipe.emoji}</span>
        </Link>
        <div className="recipe-heading">
          <p className={`recipe-status${match.canMake ? ' is-ready' : ''}`}>
            {match.canMake && <CheckIcon size={12} />}
            <span>{match.canMake ? '现在就能做' : `还差 ${match.missingCount} 样`}</span>
          </p>
          <h3 className="recipe-name">
            <Link {...detailLink}>{recipe.name}</Link>
          </h3>
          <p className="recipe-desc">{recipe.description}</p>
        </div>
        <FavoriteButton recipeId={recipe.id} recipeName={recipe.name} />
      </div>

      <div className="recipe-match">
        <div className="recipe-meter-label">
          <span>
            已有 {match.matchedCount}/{match.requiredCount} 样 · 匹配度
          </span>
          <strong>{match.matchPercent}%</strong>
        </div>
        <div
          className="recipe-meter"
          role="progressbar"
          aria-label={`${recipe.name} 的食材匹配度`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={match.matchPercent}
        >
          <span style={{ width: `${match.matchPercent}%` }} />
        </div>
        <p className="recipe-missing">
          {match.canMake
            ? '需要的食材都齐了，只差开火。'
            : `还缺：${match.missing.map((item) => INGREDIENT_MAP.get(item.id)?.name ?? item.id).join('、')}`}
        </p>
      </div>

      <div className="recipe-foot">
        <div className="recipe-meta">
          <span className="recipe-time">{recipe.time} 分钟</span>
          <span className="meta-dot" aria-hidden="true">
            ·
          </span>
          <span>{DIFFICULTY_LABELS[recipe.difficulty]}</span>
          <span className="meta-dot" aria-hidden="true">
            ·
          </span>
          <span>{recipe.servings} 人份</span>
        </div>
        <div className="recipe-actions">
          {match.missingCount > 0 &&
            (missingInList ? (
              <span className="in-list-note">
                <CheckIcon size={13} />
                已在清单
              </span>
            ) : (
              <button
                type="button"
                className="add-list-button"
                onClick={() => {
                  const added = addMatchToShopping(match)
                  toast(
                    added > 0
                      ? `已把 ${match.missingCount} 样缺料加入买菜清单`
                      : '这些缺料已经在买菜清单里啦',
                  )
                }}
              >
                <PlusIcon size={14} />
                缺料入清单
              </button>
            ))}
          <Link {...detailLink} className="recipe-go">
            看做法
            <ArrowRightIcon size={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
