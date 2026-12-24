export interface SitemapEntry {
  path: string
  lastmod?: string
  changefreq?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  priority?: string
}

export function renderRobotsTxt(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '')
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin',
    'Disallow: /starter-owner',
    'Disallow: /owner/directory',
    '',
    `Sitemap: ${cleanOrigin}/sitemap.xml`,
    '',
  ].join('\n')
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

export function renderSitemapXml(origin: string, entries: SitemapEntry[]): string {
  const cleanOrigin = origin.replace(/\/+$/, '')
  const seen = new Set<string>()
  const rows: string[] = []
  for (const entry of entries) {
    const normalizedPath = entry.path.startsWith('/') ? entry.path : `/${entry.path}`
    if (seen.has(normalizedPath)) continue
    seen.add(normalizedPath)
    const loc = escapeXml(cleanOrigin + normalizedPath)
    const parts = [`    <loc>${loc}</loc>`]
    if (entry.lastmod) parts.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`)
    if (entry.changefreq) parts.push(`    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`)
    if (entry.priority) parts.push(`    <priority>${escapeXml(entry.priority)}</priority>`)
    rows.push(`  <url>\n${parts.join('\n')}\n  </url>`)
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...rows,
    '</urlset>',
    '',
  ].join('\n')
}
