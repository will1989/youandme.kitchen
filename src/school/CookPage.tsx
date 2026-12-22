import { useMemo, useState } from 'react'
import { PageEyebrow, RecipeCard } from './components'
import { RECIPES } from './data'
import { CloseIcon, SearchIcon } from './icons'
import { RECIPE_FILTERS, countRecipes, listRecipes } from './logic'
import { useProgress } from './store'
import type { RecipeFilter } from './types'

export function CookPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<RecipeFilter>('all')
  const { savedRecipeIds } = useProgress()
  const savedSet = useMemo(() => new Set(savedRecipeIds), [savedRecipeIds])
  const counts = useMemo(() => countRecipes(RECIPES, savedSet), [savedSet])
  const visible = useMemo(
    () => listRecipes(RECIPES, { query, filter, savedIds: savedSet }),
    [query, filter, savedSet],
  )

  const hasActiveFilters = query.trim().length > 0 || filter !== 'all'

  function clearFilters() {
    setQuery('')
    setFilter('all')
  }

  return (
    <main id="main" className="page cookbook-page">
      <section className="page-hero cookbook-hero">
        <div className="wrap cookbook-hero-inner">
          <div className="cookbook-hero-copy">
            <PageEyebrow>The cookbook</PageEyebrow>
            <h1>
              Find your <em>next dinner.</em>
            </h1>
            <p>
              {RECIPES.length} dishes from across the Chinese home table—each written for an ordinary stove and
              an ordinary Tuesday. Search by dish, ingredient or technique, or start with something
              simple.
            </p>
          </div>
          <div className="cookbook-hero-seal" aria-hidden="true">
            <span>家常</span>
            <small>Home cooking</small>
          </div>
        </div>
      </section>

      <section className="cookbook-controls" aria-label="Recipe filters">
        <div className="wrap controls-inner">
          <div className="search-box">
            <SearchIcon size={20} />
            <input
              type="search"
              id="recipe-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search dishes, ingredients or techniques…"
              aria-label="Search dishes, ingredients or techniques"
              autoComplete="off"
            />
            {query ? (
              <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                <CloseIcon size={16} />
              </button>
            ) : null}
          </div>
          <fieldset className="filter-row" aria-label="Filter dishes">
            {RECIPE_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`filter-chip${filter === item.id ? ' is-active' : ''}`}
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
                <span className="filter-count">{counts[item.id]}</span>
              </button>
            ))}
          </fieldset>
        </div>
      </section>

      <section className="section section--flush-top cookbook-list">
        <div className="wrap">
          <div className="results-head">
            <p className="results-count" aria-live="polite">
              <strong>{visible.length}</strong>{' '}
              {visible.length === 1 ? 'dish' : 'dishes'}
              {query.trim() ? (
                <> for “{query.trim()}”</>
              ) : filter !== 'all' ? (
                <> · {RECIPE_FILTERS.find((item) => item.id === filter)?.label}</>
              ) : null}
            </p>
            {hasActiveFilters ? (
              <button type="button" className="text-button" onClick={clearFilters}>
                Clear search &amp; filters
              </button>
            ) : null}
          </div>

          {visible.length > 0 ? (
            <div className="dish-grid dish-grid--cookbook">
              {visible.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state-art" aria-hidden="true">
                {filter === 'saved' && !query.trim() ? '♡' : '🍽'}
              </span>
              <h2>{filter === 'saved' && !query.trim() ? 'Nothing saved yet.' : 'No dishes match that search.'}</h2>
              <p>
                {filter === 'saved' && !query.trim()
                  ? 'Tap the heart on any dish you would like to come back to. It will wait for you here.'
                  : 'Try a different ingredient or technique—or clear your filters and browse the whole cookbook.'}
              </p>
              <button type="button" className="btn btn--primary" onClick={clearFilters}>
                {filter === 'saved' && !query.trim() ? 'Show every dish' : 'Clear search & filters'}
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
