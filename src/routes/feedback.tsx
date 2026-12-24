import { createFileRoute } from '@tanstack/react-router'
import { FeedbackPage } from '../school/FeedbackPage'
import { staticPageHead } from '../school/pageMeta'

export const Route = createFileRoute('/feedback')({
  head: () => staticPageHead('/feedback/'),
  component: FeedbackPage,
})
