import { BRAND_NAME } from './brand'

export const FEEDBACK_EMAIL = 'zfw1989@gmail.com'
export const GITHUB_REPO_URL = 'https://github.com/will1989/youandme.kitchen'
export const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues`

export const FEEDBACK_TEMPLATES = {
  bug: 'bug-report.yml',
  recipe: 'recipe-feedback.yml',
  idea: 'content-suggestion.yml',
} as const

export type FeedbackTemplate = (typeof FEEDBACK_TEMPLATES)[keyof typeof FEEDBACK_TEMPLATES]

/** Opens the GitHub issue form with its template already chosen. */
export function githubIssueUrl(template: FeedbackTemplate, title?: string): string {
  const params = new URLSearchParams({ template })
  if (title) params.set('title', title)
  return `${GITHUB_REPO_URL}/issues/new?${params.toString()}`
}

export function recipeIssueUrl(recipeName: string): string {
  return githubIssueUrl(FEEDBACK_TEMPLATES.recipe, `[Recipe] ${recipeName}`)
}

/**
 * A no-account route for feedback. The draft includes enough context to make
 * replying useful without asking the visitor to fill in a form.
 */
export function emailFeedbackUrl(options: { recipeName?: string; path?: string } = {}): string {
  const { recipeName, path } = options
  const subject = recipeName ? `${BRAND_NAME} recipe note: ${recipeName}` : `${BRAND_NAME} feedback`
  const context = [
    recipeName ? `Recipe: ${recipeName}` : '',
    path ? `Page: https://youandme.pub${path}` : '',
  ].filter(Boolean)
  const body = [
    'Hi Will,',
    '',
    'A little feedback:',
    '',
    '',
    '---',
    ...context,
    `Sent from ${BRAND_NAME}`,
  ].join('\r\n')
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
