import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '../school/HomePage'

const title = 'Wokwise — Chinese cooking, finally made clear.'
const description =
  'Learn the small techniques behind Chinese home cooking. Six short lessons, sixteen everyday dishes and a practical pantry guide. English-first, free of accounts, and saved only on your device.'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: HomePage,
})
