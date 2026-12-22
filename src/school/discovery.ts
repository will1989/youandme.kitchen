import { type RobotsFlags, renderRobotsTxt, renderSitemapXml } from '../seo.ts'
import { LESSONS, RECIPES } from './data.ts'
import { HERITAGE_RECIPES } from './heritage.ts'
import { SITE_ORIGIN } from './share.ts'

/** Canonical, trailing-slash URLs for every indexable Wokwise page. */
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

export function renderDiscoveryFiles(
  flags?: RobotsFlags,
): Record<'robots.txt' | 'sitemap.xml', string> {
  return {
    'robots.txt': renderRobotsTxt(SITE_ORIGIN, flags),
    'sitemap.xml': renderSitemapXml(
      SITE_ORIGIN,
      SITE_PATHS.map((path) => ({ path })),
    ),
  }
}
