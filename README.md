# You & Me Kitchen

**You and Me, One Table, One World.**

You & Me Kitchen is an open online kitchen for learning authentic Chinese home cooking. Rooted in the living heritage of Chinese cuisine, it brings curious cooks around the world to one table. Learn the techniques, cook the dishes, and make the flavors your own.

The kitchen's promise is **Chinese cooking, finally made clear.** This is an English-first, local-first introduction written for curious cooks abroad. It teaches the moves behind the meal first, then turns those moves into dinner: six short lessons, twenty everyday dishes, eleven repeatable techniques, and a practical pantry you can actually shop for. A separate **Food as care** collection adds eight stories from the Chinese kitchen about everyday food traditions and the ways people care for one another around the table.

No account, no ads, no cookies. Progress stays in this browser; production uses cookieless, aggregate page views to improve You & Me Kitchen.

**Live on Vercel:** <https://youandme.pub/> (also <https://wokwise-will1989.vercel.app/>) · **GitHub Pages mirror:** <https://will1989.github.io/youandme.kitchen/>

![You & Me Kitchen home page](docs/screenshots/home.png)

## Try it locally

Local address: <http://127.0.0.1:5174/>

1. **Start Lesson 01** on the home page. Read the three short ideas, answer the one-question check, and the lesson is marked complete. A wrong answer is gently explained and never marks progress.
2. **Open the practice dish** — or go to **Cookbook**. Search `fanqie`, `tomato`, `wok hei`, or an ingredient; then narrow the twenty dishes with `Start here`, `Under 20 min`, `Vegetarian`, or `Saved`. Tap anywhere on a dish card to open it; the heart saves it without leaving the list.
3. **Cook along.** On a recipe page, tick off the mise en place checklist and press `Start cooking` to begin step one. Move through the steps one at a time; `View all steps` returns to the overview whenever you want to pause or check the whole method. Steps with a timer get a real kitchen timer. `Finish & mark cooked` records the dish and the techniques you practised.
4. **Explore the Pantry & techniques.** Fifteen ingredients are explained with pronunciation, taste, swaps, and allergen notes. Every technique links back to a dish where you can practise it.
5. **Visit Heritage → Food as care.** Eight everyday dishes are presented as cultural stories—what people make, why it matters to them, how to cook it, and what tradition does *not* claim. Tick the ingredient list as you go and read the safety notes before you begin.
6. **Visit My kitchen** to see lessons completed, dishes cooked, dishes saved, and the techniques you have practised. The badge in the header counts completed lessons only—answer a lesson’s quick check to raise it. Resetting progress takes a second confirmation.
7. **Share feedback** from the footer’s **Feedback & issues** link. With a GitHub account, three short issue forms cover site problems, recipe feedback, and ideas. Without one, the email button prepares a private note to the maker in your usual mail app. Recipe and Food as care pages also link to feedback with the dish already filled in.

Everything is responsive and works in light or dark mode. On a narrow phone screen, open the menu with the button in the header.

## What is in this first version

- **6 short lessons** — setup, heat, aromatics, soy sauce, stir-fry rhythm, and balance; about 26 minutes of reading with one question and one practice dish each. The heat lesson is also an **answer-first guide** to “How hot should a wok be?”, with three physical cues, too-hot/too-cool fixes, a safety note, three practice dishes, and a one-page heat cheat sheet.
- **20 complete English recipes** — from Tomato & Egg Stir-Fry to Braised Pork Belly and Potato & Beef Stew, with Fish-Fragrant Pork Strips, Kung Pao Chicken, Sweet & Sour Pork Tenderloin, and a 5-minute Hot Pot Dipping Sauce. Six are `Start here`, eleven take 20 minutes or less, and eight are vegetarian.
- **11 technique entries** — `mise`, `heat`, `aromatics`, `blanch`, `velvet`, `steam`, `braise`, `slurry`, `cold-toss`, `wok-hei`, and `balance`, each with a cue for what to look, listen, or smell for.
- **15 pantry entries** — eight on the starter shelf and seven worth upgrading to later; with honest substitutions, allergens, and a food-safety note for wood ear mushrooms.
- **Cook-along mode** — numbered steps, a `The cue` note for each step, kitchen timers, and a completion screen that marks the dish and its techniques.
- **The Heritage Kitchen: Food as care** — eight standalone food stories (Chinese yam and lotus seed congee, tangerine peel and red bean sweet soup, ginger and jujube tea, snow fungus and pear sweet soup, black sesame paste, millet and pumpkin porridge, Four-Treasure Soup, and mung bean and lily bulb soup). Each has a cultural story, a reality check, ingredients, practical steps, a tip, and its own safety notes. These are deliberately kept outside the 20-dish cookbook and its progress counts.
- **Feedback & issues** — a dedicated `/feedback` page with guided GitHub issue forms (site problem, recipe feedback, content idea) and a no-account email route to `zfw1989@gmail.com`. The site never sends anything on its own: GitHub opens in a new tab, or your mail app opens a draft you can edit before sending.

