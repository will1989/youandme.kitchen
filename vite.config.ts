import { cloudflare } from '@cloudflare/vite-plugin'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import site from './site.config.json' with { type: 'json' }

const officialDemo = 'officialDemo' in site && site.officialDemo === true
const testProtection = 'testProtection' in site && site.testProtection === true
const siteSeo = 'seo' in site && site.seo && typeof site.seo === 'object' ? site.seo : {}
// The protected Worker runs before sample assets and disables live media.
if (officialDemo && !testProtection) {
  throw new Error('Official demos require testProtection: true in site.config.json.')
}

export default defineConfig(({ command }) => ({
  define: {
    __OFFICIAL_DEMO__: officialDemo,
    __OFFICIAL_LAUNCH_LINK__: officialDemo && 'officialLaunchLink' in site && site.officialLaunchLink === true,
    __TEST_PROTECTION__: testProtection,
    __SITE_SEO__: JSON.stringify(siteSeo),
  },
  plugins: [
    // On this Windows machine the workerd child process cannot create its cache directory.
    // `pnpm dev` therefore renders the same app through Vite's Node dev server.
    // `pnpm build` still uses the official Cloudflare Vite plugin and produces the Worker bundle.
    ...(command === 'build'
      ? [
          cloudflare({
            persistState: false,
            // Runtime type generation launches workerd too, which hits the same local permission issue.
            types: { generate: false },
            viteEnvironment: { name: 'ssr' },
          }),
        ]
      : []),
    tanstackStart(),
    react(),
  ],
}))
