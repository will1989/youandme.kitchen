import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { CompletedMark, PageEyebrow, ProgressBar, RecipeCard, StatCard } from './components'
import { LESSONS, RECIPES, TECHNIQUE_MAP } from './data'
import { ArrowRightIcon, SparkIcon, UtensilsIcon } from './icons'
import { nextLesson, nextRecipeToCook, practicedTechniques } from './logic'
import { resetProgress, useProgress } from './store'

export function MyKitchenPage() {
  const progress = useProgress()
  const [confirmingReset, setConfirmingReset] = useState(false)
  const [justReset, setJustReset] = useState(false)
  const resetButtonRef = useRef<HTMLButtonElement>(null)
  const keepButtonRef = useRef<HTMLButtonElement>(null)
  const wasConfirming = useRef(false)

  const completedLessons = new Set(progress.completedLessonIds)
  const completedCount = LESSONS.filter((lesson) => completedLessons.has(lesson.id)).length
  const upNextLesson = nextLesson(LESSONS, progress.completedLessonIds)
  const nextDish = nextRecipeToCook(RECIPES, progress.cookedRecipeIds)
  const practised = practicedTechniques(RECIPES, progress.cookedRecipeIds)
  const cookedRecipes = RECIPES.filter((recipe) => progress.cookedRecipeIds.includes(recipe.id))
  const savedRecipes = RECIPES.filter((recipe) => progress.savedRecipeIds.includes(recipe.id))
  const hasAnyProgress =
    completedCount > 0 || cookedRecipes.length > 0 || savedRecipes.length > 0

  function handleReset() {
    resetProgress()
    setConfirmingReset(false)
    setJustReset(true)
  }

  useEffect(() => {
    if (confirmingReset) {
      wasConfirming.current = true
      keepButtonRef.current?.focus()
    } else if (wasConfirming.current) {
      wasConfirming.current = false
      resetButtonRef.current?.focus()
    }
  }, [confirmingReset])

  return (
    <main id="main" className="page kitchen-page">
      <header className="page-hero kitchen-hero">
        <div className="wrap kitchen-hero-grid">
          <div>
            <PageEyebrow>My kitchen</PageEyebrow>
            <h1>
              Your kitchen, <em>so far.</em>
            </h1>
            <p className="page-lead">
              {hasAnyProgress
                ? 'Everything you have learned, cooked and saved—kept quietly in this browser and nowhere else.'
                : 'Nothing here yet, and that is a fine place to start. Finish a short lesson, cook one easy dish, and this page starts to fill up.'}
            </p>
          </div>
          <div className="kitchen-hero-seal" aria-hidden="true">
            <span lang="zh-Hans">厨房</span>
            <small>Your home kitchen</small>
          </div>
        </div>
      </header>

      <section className="section section--flush-top kitchen-overview" aria-label="Progress overview">
        <div className="wrap">
          <div className="kitchen-stats">
            <StatCard number={String(completedCount).padStart(2, '0')} label="Lessons complete" note={`of ${LESSONS.length} short lessons`} />
            <StatCard number={String(cookedRecipes.length).padStart(2, '0')} label="Dishes cooked" note={`of ${RECIPES.length} in the cookbook`} />
            <StatCard number={String(savedRecipes.length).padStart(2, '0')} label="Dishes saved" note="for your next grocery trip" />
            <StatCard number={String(practised.length).padStart(2, '0')} label="Techniques practised" note="learned by doing" />
          </div>
          <div className="kitchen-course-progress">
            <ProgressBar value={completedCount} max={LESSONS.length} label="Course progress" />
            <span>{completedCount} of {LESSONS.length} lessons complete</span>
          </div>
          <p className="kitchen-progress-note">
            <SparkIcon size={16} />
            <span>
              <strong>How progress works.</strong> The badge in the header counts completed lessons
              only. Answer a lesson&rsquo;s quick check correctly to mark it complete. Dishes count
              after you choose &ldquo;Finish &amp; mark cooked&rdquo;; a heart saves a dish for later.
              Ingredient ticks are just for the moment.
            </span>
          </p>
        </div>
      </section>

      <section className="section kitchen-next-section" aria-labelledby="kitchen-next-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <PageEyebrow>Where to next</PageEyebrow>
              <h2 id="kitchen-next-title">One small step, then dinner.</h2>
            </div>
          </div>
          <div className="kitchen-next-grid">
            <article className="kitchen-next-card tone-gold">
              <span className="kitchen-next-kicker">Your next lesson</span>
              {upNextLesson ? (
                <>
                  <h3>{upNextLesson.title}</h3>
                  <p className="kitchen-next-idea">{upNextLesson.bigIdea}</p>
                  <p>Lesson {String(upNextLesson.order).padStart(2, '0')} · {upNextLesson.minutes} min read</p>
                  <Link
                    to="/learn/$lessonId"
                    params={{ lessonId: upNextLesson.id }}
                    className="btn btn--primary kitchen-next-link"
                  >
                    Continue the course <ArrowRightIcon size={17} />
                  </Link>
                </>
              ) : (
                <>
                  <h3>You finished the course.</h3>
                  <p className="kitchen-next-idea">Six small lessons, one very useful kitchen habit.</p>
                  <p>Keep practising with a dish you have not cooked yet.</p>
                  <Link to="/cook" className="btn btn--primary kitchen-next-link">
                    Explore the cookbook <ArrowRightIcon size={17} />
                  </Link>
                </>
              )}
              {upNextLesson ? (
                <Link
                  to="/learn/$lessonId"
                  params={{ lessonId: upNextLesson.id }}
                  className="kitchen-next-overlay"
                  tabIndex={-1}
                  aria-hidden="true"
                />
              ) : (
                <Link to="/cook" className="kitchen-next-overlay" tabIndex={-1} aria-hidden="true" />
              )}
            </article>
            <article className="kitchen-next-card tone-jade">
              <span className="kitchen-next-kicker">Something to cook</span>
              {nextDish ? (
                <>
                  <h3>
                    <span aria-hidden="true">{nextDish.emoji}</span> {nextDish.name}
                  </h3>
                  <p className="kitchen-next-idea">{nextDish.description}</p>
                  <p>{nextDish.time} min · {nextDish.category}</p>
                  <Link
                    to="/cook/$recipeId"
                    params={{ recipeId: nextDish.id }}
                    className="btn btn--primary kitchen-next-link"
                  >
                    Open the recipe <ArrowRightIcon size={17} />
                  </Link>
                </>
              ) : (
                <>
                  <h3>You cooked the whole cookbook.</h3>
                  <p className="kitchen-next-idea">That is {RECIPES.length} dinners and a very well-used wok.</p>
                  <p>Cook one again and make it your own.</p>
                  <Link to="/cook" className="btn btn--primary kitchen-next-link">
                    Browse all dishes <ArrowRightIcon size={17} />
                  </Link>
                </>
              )}
              {nextDish ? (
                <Link
                  to="/cook/$recipeId"
                  params={{ recipeId: nextDish.id }}
                  className="kitchen-next-overlay"
                  tabIndex={-1}
                  aria-hidden="true"
                />
              ) : (
                <Link to="/cook" className="kitchen-next-overlay" tabIndex={-1} aria-hidden="true" />
              )}
            </article>
          </div>
        </div>
      </section>

      <section className="section section--cream kitchen-list-section" aria-labelledby="kitchen-course-title">
        <div className="wrap kitchen-columns">
          <div className="kitchen-panel">
            <div className="kitchen-panel-head">
              <div>
                <PageEyebrow>The little course</PageEyebrow>
                <h2 id="kitchen-course-title">Your lessons</h2>
              </div>
              <span className="kitchen-panel-count">{completedCount} / {LESSONS.length} done</span>
            </div>
            <ol className="kitchen-lesson-list">
              {LESSONS.map((lesson) => {
                const done = completedLessons.has(lesson.id)
                const isNext = upNextLesson?.id === lesson.id
                return (
                  <li key={lesson.id}>
                    <Link
                      to="/learn/$lessonId"
                      params={{ lessonId: lesson.id }}
                      className={`lesson-row${done ? ' is-done' : ''}${isNext ? ' is-next' : ''}`}
                    >
                      <span className="lesson-row-no">{String(lesson.order).padStart(2, '0')}</span>
                      <span className="lesson-row-main">
                        <span className="lesson-row-title">{lesson.title}</span>
                        <span className="lesson-row-kicker">{lesson.minutes} min read</span>
                      </span>
                      <span className="lesson-row-side">
                        {done ? <CompletedMark>Done</CompletedMark> : isNext ? <span className="next-pill">Up next</span> : <span className="lesson-row-arrow"><ArrowRightIcon size={18} /></span>}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
            <Link to="/learn" className="text-link">
              View the full course <ArrowRightIcon size={16} />
            </Link>
          </div>

          <div className="kitchen-panel kitchen-panel--skills">
            <div className="kitchen-panel-head">
              <div>
                <PageEyebrow>Technique handbook</PageEyebrow>
                <h2>Techniques you own</h2>
              </div>
              <span className="kitchen-panel-count">{practised.length} / {TECHNIQUE_MAP.size} practised</span>
            </div>
            {practised.length === 0 ? (
              <p className="kitchen-empty">
                <UtensilsIcon size={18} /> Cook a dish and the techniques you used will be collected here.
              </p>
            ) : (
              <div className="technique-chip-row kitchen-skill-chips">
                {practised.map((techniqueId) => {
                  const technique = TECHNIQUE_MAP.get(techniqueId)
                  if (!technique) return null
                  return (
                    <Link key={techniqueId} to="/pantry" hash={techniqueId} className="technique-chip">
                      <span className="technique-chip-cn" lang="zh-Hans">{technique.chinese}</span>
                      <span>{technique.name}</span>
                      <ArrowRightIcon size={14} />
                    </Link>
                  )
                })}
              </div>
            )}
            <Link to="/pantry" hash="techniques" className="text-link">
              Browse the technique handbook <ArrowRightIcon size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section kitchen-library" aria-labelledby="kitchen-cooked-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <PageEyebrow>From your kitchen</PageEyebrow>
              <h2 id="kitchen-cooked-title">Dishes you&apos;ve cooked</h2>
              <p className="section-lead">
                {cookedRecipes.length > 0
                  ? 'A record of dinners made. Cook one again whenever the mood takes you.'
                  : 'Nothing cooked yet. Pick something easy and ten to twenty minutes from now, dinner is served.'}
              </p>
            </div>
            {cookedRecipes.length === 0 ? (
              <Link to="/cook" className="btn btn--quiet">
                Find an easy first dish <ArrowRightIcon size={17} />
              </Link>
            ) : null}
          </div>
          {cookedRecipes.length > 0 ? (
            <div className="dish-grid dish-grid--kitchen">
              {cookedRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="section section--cream kitchen-library" aria-labelledby="kitchen-saved-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <PageEyebrow>Saved for later</PageEyebrow>
              <h2 id="kitchen-saved-title">Your saved dishes</h2>
              <p className="section-lead">
                {savedRecipes.length > 0
                  ? 'Tucked away for the next time you are wondering what to cook.'
                  : 'Tap the heart on any dish to keep it here for later.'}
              </p>
            </div>
            <Link to="/cook" className="btn btn--quiet">
              Open the cookbook <ArrowRightIcon size={17} />
            </Link>
          </div>
          {savedRecipes.length > 0 ? (
            <div className="dish-grid dish-grid--kitchen">
              {savedRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {hasAnyProgress ? (
        <section className="section kitchen-reset-section" aria-labelledby="kitchen-reset-title">
          <div className="wrap">
            <div className="kitchen-reset-card">
              <div>
                <h2 id="kitchen-reset-title">Reset everything?</h2>
                <p>
                  Your progress lives only in this browser. Resetting clears your completed lessons,
                  cooked dishes and saved recipes. It cannot be undone.
                </p>
              </div>
              <div className="kitchen-reset-actions">
                {!confirmingReset ? (
                  <button
                    ref={resetButtonRef}
                    type="button"
                    className="btn btn--quiet"
                    onClick={() => {
                      setConfirmingReset(true)
                      setJustReset(false)
                    }}
                  >
                    Reset my progress
                  </button>
                ) : (
                  <>
                    <button
                      ref={keepButtonRef}
                      type="button"
                      className="btn btn--quiet"
                      onClick={() => setConfirmingReset(false)}
                    >
                      Keep my progress
                    </button>
                    <button type="button" className="btn btn--danger" onClick={handleReset}>
                      Yes, reset everything
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : justReset ? (
        <section className="section kitchen-reset-section">
          <div className="wrap">
            <p className="kitchen-reset-note" role="status">
              Your kitchen is fresh again. Take your time.
            </p>
          </div>
        </section>
      ) : null}
    </main>
  )
}