### Data and privacy

- Progress is stored only in `localStorage` under the key `wokwise:v1`: completed lessons, cooked dishes, and saved dishes.
- The ingredient checklist and quiz answers are in-page session state, not saved between visits.
- There is no account, payment, or product backend API. Lessons and recipes do not depend on an external API. The production site adds **Vercel Web Analytics** for cookieless, aggregate page views only: no cookies, no personal profile, no cross-site tracking, and no advertising pixels. Vercel derives a daily visitor count from the request; it resets daily and is not linked across sites. Local development runs the analytics SDK in debug mode and sends no analytics requests. Optional outbound links cover the UNESCO source, the National Health Commission and Centre for Food Safety references, and the feedback routes (GitHub issues or a pre-filled email draft). Nothing is submitted until you choose to send it.

### A note on UNESCO's recognition

In December 2026, UNESCO inscribed **“Chinese cuisine: knowledge and practices of the Chinese people regarding the preparation and enjoyment of food”** on the Representative List of the Intangible Cultural Heritage of Humanity.

- Official entry: <https://ich.unesco.org/en/RL/chinese-cuisine-knowledge-and-practices-of-the-chinese-people-regarding-the-preparation-and-enjoyment-of-food-02444>
- You & Me Kitchen is an independent learning project. It is **not affiliated with, endorsed by, or associated with UNESCO**. The site footer also carries the line **Chinese Cuisine · Intangible Cultural Heritage** as cultural context; it does not imply endorsement. The heritage band and the UNESCO link are informational context, not an official endorsement.

### Food as care — heritage, not a prescription

The Food as care collection is about everyday food traditions, not medical treatment. The pages explain cultural ideas such as qi, spleen and stomach, warm and cool foods, and black foods as **traditional lenses**, not as diagnoses or scientific measurements. The collection does not promise to cure, treat, or prevent any condition.

- Read each recipe's safety notes before cooking. Use only food-grade ingredients and ordinary kitchen amounts; the collection is not a herbal prescription.
- If you are pregnant or breastfeeding, take medicines, or manage a health condition, ask a qualified clinician how an ingredient fits your diet. Do not give herbal tonics or supplements to babies; honey is not safe for children under 12 months.
- The National Health Commission's 2002 food–medicine ingredient list and 2024 notice, the Centre for Food Safety (Hong Kong) infant botulism guidance, and the UNESCO entry are linked on the page as sources and context. None of them endorses You & Me Kitchen.

## Screenshots

| Learning | Cooking |
| --- | --- |
| ![Learn page](docs/screenshots/learn.png) | ![Cookbook](docs/screenshots/cookbook.png) |
| ![Lesson quiz](docs/screenshots/lesson-quiz.png) | ![Cook-along step with timer](docs/screenshots/cook-timer.png) |
| ![Pantry guide](docs/screenshots/pantry.png) | ![My kitchen progress](docs/screenshots/my-kitchen.png) |
| ![Food as care heritage collection](docs/screenshots/heritage.png) | ![Heritage recipe with safety notes](docs/screenshots/heritage-safety.png) |

More product views, including mobile and dark mode, are in [`docs/screenshots/`](docs/screenshots/).

## Product direction

The product decision for this version is **web first**. The same responsive web app covers phones, tablets, laptops, and desktops, and it lets us validate the learning experience before paying for an Apple Developer account and maintaining native iOS code. If the experience proves valuable, the next steps are a PWA install experience, then a Capacitor wrapper if store distribution becomes important. Notifications, camera-heavy features, or store discovery would be the triggers to reconsider native code; none are in v1.

### Roadmap — ideas, not current features

These are deliberately kept outside the first version so that the learning experience stays focused, local, and trustworthy:

