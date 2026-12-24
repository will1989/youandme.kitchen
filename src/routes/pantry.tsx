import { createFileRoute } from '@tanstack/react-router'
import { PantryPage } from '../school/PantryPage'
import { staticPageHead } from '../school/pageMeta'

export const Route = createFileRoute('/pantry')({
  head: () => staticPageHead('/pantry/'),
  component: PantryPage,
})
