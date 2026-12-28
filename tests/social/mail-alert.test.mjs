import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { runDailyWithAlert, classifyOutcome, shanghaiDateKey } from '../../scripts/social/daily-with-alert.mjs'
import {
  buildDailyFailureEmail,
  buildTestEmail,
  decryptMailAlertPassword,
  mailAlertConfigPath,
  readMailAlertConfig,
  sanitizeAlertText,
  sendMail,
  summarizeStateForAlert,
} from '../../scripts/social/mail-alert.mjs'

const MOCK_STATE = {
  lastCompletedRunDate: '2026-12-23',
  episodes: {
    'good-dish': { episode: 11, scheduledFor: '2026-12-26', tiktok: { status: 'scheduled' }, x: { status: 'scheduled' } },
    'bad-dish': {
      episode: 12,
      scheduledFor: '2026-12-27',
      tiktok: { status: 'scheduled' },
      x: { status: 'failed', error: 'x composer was missing' },
    },
  },
}

function tempRoot(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wokwise-mail-alert-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  return root
}

function writeFailureFixtures(root) {
  fs.mkdirSync(path.join(root, 'social', 'logs'), { recursive: true })
  fs.writeFileSync(path.join(root, 'social', 'state.json'), JSON.stringify(MOCK_STATE))
  const logFile = path.join(root, 'social', 'logs', '2026-12-24.log')
  fs.writeFileSync(logFile, 'FAILED episode 12: x composer was missing\nAuthorization: Bearer should-not-leak\n')
  return logFile
}

function shanghaiClock(start, elapsedMs) {
  let call = 0
  return () => new Date(start.getTime() + (call++ > 0 ? elapsedMs : 0))
}

test('shanghaiDateKey and outcome classification follow the scheduler contract', () => {
  assert.equal(shanghaiDateKey(new Date('2026-12-23T16:30:00Z')), '2026-12-24')
  assert.equal(classifyOutcome({ code: 0, signal: null, timedOut: false }), 'success')
  assert.equal(classifyOutcome({ code: 2, signal: null, timedOut: false }), 'queue-exhausted')
  assert.equal(classifyOutcome({ code: 1, signal: null, timedOut: false }), 'failure')
  assert.equal(classifyOutcome({ code: 0, signal: null, timedOut: true }), 'failure')
  assert.equal(classifyOutcome({ code: null, signal: 'SIGTERM', timedOut: false }), 'failure')
  assert.equal(classifyOutcome({ code: 2, signal: null, timedOut: true }), 'failure')
})

test('sanitizeAlertText removes credentials and terminal control codes before emailing', () => {
  const dirty = '\u001b[31mFAILED\u001b[0m\nCookie: session=abc123\npassword = hunter2\nAuthorization: Basic YWJj\nBearer abc.def-ghi\napi_key: key-value'
  const clean = sanitizeAlertText(dirty)
  assert.match(clean, /FAILED/)
  for (const secret of ['session=abc123', 'hunter2', 'Basic YWJj', 'abc.def-ghi', 'key-value']) {
    assert.equal(clean.includes(secret), false, `did not redact ${secret}`)
  }
  assert.match(clean, /\[redacted\]/)
  assert.equal(clean.includes('\u001b'), false)
})

test('failure email carries date, exit result, incomplete platforms, and the log excerpt', () => {
  const email = buildDailyFailureEmail({
    date: '2026-12-24',
    startedAt: new Date('2026-12-24T02:30:00Z'),
    finishedAt: new Date('2026-12-24T02:31:05Z'),
    durationMs: 65_000,
    exitCode: 1,
    logText: 'FAILED episode 12: x composer was missing\nCookie: session=topsecret',
    logFile: 'social/logs/2026-12-24.log',
    stderr: 'Error: mail includes details only from this run',
    state: MOCK_STATE,
  })
  assert.equal(email.subject, 'You & Me Kitchen daily scheduling FAILED — 2026-12-24')
  assert.match(email.text, /Date: 2026-12-24 \(Asia\/Shanghai\)/)
  assert.match(email.text, /exited with code 1/)
  assert.match(email.text, /bad-dish \(episode 12, 2026-12-27\): tiktok=scheduled; x=failed \(x composer was missing\)/)
  assert.match(email.text, /scheduled episodes recorded: 1 of 2/)
  assert.match(email.text, /FAILED episode 12: x composer was missing/)
  assert.match(email.text, /Error: mail includes details only from this run/)
  assert.match(email.text, /No automatic retry was attempted/)
  assert.equal(email.text.includes('topsecret'), false)
})

