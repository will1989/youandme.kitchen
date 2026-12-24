import { createFileRoute } from '@tanstack/react-router'
import { LessonPage } from '../school/LessonPage'
import { lessonHead } from '../school/pageMeta'

export const Route = createFileRoute('/learn/$lessonId')({
  head: ({ params }) => lessonHead(params.lessonId),
  component: LessonRoute,
})

function LessonRoute() {
  const { lessonId } = Route.useParams()
  return <LessonPage lessonId={lessonId} />
}