1. **Sharing** — later, optional one-click sharing to TikTok, X, or Instagram, subject to each platform's current sharing APIs and policies. No in-app third-party SDKs or advertising pixels in v1; the separate local video scheduler is described under Daily social videos.
2. **Ingredient and cookware discovery** — later, clearly labelled links to shops for ingredients and tools. Affiliate relationships would be disclosed, and links would never change a lesson's recommendation without that label.
3. **Advertising** — only after there is validated usage. Ads would be clearly marked and would not break the current local-only privacy promise.
4. **Vertical marketplace** — much later, if the community and the learning experience validate demand. V1 contains no cart, checkout, or payments.
5. **Language versions** — English first for now. Simplified and Traditional Chinese versions are intentionally deferred until the core learning experience is validated; Traditional Chinese would need regional wording review, and each language should get its own indexable URL rather than a client-side switch.

## Development

Requirements: **Node.js 24+**, **pnpm 10.34.5**. The current project uses Node 26.15 locally. Google Chrome is needed for the Playwright end-to-end tests.

```sh
pnpm install
pnpm dev        # Vite Node SSR → http://127.0.0.1:5174/
pnpm build      # official cf build → Cloudflare Worker bundle
pnpm run build:pages  # static prerender → dist-pages/client/
```

`pnpm build` produces an optional Cloudflare Worker bundle locally through the official `cf` CLI. The public site is hosted on Vercel and mirrored on GitHub Pages from the static export instead.

On this Windows machine the `workerd` child process could not create its cache directory, so `pnpm dev` uses Vite's built-in Node dev server instead. `vite.config.ts` attaches the Cloudflare plugin only for `command === 'build'`, where the official `cf build` still produces the Worker bundle. The same workerd limitation also requires disabling runtime type generation for the local build.

### Vercel deployment

- The **wokwise** project in Vercel is linked to `will1989/youandme.kitchen` on GitHub. Pushes to `main` create production deployments; other branches get preview deployments.
- Production URL: <https://youandme.pub/> (also <https://wokwise-will1989.vercel.app/> and <https://wokwise-flax.vercel.app/>). The build is deliberately served from the root path: [`vercel.json`](vercel.json) uses `pnpm run build:vercel`, `dist-pages/client` as the output directory and `trailingSlash: true`. `scripts/build-vercel.mjs` forces `WOKWISE_BASE_PATH=/`, so the Vercel build does not inherit the `/youandme.kitchen/` prefix used by GitHub Pages.
- The 41 routes are served as their own pre-rendered HTML files plus the branded `404.html`. There is **no catch-all rewrite** to `/index.html`—that SPA shortcut would break direct links and search indexing for a pre-rendered site.
- **Custom domain:** <https://youandme.pub/> is live on Vercel with HTTPS, and <https://www.youandme.pub/> redirects to the apex with a 308. Its Aliyun DNS records are `A @ 216.198.79.1`, `A @ 64.29.17.1`, and `CNAME www → abcb33405b7b4622.vercel-dns-017.com` (the values recommended by Vercel); `www` is also attached to the Vercel project as a redirect to the apex. Vercel reports the apex as configured by A records and the `www` host as configured by CNAME (`misconfigured: false`). A newly registered domain at a Chinese registrar may first stay on `clientHold` until real-name verification is completed; once the registry publishes its NS delegation, Vercel can verify the domain and issue the HTTPS certificate.
- `pnpm run build:vercel` builds the same static export locally with root paths; `node scripts/build-pages.mjs` remains the GitHub Pages default-basename builder.

### Measurement and search discovery

