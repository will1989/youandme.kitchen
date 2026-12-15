import { cloudflare } from '@cloudflare/vite-plugin'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { LESSONS, RECIPES } from './src/school/data.ts'
import { HERITAGE_RECIPES } from './src/school/heritage.ts'
import site from './site.config.json' with { type: 'json' }

const officialDemo = 'officialDemo' in site && site.officialDemo === true
const testProtection = 'testProtection' in site && site.testProtection === true
const siteSeo = 'seo' in site && site.seo && typeof site.seo === 'object' ? site.seo : {}
// The protected Worker runs before sample assets and disables live media.
if (officialDemo && !testProtection) {
  throw new Error('Official demos require testProtection: true in site.config.json.')
}

const staticExport = process.env.WOKWISE_STATIC_EXPORT === '1'

function normalizeBase(raw: string | undefined): string {
  const value = raw?.trim() ?? ''
  if (!value || value === '/') return '/'
  return `/${value.replace(/^\/+|\/+$/g, '')}/`
}

const publicBase = staticExport ? normalizeBase(process.env.WOKWISE_BASE_PATH) : '/'
const routerBasepath = publicBase === '/' ? '/' : publicBase.replace(/\/$/, '')

// TanStack Start can discover static pages automatically, but dynamic routes such as
// /cook/tomato-egg must be listed explicitly so every lesson and recipe is exported.
const prerenderPages = [
  ...LESSONS.map((lesson) => ({ path: `/learn/${lesson.id}`, prerender: { enabled: true } })),
  ...RECIPES.map((recipe) => ({ path: `/cook/${recipe.id}`, prerender: { enabled: true } })),
  ...HERITAGE_RECIPES.map((recipe) => ({
    path: `/heritage/${recipe.id}`,
    prerender: { enabled: true },
  })),
]

export default defineConfig(({ command }) => ({
  base: publicBase,
  ...(staticExport ? { build: { outDir: 'dist-pages' } } : {}),
  define: {
    __OFFICIAL_DEMO__: officialDemo,
    __OFFICIAL_LAUNCH_LINK__: officialDemo && 'officialLaunchLink' in site && site.officialLaunchLink === true,
    __TEST_PROTECTION__: testProtection,
    __SITE_SEO__: JSON.stringify(siteSeo),
  },
  plugins: [
    // On this Windows machine the workerd child process cannot create its cache directory.
    // `pnpm dev` therefore renders the same app through Vite's Node dev server.
    // `pnpm build` uses the Cloudflare Vite plugin and produces the Worker bundle.
    // `pnpm build:pages` sets WOKWISE_STATIC_EXPORT=1 and prerenders plain HTML into dist-pages/.
    ...(command === 'build' && !staticExport
      ? [
          cloudflare({
            persistState: false,
            // Runtime type generation launches workerd too, which hits the same local permission issue.
            types: { generate: false },
            viteEnvironment: { name: 'ssr' },
          }),
        ]
      : []),
    tanstackStart(
      staticExport
        ? {
            router: { basepath: routerBasepath },
            prerender: {
              enabled: true,
              autoStaticPathsDiscovery: true,
              // All lesson and recipe paths are listed explicitly below, so there is
              // no need to crawl links (which would also revisit base-path-prefixed URLs).
              crawlLinks: false,
              concurrency: 4,
              failOnError: true,
            },
            pages: prerenderPages,
          }
        : undefined,
    ),
    react(),
  ],
}))
