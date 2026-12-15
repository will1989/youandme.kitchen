import { createFileRoute } from '@tanstack/react-router'
import { CookPage } from '../school/CookPage'
import { shareMeta } from '../school/share'

const title = 'The cookbook · Wokwise'
const description =
  'Sixteen tested everyday Chinese dishes to cook at home. Search by dish, ingredient or technique, then cook along one clear step at a time.'

export const Route = createFileRoute('/cook/')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      ...shareMeta({ title, description, path: '/cook/' }),
    ],
  }),
  component: CookPage,
})
