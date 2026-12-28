import { Link, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { LESSONS } from './data'
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, CheckIcon, ClockIcon, CloseIcon, HeartIcon, MenuIcon, SparkIcon, UtensilsIcon, WokMark } from './icons'
import { toggleSavedRecipe, useProgress } from './store'
import type { Recipe } from './types'
import { LEVEL_LABELS } from './recipes'
import { BRAND_HERITAGE, BRAND_NAME, BRAND_SUBTITLE } from './brand'

const NAV_ITEMS = [
  { to: '/learn', label: 'Learn', match: '/learn' },
  { to: '/cook', label: 'Cookbook', match: '/cook' },
  { to: '/pantry', label: 'Pantry', match: '/pantry' },
  { to: '/heritage', label: 'Heritage', match: '/heritage' },
] as const

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label={`${BRAND_NAME} — home`}>
      <span className="brand-seal" aria-hidden="true">
        <WokMark size={27} />
      </span>
      <span className="brand-words">
        <span className="brand-name">{BRAND_NAME}</span>
        <span className="brand-sub">{BRAND_SUBTITLE}</span>
      </span>
    </Link>
  )
}

function isActive(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [menuVisible, setMenuVisible] = useState(false)
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { completedLessonIds } = useProgress()

  // Keep the menu mounted briefly so it can animate out as well as in.
  useEffect(() => {
    if (open) {
      setMenuVisible(true)
      return
    }
    if (!menuVisible) return
    const timeout = window.setTimeout(() => setMenuVisible(false), 180)
    return () => window.clearTimeout(timeout)
  }, [open, menuVisible])

  // biome-ignore lint/correctness/useExhaustiveDependencies: close the mobile menu whenever the route changes
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        menuToggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const regions = Array.from(document.querySelectorAll<HTMLElement>('main, .site-footer'))
    const previous = regions.map((region) => region.hasAttribute('inert'))
    for (const region of regions) region.setAttribute('inert', '')
    return () => {
      regions.forEach((region, index) => {
        if (previous[index]) region.setAttribute('inert', '')
        else region.removeAttribute('inert')
      })
    }
  }, [open])

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-link${isActive(pathname, item.match) ? ' is-active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link
            to="/my-kitchen"
            className={`kitchen-link${isActive(pathname, '/my-kitchen') ? ' is-active' : ''}`}
            aria-label={`My kitchen: ${completedLessonIds.length} of ${LESSONS.length} lessons complete`}
          >
            <UtensilsIcon size={17} />
            <span className="kitchen-link-label">My kitchen</span>
            <span className="kitchen-progress" aria-hidden="true">
              <span key={completedLessonIds.length} className="kitchen-count">
                {completedLessonIds.length}/{LESSONS.length}
              </span>
              <span className="kitchen-count-unit">lessons</span>
            </span>
          </Link>
          <button
            ref={menuToggleRef}
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>
      {open ? (
        <button
          type="button"
          className="mobile-nav-scrim"
          aria-label="Close menu"
          tabIndex={-1}
          onClick={() => {
            setOpen(false)
            menuToggleRef.current?.focus()
          }}
        />
      ) : null}
      {menuVisible ? (
        <nav
          id="mobile-nav"
          className={`mobile-nav${open ? ' is-open' : ''}`}
          aria-label="Mobile primary"
          aria-hidden={!open}
          inert={!open}
        >
          <div className="wrap mobile-nav-inner">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`mobile-nav-link${isActive(pathname, item.match) ? ' is-active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/my-kitchen"
              className={`mobile-nav-link${isActive(pathname, '/my-kitchen') ? ' is-active' : ''}`}
            >
              My kitchen
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Brand />
          <p className="footer-note">
            A calm, practical introduction to Chinese home cooking. Learn the why, practise the moves,
            and make the dishes your own.
          </p>
          <p className="footer-heritage">{BRAND_HERITAGE}</p>
        </div>
        <div className="footer-col">
          <h2 className="footer-heading">Explore</h2>
          <Link to="/learn">The little course</Link>
          <Link to="/cook">The cookbook</Link>
          <Link to="/pantry">Pantry &amp; techniques</Link>
          <Link to="/heritage">Food as care</Link>
          <Link to="/my-kitchen">My kitchen</Link>
          <Link to="/feedback">Feedback &amp; issues</Link>
        </div>
        <div className="footer-col footer-col--source">
          <h2 className="footer-heading">A note on heritage</h2>
          <p>
            Chinese cuisine was inscribed on UNESCO&apos;s Representative List in December 2026.
            You &amp; Me Kitchen is an independent project, not affiliated with or endorsed by UNESCO.
          </p>
          <a href="https://ich.unesco.org/en/RL/chinese-cuisine-knowledge-and-practices-of-the-chinese-people-regarding-the-preparation-and-enjoyment-of-food-02444" target="_blank" rel="noreferrer">
            Read the UNESCO entry <ArrowUpRightIcon size={14} />
          </a>
        </div>
      </div>
      <div className="wrap footer-base">
        <p>
          No account. No ads. No cookies. Your progress stays in this browser. We use cookieless,
          aggregate page views to improve You &amp; Me Kitchen.
        </p>
        <p className="footer-credit">
          An independent learning project · Built on the a7S Builder open source kit
        </p>
      </div>
    </footer>
  )
}

export function SaveButton({
  recipeId,
  recipeName,
  withLabel = false,
}: {
  recipeId: string
  recipeName: string
  withLabel?: boolean
}) {
  const { savedRecipeIds } = useProgress()
  const saved = savedRecipeIds.includes(recipeId)
  const [pulse, setPulse] = useState(false)
  const label = saved ? `Remove ${recipeName} from saved` : `Save ${recipeName}`
  return (
    <button
      type="button"
      className={`save-button${saved ? ' is-saved' : ''}${pulse ? ' is-pulsing' : ''}${withLabel ? ' save-button--label' : ''}`}
      aria-label={label}
      aria-pressed={saved}
      onAnimationEnd={() => setPulse(false)}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        setPulse(!saved)
        toggleSavedRecipe(recipeId)
      }}
    >
      <HeartIcon size={withLabel ? 18 : 19} filled={saved} />
      {withLabel ? <span>{saved ? 'Saved' : 'Save dish'}</span> : null}
    </button>
  )
}

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <article className={`dish-card tone-${recipe.tone}`}>
      <div className="dish-art">
        <span className="dish-art-shape dish-art-shape--one" aria-hidden="true" />
        <span className="dish-art-shape dish-art-shape--two" aria-hidden="true" />
        <span className="dish-emoji" aria-hidden="true">
          {recipe.emoji}
        </span>
        <span className="dish-art-label">{recipe.starter ? 'Start here' : LEVEL_LABELS[recipe.level]}</span>
        <SaveButton recipeId={recipe.id} recipeName={recipe.name} />
      </div>
      <div className="dish-body">
        <p className="dish-kicker">
          <span className="dish-chinese" lang="zh-Hans">
            {recipe.chinese}
          </span>
          <span className="dish-pinyin">{recipe.pinyin}</span>
        </p>
        <h3 className="dish-name">
          <Link to="/cook/$recipeId" params={{ recipeId: recipe.id }} className="dish-title-link">
            {recipe.name}
          </Link>
        </h3>
        <p className="dish-desc">{recipe.description}</p>
        <div className="dish-meta">
          <span>
            <ClockIcon size={16} /> {recipe.time} min
          </span>
          <span>{LEVEL_LABELS[recipe.level]}</span>
          {recipe.vegetarian ? <span className="dish-meta-veg">Vegetarian</span> : null}
        </div>
        <div className="dish-footer">
          <span>{recipe.techniques.length} techniques</span>
          <span className="dish-link" aria-hidden="true">
            See recipe <ArrowRightIcon size={16} />
          </span>
        </div>
      </div>
    </article>
  )
}

export function BackLink({
  to,
  children,
}: {
  to: '/learn' | '/cook' | '/pantry' | '/heritage' | '/my-kitchen'
  children: ReactNode
}) {
  return (
    <Link to={to} className="back-link">
      <ArrowLeftIcon size={16} /> {children}
    </Link>
  )
}

export function PageEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow">
      <SparkIcon size={13} /> {children}
    </p>
  )
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <span className="progress-fill" style={{ transform: `scaleX(${percent / 100})` }} />
    </div>
  )
}

export function StatCard({ number, label, note }: { number: string; label: string; note?: string }) {
  return (
    <div className="stat-card">
      <span className="stat-number">{number}</span>
      <span className="stat-label">{label}</span>
      {note ? <span className="stat-note">{note}</span> : null}
    </div>
  )
}

export function CompletedMark({ children }: { children: ReactNode }) {
  return (
    <span className="done-pill">
      <CheckIcon size={14} /> {children}
    </span>
  )
}
