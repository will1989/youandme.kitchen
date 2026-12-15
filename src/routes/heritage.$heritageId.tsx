import { createFileRoute } from '@tanstack/react-router'
import { HeritageRecipePage } from '../school/HeritageRecipePage'

export const Route = createFileRoute('/heritage/$heritageId')({
  head: () => ({
    meta: [{ title: 'Food as care · Wokwise' }],
  }),
  component: HeritageRoute,
})

function HeritageRoute() {
  const { heritageId } = Route.useParams()
  return <HeritageRecipePage heritageId={heritageId} />
}
