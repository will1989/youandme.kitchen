import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { WOK_HEAT_GUIDE as guide } from '../src/school/wokHeat.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outFile = join(root, 'public', 'guides', 'wok-heat-cheat-sheet.png')
mkdirSync(dirname(outFile), { recursive: true })
const favicon = readFileSync(join(root, 'public', 'favicon.svg'), 'utf8').trim()
const esc = (value) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char)

const styles = [
  ':root{--paper:#f7f1e4;--paper-deep:#efe6d3;--cream:#fcf7ec;--surface:#fffcf5;--ink:#241e18;--soft:#4b4034;--muted:#766654;--red:#aa402a;--red-deep:#8a301d;--red-soft:#f4d9cd;--jade:#2e6653;--jade-soft:#dbebdf;--gold:#bb8e36;--gold-soft:#f4e5c0;--forest:#20382f;--forest-ink:#f6efe0;--forest-muted:#bdcdc1;--forest-gold:#e4c07b;--hairline:rgba(43,31,20,.15);--serif:"Iowan Old Style","Palatino Linotype","Book Antiqua",Palatino,Georgia,serif;--sans:"Aptos","Segoe UI","Helvetica Neue",Arial,sans-serif}',
  '*{box-sizing:border-box} html,body{margin:0;width:1080px;height:1620px} body{background:var(--paper);color:var(--ink);font-family:var(--sans);-webkit-font-smoothing:antialiased}',
  '.sheet{position:relative;width:1080px;height:1620px;padding:58px 72px 54px;display:flex;flex-direction:column;overflow:hidden;background:radial-gradient(circle at 100% 0%,rgba(187,142,54,.22),transparent 32%),radial-gradient(circle at 0% 70%,rgba(46,102,83,.08),transparent 28%),var(--paper)}',
  '.sheet:after{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(rgba(187,142,54,.28) 1px,transparent 1px);background-size:26px 26px;mask-image:linear-gradient(120deg,transparent 35%,black 100%);opacity:.42}',
  '.mast,.content,.footer{position:relative;z-index:1}',
  '.mast{display:flex;align-items:center;justify-content:space-between}',
  '.brand{display:flex;align-items:center;gap:18px}.brand svg{width:62px;height:62px;flex:none}.brand-name{font:700 43px/1.1 var(--serif);letter-spacing:.005em}.brand-sub{margin-top:5px;font-size:16px;font-weight:700;letter-spacing:.155em;color:var(--ink-soft)}',
  '.edition{font-size:17px;font-weight:750;letter-spacing:.16em;color:var(--red-deep);border:1.5px solid var(--hairline);border-radius:999px;padding:12px 22px;background:rgba(255,252,245,.55)}',
  '.mast-rule{height:1.5px;background:var(--hairline);margin-top:30px}',
  '.content{flex:1;display:flex;flex-direction:column}',
  '.kicker{margin-top:38px;display:flex;align-items:center;gap:12px;color:var(--red-deep);font-size:23px;font-weight:750;letter-spacing:.18em}',
  '.kicker span{font-size:24px;color:var(--gold);letter-spacing:0}',
  'h1{margin:20px 0 0;font:700 108px/.94 var(--serif);letter-spacing:-.035em;max-width:940px}h1 em{color:var(--red);font-weight:400}',
  '.lead{margin:25px 0 0;max-width:920px;color:var(--soft);font:400 35px/1.5 var(--serif);text-wrap:balance}',
  '.cues{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:32px}',
  '.cue{display:flex;flex-direction:column;min-height:296px;padding:25px 25px 24px;background:var(--surface);border:1.5px solid var(--hairline);border-radius:22px;box-shadow:0 10px 30px rgba(51,34,17,.055)}',
  '.cue-top{display:flex;align-items:baseline;gap:9px}.cue-no{font:700 18px/1 var(--sans);letter-spacing:.10em;color:var(--gold);font-variant-numeric:tabular-nums}.cue-label{font:750 20px/1.25 var(--sans);letter-spacing:.125em;color:var(--red-deep)}',
  '.cue-means{margin:17px 0 0;font:650 31px/1.25 var(--serif);letter-spacing:-.012em}.cue-next{margin:13px 0 0;font-size:21px/1.42 var(--sans);line-height:1.42;color:var(--muted)}',
  '.rescues{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:20px}',
  '.rescue{padding:22px 27px 24px;border-radius:22px;border:1.5px solid transparent}.rescue--hot{background:var(--red-soft);border-color:rgba(138,48,29,.18)}.rescue--cool{background:var(--jade-soft);border-color:rgba(46,102,83,.18)}',
  '.rescue-label{display:block;font-size:21px;font-weight:800;letter-spacing:.13em;text-transform:uppercase}.rescue--hot .rescue-label{color:var(--red-deep)}.rescue--cool .rescue-label{color:#1f4c3d}',
  '.rescue p{margin:9px 0 0;font-size:25px;line-height:1.41;color:var(--soft)}.rescue strong{color:var(--ink);font-weight:700}',
  '.safety{display:flex;gap:11px;align-items:flex-start;margin:19px 0 0;padding:0 4px;font-size:22px;line-height:1.42;color:var(--soft)}.safety .spark{color:var(--gold);font-size:18px;line-height:1.55}',
  '.footer{margin-top:25px;display:flex;align-items:center;justify-content:space-between;gap:24px;background:var(--forest);color:var(--forest-ink);border-radius:22px;padding:25px 31px 26px}',
  '.footer-small{display:block;color:var(--forest-gold);font-size:18px;font-weight:750;letter-spacing:.17em;text-transform:uppercase}.footer-url{display:block;margin-top:5px;color:var(--forest-ink);font:650 39px/1.1 var(--serif);text-decoration:none;letter-spacing:-.012em}',
  '.footer-note{flex:none;text-align:right;color:var(--forest-muted);font-size:21px;line-height:1.45}.footer-note strong{display:block;color:var(--forest-gold);font-size:21px;letter-spacing:.02em}',
].join('\n')

