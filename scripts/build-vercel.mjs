import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// Vercel serves every deployment (production or preview) from the root of its
// own domain. Unlike GitHub project pages, it must not inherit the
// `/youandme.kitchen/` asset prefix.
const result = spawnSync(process.execPath, [join(root, 'scripts', 'build-pages.mjs')], {
  cwd: root,
  env: { ...process.env, WOKWISE_BASE_PATH: '/' },
  stdio: 'inherit',
})

if (result.error) throw result.error
process.exit(result.status ?? 1)
