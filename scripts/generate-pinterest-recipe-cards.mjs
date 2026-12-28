import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { RECIPES } from '../src/school/data.ts'
import { TECHNIQUE_MAP } from '../src/school/data.ts'

// First Pinterest batch: recognisable dishes across quick, vegetarian, wok and weekend cooking.
export const PIN_RECIPE_IDS = [
  'tomato-egg',
  'egg-fried-rice',
  'scallion-oil-noodles',
  'hand-torn-cabbage',
  'mapo-tofu',
  'pepper-pork',
  'kung-pao-chicken',
  'sweet-sour-pork-tenderloin',
  'braised-pork-belly',
  'potato-beef-stew',
]

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'docs', 'campaigns', 'wok-heat', 'pins')
mkdirSync(outDir, { recursive: true })
const favicon = readFileSync(join(root, 'public', 'favicon.svg'), 'utf8').trim()
const tones = {
  tomato: ['#f8dad0', '#f1b5a3', '#c9573e', '#672619'],
  jade: ['#d8ebde', '#a9d1bc', '#4b806b', '#1c4235'],
  gold: ['#f8eac3', '#ebcf8b', '#c19543', '#593f10'],
  clay: ['#f2ded0', '#dfb49b', '#a86949', '#552d19'],
  plum: ['#eedde7', '#d6b0c6', '#8d5573', '#482136'],
}
const esc = (value) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char)
const levelLabel = { 1: 'Easy start', 2: 'Building up', 3: 'Weekend project' }

const styles = [
  ':root{--paper:#f7f1e4;--cream:#fcf7ec;--surface:#fffcf5;--ink:#241e18;--soft:#4b4034;--muted:#766654;--red:#aa402a;--red-deep:#8a301d;--gold:#bb8e36;--forest:#20382f;--forest-ink:#f6efe0;--forest-muted:#bdcdc1;--forest-gold:#e4c07b;--hairline:rgba(43,31,20,.15);--serif:"Iowan Old Style","Palatino Linotype","Book Antiqua",Palatino,Georgia,serif;--sans:"Aptos","Segoe UI","Helvetica Neue",Arial,sans-serif}',
  '*{box-sizing:border-box}html,body{margin:0;width:1000px;height:1500px}body{background:var(--paper);color:var(--ink);font-family:var(--sans);-webkit-font-smoothing:antialiased}',
  '.sheet{position:relative;width:1000px;height:1500px;padding:52px 64px 50px;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(180deg,var(--tone-soft) 0%,var(--tone-soft) 36%,var(--paper) 78%)}',
  '.sheet:before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(43,31,20,.10) 1px,transparent 1px);background-size:28px 28px;mask-image:linear-gradient(180deg,black,transparent 55%);opacity:.38;pointer-events:none}',
  '.top,.main,.foot{position:relative;z-index:1}.top{display:flex;align-items:center;justify-content:space-between}',
  '.brand{display:flex;align-items:center;gap:15px}.brand svg{width:53px;height:53px;flex:none}.brand-name{font:700 37px/1.1 var(--serif);letter-spacing:.003em}.brand-sub{margin-top:4px;font-size:13px;font-weight:700;letter-spacing:.17em;color:var(--soft)}',
  '.index{font-size:16px;font-weight:800;letter-spacing:.16em;color:var(--tone-ink)}',
  '.top-rule{height:1.5px;background:rgba(43,31,20,.18);margin-top:24px}',
  '.main{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center}',
  '.plate{position:relative;margin-top:35px;width:360px;height:360px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 36% 30%,var(--surface),var(--tone-mid) 74%,var(--tone) 160%);box-shadow:0 24px 50px rgba(52,31,12,.14),inset 0 0 0 2px rgba(255,252,245,.48)}',
  '.plate:before{content:"";position:absolute;width:415px;height:415px;border:2px dashed rgba(43,31,20,.22);border-radius:50%}.plate:after{content:"";position:absolute;width:18px;height:18px;border-radius:50%;background:var(--tone);right:-30px;top:70px;box-shadow:-410px 160px 0 -2px var(--gold),-54px 318px 0 -5px var(--tone)}.dish-emoji{font-family:"Segoe UI Emoji","Apple Color Emoji",sans-serif;font-size:218px;line-height:1;filter:drop-shadow(0 14px 14px rgba(55,32,14,.17));transform:rotate(-4deg)}',
  '.category{margin-top:38px;font-size:18px;font-weight:800;letter-spacing:.18em;color:var(--tone-ink);text-transform:uppercase}',
  'h1{margin:12px 0 0;font-family:var(--serif);font-weight:700;line-height:.98;letter-spacing:-.032em;text-wrap:balance}h1.size-xl{font-size:98px}h1.size-lg{font-size:88px}h1.size-md{font-size:76px}h1.size-sm{font-size:67px}',
  '.chinese{margin:19px 0 0;color:var(--tone-ink);font:italic 28px/1.3 var(--serif);letter-spacing:.015em}.chinese b{font-style:normal;font-weight:600;font-size:31px}.chinese .dot{display:inline-block;margin:0 9px;color:var(--tone)}',
  '.desc{margin:24px auto 0;max-width:820px;font:400 34px/1.44 var(--serif);color:var(--soft);text-wrap:balance}',
  '.facts{margin-top:24px;display:flex;align-items:stretch;justify-content:center;border:1.5px solid var(--hairline);background:rgba(255,252,245,.72);border-radius:18px;overflow:hidden}.fact{padding:12px 25px;border-left:1.5px solid var(--hairline)}.fact:first-child{border-left:0}.fact b{display:block;font:700 27px/1.1 var(--serif)}.fact span{display:block;margin-top:5px;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}',
  '.practise{margin-top:16px;font-size:19px;line-height:1.4;color:var(--muted)}.practise strong{color:var(--soft);font-weight:700;letter-spacing:.07em;text-transform:uppercase;font-size:14px}',
  '.why{margin-top:20px;max-width:830px;padding-top:15px;border-top:1.5px solid var(--hairline)}.why span{display:block;margin-bottom:5px;color:var(--tone-ink);font:800 13px/1.3 var(--sans);letter-spacing:.16em;text-transform:uppercase}.why p{margin:0;font:400 26px/1.43 var(--serif);color:var(--soft);text-wrap:balance}',
  '.footer{margin-top:22px;display:flex;align-items:center;justify-content:space-between;gap:18px;background:var(--forest);color:var(--forest-ink);border-radius:21px;padding:22px 27px 23px;text-align:left}',
  '.footer small{display:block;color:var(--forest-gold);font-size:14px;font-weight:800;letter-spacing:.17em;text-transform:uppercase}.footer-url{display:block;margin-top:5px;color:var(--forest-ink);font-family:var(--serif);font-weight:650;line-height:1.12;letter-spacing:-.005em;word-break:break-word}',
  '.footer .side{flex:none;color:var(--forest-muted);font-size:17px;line-height:1.45;text-align:right}.footer .side strong{display:block;color:var(--forest-gold);font-size:18px;letter-spacing:.01em}',
].join('\n')

