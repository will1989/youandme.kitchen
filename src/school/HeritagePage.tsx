import { Link } from '@tanstack/react-router'
import { PageEyebrow } from './components'
import {
  HERITAGE_CONCEPTS,
  HERITAGE_PRINCIPLES,
  HERITAGE_RECIPES,
  HERITAGE_SOURCES,
} from './heritage'
import type { HeritageRecipe } from './heritage'
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ClockIcon,
  LeafIcon,
  SparkIcon,
  UtensilsIcon,
} from './icons'

function HeritageCard({ recipe }: { recipe: HeritageRecipe }) {
  return (
    <article className={`dish-card dish-card--care tone-${recipe.tone}`}>
      <div className="dish-art">
        <span className="dish-art-shape dish-art-shape--one" aria-hidden="true" />
        <span className="dish-art-shape dish-art-shape--two" aria-hidden="true" />
        <span className="dish-emoji" aria-hidden="true">
          {recipe.emoji}
        </span>
        <span className="dish-art-label">{recipe.category}</span>
        <span className="care-art-seal" aria-hidden="true">
          食养
        </span>
      </div>
      <div className="dish-body">
        <p className="dish-kicker">
          <span className="dish-chinese" lang="zh-Hans">
            {recipe.chinese}
          </span>
          <span className="dish-pinyin">{recipe.pinyin}</span>
        </p>
        <h3 className="dish-name">
          <Link to="/heritage/$heritageId" params={{ heritageId: recipe.id }}>
            {recipe.name}
          </Link>
        </h3>
        <p className="dish-desc">{recipe.description}</p>
        <div className="dish-meta">
          <span>
            <ClockIcon size={16} /> {recipe.time} min
          </span>
          <span>
            <UtensilsIcon size={16} /> {recipe.diet}
          </span>
        </div>
        <div className="dish-footer">
          <span>{recipe.ingredients.length} ingredients</span>
          <Link
            to="/heritage/$heritageId"
            params={{ heritageId: recipe.id }}
            className="dish-link"
            aria-label={`Read the story: ${recipe.name}`}
          >
            Read the story <ArrowRightIcon size={16} />
          </Link>
        </div>
      </div>
    </article>
  )
}

