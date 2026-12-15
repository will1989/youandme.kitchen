import { createFileRoute } from '@tanstack/react-router'
import { HeritageRecipePage } from '../school/HeritageRecipePage'
import { shareMeta } from '../school/share'

const title = 'Food as care · Wokwise'
const description =
  'A story, an everyday recipe and honest context from the Wokwise food-as-care collection. Heritage, not a prescription.'

export const Route = createFileRoute('/heritage/$heritageId')({
  head: () => ({
    meta: [{ title }, { name: 'description', content: description }, ...shareMeta({ title, description })],
  }),
  component: HeritageRoute,
})

function HeritageRoute() {
  const { heritageId } = Route.useParams()
  return <HeritageRecipePage heritageId={heritageId} />
}
