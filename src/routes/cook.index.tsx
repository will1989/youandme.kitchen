import { createFileRoute } from '@tanstack/react-router'
import { CookPage } from '../school/CookPage'

export const Route = createFileRoute('/cook/')({
  head: () => ({
    meta: [
      { title: 'The cookbook · Wokwise' },
      {
        name: 'description',
        content:
          'Sixteen tested everyday Chinese dishes to cook at home. Search by dish, ingredient or technique, then cook along one clear step at a time.',
      },
    ],
  }),
  component: CookPage,
})
