import { createFileRoute } from '@tanstack/react-router'
import { CookPage } from '../school/CookPage'
import { staticPageHead } from '../school/pageMeta'

export const Route = createFileRoute('/cook/')({
  head: () => staticPageHead('/cook/'),
  component: CookPage,
})
