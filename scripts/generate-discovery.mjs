import { writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SITE_PATHS, renderDiscoveryFiles } from '../src/school/discovery.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const files = renderDiscoveryFiles()

for (const [name, contents] of Object.entries(files)) {
  const filename = join(root, 'public', name)
  writeFileSync(filename, contents)
  console.log(`[discovery] wrote ${name}`)
}
console.log(`[discovery] ${SITE_PATHS.length} canonical URLs in sitemap.xml`)
