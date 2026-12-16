import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
const queue = readJson('social/queue.json')
const state = readJson('social/state.json')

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
    assert.ok(episode.posts.x.length <= 280, `${item.slug} X caption is ${episode.posts.x.length} chars`)
    assert.match(episode.posts.x, /youandme\.pub\/cook\//)
    assert.match(episode.posts.x, /#ChineseCooking/)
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

test('the first three episodes have native schedules recorded for both platforms', () => {
  const firstThree = queue.episodes.slice(0, 3)
  for (const item of firstThree) {
    const entry = state.episodes[item.slug]
    assert.ok(entry, `${item.slug} is tracked`)
    for (const platform of ['tiktok', 'x']) {
      assert.equal(entry[platform].status, 'scheduled', `${item.slug}/${platform}`)
      assert.equal(entry[platform].date, entry.scheduledFor)
      assert.equal(entry[platform].time, platform === 'tiktok' ? queue.tiktokTime : queue.xTime)
      if (entry[platform].confirmation) {
        assert.equal(typeof entry[platform].confirmation, 'string')
      }
    }
  }
  assert.equal(state.episodes[firstThree[0].slug].tiktok.id, '7719714219142171917')
  assert.match(state.episodes[firstThree[2].slug].x.confirmation, /2026年12月18日/)
  assert.equal(state.episodes[firstThree[2].slug].completedRunDate, state.lastCompletedRunDate)
})