const cues = guide.cues.map((cue, index) => [
  '<article class="cue">',
  '  <div class="cue-top"><span class="cue-no">' + String(index + 1).padStart(2, '0') + '</span><span class="cue-label">' + esc(cue.label) + '</span></div>',
  '  <p class="cue-means">' + esc(cue.means) + '</p>',
  '  <p class="cue-next">' + esc(cue.next) + '</p>',
  '</article>',
].join('\n')).join('\n')
const rescues = guide.rescues.map((rescue, index) => [
  '<div class="rescue rescue--' + (index === 0 ? 'hot' : 'cool') + '">',
  '  <span class="rescue-label">' + esc(rescue.label) + '</span>',
  '  <p>' + esc(rescue.means) + ' <strong>' + esc(rescue.next) + '</strong></p>',
  '</div>',
].join('\n')).join('\n')
const html = [
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Wok heat cheat sheet — You & Me Kitchen</title><style>' + styles + '</style></head><body>',
  '<div class="sheet">',
  '  <header class="mast"><div class="brand">' + favicon + '<div><div class="brand-name">You &amp; Me Kitchen</div><div class="brand-sub">CHINESE COOKING, MADE CLEAR</div></div></div><div class="edition">HEAT · FIELD NOTE 01</div></header>',
  '  <div class="mast-rule"></div>',
  '  <main class="content">',
  '    <div class="kicker"><span>✦</span> THE QUICK ANSWER</div>',
  '    <h1>How hot should<br><em>a wok be?</em></h1>',
  '    <p class="lead">' + esc(guide.answer) + '</p>',
  '    <section class="cues" aria-label="Three cues for wok heat">' + cues + '</section>',
  '    <section class="rescues" aria-label="If the heat is wrong">' + rescues + '</section>',
  '    <p class="safety"><span class="spark">✦</span><span>' + esc(guide.safety) + '</span></p>',
  '  </main>',
  '  <footer class="footer"><div><span class="footer-small">Read the full lesson · Free · No sign-up</span><span class="footer-url">youandme.pub/learn/heat/</span></div><div class="footer-note"><strong>You and Me,</strong>One Table, One World.</div></footer>',
  '</div>',
  '</body></html>',
].join('\n')

const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1620 }, deviceScaleFactor: 1 })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  const metrics = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }))
  if (metrics.width !== 1080 || metrics.height !== 1620) throw new Error('Unexpected cheat-sheet dimensions: ' + JSON.stringify(metrics))
  await page.screenshot({ path: outFile, type: 'png' })
  console.log('Wrote ' + outFile + ' (' + metrics.width + 'x' + metrics.height + ')')
} finally {
  await browser.close()
}
