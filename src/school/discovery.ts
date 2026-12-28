import { renderRobotsTxt, renderSitemapXml } from '../seo.ts'
import { LESSONS, RECIPES } from './data.ts'
import { HERITAGE_RECIPES } from './heritage.ts'
import { SITE_ORIGIN } from './share.ts'

/** Canonical, trailing-slash URLs for every indexable You & Me Kitchen page. */
export const SITE_PATHS = [
  '/',
  '/learn/',
  ...LESSONS.map((lesson) => `/learn/${lesson.id}/`),
  '/cook/',
  ...RECIPES.map((recipe) => `/cook/${recipe.id}/`),
  '/pantry/',
  '/my-kitchen/',
  '/heritage/',
  ...HERITAGE_RECIPES.map((recipe) => `/heritage/${recipe.id}/`),
  '/feedback/',
] as const

export function renderDiscoveryFiles(): Record<'robots.txt' | 'sitemap.xml', string> {
  return {
    'robots.txt': renderRobotsTxt(SITE_ORIGIN),
    'sitemap.xml': renderSitemapXml(
      SITE_ORIGIN,
      SITE_PATHS.map((path) => ({ path })),
    ),
  }
}
