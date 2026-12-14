import { Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { BackToMenuLink, FavoriteButton } from './components'
import { DIFFICULTY_LABELS, INGREDIENT_MAP, RECIPES } from './data'
import { ArrowLeftIcon, BagIcon, CheckIcon, CloseIcon, SparkIcon } from './icons'
import { matchRecipe } from './logic'
import {
  addMatchToShopping,
  openShoppingDrawer,
  toast,
  useFridge,
} from './store'

export function RecipePage({ recipeId }: { recipeId: string }) {
  const recipe = RECIPES.find((item) => item.id === recipeId)
  const { ownedIds, shopping } = useFridge()
  const [doneSteps, setDoneSteps] = useState<Set<string>>(new Set())

  const ownedSet = useMemo(() => new Set(ownedIds), [ownedIds])
  const match = useMemo(
    () => (recipe ? matchRecipe(recipe, ownedSet) : null),
    [recipe, ownedSet],
  )

  if (!recipe || !match) {
    return (
      <main id="main" className="page detail-page">
        <div className="detail-missing">
          <span aria-hidden="true">🍽️</span>
          <p className="eyebrow">404 · RECIPE NOT FOUND</p>
          <h1>这道菜不在今晚的菜单里</h1>
          <p>可能是链接写错了，也可能它被吃光了。回菜单重新挑一道吧。</p>
          <Link to="/" className="button button--primary">
            <ArrowLeftIcon size={16} />
            回到今晚的菜单
          </Link>
        </div>
      </main>
    )
  }

  const activeMatch = match
  const missing = activeMatch.missing
  const missingInList =
    missing.length > 0 &&
    missing.every((item) => shopping.some((shopItem) => shopItem.ingredientId === item.id))
  const requiredHave = recipe.ingredients.filter((item) => !item.optional && ownedSet.has(item.id))
  const optional = recipe.ingredients.filter((item) => item.optional)
  const allStepsDone = doneSteps.size === recipe.steps.length

  function toggleStep(step: string) {
    setDoneSteps((previous) => {
      const next = new Set(previous)
      if (next.has(step)) next.delete(step)
      else next.add(step)
      return next
    })
  }

  function handleAddMissing() {
    const added = addMatchToShopping(activeMatch)
    toast(
      added > 0
        ? `已把 ${missing.length} 样缺料加入买菜清单`
        : '这些缺料已经在买菜清单里啦',
    )
  }

  return (
    <main id="main" className="page detail-page">
      <div className="detail-topbar">
        <BackToMenuLink />
        <nav className="breadcrumb" aria-label="面包屑">
          <Link to="/">今晚吃什么</Link>
          <span aria-hidden="true">/</span>
          <span>{recipe.category}</span>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{recipe.name}</span>
        </nav>
      </div>

      <article className="detail">
        <header className="detail-hero">
          <div className={`detail-art tone-${recipe.tone}`}>
            <span className="detail-emoji" aria-hidden="true">
              {recipe.emoji}
            </span>
            <div className="detail-stamp">
              <strong>{match.matchPercent}%</strong>
              <span>冰箱匹配</span>
            </div>
            <span className="detail-art-note" aria-hidden="true">
              {recipe.category}
            </span>
          </div>

          <div className="detail-info">
            <p className="eyebrow">
              {recipe.category}
              {recipe.vegetarian ? ' · 素菜' : ''}
            </p>
            <h1>{recipe.name}</h1>
            <p className="detail-desc">{recipe.description}</p>

            <ul className="detail-tags" aria-label="菜谱信息">
              <li>
                <strong>{recipe.time}</strong> 分钟
              </li>
              <li>{DIFFICULTY_LABELS[recipe.difficulty]}</li>
              <li>{recipe.servings} 人份</li>
              <li>
                {recipe.ingredients.length} 样食材 · {recipe.steps.length} 步
              </li>
            </ul>

            {match.canMake ? (
              <div className="detail-match-banner detail-match-banner--ready">
                <span className="banner-icon" aria-hidden="true">
                  <CheckIcon size={18} />
                </span>
                <div>
                  <strong>食材齐了，现在就能开做。</strong>
                  <p>冰箱已经覆盖全部 {match.requiredCount} 样必需食材，直接看步骤开火吧。</p>
                </div>
              </div>
            ) : (
              <div className="detail-match-banner detail-match-banner--missing">
                <span className="banner-icon" aria-hidden="true">
                  <BagIcon size={18} />
                </span>
                <div>
                  <strong>还差 {match.missingCount} 样，补齐就能开饭。</strong>
                  <p>
                    {missing
                      .map((item) => {
                        const ingredient = INGREDIENT_MAP.get(item.id)
                        return `${ingredient?.emoji ?? ''} ${ingredient?.name ?? item.id}（${item.amount}）`
                      })
                      .join('、')}
                  </p>
                </div>
              </div>
            )}

            <div className="detail-actions">
              {missing.length === 0 ? (
                <a href="#steps" className="button button--primary">
                  开始做饭
                  <span aria-hidden="true">↓</span>
                </a>
              ) : missingInList ? (
                <button type="button" className="button button--primary" onClick={openShoppingDrawer}>
                  <BagIcon size={18} />
                  缺料已在清单 · 打开买菜清单
                </button>
              ) : (
                <button type="button" className="button button--primary" onClick={handleAddMissing}>
                  <BagIcon size={18} />
                  把缺的 {missing.length} 样加入买菜清单
                </button>
              )}
              <FavoriteButton recipeId={recipe.id} recipeName={recipe.name} withLabel />
            </div>
          </div>
        </header>

        <div className="detail-columns">
          <aside className="ingredients-panel" aria-labelledby="ingredients-title">
            <div className="panel-head">
              <div>
                <p className="eyebrow">INGREDIENTS</p>
                <h2 id="ingredients-title">备料清单</h2>
              </div>
              <span className="ing-count">{recipe.ingredients.length} 样</span>
            </div>
            <p className="panel-lead">对照一眼冰箱，看看还差什么。</p>

            {match.canMake && (
              <p className="stock-ready">
                <CheckIcon size={14} />
                必需食材都在冰箱里，可以开火了。
              </p>
            )}

            {requiredHave.length > 0 && (
              <section className="ing-group ing-group--have" aria-labelledby="have-title">
                <h3 id="have-title">
                  冰箱里已有
                  <span>{requiredHave.length}</span>
                </h3>
                <ul>
                  {requiredHave.map((item) => {
                    const ingredient = INGREDIENT_MAP.get(item.id)
                    if (!ingredient) return null
                    return (
                      <li key={item.id}>
                        <span className="ing-check" aria-hidden="true">
                          <CheckIcon size={13} />
                        </span>
                        <span className="ing-emoji" aria-hidden="true">
                          {ingredient.emoji}
                        </span>
                        <span className="ing-name">{ingredient.name}</span>
                        <span className="ing-amount">{item.amount}</span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

            {missing.length > 0 && (
              <section className="ing-group ing-group--missing" aria-labelledby="missing-title">
                <h3 id="missing-title">
                  还缺
                  <span>{missing.length} 样</span>
                </h3>
                <ul>
                  {missing.map((item) => {
                    const ingredient = INGREDIENT_MAP.get(item.id)
                    if (!ingredient) return null
                    return (
                      <li key={item.id}>
                        <span className="ing-check ing-check--missing" aria-hidden="true">
                          <CloseIcon size={13} />
                        </span>
                        <span className="ing-emoji" aria-hidden="true">
                          {ingredient.emoji}
                        </span>
                        <span className="ing-name">{ingredient.name}</span>
                        <span className="ing-amount">{item.amount}</span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

            {optional.length > 0 && (
              <section className="ing-group ing-group--optional" aria-labelledby="optional-title">
                <h3 id="optional-title">
                  可选 · 有就加更香
                  <span>{optional.length} 样</span>
                </h3>
                <ul>
                  {optional.map((item) => {
                    const ingredient = INGREDIENT_MAP.get(item.id)
                    if (!ingredient) return null
                    const hasIt = ownedSet.has(item.id)
                    return (
                      <li key={item.id}>
                        <span
                          className={`ing-check ing-check--optional${hasIt ? ' is-have' : ''}`}
                          aria-hidden="true"
                        >
                          {hasIt ? <CheckIcon size={13} /> : '·'}
                        </span>
                        <span className="ing-emoji" aria-hidden="true">
                          {ingredient.emoji}
                        </span>
                        <span className="ing-name">
                          {ingredient.name}
                          {hasIt && <small className="optional-have">已有</small>}
                        </span>
                        <span className="ing-amount">{item.amount}</span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

            <p className="pantry-note pantry-note--detail">
              <SparkIcon size={14} />
              <span>基础调味默认都有：盐、食用油、白糖、生抽、老抽、料酒、香醋、淀粉、白胡椒粉、清水。</span>
            </p>
          </aside>

          <section id="steps" className="steps-panel" aria-labelledby="steps-title">
            <div className="steps-head">
              <div>
                <p className="eyebrow">LET&apos;S COOK</p>
                <h2 id="steps-title">开始做饭</h2>
              </div>
              <p className="steps-progress" aria-live="polite">
                <strong>{doneSteps.size}</strong>
                <span> / {recipe.steps.length} 步完成</span>
              </p>
            </div>
            <p className="panel-lead steps-lead">
              <span>点一下步骤就能打勾，做完一步再点下一步。</span>
              {doneSteps.size > 0 && (
                <button type="button" className="text-button" onClick={() => setDoneSteps(new Set())}>
                  重新开始
                </button>
              )}
            </p>

            <ol className="step-list">
              {recipe.steps.map((step, index) => {
                const done = doneSteps.has(step)
                return (
                  <li key={step} className={`step-item${done ? ' is-done' : ''}`}>
                    <button
                      type="button"
                      className="step-button"
                      aria-pressed={done}
                      onClick={() => toggleStep(step)}
                    >
                      <span className="step-number" aria-hidden="true">
                        {done ? <CheckIcon size={17} /> : index + 1}
                      </span>
                      <span className="step-text">{step}</span>
                    </button>
                  </li>
                )
              })}
            </ol>

            {allStepsDone && (
              <div className="cooked-note" role="status">
                <span aria-hidden="true">🎉</span>
                步骤全部打勾，开饭啦！
              </div>
            )}

            <div className="tip-card">
              <span className="tip-icon" aria-hidden="true">
                💡
              </span>
              <div>
                <h3>一个小窍门</h3>
                <p>{recipe.tip}</p>
              </div>
            </div>

            <div className="detail-bottom-links">
              <Link to="/" className="button button--ghost">
                <ArrowLeftIcon size={16} />
                回到菜单，换一道
              </Link>
              <a href="#main" className="text-button">
                回到顶部 ↑
              </a>
            </div>
          </section>
        </div>
      </article>
    </main>
  )
}
