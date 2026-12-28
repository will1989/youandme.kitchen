import { bindings, defineConfig } from 'cf/config'

// You & Me Kitchen is hosted on Vercel and GitHub Pages. This config exists only for the
// optional local `pnpm build` check of a Cloudflare Worker bundle; it needs no
// accounts, databases, queues, containers, or secrets.
export default defineConfig({
  worker: {
    name: 'wokwise',
    entrypoint: './src/server.ts',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    workersDev: true,
    previewUrls: false,
    assets: { runWorkerFirst: false },
    observability: { enabled: false },
    env: {
      ASSETS: bindings.assets(),
      CF_VERSION_METADATA: bindings.versionMetadata(),
    },
  },
})