- **Vercel Web Analytics** is enabled on the production project. `<Analytics />` in `src/routes/__root.tsx` sends a page view on first load and on client-side route changes. It is cookieless and aggregate; the Hobby plan includes 50,000 events per month and 30 days of history, with no Custom Events and no UTM reporting. Only page views, top pages and referrers, countries, devices, browsers, and OS are available. Lesson completion changes local state without changing the route, so it is **not** a page-view conversion and is not measured by this plan.
- **Search discovery files**: `pnpm run generate:discovery` rebuilds the committed `public/robots.txt` and `public/sitemap.xml` from the lesson, recipe, and heritage data. The sitemap lists all 41 canonical, trailing-slash URLs; both files are served in development and copied to `dist-pages/client/` on every build. Regenerate them whenever public routes or data change.
- **Campaign attribution**: the social episode copy (not in-app links) tags recipe links with `utm_source=x` or `utm_source=tiktok`. The tags start with episode 10 scheduled for 2026-12-25; episodes 1–9 were already scheduled before this change, so their platform posts keep their original untagged links (the local episode JSON is regenerated uniformly). `xCharacterCount()` models X's fixed 23-character t.co link weight when checking the 280-character limit. These UTM links are ready for later attribution work, but Hobby's dashboard does not expose UTM reports, so do not claim source attribution from it.
- **Wok-heat acquisition experiment**: the first four-week, single-focus campaign starts from the early Search Console signal for `/learn/heat/`. The [campaign runbook](docs/campaigns/wok-heat/README.md) holds the 30-day external-visit KPI, 14-day stop rule, [11 Pinterest posts](docs/campaigns/wok-heat/pinterest-posts.md), honest [Reddit reply drafts](docs/campaigns/wok-heat/reddit-replies.md), [UTM links](docs/campaigns/wok-heat/links.csv), and a [tracking sheet](docs/campaigns/wok-heat/tracker.csv). The user posted the heat cheat sheet manually; the ten recipe cards are handled by the daily local Pinterest publisher below. Reddit replies remain manual. Hobby analytics has no UTM report or lesson-completion events, so count only observable referred visits/page views and never call a page view a completion. The [first seven-day review](docs/campaigns/wok-heat/review-2026-12-29.md) found the sample too early and mixed to launch a CTA test; it records the baseline, the 2027-01-05 recheck threshold, and the homepage meta-description fix prompted by Bing.

### GitHub Pages deployment

