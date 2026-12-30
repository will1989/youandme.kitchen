/**
 * Pure helpers for the resumable Pinterest pin publisher.
 * No browser or network access here: the rules can be tested directly.
 */

export const PINTEREST_TIME_ZONE = 'Asia/Shanghai'

export function dateKey(date = new Date(), timeZone = PINTEREST_TIME_ZONE) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function isValidDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function addDays(key, count) {
  const date = new Date(`${key}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid date key: ${key}`)
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

/** Return the stable, canonical /pin/<id>/ URL from an anchor href. */
export function normalizePinUrl(href) {
  const match = String(href ?? '').match(/\/pin\/(\d+)(?:\/|\?|$)/)
  return match ? `https://www.pinterest.com/pin/${match[1]}/` : null
}

/** Parse the JSON inside the huashu-chrome query result wrapper. */
export function parseQueryJson(resultText) {
  const wrapped = String(resultText ?? '').trim()
  const match = wrapped.match(/<page-content[^>]*>\s*([\s\S]*?)\s*<\/page-content>/)
  const value = JSON.parse((match ? match[1] : wrapped).trim())
  if (!Array.isArray(value)) throw new Error('Expected a JSON array from the Pinterest query')
  return value
}

/** Pinterest's Chinese UI adds a suffix to the aria-label of a pin link. */
export function pinLabelTitle(label) {
  return String(label ?? '')
    .replace(/\s+Pin\s*图页面\s*$/u, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Find a pin on our board by its exact title. Board pages also link to
 * unrelated/related pins without a label; those rows are ignored.
 */
export function findPinByTitle(rows, title) {
  const wanted = String(title ?? '').trim()
  if (!wanted) return null
  for (const row of rows ?? []) {
    if (!row || pinLabelTitle(row.label) !== wanted) continue
    const url = normalizePinUrl(row.href)
    if (url) return { title: wanted, url }
  }
  return null
}

/**
 * While Pinterest is still hydrating a board it can return a couple of
 * unlabelled related-pin anchors. Those are not board rows: the grid has
 * only loaded once at least one anchor has a real accessible pin title.
 */
export function hasLabeledPinRows(rows) {
  return (rows ?? []).some((row) => Boolean(pinLabelTitle(row?.label)))
}

export function nextUnpublishedPin(queue, state) {
  for (const pin of queue?.pins ?? []) {
    const entry = state?.pins?.[pin.id]
    if (entry?.status === 'published') continue
    return pin
  }
  return null
}

export function actionForToday({ queue, state, today }) {
  if (!isValidDateKey(today)) throw new Error(`Invalid today: ${today}`)
  if (state?.pending) {
    const pin = queue.pins.find((candidate) => candidate.id === state.pending.pinId)
    if (!pin) throw new Error(`Pending pin is not in the queue: ${state.pending.pinId}`)
    return { kind: 'pending', pin, pending: state.pending }
  }
  const pin = nextUnpublishedPin(queue, state)
  if (!pin) return { kind: 'exhausted' }
  if (!isValidDateKey(state.startDate)) throw new Error(`Invalid startDate: ${state.startDate}`)
  if (today < state.startDate) return { kind: 'before-start', pin, startDate: state.startDate }
  if (state.lastCompletedRunDate === today) return { kind: 'done-today', pin }
  if (state.lastCompletedRunDate && state.lastCompletedRunDate > today) {
    return { kind: 'clock-before-last-run', pin, lastCompletedRunDate: state.lastCompletedRunDate }
  }
  return {
    kind: 'publish',
    pin,
    position: queue.pins.findIndex((candidate) => candidate.id === pin.id) + 1,
    total: queue.pins.length,
  }
}

/** Read the approved copy blocks from the human-readable posting pack. */
export function parsePinsMarkdown(markdown) {
  return String(markdown)
    .split(/\n(?=### )/)
    .slice(1)
    .map((block) => {
      const heading = block.split('\n')[0].replace(/^###\s+/, '').trim()
      const field = (name) => {
        const match = block.match(new RegExp(`- \\*\\*${name}:\\*\\* (.+)`))
        if (!match) throw new Error(`Missing ${name} in Pinterest copy block: ${heading}`)
        return match[1].trim()
      }
      const link = field('Link')
      return {
        heading,
        contentId: new URL(link).searchParams.get('utm_content'),
        image: field('Image').match(/\(([^)]+)\)/)?.[1] ?? '',
        link,
        title: field('Title'),
        description: field('Description'),
        altText: field('Alt text'),
      }
    })
}
