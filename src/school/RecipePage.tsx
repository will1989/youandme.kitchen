import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { BackLink, PageEyebrow, ProgressBar, SaveButton } from './components'
import { PANTRY_MAP, RECIPE_MAP, TECHNIQUE_MAP } from './data'
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ClockIcon, PlayIcon, SparkIcon, UtensilsIcon } from './icons'
import { formatTimer } from './logic'
import { LEVEL_LABELS } from './recipes'
import { markRecipeCooked, useProgress } from './store'
import type { Recipe } from './types'

export function RecipePage({ recipeId }: { recipeId: string }) {
  const recipe = RECIPE_MAP.get(recipeId)
  if (!recipe) {
    return (
      <main id="main" className="page missing-page">
        <div className="wrap">
          <div className="missing-card">
            <span className="missing-art" aria-hidden="true">
              🍽️
            </span>
            <p className="eyebrow">Recipe not found</p>
            <h1>That dish isn&apos;t on the menu tonight.</h1>
            <p>The link may be mistyped or the recipe has moved. The whole cookbook is one click away.</p>
            <Link to="/cook" className="btn btn--primary">
              Back to the cookbook <ArrowRightIcon size={18} />
            </Link>
          </div>
        </div>
      </main>
    )
  }
  return <RecipeContent key={recipe.id} recipe={recipe} />
}

function StepTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running || left <= 0) return
    const id = window.setTimeout(() => setLeft((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [running, left])

  const done = left === 0
  const runningNow = running && !done

  function toggleTimer() {
    if (done) {
      setLeft(seconds)
      setRunning(true)
      return
    }
    setRunning((value) => !value)
  }

  function resetTimer() {
    setRunning(false)
    setLeft(seconds)
  }

  return (
    <div className={`step-timer${done ? ' is-done' : ''}${runningNow ? ' is-running' : ''}`}>
      <div className="timer-face">
        <span className="timer-label">Kitchen timer</span>
        <span className="timer-digits" role="timer" aria-label={`Timer: ${formatTimer(left)} remaining`}>
          {formatTimer(left)}
        </span>
      </div>
      <div className="timer-actions">
        <button type="button" className="btn btn--small btn--ink" onClick={toggleTimer}>
          {done ? 'Restart timer' : runningNow ? 'Pause timer' : 'Start timer'}
        </button>
        <button type="button" className="btn btn--small btn--quiet" onClick={resetTimer} disabled={left === seconds && !runningNow}>
          Reset
        </button>
      </div>
      {done ? <p className="timer-done-note">Time&apos;s up — check your cue.</p> : null}
    </div>
  )
}

function CookAlong({ recipe, onStart }: { recipe: Recipe; onStart: () => void }) {
  const { cookedRecipeIds } = useProgress()
  const cookedBefore = cookedRecipeIds.includes(recipe.id)
  const [started, setStarted] = useState(false)
  const [current, setCurrent] = useState(0)
  const [finished, setFinished] = useState(false)
  const total = recipe.steps.length
  const isLast = current === total - 1
  const step = recipe.steps[current]

  function startCooking() {
    setStarted(true)
    setFinished(false)
    setCurrent(0)
    onStart()
  }

  function nextStep() {
    setCurrent((value) => Math.min(total - 1, value + 1))
  }

  function previousStep() {
    setCurrent((value) => Math.max(0, value - 1))
  }

  function finishCooking() {
    markRecipeCooked(recipe.id)
    setFinished(true)
  }

  if (finished) {
    return (
      <div className="cook-panel cook-done">
        <span className="cook-done-emoji" aria-hidden="true">
          {recipe.emoji}
        </span>
        <p className="eyebrow">Well cooked · 恭喜</p>
        <h2>Gōngxǐ! You made it.</h2>
        <p className="cook-done-lead">
          {recipe.name} is now marked as cooked in your kitchen. Every time you make one of these dishes,
          the techniques become a little more yours.
        </p>
        <div className="cook-done-actions">
          <button type="button" className="btn btn--quiet" onClick={startCooking}>
            Cook it again
          </button>
          <Link to="/cook" className="btn btn--primary">
            Explore more dishes <ArrowRightIcon size={18} />
          </Link>
        </div>
        {cookedBefore ? <span className="cook-done-reward">A cook&apos;s best seasoning is practice.</span> : null}
      </div>
    )
  }

  if (!started) {
    return (
      <div className="cook-panel">
        <div className="cook-panel-head">
          <PageEyebrow>Cook-along</PageEyebrow>
          <span className="cook-count">
            {total} steps · about {recipe.time} min
          </span>
        </div>
        <h2>Ready when you are.</h2>
        <p className="cook-intro">
          Switch on cook-along mode and the page shows one step at a time, with the cues to look, listen
          and smell for. Steps with a timer get a built-in kitchen timer.
        </p>
        {cookedBefore ? (
          <div className="cooked-before-note">
            <CheckIcon size={16} /> You&apos;ve cooked this before. A second run never hurts.
          </div>
        ) : null}
        <ol className="cook-overview">
          {recipe.steps.map((item, index) => (
            <li key={item.text}>
              <span className="cook-overview-no" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn--primary btn--wide cook-start-btn" onClick={startCooking}>
          <PlayIcon size={17} /> {cookedBefore ? 'Cook it again' : 'Start cook-along'}
        </button>
        <p className="cook-footnote">Cooking is not a race. Pause whenever you need, and read a cue twice.</p>
      </div>
    )
  }

  return (
    <div className="cook-panel is-cooking">
      <div className="cook-panel-head">
        <span className="eyebrow">
          <SparkIcon size={13} /> Cook-along
        </span>
        <span className="cook-count">
          Step {current + 1} of {total}
        </span>
      </div>
      <ProgressBar value={current + 1} max={total} label="Recipe steps completed" />
      <div className="cook-step-card">
        <span className="cook-step-no" aria-hidden="true">
          {String(current + 1).padStart(2, '0')}
        </span>
        <p className="cook-step-text">{step.text}</p>
        {step.cue ? (
          <div className="cook-cue">
            <SparkIcon size={18} />
            <div>
              <strong>The cue</strong>
              <p>{step.cue}</p>
            </div>
          </div>
        ) : null}
        {step.timerSeconds ? <StepTimer key={`${recipe.id}-${current}`} seconds={step.timerSeconds} /> : null}
      </div>
      <div className="cook-nav">
        <button type="button" className="btn btn--quiet" onClick={previousStep} disabled={current === 0}>
          <ArrowLeftIcon size={18} /> Previous
        </button>
        {isLast ? (
          <button type="button" className="btn btn--primary" onClick={finishCooking}>
            Finish &amp; mark cooked <CheckIcon size={18} />
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={nextStep}>
            Next step <ArrowRightIcon size={18} />
          </button>
        )}
      </div>
    </div>
  )
}

function RecipeContent({ recipe }: { recipe: Recipe }) {
  const { cookedRecipeIds } = useProgress()
  const cooked = cookedRecipeIds.includes(recipe.id)
  const [checked, setChecked] = useState<Set<number>>(() => new Set())

  function toggleIngredient(index: number) {
    setChecked((previous) => {
      const next = new Set(previous)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  function scrollToCook() {
    window.requestAnimationFrame(() => {
      document.getElementById('cook-along')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const readyCount = checked.size

  return (
    <main id="main" className={`page recipe-page tone-${recipe.tone}`}>
      <section className="recipe-hero">
        <div className="wrap">
          <div className="recipe-topbar">
            <BackLink to="/cook">All dishes</BackLink>
            <span className="recipe-crumb">
              {recipe.category} <span aria-hidden="true">/</span>{' '}
              <span lang="zh-Hans">{recipe.chinese}</span>
            </span>
          </div>
          <div className="recipe-hero-grid">
            <div className="recipe-art" aria-hidden="true">
              <span className="recipe-art-blob recipe-art-blob--one" />
              <span className="recipe-art-blob recipe-art-blob--two" />
              <span className="recipe-art-rule" />
              <span className="recipe-art-emoji">{recipe.emoji}</span>
              <span className="recipe-art-stamp">{recipe.starter ? 'Start here' : LEVEL_LABELS[recipe.level]}</span>
              <span className="recipe-art-caption">
                {recipe.chinese} <i>·</i> {recipe.pinyin}
              </span>
            </div>
            <div className="recipe-hero-copy">
              <PageEyebrow>
                {recipe.category} · {LEVEL_LABELS[recipe.level]}
              </PageEyebrow>
              <h1>{recipe.name}</h1>
              <p className="recipe-zh">
                <span lang="zh-Hans">{recipe.chinese}</span>
                <span className="recipe-zh-pinyin">{recipe.pinyin}</span>
              </p>
              <p className="recipe-desc">{recipe.description}</p>
              <div className="recipe-meta-row">
                <span>
                  <ClockIcon size={17} /> {recipe.time} min
                </span>
                <span>
                  <UtensilsIcon size={17} /> Serves {recipe.servings}
                </span>
                <span>{LEVEL_LABELS[recipe.level]}</span>
                {recipe.vegetarian ? <span className="meta-veg">Vegetarian</span> : null}
                {cooked ? <span className="meta-cooked">Cooked before ✓</span> : null}
              </div>
              <div className="recipe-actions">
                <button type="button" className="btn btn--primary" onClick={scrollToCook}>
                  <PlayIcon size={16} /> Start cooking
                </button>
                <SaveButton recipeId={recipe.id} recipeName={recipe.name} withLabel />
              </div>
              <div className="why-card">
                <span className="why-label">Why this dish matters</span>
                <p>{recipe.why}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="recipe-main" aria-label="Recipe details">
        <div className="wrap recipe-columns">
          <aside className="ingredients-panel" aria-labelledby="ingredients-title">
            <div className="ingredients-head">
              <PageEyebrow>Mise en place</PageEyebrow>
              <span className="ing-ready-count">
                {readyCount} / {recipe.ingredients.length} ready
              </span>
            </div>
            <h2 id="ingredients-title">What you need</h2>
            <p className="ingredients-lead">Check each item off as it lands in its bowl. The optional extras are exactly that—optional.</p>
            <ul className="ingredients-list">
              {recipe.ingredients.map((ingredient, index) => {
                const isChecked = checked.has(index)
                const pantryItem = ingredient.pantryId ? PANTRY_MAP.get(ingredient.pantryId) : undefined
                return (
                  <li key={`${ingredient.name}-${ingredient.amount}`} className={isChecked ? 'is-checked' : ''}>
                    <label className="ingredient-row">
                      <input
                        type="checkbox"
                        className="ing-check"
                        checked={isChecked}
                        onChange={() => toggleIngredient(index)}
                        aria-label={`${ingredient.name}, ${ingredient.amount}`}
                      />
                      <span className="ing-checkmark" aria-hidden="true">
                        <CheckIcon size={13} />
                      </span>
                      <span className="ing-text">
                        <span className="ing-name">
                          {ingredient.name}
                          {ingredient.optional ? <em className="ing-optional">optional</em> : null}
                          {pantryItem ? <span className="ing-pantry">pantry · {pantryItem.name}</span> : null}
                        </span>
                        {ingredient.note ? <span className="ing-note">{ingredient.note}</span> : null}
                      </span>
                      <span className="ing-amount">{ingredient.amount}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
            <div className="equipment-box">
              <h3>Equipment</h3>
              <ul>
                {recipe.equipment.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <p className="ingredients-footnote">
              Quantities serve {recipe.servings}. Pantry items link to their entry in the{' '}
              <Link to="/pantry">ingredient guide</Link>.
            </p>
          </aside>

          <div className="cook-column">
            <section id="cook-along" className="cook-section" aria-label="Cook-along">
              <CookAlong recipe={recipe} onStart={scrollToCook} />
            </section>

            <div className="techniques-used">
              <h2>Techniques you&apos;ll practise</h2>
              <div className="technique-chip-row">
                {recipe.techniques.map((techniqueId) => {
                  const technique = TECHNIQUE_MAP.get(techniqueId)
                  if (!technique) return null
                  return (
                    <Link
                      key={techniqueId}
                      to="/pantry"
                      hash={techniqueId}
                      className="technique-chip"
                    >
                      <span className="technique-chip-cn" lang="zh-Hans">
                        {technique.chinese}
                      </span>
                      <span>{technique.name}</span>
                      <ArrowRightIcon size={14} />
                    </Link>
                  )
                })}
              </div>
              <p className="techniques-note">
                Want the why behind each move? Every technique has a short entry in the pantry guide.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