- **Project site:** <https://will1989.github.io/youandme.kitchen/>
- [`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds, uploads, and deploys `dist-pages/client/` on every push to `main` and on manual dispatch.
- `pnpm run build:pages` pre-renders 41 routes (home, learn, cook, pantry, my-kitchen, feedback, six lessons, twenty recipes, plus the `/heritage/` collection and its eight stories), plus a branded `404.html` fallback and `.nojekyll`. It passes `WOKWISE_BASE_PATH` to Vite and TanStack Router; the local default is `/youandme.kitchen/`. CI supplies the `base_path` output from `actions/configure-pages`, so the same code works at a project path or a custom-domain root. Root-path mode has also been verified locally with `WOKWISE_BASE_PATH=/`.
- This GitHub Pages mirror has no custom domain attached; the public custom domain is served by Vercel. To use a custom domain on Pages later, add it under **Settings → Pages → Custom domain**, follow GitHub's DNS instructions, wait for verification, enable **Enforce HTTPS**, and re-run the `Deploy to GitHub Pages` workflow. `configure-pages` will then return an empty `base_path`; `scripts/build-pages.mjs` normalizes that to `/`, and links, assets, and routing switch to the root automatically.

### Daily social videos (local automation)

The You & Me Kitchen video season lives in [`social/episodes/`](social/episodes/) and [`social/queue.json`](social/queue.json): 16 vertical (1080×1920, 30 fps) English-language recipe films with burned-in subtitles, a short optional English voice-over (Windows SAPI), You & Me Kitchen's own illustrations and a closing pointer to <https://youandme.pub>. These are automation tooling, not part of the public web app and not deployed to Vercel or Pages.

```sh
node scripts/social/render-video.mjs social/episodes/003-garlic-broccoli.json
# add --stills to render review frames instead of a full MP4
node scripts/social/daily.mjs --plan       # explain the next scheduled run without changing anything
node scripts/social/daily.mjs              # render if needed, then schedule on TikTok and X
node scripts/social/daily.mjs --today=2026-12-16 --plan   # inspect a specific date
```

- Rendering uses the installed `ffmpeg`, the local Windows `Microsoft Zira Desktop` voice, and Playwright's Chromium. Results go to `social/out/<slug>/final.mp4` with `captions.srt` and `meta.json`; these large generated files and run logs are gitignored. The source of truth for what was already scheduled is [`social/state.json`](social/state.json).
- Publishing drives **TikTok Studio** and **X** natively through `huashu-chrome` and the signed-in local Edge profile. No platform passwords, cookies or API keys are stored in this repository. The current workflow expects the US VPN for TikTok Studio and the installed `huashu-chrome` browser extension; the helper code is in [`scripts/social/`](scripts/social/).
- One daily run claims the next unscheduled (or partially scheduled) episode and — from 2026-12-18 — books TikTok at **08:00** and X at **04:00**, Asia/Shanghai time; episodes 1–4 keep their original 10:10/10:15 slots. In winter these new times fall on the previous US day at 19:00 ET / 16:00 PT (TikTok) and 15:00 ET / 12:00 PT (X); after US daylight saving, the same Beijing times are one hour later in US local time. The date in `scheduledFor` is always the Asia/Shanghai date. See [`HANDOFF.md`](HANDOFF.md) §5.4 for the sources behind the choice. After each platform succeeds its state is persisted, so a retry skips what is already booked instead of posting it twice. Failures are logged to `social/logs/YYYY-MM-DD.log` and the same run can be retried safely. Native platform UI changes can require selector updates, and the queue ends after episode 16 until new films are added.
- On this Windows account the Task Scheduler task **Wokwise Daily Social Scheduler** runs `node scripts/social/daily-with-alert.mjs` every day at **10:30** local time (China Standard Time) while the user is signed in. It needs the computer awake, online, Edge signed in to both accounts, and the US VPN active. `social/state.json` is the authoritative record of which episodes and dates are already booked (see [HANDOFF.md](HANDOFF.md) §5.2 for the current snapshot); later runs add the following episodes one day ahead in the remaining queue. The 10:30 trigger is only the booking job's run time, not the publication time.
- **Failure email alerts (configured and tested on 2026-12-24).** The wrapper runs `daily.mjs` unchanged as a child process and emails the configured recipient (default `zfw1989@gmail.com`) only when the job fails (non-zero exit, timeout, or startup crash). Success and exit code 2 (queue exhausted) send no email. The Gmail app password lives only in `%LOCALAPPDATA%\Wokwise\mail-alert.json`, encrypted with Windows DPAPI for the current user — never in this repository or chat. Setup was completed on this computer at 15:25 (Asia/Shanghai), and Gmail accepted the test message at 15:26. On 2026-12-25 the first real failure did trigger a send attempt, but Gmail SMTP timed out (`Connection timeout`), so that email was not delivered. To reconfigure, run `pnpm run social:setup-alert` in your own terminal (hidden input; create a 16-character Google app password after enabling 2-step verification), then `pnpm run social:test-alert` to send a test. The 10:45 DSH review remains the fallback. If sending itself fails, the original exit code is preserved and the attempt is logged. See [HANDOFF.md](HANDOFF.md) §5.10.

### Daily Pinterest recipe pins (local automation)

After the user posted the heat cheat sheet on 2026-12-28, the remaining Pinterest work is one recipe card per day from a queue built from the approved [posting pack](docs/campaigns/wok-heat/pinterest-posts.md). The first card, Tomato & Egg Stir-Fry, was published and checked on the public board during setup at <https://www.pinterest.com/pin/1149403136196137713/>. The user's heat pin is recorded as manual and excluded from the automation queue.

- [`pinterest/queue.json`](pinterest/queue.json) is the ordered ten-pin queue; [`pinterest/state.json`](pinterest/state.json) is the authoritative ledger (not `docs/campaigns/wok-heat/tracker.csv`, which is for manual traffic metrics). The target board is [Chinese Home Cooking, Made Clear](https://www.pinterest.com/zfw1989/chinese-home-cooking-made-clear/).
- The Windows task **You and Me Kitchen Daily Pinterest Scheduler** runs `node scripts/pinterest/publish-with-alert.mjs` in the signed-in user session at **11:00 Asia/Shanghai**, daily from 2026-12-29 through 2027-01-06. It needs the computer on, internet access and Edge signed in to Pinterest. It starts with `egg-fried-rice` and works through `potato-beef-stew` by 2027-01-06, never more than one successful pin per Shanghai day; after that it exits 2 silently and sends no email. A transient failure sends the same Gmail failure alert used by the social scheduler (see above). A separate 11:30 DSH review checks the result.
- Native UI publishing uses the logged-in Edge profile through `huashu-chrome`; no cookies or Pinterest password live in the repo. Before Publish the script verifies the exact title, link, description, alt text, board and enabled button after autosave. It records `published` **only after finding the exact title on the public board**. If the outcome is uncertain it keeps a `pending` marker and the next run only checks the board — it never clicks Publish again automatically, so it cannot double-post on a retry.
- Read-only checks: `pnpm run pinterest:plan` (does not open a browser or write state) and `pnpm run test:pinterest`. Never run the real publisher as a test or edit `pinterest/state.json` to pretend a pin is published. `pinterest/logs/` is gitignored.

### Checks

```sh
pnpm run lint         # Biome check
pnpm run typecheck    # generate routes + tsc --noEmit
pnpm run test:app     # 35 Node tests (logic, metadata, discovery)
pnpm run test:social  # 19 checks for the social video queue, copy limits, schedule state and failure alerts
pnpm run test:pinterest # 12 checks for the Pinterest queue, ledger, one-per-day gate, browser safety and failure alerts
pnpm run test:e2e     # 21 Playwright tests in Chrome (lesson, cookbook, cook-along, kitchen, heritage, analytics, metadata, mobile, dark)
pnpm test             # build → typecheck → test:app → test:social → test:pinterest → test:e2e
pnpm run build:pages  # static export used by the GitHub Pages workflow
pnpm run generate:discovery # regenerate public/robots.txt and public/sitemap.xml from route data
pnpm run generate:heat-sheet # rebuild the 1080×1620 wok-heat Pinterest cheat sheet
pnpm run generate:pins       # rebuild the 10 recipe pins in docs/campaigns/wok-heat/pins/
pnpm run pinterest:plan       # read-only: which pin is due next (no browser, no state change)
```

CI runs lint, typecheck, `test:app`, `test:social`, `test:pinterest`, both static builds and `test:e2e` in Playwright Chromium (`PLAYWRIGHT_CHANNEL=chromium`). Local `test:e2e` uses installed Google Chrome by default.

### Stack and structure

- **TanStack Start** with **React 19** and **Vite 8**; TypeScript; plain CSS built on the `--a7s-*` token system.
- **Vercel** hosts production at <https://youandme.pub/>; **GitHub Pages** mirrors the static export, deployed by GitHub Actions from `main`.
- **Cloudflare Workers** is an optional build target via the official `cf` CLI (`pnpm build`); it is not deployed by these scripts.
- **Biome** for linting, Node's built-in test runner for logic, and **Playwright** with the installed Chrome channel for browser flows.

```
src/
  routes/          TanStack Start file routes (/, /learn, /cook, /pantry, /my-kitchen, /heritage, /feedback)
  school/
    types.ts       typed domain model: recipes, lessons, techniques, pantry, progress
    recipes.ts     20 complete recipes
    lessons.ts     6 lessons with checks and practice dishes
    wokHeat.ts     answer-first heat guide data (question, cues, rescues, safety, practice dishes)
    LessonQuickGuide.tsx  renders the heat quick answer and links to its cheat sheet
    guides.ts      11 techniques and 15 pantry entries
    heritage.ts    eight Food as care stories, concepts, principles and sources
    feedback.ts    GitHub issue-form and privacy-friendly email link helpers
    logic.ts       pure filtering, searching and progress helpers
    store.ts       localStorage-backed progress store
    *.tsx          pages (including HeritagePage and HeritageRecipePage), shared UI, icons and the original wok illustration
  style.css        responsive light/dark visual system
tests/
  school/          logic tests
  social/          queue, caption-length and scheduling-state checks for daily videos
  pinterest/       queue, daily gate, board-title matching, wrapper safety and alert checks
  e2e/             Playwright product flows
docs/screenshots/  current product screenshots
docs/campaigns/wok-heat/  four-week acquisition campaign: runbook, posts, links, tracker and pins
.github/workflows/ CI and GitHub Pages deployment definitions
.github/ISSUE_TEMPLATE/ guided GitHub issue forms for site, recipe and idea feedback
scripts/build-pages.mjs  static export, fallback and .nojekyll builder
scripts/generate-wok-heat-cheat-sheet.mjs  renders the public heat cheat sheet from lesson data
scripts/generate-pinterest-recipe-cards.mjs  renders the 10 recipe pins from recipe data
scripts/social/    local video renderer, narration and native TikTok/X scheduling adapters
scripts/pinterest/ daily Pinterest queue gate, board-verified publisher and failure-alert wrapper
social/            episode scripts, video styling, queue and scheduling state (generated videos are ignored)
pinterest/         recipe-pin queue, published-state ledger and ignored run logs
```

## Credits and license

Built on the **a7S Builder v1.0.0** open-source starter (MIT) and scaffolded with the official starter generator. The original license is preserved in [LICENSE](LICENSE).