const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1500 }, deviceScaleFactor: 1 })
  for (const [index, id] of PIN_RECIPE_IDS.entries()) {
    const recipe = RECIPES.find((item) => item.id === id)
    if (!recipe) throw new Error('Missing pin recipe ' + id)
    const tone = tones[recipe.tone]
    const nameClass = recipe.name.length >= 30 ? 'size-sm' : recipe.name.length >= 24 ? 'size-md' : recipe.name.length >= 17 ? 'size-lg' : 'size-xl'
    const url = 'youandme.pub/cook/' + recipe.id + '/'
    const urlSize = url.length > 43 ? 28 : url.length > 38 ? 31 : url.length > 32 ? 35 : 40
    const tags = [recipe.category, recipe.vegetarian ? 'Vegetarian' : '', recipe.starter ? 'Starter' : ''].filter(Boolean).join(' · ')
    const techniques = recipe.techniques.map((techId) => TECHNIQUE_MAP.get(techId)?.name).filter(Boolean).join(' · ')
    const html = [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + esc(recipe.name) + ' — You & Me Kitchen</title><style>' + styles + ':root{%s}</style></head><body>'.replace('%s', '--tone:' + tone[2] + ';--tone-mid:' + tone[1] + ';--tone-soft:' + tone[0] + ';--tone-ink:' + tone[3] + ';'),
      '<div class="sheet">',
      '<header class="top"><div class="brand">' + favicon + '<div><div class="brand-name">You &amp; Me Kitchen</div><div class="brand-sub">CHINESE COOKING, MADE CLEAR</div></div></div><div class="index">RECIPE ' + String(index + 1).padStart(2, '0') + ' / 10</div></header>',
      '<div class="top-rule"></div>',
      '<main class="main"><div class="plate"><span class="dish-emoji">' + recipe.emoji + '</span></div>',
      '<div class="category">' + esc(tags) + '</div>',
      '<h1 class="' + nameClass + '">' + esc(recipe.name) + '</h1>',
      '<p class="chinese"><b lang="zh-Hans">' + esc(recipe.chinese) + '</b><span class="dot">·</span>' + esc(recipe.pinyin) + '</p>',
      '<p class="desc">' + esc(recipe.description) + '</p>',
      '<div class="facts"><div class="fact"><b>' + recipe.time + ' min</b><span>Total time</span></div><div class="fact"><b>' + recipe.servings + '</b><span>' + (recipe.servings === 1 ? 'Serving' : 'Servings') + '</span></div><div class="fact"><b>' + recipe.ingredients.length + ' ingredients</b><span>' + recipe.steps.length + ' steps</span></div></div>',
      '<p class="practise"><strong>You will practise</strong> &nbsp; ' + esc(techniques) + '</p>',
      '<div class="why"><span>Why it matters</span><p>' + esc(recipe.why) + '</p></div>',
      '</main>',
      '<footer class="footer"><div><small>Free recipe · step by step</small><span class="footer-url" style="font-size:' + urlSize + 'px">' + esc(url) + '</span></div><div class="side"><strong>No sign-up</strong>Cook it tonight.</div></footer>',
      '</div></body></html>',
    ].join('\n')
    await page.setContent(html, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    const metrics = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, footerBottom: document.querySelector('.footer')?.getBoundingClientRect().bottom }))
    if (metrics.width !== 1000 || metrics.height !== 1500 || !metrics.footerBottom || metrics.footerBottom > 1500) throw new Error('Pin overflow for ' + id + ': ' + JSON.stringify(metrics))
    await page.screenshot({ path: join(outDir, id + '.png'), type: 'png' })
    console.log('pin', String(index + 1).padStart(2, '0'), id, metrics.footerBottom?.toFixed(1))
  }
} finally {
  await browser.close()
}
