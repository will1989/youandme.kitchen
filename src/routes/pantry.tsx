import { createFileRoute } from '@tanstack/react-router'
import { PantryPage } from '../school/PantryPage'

export const Route = createFileRoute('/pantry')({
  head: () => ({
    meta: [
      { title: 'Pantry & techniques · Wokwise' },
      {
        name: 'description',
        content:
          'A practical guide to fifteen Chinese pantry staples and eleven kitchen techniques, with pronunciation, swaps and the cues to look for.',
      },
    ],
  }),
  component: PantryPage,
})
