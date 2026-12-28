import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { classifyOutcome, buildPinterestFailureEmail, runPinterestWithAlert } from '../../scripts/pinterest/publish-with-alert.mjs'

test('Pinterest wrapper treats only code 0 as success and code 2 as the silent queue-exhausted ending', () => {
  assert.equal(classifyOutcome({ code: 0, signal: null, timedOut: false }), 'success')
  assert.equal(classifyOutcome({ code: 2, signal: null, timedOut: false }), 'queue-exhausted')
  assert.equal(classifyOutcome({ code: 2, signal: null, timedOut: true }), 'failure')
  assert.equal(classifyOutcome({ code: 2, signal: 'SIGTERM', timedOut: false }), 'failure')
  assert.equal(classifyOutcome({ code: 1, signal: null, timedOut: false }), 'failure')
  assert.equal(classifyOutcome({ code: null, signal: null, timedOut: true }), 'failure')
})

test('a Pinterest failure email shows the pending pin and redacts secrets from log excerpts', () => {
  const email = buildPinterestFailureEmail({
    date: '2026-12-29',
    startedAt: new Date('2026-12-29T03:00:00Z'),
    finishedAt: new Date('2026-12-29T03:02:00Z'),
    exitCode: 1,
    signal: null,
    timedOut: false,
    durationMs: 120000,
    logText: 'FAILED while checking board\ntoken: supersecret',
    logFile: 'pinterest/logs/2026-12-29.log',
    stderr: 'Cookie: session=secret',
    state: {
      lastCompletedRunDate: '2026-12-28',
      pins: { 'recipe-tomato-egg': { status: 'published' } },
      pending: { pinId: 'recipe-egg-fried-rice', startedAt: '2026-12-29T03:00:00Z' },
    },
  })
  assert.match(email.subject, /^You & Me Kitchen Pinterest scheduling FAILED — 2026-12-29$/)
  assert.match(email.text, /exited with code 1/)
  assert.match(email.text, /published pins recorded: 1/)
  assert.match(email.text, /pending pin awaiting manual review: recipe-egg-fried-rice/)
  assert.match(email.text, /never re-clicked automatically/i)
  assert.match(email.text, /token: \[redacted\]/)
  assert.match(email.text, /Cookie: \[redacted\]/)
  assert.doesNotMatch(email.text, /supersecret|session=secret/)
  assert.match(email.text, /Never re-click Publish after an uncertain result/)
})

test('the Pinterest wrapper is silent on success and on an exhausted queue', async () => {
  let deliveries = 0
  const deliver = async () => {
    deliveries += 1
    return { messageId: 'unexpected' }
  }
  const options = { deliver, now: () => new Date('2026-12-29T03:00:00Z') }
  assert.equal(await runPinterestWithAlert({ ...options, spawnPublish: async () => ({ code: 0, signal: null, timedOut: false, stderr: '' }) }), 0)
  assert.equal(await runPinterestWithAlert({ ...options, spawnPublish: async () => ({ code: 2, signal: null, timedOut: false, stderr: '' }) }), 2)
  assert.equal(deliveries, 0)
})

test('a Pinterest failure sends one alert, preserves exit code 1, and records delivery in the daily log', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pinterest-wrapper-'))
  try {
    fs.mkdirSync(path.join(root, 'pinterest', 'logs'), { recursive: true })
    fs.writeFileSync(path.join(root, 'pinterest', 'state.json'), JSON.stringify({
      lastCompletedRunDate: '2026-12-28',
      pins: { 'recipe-tomato-egg': { status: 'published' } },
      pending: { pinId: 'recipe-egg-fried-rice', startedAt: '2026-12-29T03:00:00Z' },
    }))
    fs.writeFileSync(path.join(root, 'pinterest', 'logs', '2026-12-29.log'), 'FAILED: board never showed the pinned title\n')
    const emails = []
    const now = () => new Date('2026-12-29T03:00:00Z')
    const code = await runPinterestWithAlert({
      root,
      now,
      spawnPublish: async () => ({ code: 1, signal: null, timedOut: false, stderr: 'processor token: should-not-leak' }),
      deliver: async (email) => {
        emails.push(email)
        return { messageId: 'pin-test-123' }
      },
    })
    assert.equal(code, 1)
    assert.equal(emails.length, 1)
    assert.match(emails[0].text, /pending pin awaiting manual review: recipe-egg-fried-rice/)
    assert.match(emails[0].text, /board never showed the pinned title/)
    assert.match(emails[0].text, /token: \[redacted\]/)
    assert.doesNotMatch(emails[0].text, /should-not-leak/)
    assert.match(fs.readFileSync(path.join(root, 'pinterest', 'logs', '2026-12-29.log'), 'utf8'), /\[mail-alert\] failure email sent for 2026-12-29 \(messageId: pin-test-123\)/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('a mail delivery error is logged and never masks the publisher exit code', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pinterest-wrapper-mailfail-'))
  const originalConsoleError = console.error
  console.error = () => {}
  try {
    const now = () => new Date('2026-12-29T03:00:00Z')
    const code = await runPinterestWithAlert({
      root,
      now,
      spawnPublish: async () => ({ code: 3, signal: null, timedOut: false, stderr: 'child failed' }),
      deliver: async () => { throw new Error('mail transport unavailable') },
    })
    assert.equal(code, 3)
    const logFile = path.join(root, 'pinterest', 'logs', '2026-12-29.log')
    assert.match(fs.readFileSync(logFile, 'utf8'), /failure email could NOT be sent: Error: mail transport unavailable/)
  } finally {
    console.error = originalConsoleError
    fs.rmSync(root, { recursive: true, force: true })
  }
})