test('a timeout is described as a timeout and the state summary is readable on its own', () => {
  const email = buildDailyFailureEmail({
    date: '2026-12-24',
    startedAt: new Date('2026-12-24T02:30:00Z'),
    finishedAt: new Date('2026-12-24T03:00:00Z'),
    timedOut: true,
    durationMs: 1_800_000,
    state: MOCK_STATE,
  })
  assert.match(email.text, /timed out after 30m 0s; child was terminated/)
  assert.match(summarizeStateForAlert(MOCK_STATE), /lastCompletedRunDate: 2026-12-23/)
  assert.match(summarizeStateForAlert(MOCK_STATE), /x=failed \(x composer was missing\)/)
  assert.match(summarizeStateForAlert(null), /could not read social\/state.json/)
  const testEmail = buildTestEmail(new Date('2026-12-24T03:00:00Z'))
  assert.match(testEmail.subject, /^You & Me Kitchen daily scheduling alert test — 2026-12-24$/)
  assert.match(testEmail.text, /No social scheduling action was taken/)
})

test('a successful or queue-exhausted daily run never sends email', async (t) => {
  const root = tempRoot(t)
  for (const code of [0, 2]) {
    let delivered = false
    const result = await runDailyWithAlert({
      root,
      spawnDaily: async () => ({ code, signal: null, timedOut: false, stderr: '' }),
      deliver: async () => {
        delivered = true
        throw new Error('must not send for success/queue exhaustion')
      },
      now: () => new Date('2026-12-24T02:30:00Z'),
    })
    assert.equal(result, code)
    assert.equal(delivered, false)
  }
})

test('a failed daily run emails a sanitized summary and records the sent message in that day log', async (t) => {
  const root = tempRoot(t)
  const logFile = writeFailureFixtures(root)
  const delivered = []
  const result = await runDailyWithAlert({
    root,
    spawnDaily: async () => ({ code: 1, signal: null, timedOut: false, stderr: 'Error: x button missing\n' }),
    deliver: async (email) => {
      delivered.push(email)
      return { messageId: '<mock@localhost>' }
    },
    now: shanghaiClock(new Date('2026-12-24T02:30:00Z'), 12_000),
  })
  assert.equal(result, 1)
  assert.equal(delivered.length, 1)
  assert.match(delivered[0].subject, /^You & Me Kitchen daily scheduling FAILED — 2026-12-24$/)
  assert.match(delivered[0].text, /Cookie: \[redacted\]|Authorization: \[redacted\]/)
  assert.equal(delivered[0].text.includes('should-not-leak'), false)
  assert.match(fs.readFileSync(logFile, 'utf8'), /\[mail-alert\] failure email sent for 2026-12-24 \(messageId: <mock@localhost>\)/)
})

test('an email delivery error is logged but does not hide the original scheduler exit code', async (t) => {
  const root = tempRoot(t)
  const logFile = writeFailureFixtures(root)
  const originalError = console.error
  console.error = () => {}
  t.after(() => { console.error = originalError })
  const result = await runDailyWithAlert({
    root,
    spawnDaily: async () => ({ code: 7, signal: null, timedOut: false, stderr: '' }),
    deliver: async () => { throw new Error('SMTP down token=try-not-to-log') },
    now: () => new Date('2026-12-24T02:30:00Z'),
  })
  assert.equal(result, 7)
  const log = fs.readFileSync(logFile, 'utf8')
  assert.match(log, /\[mail-alert\] failure email could NOT be sent: Error: SMTP down token: \[redacted\]/)
  assert.equal(log.includes('try-not-to-log'), false)
})

