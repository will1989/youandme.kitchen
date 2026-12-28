import { Link } from '@tanstack/react-router'
import { PageEyebrow } from './components'
import { RECIPE_MAP } from './data'
import { ArrowRightIcon, SparkIcon } from './icons'
import type { KitchenQuickGuide } from './types'

export function LessonQuickGuide({ guide }: { guide: KitchenQuickGuide }) {
  const recipes = guide.practiceRecipeIds
    .map((id) => RECIPE_MAP.get(id))
    .filter((recipe) => recipe !== undefined)

  return (
    <section className="quick-guide" id="lesson-quick-answer" aria-labelledby="lesson-quick-title">
      <div className="quick-guide-intro">
        <PageEyebrow>The quick answer</PageEyebrow>
        <h2 id="lesson-quick-title">{guide.question}</h2>
        <p className="quick-guide-lead">{guide.answer}</p>
      </div>

      <ul className="quick-guide-cues" aria-label="Three cues for wok heat">
        {guide.cues.map((cue, index) => (
          <li className="quick-cue" key={cue.label}>
            <span className="quick-cue-label">
              <span className="quick-cue-no" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              {cue.label}
            </span>
            <p className="quick-cue-means">{cue.means}</p>
            <p className="quick-cue-next">{cue.next}</p>
          </li>
        ))}
      </ul>

      <div className="quick-guide-rescues">
        {guide.rescues.map((rescue, index) => (
          <div className={`quick-rescue quick-rescue--${index === 0 ? 'hot' : 'cool'}`} key={rescue.label}>
            <span className="quick-rescue-label">{rescue.label}</span>
            <p>
              {rescue.means} <strong>{rescue.next}</strong>
            </p>
          </div>
        ))}
      </div>

      <p className="quick-guide-safety">
        <SparkIcon size={15} />
        <span>{guide.safety}</span>
      </p>

      {recipes.length > 0 ? (
        <nav className="quick-guide-practice" aria-label="Recipes to practise wok heat">
          <span className="quick-guide-practice-label">Try these cues with</span>
          <div className="quick-guide-practice-links">
            {recipes.map((recipe) => (
              <Link
                to="/cook/$recipeId"
                params={{ recipeId: recipe.id }}
                className="quick-guide-practice-link"
                key={recipe.id}
              >
                {recipe.name}
                <ArrowRightIcon size={15} />
              </Link>
            ))}
          </div>
        </nav>
      ) : null}

      <a
        className="quick-guide-sheet"
        href={`${import.meta.env.BASE_URL}guides/wok-heat-cheat-sheet.png`}
        target="_blank"
        rel="noreferrer"
      >
        Open the one-page heat cheat sheet <ArrowRightIcon size={14} />
      </a>
    </section>
  )
}
