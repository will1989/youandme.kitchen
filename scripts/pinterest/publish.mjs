#!/usr/bin/env node
/**
 * One-at-a-time Pinterest pin publisher for the wok-heat campaign.
 *
 * It uses the signed-in Edge profile through huashu-chrome (no stored cookies
 * or API keys), publishes at most one pin per Shanghai calendar day, records
 * the public pin URL in pinterest/state.json, and never reports a pin as
 * published until it appears on the target board.
 *
 *   node scripts/pinterest/publish.mjs --plan             # read-only preview
 *   node scripts/pinterest/publish.mjs --today=2026-12-29 --plan
 *   node scripts/pinterest/publish.mjs                   # real scheduled run
 *
 * Exit codes: 0 done / already done / not due; 2 queue exhausted; 1 failure.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { openBrowser, sleep } from '../social/browser.mjs'
import { actionForToday, dateKey, findPinByTitle, hasLabeledPinRows, isValidDateKey, parseQueryJson } from './lib.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const queuePath = path.join(root, 'pinterest', 'queue.json')
const statePath = path.join(root, 'pinterest', 'state.json')
const logDir = path.join(root, 'pinterest', 'logs')
const COMPOSER_URL = 'https://www.pinterest.com/pin-creation-tool/'
const QUERY_ARGS = { selector: 'a[href*="/pin/"]', extract: { href: '@href', label: '@aria-label' }, limit: 200 }

async function run() {
  const args = process.argv.slice(2)
  const planOnly = args.includes('--plan')
  const today = args.find((arg) => arg.startsWith('--today='))?.slice('--today='.length) || dateKey()
  if (!isValidDateKey(today)) throw new Error('Invalid --today date: ' + today)

  const queue = JSON.parse(fs.readFileSync(queuePath, 'utf8'))
  const state = JSON.parse(fs.readFileSync(statePath, 'utf8'))
  if (!state.pins) state.pins = {}
  fs.mkdirSync(logDir, { recursive: true })
  const logFile = path.join(logDir, today + '.log')
  function log(message) {
    const line = '[' + new Date().toISOString() + '] ' + message
    console.log(line)
    if (!planOnly) fs.appendFileSync(logFile, line + '\n')
  }
  function saveState() {
    const temp = statePath + '.tmp'
    fs.writeFileSync(temp, JSON.stringify(state, null, 2) + '\n')
    fs.renameSync(temp, statePath)
  }
  function describe(action) {
    if (action.kind === 'publish') {
      return 'Pinterest: WOULD PUBLISH ' + action.pin.id + ' (' + action.position + '/' + action.total + '): ' + action.pin.title + '\n  image: ' + action.pin.image + '\n  link: ' + action.pin.link + '\n  board: ' + queue.boardName
    }
    if (action.kind === 'pending') return 'Pinterest: PENDING CHECK ' + action.pin.id + '. The next run verifies this pin on the board; it will not publish another pin.'
    if (action.kind === 'before-start') return 'Pinterest: not due before ' + action.startDate + '. Next pin: ' + action.pin.id + ' — ' + action.pin.title
    if (action.kind === 'done-today') return 'Pinterest: already completed today (' + today + '). Next pin: ' + action.pin.id
    if (action.kind === 'exhausted') return 'Pinterest: QUEUE EXHAUSTED — all recipe pins are published.'
    if (action.kind === 'clock-before-last-run') return 'Pinterest: clock is before lastCompletedRunDate ' + action.lastCompletedRunDate + '; refusing to publish.'
    return JSON.stringify(action)
  }

  const action = actionForToday({ queue, state, today })
  if (planOnly) {
    console.log(describe(action))
    console.log('PLAN ONLY — no browser was opened and no state was changed.')
    return 0
  }
  if (action.kind === 'exhausted') { log(describe(action)); return 2 }
  if (action.kind === 'before-start' || action.kind === 'done-today') { log(describe(action)); return 0 }
  if (action.kind === 'clock-before-last-run') throw new Error(describe(action))

  let browser = null
  const ownedTabs = new Set()
  async function cleanup() {
    if (!browser) return
    try { await browser.closeTabs([...ownedTabs]) } catch {}
    try { await browser.close() } catch {}
  }
  function readTabId(result) {
    const match = result.match(/\[(\d+)\]/)
    if (!match) throw new Error('Could not read a tab id from: ' + result.slice(0, 300))
    return Number(match[1])
  }
  async function openTab(url) {
    const tabId = readTabId(await browser.call('tabs', { action: 'new', url }))
    ownedTabs.add(tabId)
    return tabId
  }
  async function closeOwnedTab(tabId) {
    ownedTabs.delete(tabId)
    try { await browser.call('tabs', { action: 'close', tabId }) } catch {}
  }
  async function composerState(tabId) {
    return browser.evaluate(tabId, `(() => {
      const title = document.querySelector('#storyboard-selector-title')
      const url = document.querySelector('#WebsiteField')
      const desc = document.querySelector('[contenteditable="true"][aria-label="描述你的 Pin 图"]')
      const alt = document.querySelector('#storyboardAltText')
      const board = document.querySelector('[data-test-id="board-dropdown-select-button"]')
      const publish = [...document.querySelectorAll('button')].find((el) => el.textContent.trim() === '发布')
      const body = document.body.innerText
      return {
        titleDisabled: title?.disabled ?? null, titleValue: title?.value ?? null,
        urlDisabled: url?.disabled ?? null, urlValue: url?.value ?? null,
        descText: desc?.innerText ?? null, altValue: alt?.value ?? null,
        boardText: board?.innerText ?? null, boardDisabled: board?.disabled ?? null,
        publishDisabled: publish ? publish.disabled : null,
        saved: body.includes('已保存'), saving: body.includes('正在保存'), bodyTail: body.slice(-400),
      }
    })()`)
  }
  async function readBoardRows(tabId) {
    // The generic bridge scroll helper ran before the board hydrated and then
    // kept the labelled grid from appearing (observed on 2026-12-30: 53s with
    // only 2 unlabelled anchors). Scrolling inside the tab after a settle pause
    // loaded both existing labelled rows within a few seconds.
    await browser.evaluate(tabId, 'window.scrollTo(0, document.documentElement.scrollHeight)')
    await sleep(3000)
    const raw = await browser.call('query', { tabId, ...QUERY_ARGS })
    return parseQueryJson(raw)
  }
  async function scanBoardFor(title, timeoutMs, { stopWhenAbsent = false } = {}) {
    const tabId = await openTab(queue.boardUrl)
    const started = Date.now()
    let lastError = ''
    let sawLoadedRows = false
    try {
      // Do not poke or scroll a just-opened tab. Pinterest hydrates this lazy
      // board after its shell; repeated early calls delay the labelled rows.
      await sleep(Math.min(5000, timeoutMs))
      while (Date.now() - started < timeoutMs) {
        try {
          const rows = await readBoardRows(tabId)
          if (hasLabeledPinRows(rows)) sawLoadedRows = true
          const hit = findPinByTitle(rows, title)
          if (hit) return hit
          if (sawLoadedRows && stopWhenAbsent) return null
        } catch (error) { lastError = String(error?.message ?? error) }
        await sleep(1500)
      }
      throw new Error('Timed out reading board ' + queue.boardUrl + '. Loaded labelled pins: ' + sawLoadedRows + '. Last error: ' + lastError)
    } finally {
      await closeOwnedTab(tabId)
    }
  }
  async function waitFor(tabId, predicate, label, timeoutMs = 45000, intervalMs = 2000) {
    // A tight evaluate loop before Pinterest finishes hydrating can keep the
    // composer blank (observed: 60s of 1s probes timed out; opening the same
    // page quietly and probing later showed the upload input after ~16s).
    const started = Date.now()
    let lastProbeError = ''
    while (Date.now() - started < timeoutMs) {
      try {
        if (await browser.evaluate(tabId, predicate)) return
      } catch (error) { lastProbeError = String(error?.message ?? error) }
      await sleep(intervalMs)
    }
    throw new Error('Timed out waiting for ' + label + (lastProbeError ? ' (last probe: ' + lastProbeError.slice(0, 300) + ')' : ''))
  }
  async function waitForSaved(tabId, label) {
    await sleep(1200)
    const saved = '(() => { const t = document.body.innerText; return t.includes(\'已保存\') && !t.includes(\'正在保存\') })()'
    await waitFor(tabId, saved, label + ' saved', 30000)
    await sleep(1200)
    await waitFor(tabId, saved, label + ' still saved', 10000)
  }
  async function ensureBoardSelected(tabId) {
    let current = await browser.evaluate(tabId, `document.querySelector('[data-test-id="board-dropdown-select-button"]')?.innerText || ''`)
    if (current.includes(queue.boardName)) return
    log('Board was not preselected; choosing ' + queue.boardName)
    await browser.call('click', { tabId, selector: '[data-test-id="board-dropdown-select-button"]' })
    await sleep(1200)
    const selector = '[data-test-id="board-row-' + queue.boardName + '"]'
    await browser.call('click', { tabId, selector })
    await sleep(1600)
    current = await browser.evaluate(tabId, `document.querySelector('[data-test-id="board-dropdown-select-button"]')?.innerText || ''`)
    if (!current.includes(queue.boardName)) throw new Error('Could not select Pinterest board: ' + queue.boardName)
  }
  function recordPublished(pin, url, date, extra = {}) {
    state.pins[pin.id] = { status: 'published', publishedOn: date, pinUrl: url, title: pin.title, ...extra }
    state.pending = null
    state.lastCompletedRunDate = today
    saveState()
  }

  try {
    browser = await openBrowser()
    if (action.kind === 'pending') {
      const pending = state.pending
      const pin = action.pin
      log('PENDING CHECK: ' + pin.id + ' (' + pending.startedAt + ') — verifying the board, NOT retrying Publish')
      const hit = await scanBoardFor(pin.title, 60000, { stopWhenAbsent: true })
      if (hit) {
        recordPublished(pin, hit.url, pending.date || today, { recovered: true })
        log('DONE (recovered pending): ' + pin.id + ' -> ' + hit.url)
        return 0
      }
      throw new Error('Pending pin ' + pin.id + ' was not found on the board. Refusing to retry automatically to avoid a duplicate. Check ' + queue.boardUrl + ' and pinterest/state.json manually.')
    }

    const pin = action.pin
    log('Next: ' + pin.id + ' (' + action.position + '/' + action.total + ') — ' + pin.title)
    const existing = await scanBoardFor(pin.title, 45000, { stopWhenAbsent: true })
    if (existing) {
      recordPublished(pin, existing.url, today, { reconciledFromBoard: true })
      log('ALREADY ON BOARD — recorded without publishing: ' + pin.id + ' -> ' + existing.url)
      return 0
    }

    const tabId = await openTab(COMPOSER_URL)
    log('Composer tab: ' + tabId)
    await sleep(12000)
    await waitFor(tabId, `!!document.querySelector('#storyboard-upload-input')`, 'Pinterest composer', 60000, 3000)
    await browser.call('upload', { tabId, path: path.join(root, pin.image) })
    await waitFor(tabId, `(() => { const t = document.querySelector('#storyboard-selector-title'); const u = document.querySelector('#WebsiteField'); return !!t && !t.disabled && !!u && !u.disabled })()`, 'uploaded image and editable fields', 60000)
    await ensureBoardSelected(tabId)
    await browser.call('type', { tabId, selector: '#storyboard-selector-title', text: pin.title, clear: true })
    await waitForSaved(tabId, 'title')
    await browser.call('type', { tabId, selector: '#WebsiteField', text: pin.link, clear: true })
    await waitForSaved(tabId, 'link')
    await browser.call('type', { tabId, selector: '[contenteditable="true"][aria-label="描述你的 Pin 图"]', text: pin.description, clear: true })
    await waitForSaved(tabId, 'description')
    const hasAlt = await browser.evaluate(tabId, `!!document.querySelector('#storyboardAltText')`)
    if (!hasAlt) await browser.call('click', { tabId, selector: '[data-test-id="storyboard-show-more-options-button"]' })
    await waitFor(tabId, `!!document.querySelector('#storyboardAltText')`, 'alt text field', 30000)
    await browser.call('type', { tabId, selector: '#storyboardAltText', text: pin.altText, clear: true })
    await waitForSaved(tabId, 'alt text')
    await sleep(1500)
    await waitFor(tabId, `!document.body.innerText.includes('正在保存')`, 'autosave to finish', 30000)

    const nowFields = await composerState(tabId)
    const norm = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
    if (nowFields.titleValue !== pin.title) throw new Error('Title field did not match before Publish')
    if (nowFields.urlValue !== pin.link) throw new Error('Link field did not match before Publish')
    if (norm(nowFields.descText) !== norm(pin.description)) throw new Error('Description did not match before Publish')
    if (nowFields.altValue !== pin.altText) throw new Error('Alt text did not match before Publish')
    if (!String(nowFields.boardText).includes(queue.boardName)) throw new Error('Target board is not selected before Publish')
    if (nowFields.publishDisabled !== false) throw new Error('Publish button is not enabled')
    log('All fields verified. Title: ' + pin.title)

    const marked = await browser.evaluate(tabId, `(() => { const btn = [...document.querySelectorAll('button')].find((el) => el.textContent.trim() === '发布'); if (!btn || btn.disabled) return false; btn.setAttribute('data-dsh-publish', '1'); return true })()`)
    if (!marked) throw new Error('Could not mark the enabled Publish button')

    state.pending = { pinId: pin.id, title: pin.title, date: today, startedAt: new Date().toISOString() }
    saveState()
    let clickResult = ''
    try { clickResult = await browser.call('click', { tabId, selector: '[data-dsh-publish="1"]' }) } catch (error) { log('Click call error (pending is kept for safe verification): ' + error.message) }
    const uiConfirmed = /发布完成|Published/i.test(clickResult)
    log(uiConfirmed ? 'Pinterest UI confirmed: 发布完成' : 'No explicit success text captured; checking the public board before concluding anything')
    const found = await scanBoardFor(pin.title, 120000)
    if (!found) throw new Error('Pin ' + pin.id + ' was not found on the public board after Publish. Pending marker kept; next run will check again without clicking Publish.')
    recordPublished(pin, found.url, today)
    log('DONE: ' + pin.id + ' -> ' + found.url)
    return 0
  } catch (error) {
    log('FAILED: ' + (error.stack || error.message || String(error)))
    return 1
  } finally {
    await cleanup()
  }
}

run().then((code) => { process.exitCode = code }).catch((error) => { console.error(error.stack || error); process.exitCode = 1 })