test('a crash before the daily log exists still produces an email with the captured stderr', async (t) => {
  const root = tempRoot(t)
  fs.mkdirSync(path.join(root, 'social'), { recursive: true })
  fs.writeFileSync(path.join(root, 'social', 'state.json'), JSON.stringify(MOCK_STATE))
  const delivered = []
  const result = await runDailyWithAlert({
    root,
    spawnDaily: async () => {
      throw new Error('spawn child ENOENT')
    },
    deliver: async (email) => {
      delivered.push(email)
      return { messageId: '<no-log@localhost>' }
    },
    now: () => new Date('2026-12-24T02:30:00Z'),
  })
  assert.equal(result, 1)
  assert.equal(delivered.length, 1)
  assert.match(delivered[0].text, /spawn child ENOENT/)
  assert.match(fs.readFileSync(path.join(root, 'social', 'logs', '2026-12-24.log'), 'utf8'), /failure email sent/)
})

test('readMailAlertConfig fails clearly when setup has not been run', (t) => {
  const root = tempRoot(t)
  const configPath = path.join(root, 'missing.json')
  assert.throws(() => readMailAlertConfig(configPath), /Mail alert is not configured/)
  fs.writeFileSync(configPath, JSON.stringify({ version: 1, account: 'a@example.com' }))
  assert.throws(() => readMailAlertConfig(configPath), /is incomplete/)
  assert.match(mailAlertConfigPath({ LOCALAPPDATA: root }), /Wokwise[\\/]mail-alert\.json$/)
  assert.equal(mailAlertConfigPath({ WOKWISE_MAIL_ALERT_CONFIG: 'custom.json' }), 'custom.json')
})

const onWindows = process.platform === 'win32'

test('Windows DPAPI round-trips the app password without writing it to the config', { skip: !onWindows }, async (t) => {
  const root = tempRoot(t)
  const password = 'abcdefghijklmnop'
  const powershell = 'powershell.exe'
  const script = [
    'Add-Type -AssemblyName System.Security',
    '$b=[Text.Encoding]::UTF8.GetBytes($env:WOKWISE_DPAPI_TEST);',
    '$p=[Security.Cryptography.ProtectedData]::Protect($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser);',
    '[Console]::Out.Write([Convert]::ToBase64String($p))',
  ].join('; ')
  const encrypted = spawnSync(powershell, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', script], {
    env: { ...process.env, WOKWISE_DPAPI_TEST: password },
    encoding: 'utf8',
  })
  assert.equal(encrypted.status, 0, encrypted.stderr)
  assert.notEqual(encrypted.stdout.trim(), password)
  const configPath = path.join(root, 'mail-alert.json')
  fs.writeFileSync(configPath, JSON.stringify({
    version: 1,
    account: 'sender@example.com',
    recipient: 'recipient@example.com',
    passwordDpapi: encrypted.stdout.trim(),
  }))
  assert.equal(decryptMailAlertPassword(readMailAlertConfig(configPath)), password)
  let capturedAuth
  let capturedMessage
  let closed = false
  const transportFactory = (auth) => {
    capturedAuth = auth
    return {
      sendMail: async (message) => {
        capturedMessage = message
        return { accepted: ['recipient@example.com'], messageId: '<fake@localhost>' }
      },
      close: () => { closed = true },
    }
  }
  const result = await sendMail({ subject: 'Test alert', text: 'body', configPath, transportFactory })
  assert.deepEqual(capturedAuth, { user: 'sender@example.com', pass: password })
  assert.equal(capturedMessage.to, 'recipient@example.com')
  assert.equal(capturedMessage.subject, 'Test alert')
  assert.equal(capturedMessage.from.address, 'sender@example.com')
  assert.equal(capturedMessage.from.name, 'You & Me Kitchen daily scheduler')
  assert.equal(result.accepted, 1)
  assert.equal(result.messageId, '<fake@localhost>')
  assert.equal(closed, true)
})
