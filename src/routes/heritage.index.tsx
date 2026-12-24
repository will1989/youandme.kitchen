import { createFileRoute } from '@tanstack/react-router'
import { HeritagePage } from '../school/HeritagePage'
import { staticPageHead } from '../school/pageMeta'

export const Route = createFileRoute('/heritage/')({
  head: () => staticPageHead('/heritage/'),
  component: HeritagePage,
})
