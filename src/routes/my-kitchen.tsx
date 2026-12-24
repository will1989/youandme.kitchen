import { createFileRoute } from '@tanstack/react-router'
import { MyKitchenPage } from '../school/MyKitchenPage'
import { staticPageHead } from '../school/pageMeta'

export const Route = createFileRoute('/my-kitchen')({
  head: () => staticPageHead('/my-kitchen/'),
  component: MyKitchenPage,
})
