import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '../school/HomePage'
import { staticPageHead } from '../school/pageMeta'

export const Route = createFileRoute('/')({
  head: () => staticPageHead('/'),
  component: HomePage,
})
