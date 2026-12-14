import { createFileRoute } from '@tanstack/react-router'
import { RecipePage } from '../school/RecipePage'

export const Route = createFileRoute('/cook/$recipeId')({
  head: () => ({
    meta: [{ title: 'A recipe to cook · Wokwise' }],
  }),
  component: RecipeRoute,
})

function RecipeRoute() {
  const { recipeId } = Route.useParams()
  return <RecipePage recipeId={recipeId} />
}
