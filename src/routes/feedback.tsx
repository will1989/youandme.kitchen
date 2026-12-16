import { createFileRoute } from '@tanstack/react-router'
import { FeedbackPage } from '../school/FeedbackPage'
import { shareMeta } from '../school/share'

const title = 'Feedback & issues · Wokwise'
const description =
  'Tell us what worked, what confused you, or what you would like to see next. Open a GitHub issue or send a private email note—no GitHub account needed.'

export const Route = createFileRoute('/feedback')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      ...shareMeta({ title, description, path: '/feedback/' }),
    ],
  }),
  component: FeedbackPage,
})
