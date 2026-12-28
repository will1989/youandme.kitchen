import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { BackLink, CompletedMark, PageEyebrow } from './components'
import { LESSONS, LESSON_MAP, RECIPE_MAP } from './data'
import { LessonQuickGuide } from './LessonQuickGuide'
import { ArrowRightIcon, CheckIcon, SparkIcon, UtensilsIcon } from './icons'
import { completeLesson, useProgress } from './store'
import type { Lesson } from './types'

export function LessonPage({ lessonId }: { lessonId: string }) {
  const lesson = LESSON_MAP.get(lessonId)
  if (!lesson) {
    return (
      <main id="main" className="page missing-page">
        <div className="wrap">
          <div className="missing-card">
            <span className="missing-art" aria-hidden="true">
              📖
            </span>
            <p className="eyebrow">Lesson not found</p>
            <h1>That page isn&apos;t in the lesson plan.</h1>
            <p>It may have moved, or the link has a typo. The six lessons are all waiting in the course overview.</p>
            <Link to="/learn" className="btn btn--primary">
              See all lessons <ArrowRightIcon size={18} />
            </Link>
          </div>
        </div>
      </main>
    )
  }
  return <LessonContent key={lesson.id} lesson={lesson} />
}

function LessonContent({ lesson }: { lesson: Lesson }) {
  const { completedLessonIds } = useProgress()
  const done = completedLessonIds.includes(lesson.id)
  const [selected, setSelected] = useState<number | null>(null)
  const [result, setResult] = useState<'wrong' | 'correct' | null>(null)
  const firstOptionRef = useRef<HTMLInputElement>(null)
  const shouldRefocusOptions = useRef(false)
  const practice = RECIPE_MAP.get(lesson.practiceRecipeId)
  const next = LESSONS.find((item) => item.order === lesson.order + 1)
  const lessonNumber = String(lesson.order).padStart(2, '0')

  useEffect(() => {
    if (!shouldRefocusOptions.current || result !== null || selected !== null) return
    shouldRefocusOptions.current = false
    firstOptionRef.current?.focus()
  }, [result, selected])

  function chooseOption(index: number) {
    if (result === 'correct') return
    setSelected(index)
    setResult(null)
  }

  function tryAgain() {
    shouldRefocusOptions.current = true
    setSelected(null)
    setResult(null)
  }

  function checkAnswer() {
    if (selected === null) return
    if (selected === lesson.quiz.answer) {
      setResult('correct')
      completeLesson(lesson.id)
    } else {
      setResult('wrong')
    }
  }

  return (
    <main id="main" className="page lesson-page">
      <div className="wrap lesson-topbar">
        <BackLink to="/learn">All lessons</BackLink>
        <span className="lesson-topbar-count">
          Lesson {lessonNumber} of {LESSONS.length}
        </span>
      </div>

      <header className="wrap lesson-hero">
        <div className="lesson-hero-copy">
          <PageEyebrow>
            Lesson {lessonNumber} <span className="eyebrow-dot">·</span> {lesson.minutes} min read
          </PageEyebrow>
          <h1>{lesson.title}</h1>
          <p className="lesson-kicker">{lesson.kicker}</p>
          <div className="big-idea">
            <span className="big-idea-label">The big idea</span>
            <strong>{lesson.bigIdea}</strong>
          </div>
          <p className="page-lead">{lesson.intro}</p>
          {done ? (
            <div className="lesson-done-banner">
              <CompletedMark>Lesson complete</CompletedMark>
              <span>Nice work. You can retake the question as often as you like.</span>
            </div>
          ) : null}
          {lesson.quickGuide ? <LessonQuickGuide guide={lesson.quickGuide} /> : null}
        </div>
        <aside className="lesson-aside" aria-label="Lesson contents">
          <div className="lesson-aside-card">
            <span className="aside-kicker">In this lesson</span>
            {lesson.quickGuide ? (
              <a className="aside-quick-link" href="#lesson-quick-answer">
                The quick answer <span aria-hidden="true">↓</span>
              </a>
            ) : null}
            <ol className="lesson-toc">
              {lesson.sections.map((section, index) => (
                <li key={section.title}>
                  <a href={`#lesson-${index + 1}`}>{section.title}</a>
                </li>
              ))}
              <li>
                <a href="#lesson-rule">The rule to remember</a>
              </li>
              <li>
                <a href="#lesson-quiz">One quick question</a>
              </li>
              <li>
                <a href="#lesson-practice">Your practice dish</a>
              </li>
            </ol>
            <div className="aside-note">
              <SparkIcon size={16} />
              <span>Read once for the idea, then again with a chopping board in front of you.</span>
            </div>
          </div>
        </aside>
      </header>

      <article className="wrap lesson-layout">
        <div className="lesson-content">
          {lesson.sections.map((section, index) => (
            <section className="lesson-section" key={section.title} id={`lesson-${index + 1}`}>
              <span className="lesson-section-no" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
              {section.cue ? (
                <div className="lesson-cue">
                  <SparkIcon size={17} />
                  <p>
                    <strong>The cue</strong> {section.cue}
                  </p>
                </div>
              ) : null}
              {section.list ? (
                <ul className="lesson-list-points">
                  {section.list.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <section className="rule-box" id="lesson-rule" aria-label="The rule to remember">
            <div className="rule-col rule-col--do">
              <span className="rule-label">
                <CheckIcon size={16} /> Do this
              </span>
              <p>{lesson.rule.do}</p>
            </div>
            <div className="rule-col rule-col--dont">
              <span className="rule-label">Leave this out</span>
              <p>{lesson.rule.dont}</p>
            </div>
          </section>

          <section className="quiz-card" id="lesson-quiz" aria-labelledby="quiz-title">
            <PageEyebrow>Check yourself</PageEyebrow>
            <h2 id="quiz-title">One quick question</h2>
            <fieldset className="quiz-fieldset">
              <legend>{lesson.quiz.question}</legend>
              <div className="quiz-options">
                {lesson.quiz.options.map((option, index) => {
                  const optionClass = selected === index ? ' is-selected' : ''
                  const correctClass = result === 'correct' && index === lesson.quiz.answer ? ' is-correct' : ''
                  const wrongClass = result === 'wrong' && selected === index ? ' is-wrong' : ''
                  return (
                    <label className={`quiz-option${optionClass}${correctClass}${wrongClass}`} key={option}>
                      <input
                        ref={index === 0 ? firstOptionRef : undefined}
                        type="radio"
                        name="lesson-quiz"
                        value={index}
                        checked={selected === index}
                        disabled={result === 'correct'}
                        onChange={() => chooseOption(index)}
                      />
                      <span className="quiz-letter" aria-hidden="true">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="quiz-option-text">{option}</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
            <div className="quiz-actions">
              {result === 'correct' ? (
                <button type="button" className="btn btn--quiet" onClick={tryAgain}>
                  Try again
                </button>
              ) : (
                <button type="button" className="btn btn--primary" disabled={selected === null} onClick={checkAnswer}>
                  Check answer
                </button>
              )}
              {result === 'wrong' ? (
                <span className="quiz-try-again" role="status">
                  Not quite—try another option.
                </span>
              ) : null}
            </div>
            {result === 'correct' ? (
              <div className="quiz-feedback" role="status">
                <span className="quiz-feedback-icon">
                  <CheckIcon size={20} />
                </span>
                <div>
                  <strong>Exactly right. Lesson marked complete.</strong>
                  <p>{lesson.quiz.explain}</p>
                </div>
              </div>
            ) : null}
          </section>

          <section className="lesson-practice" id="lesson-practice" aria-labelledby="practice-title">
            <div className="lesson-practice-copy">
              <PageEyebrow>Now put it to work</PageEyebrow>
              <h2 id="practice-title">Your practice dish</h2>
              <p>
                {practice
                  ? `You have just learnt the idea behind this dish. Take it to the stove—the step-by-step cook-along will guide you.`
                  : 'Head to the cookbook and pick a dish to practise.'}
              </p>
            </div>
            {practice ? (
              <Link to="/cook/$recipeId" params={{ recipeId: practice.id }} className="practice-card tone-tomato">
                <span className="practice-card-emoji" aria-hidden="true">
                  {practice.emoji}
                </span>
                <span className="practice-card-text">
                  <span className="practice-card-kicker">
                    <UtensilsIcon size={14} /> Cook along
                  </span>
                  <strong>{practice.name}</strong>
                  <span className="practice-card-meta">
                    {practice.chinese} · {practice.pinyin} · {practice.time} min
                  </span>
                </span>
                <span className="practice-card-arrow" aria-hidden="true">
                  <ArrowRightIcon size={20} />
                </span>
              </Link>
            ) : null}
          </section>

          <nav className="lesson-next-row" aria-label="Lesson navigation">
            {next ? (
              <Link to="/learn/$lessonId" params={{ lessonId: next.id }} className="btn btn--quiet">
                Next lesson: {next.title} <ArrowRightIcon size={18} />
              </Link>
            ) : (
              <Link to="/cook" className="btn btn--quiet">
                Explore the cookbook <ArrowRightIcon size={18} />
              </Link>
            )}
            <Link to="/learn" className="text-link">
              Back to all lessons
            </Link>
          </nav>
        </div>
      </article>
    </main>
  )
}
