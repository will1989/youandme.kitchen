import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { ensureXSchedulePickerOpen, scheduleX, tiktokClockLabel, timeOptionLabel, xCalendarLabel } from '../../scripts/social/publishers.mjs'
import { trackedRecipeUrl, xCharacterCount } from '../../scripts/social/links.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
const queue = readJson('social/queue.json')
const state = readJson('social/state.json')
// Native bookings made before 2026-12-18 keep their original Shanghai times.
const legacyTimes = { tiktok: '10:10', x: '10:15' }

test('the daily queue contains one complete, ordered season', () => {
  assert.equal(queue.episodes.length, 16)
  assert.deepEqual(
    queue.episodes.map((item) => item.episode),
    Array.from({ length: 16 }, (_, index) => index + 1),
  )
  assert.equal(new Set(queue.episodes.map((item) => item.slug)).size, queue.episodes.length)
  assert.equal(new Set(queue.episodes.map((item) => item.file)).size, queue.episodes.length)
  assert.equal(queue.timezone, 'Asia/Shanghai')
  assert.match(queue.tiktokTime, /^\d{2}:\d{2}$/)
  assert.match(queue.xTime, /^\d{2}:\d{2}$/)
  // Shanghai 08:00 / 04:00 = US Eastern 19:00 / 15:00 in standard time.
  assert.equal(queue.tiktokTime, '08:00')
  assert.equal(queue.xTime, '04:00')
  assert.equal(state.tiktokTime, queue.tiktokTime)
  assert.equal(state.xTime, queue.xTime)
})

test('TikTok time picker labels are zero-padded', () => {
  assert.equal(timeOptionLabel('Hours', 8), 'Hours 08')
  assert.equal(timeOptionLabel('Hours', 10), 'Hours 10')
  assert.equal(timeOptionLabel('Minutes', 0), 'Minutes 00')
  assert.equal(timeOptionLabel('Minutes', 5), 'Minutes 05')
  assert.equal(tiktokClockLabel('08:00'), '8:00')
  assert.equal(tiktokClockLabel('10:10'), '10:10')
  assert.equal(tiktokClockLabel('04:05'), '4:05')
})

test('X schedule calendar labels include the Chinese weekday and unpadded date', () => {
  assert.equal(xCalendarLabel('2026-12-23'), '2026年12月23日星期三')
  assert.equal(xCalendarLabel('2026-12-24'), '2026年12月24日星期四')
  assert.equal(xCalendarLabel('2027-01-01'), '2027年1月1日星期五')
})

test('X length checks mirror the t.co URL weight', () => {
  assert.equal(xCharacterCount('https://youandme.pub/cook/a-very-long-recipe/?utm_source=x'), 23)
  assert.equal(xCharacterCount(`${'x'.repeat(257)} https://youandme.pub/cook/long-recipe/?utm_source=x`), 281)
})

test('the X publisher enforces the weighted limit instead of rejecting valid URL-heavy copy', async () => {
  const episode = readJson(queue.episodes.find((item) => item.episode === 10).file)
  assert.ok(episode.posts.x.length > 280)
  assert.ok(xCharacterCount(episode.posts.x) <= 280)

  let reachedBrowser = false
  const browser = {
    call: async () => {
      reachedBrowser = true
      throw new Error('length check passed')
    },
  }
  await assert.rejects(
    () => scheduleX(browser, { text: episode.posts.x, date: '2026-12-25', time: '04:00' }),
    /length check passed/,
  )
  assert.equal(reachedBrowser, true)
  await assert.rejects(
    () => scheduleX(browser, { text: 'x'.repeat(281), date: '2026-12-25', time: '04:00' }),
    /X post is too long: 281 > 280/,
  )
})

test('X schedule picker opening retries a missed click without closing a late dialog', async () => {
  let clicks = 0
  let waits = 0
  let pickerOpen = false
  const browser = {
    evaluate: async (_tabId, expression) => {
      if (expression.includes('hasTimeInput')) {
        return pickerOpen ? { hasTimeInput: true, text: '' } : null
      }
      if (expression.includes('button.click()')) {
        clicks += 1
        if (clicks === 2) pickerOpen = true
        return true
      }
      throw new Error(`Unexpected evaluation: ${expression.slice(0, 100)}`)
    },
    waitUntil: async () => {
      waits += 1
      if (!pickerOpen) throw new Error('Timed out waiting for X schedule picker')
    },
  }
  await ensureXSchedulePickerOpen(browser, 123, () => {})
  assert.equal(clicks, 2)
  assert.equal(waits, 2)
  assert.equal(pickerOpen, true)
})

