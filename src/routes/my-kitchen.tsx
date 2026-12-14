import { createFileRoute } from '@tanstack/react-router'
import { MyKitchenPage } from '../school/MyKitchenPage'

export const Route = createFileRoute('/my-kitchen')({
  head: () => ({
    meta: [
      { title: 'My kitchen · Wokwise' },
      {
        name: 'description',
        content:
          'Your Wokwise progress: completed lessons, dishes you have cooked, dishes saved for later and techniques you have practised.',
      },
    ],
  }),
  component: MyKitchenPage,
})
