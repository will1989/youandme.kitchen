import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { BackLink, PageEyebrow } from './components'
import { emailFeedbackUrl, recipeIssueUrl } from './feedback'
import { HERITAGE_MAP, HERITAGE_RECIPES } from './heritage'
import type { HeritageRecipe } from './heritage'
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  LeafIcon,
  SparkIcon,
  UtensilsIcon,
} from './icons'

export function HeritageRecipePage({ heritageId }: { heritageId: string }) {
  const recipe = HERITAGE_MAP.get(heritageId)
  if (!recipe) {
    return (
      <main id="main" className="page missing-page">
        <div className="wrap">
          <div className="missing-card">
            <span className="missing-art" aria-hidden="true">
              🍲
            </span>
            <p className="eyebrow">Story not found</p>
            <h1>That story isn&apos;t at this table.</h1>
            <p>
              The link may be mistyped, or this bowl has not been written up yet. The whole
              collection is one click away.
            </p>
            <Link to="/heritage" className="btn btn--primary">
              Back to Food as care <ArrowRightIcon size={18} />
            </Link>
          </div>
        </div>
      </main>
    )
  }
  return <HeritageRecipeContent key={recipe.id} recipe={recipe} />
}

function HeritageRecipeContent({ recipe }: { recipe: HeritageRecipe }) {
  const [checked, setChecked] = useState<Set<number>>(() => new Set())
  const more = HERITAGE_RECIPES.filter((item) => item.id !== recipe.id).slice(0, 3)

  function toggleIngredient(index: number, event: ChangeEvent<HTMLInputElement>) {
    const shouldCheck = event.currentTarget.checked
    setChecked((previous) => {
      const next = new Set(previous)
      if (shouldCheck) next.add(index)
      else next.delete(index)
      return next
    })
  }

  return (
    <main id="main" className={`page recipe-page heritage-recipe-page tone-${recipe.tone}`}>
      <section className="recipe-hero">
        <div className="wrap">
          <div className="recipe-topbar">
            <BackLink to="/heritage">The Heritage Kitchen</BackLink>
            <span className="recipe-crumb">
              Food as care / <span lang="zh-Hans">{recipe.chinese}</span>
            </span>
          </div>
          <div className="recipe-hero-grid">
            <div className="recipe-art" aria-hidden="true">
              <span className="recipe-art-blob recipe-art-blob--one" />
              <span className="recipe-art-blob recipe-art-blob--two" />
              <span className="recipe-art-rule" />
              <span className="recipe-art-emoji">{recipe.emoji}</span>
              <span className="recipe-art-stamp">食养</span>
              <span className="recipe-art-caption">
                <span lang="zh-Hans">{recipe.chinese}</span> · {recipe.pinyin}
              </span>
            </div>
            <div className="recipe-hero-copy">
              <PageEyebrow>
                The Heritage Kitchen · {recipe.category}
              </PageEyebrow>
              <h1>{recipe.name}</h1>
              <div className="recipe-zh">
                <span lang="zh-Hans">{recipe.chinese}</span>
                <span className="recipe-zh-pinyin">{recipe.pinyin}</span>
              </div>
              <p className="recipe-desc">{recipe.description}</p>
              <div className="recipe-meta-row care-meta-row">
                <span>
                  <ClockIcon size={16} /> {recipe.time} min
                </span>
                <span>
                  <UtensilsIcon size={16} /> Serves {recipe.servings}
                </span>
                <span className="care-meta-diet">
                  <LeafIcon size={15} /> {recipe.diet}
                </span>
              </div>
              <div className="recipe-actions">
                <a className="btn btn--primary" href="#care-method">
                  How to make it <ArrowRightIcon size={17} />
                </a>
                <a className="btn btn--quiet" href="#care-safety">
                  Safety notes
                </a>
              </div>
              <div className="why-card care-why-card">
                <span className="why-label">Food, not a prescription</span>
                <p>
                  This is a cultural story and an everyday recipe—not medical advice. It is not a
                  treatment for any condition. Please read the safety notes before you begin.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="recipe-main">
        <div className="wrap recipe-columns">
          <aside className="ingredients-panel" aria-labelledby="ingredients-title">
            <div className="ingredients-head">
              <PageEyebrow>Mise en place</PageEyebrow>
              <span className="ing-ready-count" aria-live="polite">
                {checked.size} of {recipe.ingredients.length} ready
              </span>
            </div>
            <h2 id="ingredients-title">What you need</h2>
            <p className="ingredients-lead">
              Tick things off as they land on the counter. Optional extras are just that—optional.
            </p>
            <ul className="ingredients-list">
              {recipe.ingredients.map((ingredient, index) => {
                const isChecked = checked.has(index)
                return (
                  <li key={`${ingredient.name} · ${ingredient.amount}`} className={isChecked ? 'is-checked' : undefined}>
                    <label className="ingredient-row">
                      <input
                        className="ing-check"
                        type="checkbox"
                        checked={isChecked}
                        onChange={(event) => toggleIngredient(index, event)}
                        aria-label={`${ingredient.name}, ${ingredient.amount}`}
                      />
                      <span className="ing-checkmark" aria-hidden="true">
                        <CheckIcon size={13} />
                      </span>
                      <span className="ing-text">
                        <span className="ing-name">
                          {ingredient.name}
                          {ingredient.optional ? <em className="ing-optional">optional</em> : null}
                        </span>
                        {ingredient.note ? <span className="ing-note">{ingredient.note}</span> : null}
                      </span>
                      <span className="ing-amount">{ingredient.amount}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
            <div className="care-ingredients-note">
              <LeafIcon size={16} />
              <p>
                Use only ingredients sold for cooking. Stick to ordinary kitchen amounts, read
                labels for allergens and check the safety notes before you start.
              </p>
            </div>
          </aside>

          <div className="cook-column">
            <section className="cook-panel care-story-panel" aria-labelledby="care-story-title">
              <div className="cook-panel-head">
                <PageEyebrow>From the Chinese kitchen</PageEyebrow>
                <span className="cook-count">{recipe.tradition}</span>
              </div>
              <h2 id="care-story-title">The story behind the bowl.</h2>
              <div className="care-prose">
                {recipe.story.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>

            <section className="cook-panel care-reality-panel" aria-labelledby="care-reality-title">
              <PageEyebrow>Reality check</PageEyebrow>
              <h2 id="care-reality-title">What tradition says—and what it doesn&apos;t.</h2>
              <p>{recipe.reality}</p>
            </section>

            <section className="cook-panel care-method-panel" id="care-method" aria-labelledby="care-method-title">
              <div className="cook-panel-head">
                <PageEyebrow>How to make it</PageEyebrow>
                <span className="cook-count">
                  {recipe.steps.length} steps · about {recipe.time} min
                </span>
              </div>
              <h2 id="care-method-title">Take your time.</h2>
              <ol className="care-method-list">
                {recipe.steps.map((step, index) => (
                  <li key={step.text} className="care-method-step">
                    <span className="care-method-no" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="care-method-copy">
                      <p>{step.text}</p>
                      {step.cue ? (
                        <div className="cook-cue">
                          <SparkIcon size={15} />
                          <div>
                            <strong>The cue</strong>
                            <p>{step.cue}</p>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
              <p className="care-tip">
                <span>A small tip</span> {recipe.tip}
              </p>
            </section>

            <section className="care-safety-panel" id="care-safety" aria-labelledby="care-safety-title">
              <PageEyebrow>Cook with care</PageEyebrow>
              <h2 id="care-safety-title">Before you serve it.</h2>
              <ul className="care-safety-list">
                {recipe.safety.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </section>

            <div className="care-disclaimer">
              <strong>Food, not a prescription.</strong>
              <p>
                This page shares cultural food knowledge, not medical advice. Traditional
                ingredients can interact with medicines or be unsuitable in pregnancy, for
                children or for people with certain health conditions. If symptoms are severe or
                worsening, seek qualified medical care.
              </p>
            </div>

            <p className="recipe-feedback">
              <SparkIcon size={15} />
              <span>Something unclear, or a safety concern?</span>
              <a href={recipeIssueUrl(recipe.name)} target="_blank" rel="noreferrer">
                Report it on GitHub <ArrowUpRightIcon size={13} />
              </a>
              <span>or</span>
              <a href={emailFeedbackUrl({ recipeName: recipe.name, path: `/heritage/${recipe.id}/` })}>
                email a note
              </a>
              .
            </p>

            <nav className="care-more" aria-label="More from the Heritage Kitchen">
              <div className="care-more-head">
                <PageEyebrow>Keep exploring</PageEyebrow>
                <Link to="/heritage" className="text-link">
                  All eight stories <ArrowRightIcon size={15} />
                </Link>
              </div>
              <div className="care-more-grid">
                {more.map((item) => (
                  <Link
                    key={item.id}
                    to="/heritage/$heritageId"
                    params={{ heritageId: item.id }}
                    className={`care-more-link tone-${item.tone}`}
                  >
                    <span className="care-more-emoji" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <span className="care-more-text">
                      <span className="care-more-kicker">{item.category}</span>
                      <strong>{item.name}</strong>
                    </span>
                    <ArrowRightIcon size={16} />
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        </div>
      </section>
    </main>
  )
}
