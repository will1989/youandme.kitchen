import { createFileRoute } from '@tanstack/react-router'
import { RecipePage } from '../school/RecipePage'
import { shareMeta } from '../school/share'

const title = 'A recipe to cook · Wokwise'
const description =
  'A step-by-step Chinese home cooking recipe with prep notes, doneness cues and a cook-along mode.'

export const Route = createFileRoute('/cook/$recipeId')({
  head: () => ({
    meta: [{ title }, { name: 'description', content: description }, ...shareMeta({ title, description })],
  }),
  component: RecipeRoute,
})

function RecipeRoute() {
  const { recipeId } = Route.useParams()
  return <RecipePage recipeId={recipeId} />
}
