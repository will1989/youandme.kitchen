import { createFileRoute } from '@tanstack/react-router'
import { LearnPage } from '../school/LearnPage'
import { shareMeta } from '../school/share'

const title = 'The little course · Wokwise'
const description =
  'Six short, practical lessons in the moves behind Chinese home cooking: preparation, heat, aromatics, soy sauce, stir-fry rhythm and balance.'

export const Route = createFileRoute('/learn/')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      ...shareMeta({ title, description, path: '/learn/' }),
    ],
  }),
  component: LearnPage,
})
