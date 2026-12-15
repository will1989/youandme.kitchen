import { createFileRoute } from '@tanstack/react-router'
import { MyKitchenPage } from '../school/MyKitchenPage'
import { shareMeta } from '../school/share'

const title = 'My kitchen · Wokwise'
const description =
  'Your Wokwise progress: completed lessons, dishes you have cooked, dishes saved for later and techniques you have practised.'

export const Route = createFileRoute('/my-kitchen')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      ...shareMeta({ title, description, path: '/my-kitchen/' }),
    ],
  }),
  component: MyKitchenPage,
})
