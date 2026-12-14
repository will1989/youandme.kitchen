import { createFileRoute } from '@tanstack/react-router'
import { LessonPage } from '../school/LessonPage'

export const Route = createFileRoute('/learn/$lessonId')({
  head: () => ({
    meta: [{ title: 'A short lesson · Wokwise' }],
  }),
  component: LessonRoute,
})

function LessonRoute() {
  const { lessonId } = Route.useParams()
  return <LessonPage lessonId={lessonId} />
}
