import { createFileRoute } from '@tanstack/react-router'
import { RecipePage } from '../fridge/RecipePage'

export const Route = createFileRoute('/recipe/$recipeId')({
  head: () => ({
    meta: [{ title: '菜谱做法 · 冰箱清道夫' }],
  }),
  component: RecipeRoute,
})

function RecipeRoute() {
  const { recipeId } = Route.useParams()
  return <RecipePage recipeId={recipeId} />
}
