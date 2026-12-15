import { Link } from '@tanstack/react-router'
import { CompletedMark, PageEyebrow, ProgressBar } from './components'
import { LESSONS, RECIPE_MAP } from './data'
import { ArrowRightIcon, ClockIcon, SparkIcon } from './icons'
import { nextLesson } from './logic'
import { useProgress } from './store'

export function LearnPage() {
  const { completedLessonIds } = useProgress()
  const completed = new Set(completedLessonIds)
  const upNext = nextLesson(LESSONS, completedLessonIds)
  const totalMinutes = LESSONS.reduce((sum, lesson) => sum + lesson.minutes, 0)

  return (
    <main id="main" className="page learn-page">
      <section className="page-hero learn-hero">
        <div className="wrap learn-hero-grid">
          <div>
            <PageEyebrow>The little course</PageEyebrow>
            <h1>
              Learn the moves.
              <br />
              <em>Then make dinner.</em>
            </h1>
            <p className="page-lead">
              Six short lessons on the things that make Chinese home cooking work: how to set up, read
              the heat, wake up aromatics, choose a soy sauce, keep a stir-fry sizzling and taste like
              a cook. Each ends with a quick check and a dish to practise—answer the check correctly
              to mark the lesson complete and add it to your progress.
            </p>
          </div>
          <aside className="course-summary" aria-label="Course progress">
            <span className="course-summary-kicker">Your progress</span>
            <span className="course-summary-big">
              {completedLessonIds.length}
              <small> / {LESSONS.length} lessons</small>
            </span>
            <ProgressBar value={completedLessonIds.length} max={LESSONS.length} label="Lessons completed" />
            <div className="course-summary-meta">
              <span>
                <ClockIcon size={16} /> About {totalMinutes} minutes of reading
              </span>
              <span>
                <SparkIcon size={15} /> {upNext ? 'Next: ' + upNext.title : 'Course complete'}
              </span>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section--flush-top learn-list-section" aria-label="Lessons">
        <div className="wrap">
          <ol className="lesson-list">
            {LESSONS.map((lesson) => {
              const done = completed.has(lesson.id)
              const isNext = upNext?.id === lesson.id
              const practice = RECIPE_MAP.get(lesson.practiceRecipeId)
              return (
                <li key={lesson.id}>
                  <Link
                    to="/learn/$lessonId"
                    params={{ lessonId: lesson.id }}
                    className={`lesson-row${done ? ' is-done' : ''}${isNext ? ' is-next' : ''}`}
                  >
                    <span className="lesson-row-no">{String(lesson.order).padStart(2, '0')}</span>
                    <span className="lesson-row-main">
                      <span className="lesson-row-top">
                        <span className="lesson-row-kicker">{lesson.kicker}</span>
                        {done ? <CompletedMark>Done</CompletedMark> : null}
                        {isNext ? <span className="next-pill">Up next</span> : null}
                      </span>
                      <span className="lesson-row-title">{lesson.title}</span>
                      <span className="lesson-row-idea">
                        <SparkIcon size={14} /> {lesson.bigIdea}
                      </span>
                      {practice ? (
                        <span className="lesson-row-practice">
                          Practice dish: {practice.emoji} {practice.name}
                        </span>
                      ) : null}
                    </span>
                    <span className="lesson-row-side">
                      <span className="lesson-minutes">{lesson.minutes} min</span>
                      <span className="lesson-row-arrow" aria-hidden="true">
                        <ArrowRightIcon size={19} />
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
          <p className="learn-footnote">
            Lessons are self-paced and always open. Your progress is stored only in this browser.
          </p>
        </div>
      </section>
    </main>
  )
}
