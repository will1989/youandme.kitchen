import { createFileRoute } from '@tanstack/react-router'
import { RecipePage } from '../school/RecipePage'
import { recipeHead } from '../school/pageMeta'

export const Route = createFileRoute('/cook/$recipeId')({
  head: ({ params }) => recipeHead(params.recipeId),
  component: RecipeRoute,
})

function RecipeRoute() {
  const { recipeId } = Route.useParams()
  return <RecipePage recipeId={recipeId} />
}