test('every episode has five scenes, three habits and platform-sized copy', () => {
  for (const item of queue.episodes) {
    const episode = readJson(item.file)
    assert.equal(episode.slug, item.slug, `${item.file} slug matches the queue`)
    assert.equal(episode.episode, item.episode)
    assert.equal(episode.language, 'en')
    assert.equal(episode.recipeUrl, `https://youandme.pub/cook/${episode.recipe}`)
    assert.deepEqual(
      episode.scenes.map((scene) => scene.kind),
      ['hook', 'step', 'step', 'step', 'outro'],
      `${item.slug} scene structure`,
    )
    for (const scene of episode.scenes) {
      assert.ok(scene.narration.length > 20, `${item.slug}/${scene.id} narration`)
      assert.ok(scene.captions.length >= 1, `${item.slug}/${scene.id} captions`)
      assert.ok(
        Number.isFinite(scene.titleSize) && scene.titleSize >= 110 && scene.titleSize <= 180,
        `${item.slug}/${scene.id} headline size stays inside the tested range`,
      )
    }
    assert.ok(episode.posts.tiktok.length <= 2200, `${item.slug} TikTok caption`)
    assert.match(episode.posts.tiktok, /youandme\.pub/)
    assert.match(episode.posts.tiktok, /#ChineseCooking/)
    assert.ok(xCharacterCount(episode.posts.x) <= 280, `${item.slug} X caption is ${xCharacterCount(episode.posts.x)} weighted chars`)
    assert.match(episode.posts.x, /youandme\.pub\/cook\//)
    assert.match(episode.posts.x, /#ChineseCooking/)
    assert.ok(episode.posts.x.includes(trackedRecipeUrl(episode.recipe, 'x')), `${item.slug} X link has its source`)
    assert.ok(episode.posts.tiktok.includes(trackedRecipeUrl(episode.recipe, 'tiktok')), `${item.slug} TikTok link has its source`)
  }
})

test('only queued episodes appear in scheduler state and dates never collide', () => {
  const queued = new Set(queue.episodes.map((item) => item.slug))
  for (const slug of Object.keys(state.episodes)) {
    assert.ok(queued.has(slug), `${slug} is in the queue`)
  }
  assert.equal(state.timezone, 'Asia/Shanghai')
  for (const platform of ['tiktok', 'x']) {
    const dates = Object.values(state.episodes)
      .filter((entry) => ['scheduled', 'published'].includes(entry[platform]?.status))
      .map((entry) => entry[platform].date)
    assert.equal(new Set(dates).size, dates.length, `${platform} scheduled dates are unique`)
  }
})

test('the first three episodes keep their original native schedules on both platforms', () => {
  const firstThree = queue.episodes.slice(0, 3)
  for (const item of firstThree) {
    const entry = state.episodes[item.slug]
    assert.ok(entry, `${item.slug} is tracked`)
    for (const platform of ['tiktok', 'x']) {
      assert.equal(entry[platform].status, 'scheduled', `${item.slug}/${platform}`)
      assert.equal(entry[platform].date, entry.scheduledFor)
      assert.equal(entry[platform].time, legacyTimes[platform])
      if (entry[platform].confirmation) {
        assert.equal(typeof entry[platform].confirmation, 'string')
      }
    }
  }
  assert.equal(state.episodes[firstThree[0].slug].tiktok.id, '7719714219142171917')
  assert.match(state.episodes[firstThree[2].slug].x.confirmation, /2026年12月18日/)
  assert.equal(state.episodes[firstThree[2].slug].completedRunDate, '2026-12-16')
  assert.ok(
    Object.values(state.episodes).some((entry) => entry.completedRunDate === state.lastCompletedRunDate),
    'the latest completed run belongs to a recorded episode',
  )
})
