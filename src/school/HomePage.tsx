import { Link } from '@tanstack/react-router'
import { BRAND_HERITAGE, BRAND_INTRO, BRAND_SLOGAN_LINES } from './brand'
import { CompletedMark, PageEyebrow, ProgressBar, RecipeCard, StatCard } from './components'
import { LESSONS, PANTRY, RECIPES, TECHNIQUES } from './data'
import { ArrowRightIcon, ArrowUpRightIcon, SparkIcon } from './icons'
import { TableGlobeIllustration, WokIllustration } from './illustrations'
import { nextLesson } from './logic'
import { useProgress } from './store'

const STARTING_PANTRY = ['light-soy', 'shaoxing', 'black-vinegar', 'sesame-oil', 'cornstarch', 'white-pepper', 'jasmine-rice', 'dark-soy']
  .map((id) => PANTRY.find((item) => item.id === id))
  .filter((item): item is (typeof PANTRY)[number] => Boolean(item))

const PATH_STEPS = [
  {
    number: '01',
    to: '/learn',
    title: 'Learn the move',
    copy: 'Six short, practical lessons on heat, aromatics, soy and balance. Each one ends with a dish to practise.',
    meta: `${LESSONS.length} guided lessons`,
  },
  {
    number: '02',
    to: '/pantry',
    title: 'Meet the pantry',
    copy: 'Plain-English explanations, pronunciation, honest swaps and the one or two bottles worth keeping on hand.',
    meta: `${PANTRY.length} ingredients · ${TECHNIQUES.length} techniques`,
  },
  {
    number: '03',
    to: '/cook',
    title: 'Cook it for real',
    copy: `${RECIPES.length} carefully written recipes with cues, timers and a cook-along mode that keeps the next step in view.`,
    meta: `${RECIPES.length} recipes · from 5 minutes`,
  },
] as const

