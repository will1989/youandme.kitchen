import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'
import { Analytics } from '@vercel/analytics/react'
import { type ReactNode, useEffect } from 'react'
import { SiteFooter, SiteHeader } from '../school/components'
import { LESSONS, RECIPES, TECHNIQUES } from '../school/data'
import { hydrateProgress } from '../school/store'
import styles from '../style.css?url'

const defaultTitle = 'Wokwise — Chinese cooking, finally made clear.'
const defaultDescription =
  `An independent, local-first introduction to Chinese home cooking. ${LESSONS.length} short lessons, ${RECIPES.length} everyday dishes, ${TECHNIQUES.length} kitchen techniques.`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: defaultTitle },
      { name: 'description', content: defaultDescription },
      { name: 'theme-color', content: '#F7F1E5' },
    ],
    links: [
      { rel: 'stylesheet', href: styles },
      { rel: 'icon', href: `${import.meta.env.BASE_URL}favicon.svg`, type: 'image/svg+xml' },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  useEffect(() => {
    hydrateProgress()
    document.documentElement.dataset.hydrated = 'true'
  }, [])

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <Analytics />
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <main id="main" className="page missing-page">
      <div className="wrap">
        <div className="missing-card">
          <span className="missing-art" aria-hidden="true">
            🍜
          </span>
          <p className="eyebrow">404 · Page not found</p>
          <h1>This page slipped off the stove.</h1>
          <p>
            The link may be mistyped or the page has moved. Head back to Wokwise and pick up where you
            left off.
          </p>
          <Link to="/" className="btn btn--primary">
            Back to Wokwise
          </Link>
        </div>
      </div>
    </main>
  )
}
