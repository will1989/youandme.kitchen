import { Link } from '@tanstack/react-router'
import { PageEyebrow } from './components'
import {
  emailFeedbackUrl,
  FEEDBACK_EMAIL,
  FEEDBACK_TEMPLATES,
  githubIssueUrl,
  GITHUB_ISSUES_URL,
} from './feedback'
import { ArrowRightIcon, ArrowUpRightIcon, LeafIcon, SparkIcon, UtensilsIcon } from './icons'

const ISSUE_OPTIONS = [
  {
    label: 'Report a site problem',
    note: 'Something is broken, confusing, or not working on your device.',
    href: githubIssueUrl(FEEDBACK_TEMPLATES.bug),
  },
  {
    label: 'Give recipe feedback',
    note: 'A step was unclear, a swap did not work, or the dish turned out well.',
    href: githubIssueUrl(FEEDBACK_TEMPLATES.recipe),
  },
  {
    label: 'Share an idea',
    note: 'A lesson, technique, recipe, or story you would like to see next.',
    href: githubIssueUrl(FEEDBACK_TEMPLATES.idea),
  },
]

export function FeedbackPage() {
  const emailHref = emailFeedbackUrl()

  return (
    <main id="main" className="page feedback-page">
      <header className="page-hero feedback-hero">
        <div className="wrap feedback-hero-grid">
          <div>
            <PageEyebrow>Help shape the table</PageEyebrow>
            <h1>
              Tell us what <em>tripped you up.</em>
            </h1>
            <p className="page-lead">
              A step that did not make sense. A swap that was hard to find. A dish that turned
              out better than you expected. Every note helps make You &amp; Me Kitchen clearer for the next
              person at the stove.
            </p>
          </div>
          <aside className="feedback-hero-card">
            <span className="feedback-hero-seal" lang="zh-Hans" aria-hidden="true">
              反馈
            </span>
            <p className="eyebrow">Every note is read</p>
            <p>
              No support ticket maze. Feedback goes straight to the person who builds You &amp; Me Kitchen.
            </p>
            <p className="feedback-hero-sign">— Will, maker of You &amp; Me Kitchen</p>
          </aside>
        </div>
      </header>

      <section className="section feedback-options-section" aria-labelledby="feedback-options-title">
        <div className="wrap">
          <h2 id="feedback-options-title" className="sr-only">
            Ways to send feedback
          </h2>
          <div className="feedback-options">
            <article className="feedback-card feedback-card--github">
              <PageEyebrow>Have a GitHub account?</PageEyebrow>
              <h2>Open an issue.</h2>
              <p>
                Pick the closest option. GitHub will give you a short, guided form—no blank box
                to stare at.
              </p>
              <div className="feedback-issue-links">
                {ISSUE_OPTIONS.map((option) => (
                  <a
                    key={option.href}
                    className="feedback-issue-link"
                    href={option.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      <strong>{option.label}</strong>
                      <span>{option.note}</span>
                    </span>
                    <ArrowUpRightIcon size={17} />
                  </a>
                ))}
              </div>
              <p className="feedback-card-foot">
                Prefer to look around first?{' '}
                <a className="text-link" href={GITHUB_ISSUES_URL} target="_blank" rel="noreferrer">
                  Browse existing issues <ArrowRightIcon size={14} />
                </a>
              </p>
            </article>

            <article className="feedback-card feedback-card--email">
              <PageEyebrow>No account? No problem.</PageEyebrow>
              <h2>Send a private note.</h2>
              <p>
                Email goes straight to Will&apos;s inbox. Tell us which page you were on, what
                you expected, and what happened instead. A screenshot helps if you have one.
              </p>
              <a className="btn btn--primary feedback-email-cta" href={emailHref}>
                <UtensilsIcon size={17} /> Email your feedback
              </a>
              <p className="feedback-email-address">
                <span>Or write to</span>
                <a className="text-link" href={`mailto:${FEEDBACK_EMAIL}`}>
                  {FEEDBACK_EMAIL}
                </a>
              </p>
              <div className="feedback-email-note">
                <SparkIcon size={16} />
                <p>
                  The button opens your usual email app with a short draft ready to edit. Nothing
                  is sent until you press send.
                </p>
              </div>
            </article>
          </div>

          <div className="feedback-notes">
            <LeafIcon size={17} />
            <p>
              Please do not include passwords, payment details, or private medical information.
              If something you ate made you unwell, seek qualified medical care first. For a
              recipe safety concern, email is the quickest way to reach us.
            </p>
          </div>

          <section className="feedback-tips" aria-label="What makes a useful feedback note">
            <div className="feedback-tip">
              <span>01 · Where you were</span>
              <strong>Name the page or recipe.</strong>
              <p>For example: “Tomato &amp; Egg Stir-Fry” or the cookbook search screen.</p>
            </div>
            <div className="feedback-tip">
              <span>02 · What happened</span>
              <strong>Expected vs. actual.</strong>
              <p>A sentence about what you expected and what you saw makes it easier to reproduce.</p>
            </div>
            <div className="feedback-tip">
              <span>03 · Your setup</span>
              <strong>Phone or computer. Browser if you know it.</strong>
              <p>Optional, but it helps us check layout and interaction problems faster.</p>
            </div>
          </section>

          <p className="feedback-back">
            <Link to="/" className="text-link">
              Back to You &amp; Me Kitchen <ArrowRightIcon size={14} />
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
