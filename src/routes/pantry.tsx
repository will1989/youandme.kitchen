import { createFileRoute } from '@tanstack/react-router'
import { PantryPage } from '../school/PantryPage'
import { shareMeta } from '../school/share'

const title = 'Pantry & techniques · Wokwise'
const description =
  'A practical guide to fifteen Chinese pantry staples and eleven kitchen techniques, with pronunciation, swaps and the cues to look for.'

export const Route = createFileRoute('/pantry')({
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      ...shareMeta({ title, description, path: '/pantry/' }),
    ],
  }),
  component: PantryPage,
})
