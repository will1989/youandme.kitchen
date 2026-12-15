import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { PageEyebrow } from './components'
import { PANTRY, RECIPE_MAP, TECHNIQUES } from './data'
import { ArrowRightIcon, ClockIcon, LeafIcon, SearchIcon, UtensilsIcon } from './icons'

export function PantryPage() {
  const [starterOnly, setStarterOnly] = useState(false)
  const starterCount = PANTRY.filter((item) => item.starter).length
  const visiblePantry = starterOnly ? PANTRY.filter((item) => item.starter) : PANTRY

  return (
    <main id="main" className="page pantry-page">
      <header className="page-hero pantry-hero">
        <div className="wrap pantry-hero-grid">
          <div className="pantry-hero-copy">
            <PageEyebrow>The pantry &amp; the moves</PageEyebrow>
            <h1>
              Know your <em>bottles and bags.</em>
            </h1>
            <p className="page-lead">
              Chinese home cooking is not a cupboard of fifty mystery sauces. It starts with a short,
              practical pantry—and a handful of moves you can repeat with anything you have.
            </p>
            <div className="pantry-hero-links">
              <a className="btn btn--primary" href="#pantry">
                <SearchIcon size={17} /> Ingredient guide
              </a>
              <a className="btn btn--quiet" href="#techniques">
                <UtensilsIcon size={17} /> Technique handbook
              </a>
            </div>
          </div>
          <aside className="pantry-starter-card">
            <span className="pantry-starter-number">{String(starterCount).padStart(2, '0')}</span>
            <div>
              <p className="eyebrow">The starter shelf</p>
              <p>
                Eight bottles and bags get you through most of this cookbook. Everything else is a
                welcome upgrade, not a prerequisite.
              </p>
            </div>
          </aside>
        </div>
      </header>

      <section id="pantry" className="section pantry-section" aria-labelledby="pantry-title">
        <div className="wrap">
          <div className="section-head pantry-head">
            <div>
              <PageEyebrow>Ingredient guide</PageEyebrow>
              <h2 id="pantry-title">What&apos;s in the bottle?</h2>
              <p className="section-lead">
                Names, pronunciation, flavour and a sensible swap. Allergen notes are here too—always
                read your own labels.
              </p>
            </div>
            <fieldset className="filter-row pantry-filter" aria-label="Filter ingredients">
              <button
                type="button"
                className={`filter-chip${starterOnly ? '' : ' is-active'}`}
                aria-pressed={!starterOnly}
                onClick={() => setStarterOnly(false)}
              >
                All pantry <span className="filter-count">{PANTRY.length}</span>
              </button>
              <button
                type="button"
                className={`filter-chip${starterOnly ? ' is-active' : ''}`}
                aria-pressed={starterOnly}
                onClick={() => setStarterOnly(true)}
              >
                Starter shelf <span className="filter-count">{starterCount}</span>
              </button>
            </fieldset>
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {starterOnly
              ? `Showing ${visiblePantry.length} starter-shelf ingredients.`
              : `Showing all ${PANTRY.length} ingredients.`}
          </p>

          <div className="pantry-grid">
            {visiblePantry.map((item) => (
              <article key={item.id} id={item.id} className="pantry-card">
                <div className="pantry-card-head">
                  <span className="pantry-glyph" lang="zh-Hans" aria-hidden="true">
                    {item.chinese.slice(0, 1)}
                  </span>
                  <div className="pantry-card-title">
                    <span className="pantry-family">{item.family}</span>
                    <h3>{item.name}</h3>
                    <p className="pantry-card-zh">
                      <span lang="zh-Hans">{item.chinese}</span>
                      <span>{item.pinyin}</span>
                    </p>
                    <p className="pantry-pronunciation">Say it: “{item.pronunciation}”</p>
                  </div>
                  <span className={`pantry-badge${item.starter ? ' is-starter' : ''}`}>
                    {item.starter ? 'Starter shelf' : 'Level up'}
                  </span>
                </div>
                <p className="pantry-what">{item.what}</p>
                <dl className="pantry-facts">
                  <div>
                    <dt>Tastes like</dt>
                    <dd>{item.tastes}</dd>
                  </div>
                  <div>
                    <dt>Use it in</dt>
                    <dd>{item.useIn}</dd>
                  </div>
                  <div className="pantry-swap">
                    <dt>No bottle? Swap</dt>
                    <dd>{item.swap}</dd>
                  </div>
                  {item.contains ? (
                    <div className="pantry-allergen">
                      <dt>Heads up</dt>
                      <dd>{item.contains}</dd>
                    </div>
                  ) : null}
                </dl>
              </article>
            ))}
          </div>
          <p className="pantry-footnote">
            <LeafIcon size={16} /> Swaps are close guides, not exact matches. If an allergy is involved,
            check every label and use a safe substitute you already trust.
          </p>
        </div>
      </section>

      <section id="techniques" className="section section--cream pantry-section" aria-labelledby="techniques-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <PageEyebrow>Technique handbook</PageEyebrow>
              <h2 id="techniques-title">The moves behind the meal.</h2>
              <p className="section-lead">
                Eleven small techniques, each with the cue to look, listen or smell for. Read one, then
                practise it in the dish that uses it.
              </p>
            </div>
          </div>

          <div className="technique-grid">
            {TECHNIQUES.map((technique, index) => {
              const practice = RECIPE_MAP.get(technique.practiceRecipeId)
              return (
                <article key={technique.id} id={technique.id} className="technique-card">
                  <div className="technique-card-top">
                    <span className="technique-number" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="technique-card-title">
                      <span className="technique-zh">
                        <span lang="zh-Hans">{technique.chinese}</span>
                        <span>{technique.pinyin}</span>
                      </span>
                      <h3>{technique.name}</h3>
                    </div>
                  </div>
                  <p className="technique-summary">{technique.summary}</p>
                  <div className="technique-cue">
                    <span className="technique-cue-label">The cue</span>
                    <p>{technique.cue}</p>
                  </div>
                  <p className="technique-when">
                    <ClockIcon size={15} /> <span>{technique.useWhen}</span>
                  </p>
                  {practice ? (
                    <Link
                      to="/cook/$recipeId"
                      params={{ recipeId: practice.id }}
                      className="technique-practice"
                    >
                      <span className="technique-practice-emoji" aria-hidden="true">
                        {practice.emoji}
                      </span>
                      <span className="technique-practice-text">
                        <small>Practise it</small>
                        {practice.name}
                      </span>
                      <ArrowRightIcon size={16} />
                    </Link>
                  ) : null}
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}
