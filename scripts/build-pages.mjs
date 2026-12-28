import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'dist-pages')
const clientDir = join(outDir, 'client')
const viteCli = join(root, 'node_modules', 'vite', 'bin', 'vite.js')

function normalizeBase(raw) {
  const value = raw?.trim() ?? ''
  if (!value || value === '/') return '/'
  return `/${value.replace(/^\/+|\/+$/g, '')}/`
}

// `actions/configure-pages` supplies the project path (or an empty string once a
// custom domain is active). Outside CI, default to the GitHub project-page path.
const rawBase = Object.hasOwn(process.env, 'WOKWISE_BASE_PATH')
  ? process.env.WOKWISE_BASE_PATH
  : '/youandme.kitchen/'
process.env.WOKWISE_STATIC_EXPORT = '1'
process.env.WOKWISE_BASE_PATH = normalizeBase(rawBase)

console.log(`[pages] Building static You & Me Kitchen site (base path: ${process.env.WOKWISE_BASE_PATH})`)
rmSync(outDir, { recursive: true, force: true })
const buildResult = spawnSync(process.execPath, [viteCli, 'build'], {
  cwd: root,
  env: process.env,
  stdio: 'inherit',
})
if (buildResult.error) throw buildResult.error
if (buildResult.status !== 0) process.exit(buildResult.status ?? 1)

const indexPath = join(clientDir, 'index.html')
if (!existsSync(indexPath)) {
  throw new Error('[pages] Build finished without dist-pages/client/index.html')
}

// GitHub Pages serves 404.html for unknown URLs. The client router then shows
// The site's own not-found screen (so there is no dependency on server rewrites).
copyFileSync(indexPath, join(clientDir, '404.html'))
writeFileSync(join(clientDir, '.nojekyll'), '')

function findHtmlFiles(directory) {
  const files = []
  for (const entry of readdirSync(directory)) {
    const fullPath = join(directory, entry)
    if (statSync(fullPath).isDirectory()) files.push(...findHtmlFiles(fullPath))
    else if (entry.endsWith('.html')) files.push(relative(clientDir, fullPath))
  }
  return files
}

const htmlFiles = findHtmlFiles(clientDir)
console.log(`[pages] Exported ${htmlFiles.length} HTML files to ${relative(root, clientDir)}`)
for (const file of htmlFiles.sort()) console.log(`[pages]   ${file}`)
