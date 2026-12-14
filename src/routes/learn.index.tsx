import { createFileRoute } from '@tanstack/react-router'
import { LearnPage } from '../school/LearnPage'

export const Route = createFileRoute('/learn/')({
  head: () => ({
    meta: [
      { title: 'The little course · Wokwise' },
      {
        name: 'description',
        content:
          'Six short, practical lessons in the moves behind Chinese home cooking: preparation, heat, aromatics, soy sauce, stir-fry rhythm and balance.',
      },
    ],
  }),
  component: LearnPage,
})
