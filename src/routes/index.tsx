import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '../school/HomePage'
import { LESSONS, RECIPES } from '../school/data'
import { shareMeta } from '../school/share'

const title = 'Wokwise — Chinese cooking, finally made clear.'
const description =
  `Learn the small techniques behind Chinese home cooking. ${LESSONS.length} short lessons, ${RECIPES.length} everyday dishes and a practical pantry guide. English-first, free of accounts, and saved only on your device.`

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      ...shareMeta({ title, description, path: '/' }),
    ],
  }),
  component: HomePage,
})