export function HomePage() {
  const { completedLessonIds } = useProgress()
  const upNext = nextLesson(LESSONS, completedLessonIds)
  const completed = completedLessonIds.length
  const allDone = completed === LESSONS.length
  const featured = RECIPES.slice(0, 3)

  return (
    <main id="main">
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <PageEyebrow>A field guide to the Chinese home kitchen</PageEyebrow>
            <h1>
              Chinese cooking,
              <br />
              <em>finally made clear.</em>
            </h1>
            <p className="hero-lead">
              You &amp; Me Kitchen is a public kitchen for learning authentic Chinese home cooking. Clear
              techniques, honest recipes, and a seat at the table for every curious cook.
            </p>
            <div className="hero-actions">
              {upNext ? (
                <Link to="/learn/$lessonId" params={{ lessonId: upNext.id }} className="btn btn--primary">
                  {completed === 0 ? 'Start Lesson 01' : `Continue Lesson ${String(upNext.order).padStart(2, '0')}`}
                  <ArrowRightIcon size={18} />
                </Link>
              ) : (
                <Link to="/my-kitchen" className="btn btn--primary">
                  Your kitchen <ArrowRightIcon size={18} />
                </Link>
              )}
              <Link to="/cook" className="btn btn--quiet">
                Explore the {RECIPES.length} dishes <ArrowRightIcon size={18} />
              </Link>
            </div>
            <p className="hero-note">Self-paced · No account · Progress saved in this browser</p>
          </div>
          <div className="hero-art">
            <div className="hero-art-backdrop" aria-hidden="true" />
            <WokIllustration />
            <div className="hero-tag hero-tag--top">
              <span className="hero-tag-kicker">Technique first</span>
              <span>Why it works, not just what to do</span>
            </div>
            <div className="hero-tag hero-tag--bottom">
              <span className="hero-tag-stamp">中文</span>
              <span>
                <strong>Real words, gently learnt</strong>
                <span>Every dish and ingredient, in English &amp; Chinese</span>
              </span>
            </div>
          </div>
        </div>
        <div className="wrap hero-stats">
          <StatCard number={String(LESSONS.length).padStart(2, '0')} label="Short lessons" note="About 25 minutes in total" />
          <StatCard number={String(RECIPES.length).padStart(2, '0')} label="Everyday dishes" note="From 5-minute dips to slow braises" />
          <StatCard number={String(TECHNIQUES.length).padStart(2, '0')} label="Kitchen techniques" note="Cues you can see, hear and smell" />
          <StatCard number="00" label="Accounts needed" note="Your progress stays in this browser" />
        </div>
      </section>

      <section className="brand-table-band" aria-labelledby="brand-table-title">
        <div className="wrap brand-table-grid">
          <div className="brand-table-copy">
            <p className="brand-table-kicker">A public kitchen, open to all</p>
            <h2 id="brand-table-title" className="brand-table-title">
              {BRAND_SLOGAN_LINES.map((line, index) => (
                <span
                  key={line}
                  className={index === 1 ? 'brand-table-line brand-table-line--accent' : 'brand-table-line'}
                >
                  {line}
                  {index < BRAND_SLOGAN_LINES.length - 1 ? ' ' : ''}
                </span>
              ))}
            </h2>
            <p className="brand-table-lead">{BRAND_INTRO}</p>
            <p className="brand-table-heritage">{BRAND_HERITAGE}</p>
          </div>
          <div className="brand-table-art">
            <TableGlobeIllustration />
          </div>
        </div>
      </section>

      <section className="heritage-band" aria-labelledby="heritage-title">
        <div className="wrap heritage-inner">
          <div className="heritage-seal" aria-hidden="true">
            <span>食</span>
            <small>Heritage</small>
          </div>
          <div className="heritage-copy">
            <PageEyebrow>Heritage, on the table</PageEyebrow>
            <h2 id="heritage-title">A living tradition, now recognised worldwide.</h2>
            <p>
              In December 2026, UNESCO inscribed <em>Chinese cuisine: knowledge and practices of the
              Chinese people regarding the preparation and enjoyment of food</em> on its Representative
              List of the Intangible Cultural Heritage of Humanity. You &amp; Me Kitchen is an independent
              learning project, not affiliated with UNESCO. We simply believe the best way to honour a
              living tradition is to cook it.
            </p>
            <div className="heritage-actions">
              <Link to="/heritage" className="heritage-link heritage-link--local">
                Explore food as care <ArrowRightIcon size={16} />
              </Link>
              <a
                className="heritage-link"
                href="https://ich.unesco.org/en/RL/chinese-cuisine-knowledge-and-practices-of-the-chinese-people-regarding-the-preparation-and-enjoyment-of-food-02444"
                target="_blank"
                rel="noreferrer"
              >
                Read the UNESCO inscription <ArrowUpRightIcon size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="path-title">
        <div className="wrap">
          <div className="section-head section-head--center">
            <div>
              <PageEyebrow>A simple way in</PageEyebrow>
              <h2 id="path-title">
                From first chop to <em>wok hei.</em>
              </h2>
              <p className="section-lead">
                No thirty-ingredient shopping lists. No assumption that you grew up with a wok. Just three
                clear steps, in the order a cook actually needs them.
              </p>
            </div>
          </div>
          <div className="path-grid">
            {PATH_STEPS.map((step) => (
              <Link to={step.to} className="path-card" key={step.number}>
                <span className="path-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
                <span className="path-meta">{step.meta}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--flush-top" aria-labelledby="upnext-title">
        <div className="wrap upnext-wrap">
          <div className="upnext-copy">
            <PageEyebrow>Your next step</PageEyebrow>
            <h2 id="upnext-title">
              {allDone ? 'The course is complete.' : completed > 0 ? 'Pick up where you left off.' : 'Begin at the beginning.'}
            </h2>
            <p>
              {allDone
                ? 'You have met every technique. Now the real joy: cooking these dishes until they feel like yours.'
                : 'Each lesson takes about four minutes, then sends you straight to the stove with one dish to practise.'}
            </p>
            {completed > 0 ? (
              <div className="upnext-progress">
                <ProgressBar value={completed} max={LESSONS.length} label="Lessons completed" />
                <span>
                  {completed} of {LESSONS.length} lessons complete
                </span>
              </div>
            ) : (
              <div className="upnext-tags">
                <CompletedMark>No experience needed</CompletedMark>
                <CompletedMark>Start in any kitchen</CompletedMark>
              </div>
            )}
          </div>
          {upNext ? (
            <Link to="/learn/$lessonId" params={{ lessonId: upNext.id }} className="upnext-card">
              <span className="upnext-label">
                Lesson {String(upNext.order).padStart(2, '0')} · {upNext.minutes} min
              </span>
              <span className="upnext-title">{upNext.title}</span>
              <span className="upnext-kicker">{upNext.kicker}</span>
              <span className="upnext-bigidea">
                <SparkIcon size={15} /> {upNext.bigIdea}
              </span>
              <span className="upnext-open">
                {completed > 0 ? 'Continue lesson' : 'Open the first lesson'} <ArrowRightIcon size={18} />
              </span>
            </Link>
          ) : (
            <Link to="/my-kitchen" className="upnext-card">
              <span className="upnext-label">Your kitchen</span>
              <span className="upnext-title">See how far you&apos;ve come</span>
              <span className="upnext-kicker">Your lessons, dishes and techniques are waiting.</span>
              <span className="upnext-open">
                Open My kitchen <ArrowRightIcon size={18} />
              </span>
            </Link>
          )}
        </div>
      </section>

      <section className="section section--cream" aria-labelledby="dishes-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <PageEyebrow>From the cookbook</PageEyebrow>
              <h2 id="dishes-title">
                Dinner is part of <em>the lesson.</em>
              </h2>
              <p className="section-lead">
                Familiar favourites and a few dishes worth bragging about—every one written for a
                Western home kitchen, with cues to tell you when it&apos;s right.
              </p>
            </div>
            <Link to="/cook" className="text-link">
              All {RECIPES.length} dishes <ArrowRightIcon size={17} />
            </Link>
          </div>
          <div className="dish-grid">
            {featured.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="pantry-title">
        <div className="wrap pantry-teaser">
          <div className="pantry-teaser-copy">
            <PageEyebrow>Your future pantry</PageEyebrow>
            <h2 id="pantry-title">
              Eight bottles and bags. <em>That&apos;s the starting line.</em>
            </h2>
            <p>
              You do not need a restaurant supply shop. Start with a handful of well-chosen seasonings,
              learn what each one actually does, and make peace with the fact that one soy sauce is not
              the same as the other.
            </p>
            <div className="pantry-teaser-actions">
              <Link to="/pantry" className="btn btn--primary">
                Open the pantry guide <ArrowRightIcon size={18} />
              </Link>
              <Link to="/pantry" hash="techniques" className="text-link">
                Or browse the {TECHNIQUES.length} techniques <ArrowRightIcon size={16} />
              </Link>
            </div>
          </div>
          <div className="pantry-teaser-board">
            <div className="pantry-board-head">
              <span>The You &amp; Me Kitchen starter shelf</span>
              <span>{STARTING_PANTRY.length} essentials</span>
            </div>
            <ul className="pantry-chip-list">
              {STARTING_PANTRY.map((item) => (
                <li key={item.id} className="pantry-chip">
                  <span className="pantry-chip-cn" lang="zh-Hans">
                    {item.chinese}
                  </span>
                  <span className="pantry-chip-name">{item.name}</span>
                </li>
              ))}
            </ul>
            <div className="pantry-board-note">
              <SparkIcon size={15} /> Every ingredient has a job—and an honest swap if your shop
              doesn&apos;t stock it.
            </div>
          </div>
        </div>
      </section>

      <section className="section section--closing" aria-label="Start cooking">
        <div className="wrap closing-card">
          <div>
            <PageEyebrow>Ready when you are</PageEyebrow>
            <h2>
              The best way to understand a cuisine is to <em>cook dinner.</em>
            </h2>
          </div>
          {upNext ? (
            <Link to="/learn/$lessonId" params={{ lessonId: upNext.id }} className="btn btn--light">
              Start with {upNext.title} <ArrowRightIcon size={18} />
            </Link>
          ) : (
            <Link to="/cook" className="btn btn--light">
              Find something to cook <ArrowRightIcon size={18} />
            </Link>
          )}
        </div>
      </section>
    </main>
  )
}
