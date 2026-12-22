const RECIPE_ORIGIN = 'https://youandme.pub'

/** Canonical recipe URL plus the per-platform campaign source used in post copy. */
export function trackedRecipeUrl(recipe, source) {
  if (source !== 'x' && source !== 'tiktok') throw new Error(`Unsupported social source: ${source}`)
  return `${RECIPE_ORIGIN}/cook/${recipe}/?utm_source=${source}`
}

/** X replaces each link with a t.co URL, which weighs a flat 23 characters. */
export function xCharacterCount(text) {
  const urls = text.match(/https?:\/\/[^\s]+/g) ?? []
  return text.replace(/https?:\/\/[^\s]+/g, '').length + urls.length * 23
}
