import { BRAND_NAME } from './brand'

export const SITE_ORIGIN = 'https://youandme.pub'
export const OG_IMAGE_URL = `${SITE_ORIGIN}/og/you-and-me-kitchen-og.png`
export const OG_IMAGE_ALT = `The ${BRAND_NAME} homepage: a wok of vegetables above the headline "Chinese cooking, finally made clear."`

type ShareMetaEntry = { property?: string; name?: string; content: string }

interface ShareMetaInput {
  title: string
  description: string
  /** Canonical trailing-slash path on the primary domain. Omit for dynamic routes. */
  path?: string
  type?: 'website' | 'article'
}

/**
 * Open Graph + X card metadata. Use absolute URLs because crawlers do not
 * resolve relative image paths, and keep one preview image for the whole site.
 */
export function shareMeta(input: ShareMetaInput): ShareMetaEntry[] {
  const { title, description, path, type = 'website' } = input
  const url = path ? `${SITE_ORIGIN}${path}` : undefined

  return [
    { property: 'og:site_name', content: BRAND_NAME },
    { property: 'og:locale', content: 'en_US' },
    { property: 'og:type', content: type },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    ...(url ? [{ property: 'og:url', content: url }] : []),
    { property: 'og:image', content: OG_IMAGE_URL },
    { property: 'og:image:secure_url', content: OG_IMAGE_URL },
    { property: 'og:image:type', content: 'image/png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: OG_IMAGE_ALT },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:site', content: '@will_i_am_51' },
    { name: 'twitter:creator', content: '@will_i_am_51' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: OG_IMAGE_URL },
    { name: 'twitter:image:alt', content: OG_IMAGE_ALT },
  ]
}