export function HeritagePage() {
  return (
    <main id="main" className="page heritage-page">
      <section className="page-hero care-hero">
        <div className="wrap care-hero-grid">
          <div className="care-hero-copy">
            <PageEyebrow>The Heritage Kitchen</PageEyebrow>
            <h1>
              Food as <em>care.</em>
            </h1>
            <p className="page-lead">
              In Chinese homes, care is often served in a bowl. A warm congee for an early start. A
              sweet soup left to cool for a summer afternoon. A spoonful of something toasty, made
              because someone you love is at the table.
            </p>
            <p className="care-hero-note">
              This small collection follows that tradition of <span lang="zh-Hans">食养</span>{' '}
              <em>shíyǎng</em>—eating with care. It is a look at ordinary foods and the meanings
              families give them, not a guide to treating illness.
            </p>
            <div className="care-hero-actions">
              <a className="btn btn--primary" href="#collection">
                Meet the eight bowls <ArrowRightIcon size={17} />
              </a>
              <a className="btn btn--quiet" href="#principles">
                How to use this collection
              </a>
            </div>
          </div>
          <aside className="care-hero-aside" aria-label="What shiyang means here">
            <span className="care-hero-stamp" aria-hidden="true">
              食养
            </span>
            <p className="care-hero-pinyin">
              <span lang="zh-Hans">食养</span> shíyǎng
            </p>
            <p className="care-hero-definition">
              Eating with care—a traditional way of paying attention to the season, the table and
              the person in front of you.
            </p>
            <span className="care-hero-motto">Food, not a prescription.</span>
          </aside>
        </div>
      </section>

      <section className="section section--flush-top care-notice-section" aria-labelledby="care-notice-title">
        <div className="wrap">
          <div className="care-notice">
            <span className="care-notice-mark" aria-hidden="true">
              <LeafIcon size={26} />
            </span>
            <div>
              <PageEyebrow>Before you read on</PageEyebrow>
              <h2 id="care-notice-title">Food, not a prescription.</h2>
              <p>
                These are cultural stories and everyday recipes, not medical advice. They do not
                diagnose, treat or prevent any condition. Enjoy them as you would any home-cooked
                meal—and check the individual notes, especially if you are pregnant or breastfeeding,
                take medicines, live with a health condition or are cooking for young children.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="collection" className="section section--cream care-collection" aria-labelledby="care-collection-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <PageEyebrow>The collection · 8 recipes</PageEyebrow>
              <h2 id="care-collection-title">
                Eight bowls, <em>one way of caring.</em>
              </h2>
              <p className="section-lead">
                Familiar ingredients, patient cooking and a story at each table. Every recipe is
                written for an ordinary kitchen and includes the honest context you need before you
                begin.
              </p>
            </div>
          </div>
          <div className="dish-grid care-dish-grid">
            {HERITAGE_RECIPES.map((recipe) => (
              <HeritageCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </div>
      </section>

      <section id="concepts" className="section care-concepts" aria-labelledby="care-concepts-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <PageEyebrow>Words at the table</PageEyebrow>
              <h2 id="care-concepts-title">
                Four ideas that travel <em>with the food.</em>
              </h2>
              <p className="section-lead">
                You will meet these words often in Chinese food culture. They are useful lenses for
                paying attention to how you eat—not measurements, diagnoses or promises.
              </p>
            </div>
          </div>
          <div className="care-concept-grid">
            {HERITAGE_CONCEPTS.map((concept, index) => (
              <article key={concept.term} className="care-concept-card">
                <span className="care-concept-no" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="care-concept-zh" lang="zh-Hans">
                  {concept.chinese} <span>{concept.pinyin}</span>
                </p>
                <h3>{concept.term}</h3>
                <p className="care-concept-gloss">{concept.gloss}</p>
                <p>{concept.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="principles" className="section section--cream care-principles" aria-labelledby="care-principles-title">
        <div className="wrap">
          <div className="care-principles-layout">
            <div className="care-principles-copy">
              <PageEyebrow>How to use this collection</PageEyebrow>
              <h2 id="care-principles-title">
                Curiosity first. <em>Care always.</em>
              </h2>
              <p className="section-lead">
                Food can hold memory, comfort and identity. It can also carry risks. These five
                guides help you enjoy the stories without mistaking them for treatment.
              </p>
              <p className="care-principles-note">
                <SparkIcon size={15} /> None of the recipes here has been endorsed by a medical
                body or by UNESCO. Wokwise is an independent learning project.
              </p>
            </div>
            <ol className="care-principle-list">
              {HERITAGE_PRINCIPLES.map((principle, index) => (
                <li key={principle.title}>
                  <span className="care-principle-no" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3>{principle.title}</h3>
                    <p>{principle.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section care-sources" aria-labelledby="care-sources-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <PageEyebrow>Where we looked</PageEyebrow>
              <h2 id="care-sources-title">
                Read a little <em>further.</em>
              </h2>
              <p className="section-lead">
                Primary sources for ingredient status and food safety, plus the heritage listing
                that inspired this collection. They inform the context; they do not endorse
                Wokwise or confirm medical benefits.
              </p>
            </div>
          </div>
          <div className="care-source-grid">
            {HERITAGE_SOURCES.map((source) => (
              <a
                key={source.href}
                className="care-source-card"
                href={source.href}
                target="_blank"
                rel="noreferrer"
              >
                <span className="care-source-publisher">{source.publisher}</span>
                <strong>{source.title}</strong>
                <span className="care-source-note">{source.note}</span>
                <span className="care-source-link">
                  Open source <ArrowUpRightIcon size={15} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
