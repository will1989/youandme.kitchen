import { createFileRoute } from '@tanstack/react-router'
import { LearnPage } from '../school/LearnPage'
import { staticPageHead } from '../school/pageMeta'

export const Route = createFileRoute('/learn/')({
  head: () => staticPageHead('/learn/'),
  component: LearnPage,
})
