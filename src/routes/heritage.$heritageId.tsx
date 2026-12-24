import { createFileRoute } from '@tanstack/react-router'
import { HeritageRecipePage } from '../school/HeritageRecipePage'
import { heritageHead } from '../school/pageMeta'

export const Route = createFileRoute('/heritage/$heritageId')({
  head: ({ params }) => heritageHead(params.heritageId),
  component: HeritageRoute,
})

function HeritageRoute() {
  const { heritageId } = Route.useParams()
  return <HeritageRecipePage heritageId={heritageId} />
}
