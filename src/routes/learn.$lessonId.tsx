import { createFileRoute } from '@tanstack/react-router'
import { LessonPage } from '../school/LessonPage'
import { shareMeta } from '../school/share'

const title = 'A short lesson · Wokwise'
const description =
  'A short English-language lesson in Chinese home cooking with practical cues, a quick check and a dish to practise.'

export const Route = createFileRoute('/learn/$lessonId')({
  head: () => ({
    meta: [{ title }, { name: 'description', content: description }, ...shareMeta({ title, description })],
  }),
  component: LessonRoute,
})

function LessonRoute() {
  const { lessonId } = Route.useParams()
  return <LessonPage lessonId={lessonId} />
}
