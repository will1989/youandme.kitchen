# AGENTS.md — You & Me Kitchen working rules

You & Me Kitchen is an English-first, local-first introduction to Chinese home cooking at <https://youandme.pub/>. It was originally scaffolded from a7S Builder; the rules below replace the generic template guidance.

## Feedback-Driven UI Craft Workflow (mandatory)

When the user reports **界面卡顿**, **操作手感怪**, **页面选项太复杂**, **局部报错拖垮全站**, or **怀疑测试假通过**:

1. **Load the skill first.** Call the `software-craft-glossary` skill (`.agents/skills/software-craft-glossary/SKILL.md`) before touching the relevant code, and use its project routing table at `references/wokwise-feedback-playbook.md`.
2. **Name the craft.** Pick 1–3 concepts that fit the observed symptom (more only for a broad audit); open only those relevant term entries. Do not read the whole glossary or dump jargon.
3. **Land the fix in the same turn.** Apply the concept's Move to the code. If the user only asked for a review, report findings instead. If no term fits, say so plainly rather than forcing one.
4. **Verify with evidence.** Re-run the narrowest real check (`pnpm run lint`, `pnpm run typecheck`, the relevant `pnpm run test*`). Do not claim a pass without observed output.
5. **Explain in plain Chinese.** Tell the user: what was wrong → which named move you used (with a one-line plain-language explanation) → what changed → how you verified it. Lead with the outcome, not the jargon.

## Product boundaries

- **Speak Chinese with the user; keep the product in English.** The site, lesson copy, recipes, metadata and labels are English-first. `README.zh-CN.md` is a secondary project document, not a UI locale.
- **Brand:** public-facing copy and metadata use **You & Me Kitchen**, never the old Wokwise name. The subtitle is **Chinese cooking, made clear**; the standalone slogan is **You and Me, One Table, One World.**; the footer heritage line is **Chinese Cuisine · Intangible Cultural Heritage** beside the independent UNESCO disclaimer. Source constants live in `src/school/brand.ts`. Keep internal identifiers stable (the `wokwise:v1` storage key, `WOKWISE_*` build env vars, the Vercel project, the Windows task and `%LOCALAPPDATA%\Wokwise\mail-alert.json`).
- **Local-first.** There is no account, payment, ads, profile or external product API. Learning progress lives only in browser `localStorage` under `wokwise:v1`; do not add server accounts or send learning data anywhere.
- **Analytics is page-view-only.** `<Analytics />` in `src/routes/__root.tsx` enables Vercel Web Analytics on production: cookieless aggregate page views with no custom events, no cross-site profile and no UTM report on the Hobby plan. Never call a page view a lesson completion or claim source attribution. Local development uses the SDK debug mode and sends nothing. Do not add analytics or tracking without asking.
- **Food as care is cultural, not medical.** The eight Heritage stories are explicitly separate from the 20-dish cookbook. Treat qi, spleen/stomach and warm/cool language as traditional lenses. Do not make treatment, cure or prevention claims; preserve safety notes and source context.
- **The main content counts are deliberate:** 6 lessons, 20 recipes, 11 techniques, 15 pantry entries, 8 Heritage stories and 41 canonical public routes. Update content, tests, metadata and docs together when any count changes.
- **Use the design system.** Light Warm Rice Paper: surface `#FAF8F3`, subtle panel `#F2EFE7`, ink `#1D1C1A`, seal accent `#8F2429`. Dark Obsidian Inkstone: surface `#141311`, panel `#1D1B18`, ink `#F2EFE9`, accent `#C94A4E`. Refer to the `--a7s-*` CSS custom properties rather than scattering new hard-coded colours. Respect dark mode and reduced motion.
- **Do not leak secrets or personal data.** Never commit cookies, API keys, `.dev.vars`, `.env*` or `*.secrets.json`. The Search Console verification file and IndexNow key are intentionally public. Ask before creating billable cloud resources.

## Architecture and sources of truth

- **Stack:** TanStack Start, React 19, Vite 8, TypeScript and plain CSS. Production is Vercel at <https://youandme.pub/>; GitHub Pages mirrors the static export at <https://will1989.github.io/youandme.kitchen/>. There are 41 pre-rendered HTML pages plus `404.html`; there is no SPA catch-all rewrite.
- **Content:** `src/school/recipes.ts` (20 recipes), `src/school/lessons.ts` (6 lessons), `src/school/guides.ts` (techniques and pantry), `src/school/heritage.ts` (8 stories). The heat lesson carries an optional `quickGuide` (`src/school/wokHeat.ts`, rendered by `LessonQuickGuide.tsx`) with an answer-first question, three cues, fixes, safety copy and practice recipe links. Its page uses a search-intent title/description (`searchTitle`, `searchDescription`), while the H1 remains the lesson title. Pure helpers are in `src/school/logic.ts`; progress state is in `src/school/store.ts`. The site's page components live beside them in `src/school/*Page.tsx`.
- **Routes:** `src/routes/` uses file-based routes with thin route files. Page-specific metadata lives in `src/school/pageMeta.ts`: every known page has its own title and description; canonical and `og:url` are absolute, trailing-slash URLs on the primary origin. Unknown recipe, lesson and story ids get a not-found title and **no** canonical. Route `head` hooks take data from the content record, not hard-coded per-id blocks.
- **Discovery:** `src/school/discovery.ts` defines the 41 canonical `SITE_PATHS` and renders robots/sitemap data; `public/robots.txt` and `public/sitemap.xml` are committed generated files produced by `pnpm run generate:discovery`. Add/rename a public route or content item in content, `SITE_PATHS` and metadata, regenerate the two files, then run tests.
- **Analytics and campaign links:** production page views come from Vercel Web Analytics; social episode links carry `utm_source=x` or `utm_source=tiktok` via `scripts/social/links.mjs`. Hobby dashboard has no UTM report, and historical already-scheduled episodes keep their old copy. Never reschedule a published platform slot just to add a tag. The four-week wok-heat experiment is documented in `docs/campaigns/wok-heat/` (runbook, posts, replies, UTM links, tracker). Its assets are generated from content data: `public/guides/wok-heat-cheat-sheet.png` by `pnpm run generate:heat-sheet`, and the 10 pinned recipe cards by `pnpm run generate:pins`. The user posted the heat cheat sheet manually; the Windows Pinterest task sends one recipe card per day, while Reddit remains manual. See “Daily Pinterest recipe pins” below. Count referred visits/page views honestly (Hobby has no completion events).
- **Hosting:** `pnpm run build:pages` produces the GitHub Pages static export (base `/youandme.kitchen/` by default); `pnpm run build:vercel` sets `WOKWISE_BASE_PATH=/` for the apex deployment. `vercel.json` uses `trailingSlash: true`. `pnpm build` is only the optional Cloudflare Worker local bundle through the official `cf` CLI; do not add or run `wrangler`.
- `src/routeTree.gen.ts` is generated by `pnpm run typecheck` / route generation. Do not hand-edit it; after a typecheck check `git status` and restore generated-only churn when there is no route change.

## Checks (run from the repo root)

Requirements: **Node.js 24+**, **pnpm 10.34.5**, and Google Chrome for local Playwright runs. Use the project-pinned pnpm and avoid installing a second toolchain.

```sh
pnpm run lint             # Biome check
pnpm run typecheck        # generate routes + tsc --noEmit
pnpm run test:app         # 35 Node tests: logic, page metadata, discovery files
pnpm run test:social       # 19 social automation queue/copy/state/mail-alert checks
pnpm run test:pinterest    # 13 Pinterest queue/publisher/wrapper tests
pnpm run test:e2e          # 21 Playwright flows in Chrome
pnpm run build:pages       # 41 prerendered routes + 404.html
pnpm run build:vercel      # root-path static export
pnpm run build             # official cf Worker bundle (optional local target)
pnpm run generate:discovery # rebuild public/robots.txt + public/sitemap.xml
pnpm run generate:heat-sheet # rebuild the wok-heat Pinterest cheat sheet
pnpm run generate:pins       # rebuild the 10 recipe cards in docs/campaigns/wok-heat/pins/
pnpm run pinterest:plan    # read only: show whether a Pinterest pin is due
```

- CI (`.github/workflows/ci.yml`) runs lint, typecheck, `test:app`, `test:social`, `test:pinterest`, both static builds and `test:e2e` (Playwright Chromium via `PLAYWRIGHT_CHANNEL=chromium`). The Pages deploy workflow builds the mirror. Keep CI green.
- For a narrow change, re-run the relevant unit test and lint; for UI, metadata, routing or discovery changes also run the e2e suite and build. The full `pnpm test` runs build → typecheck → unit → social → pinterest → e2e.
- `pnpm run typecheck` may rewrite `src/routeTree.gen.ts` formatting; restore unrelated churn with `git checkout -- src/routeTree.gen.ts`. Never leave dirty generated files in a commit without a real route change.
- Tests must exercise real code paths, not merely assert a constant matches itself. Add a focused regression when fixing a defect. Existing checks guard 41 unique titles/descriptions, the homepage description length (≤160 characters after a Bing warning), canonical/og:url for every known page, unknown-id metadata, discovery files, analytics loading, and the rebranded wordmark, slogan, heritage footer and share image. They also guard the wok-heat quick answer: its search-intent title/description, cues, safety copy, three real practice links, mobile layout, anchor jump, and the linked cheat-sheet asset.

## Daily social scheduling — handle with care

- Short-video scheduling is a live posting workflow, separate from the public site: `social/episodes/`, `social/queue.json`, `scripts/social/`, and `social/state.json`. `social/state.json` is the **sole ledger**; `social/out/` and `social/logs/` are generated/ignored. Read `HANDOFF.md` for current episode state, schedules, fixes and pending checks before touching it.
- **Never run `node scripts/social/daily.mjs` without `--plan` for testing.** It renders and truly schedules posts on TikTok/X through the signed-in Edge account. To inspect, use `node scripts/social/daily.mjs --plan` (read only). Do not trigger the Windows task for a test. Never rebook a platform marked `scheduled`.
- On failure, read `social/logs/YYYY-MM-DD.log` and state first. If one platform is `scheduled`, only retry the failed platform (the daily script skips scheduled platforms; never duplicate). If a timeout happened after submission, verify on the platform before editing state. Do not falsify `scheduled` status.
- The Windows task **Wokwise Daily Social Scheduler** runs daily at 10:30 Asia/Shanghai (booking time, not publish time). It requires the user logged in, online, Edge signed in and US VPN. Current slots are TikTok 08:00 and X 04:00 Asia/Shanghai for episodes from ep5; ep1–4 have legacy 10:10/10:15. `scheduledFor` is always a China date. Do not change an already-booked slot.
- Browser automation uses the user's signed-in Edge profile through `huashu-chrome`. Only touch tabs you created or clear task-owned leftover tabs; never edit/close unrelated user tabs. If a failed attempt leaves an X draft, clear only that draft (native textarea setter + input) and handle the beforeunload affordance before closing. Never submit a leftover draft.
- Do not change `social/state.json`, queue dates or the Windows task schedule unless a real scheduling change is required and verifiable. Update `HANDOFF.md` with observed state and date-stamped facts after changes.
- The Windows task's action is `scripts/social/daily-with-alert.mjs`, a wrapper around `daily.mjs`. Only a real failure (non-zero exit, timeout or startup crash) triggers an email; success and exit code 2 (queue exhausted) stay silent. The Gmail app password is stored outside the repo at `%LOCALAPPDATA%\Wokwise\mail-alert.json`, DPAPI-encrypted for the current Windows user; never ask for it in chat, print it, or commit it. This computer was configured on 2026-12-24 and Gmail accepted the test message (see HANDOFF §5.10); do not ask the user to repeat setup unless logs show the config is missing or invalid. If mail delivery fails, keep the original exit code and read the log; the 10:45 DSH review remains the fallback. Do not revert the task action to `daily.mjs`.

## Daily Pinterest recipe pins — handle with care

- Pinterest is another live posting workflow, separate from social video and the site. `pinterest/queue.json` holds copy, assets and UTMs from the approved recipe-card pack; `pinterest/state.json` is its sole ledger for attempts, pins and public Pin URLs. Runtime logs are ignored in `pinterest/logs/`. Read the state and log before acting, and update `HANDOFF.md` with observed results.
- The Windows task **You and Me Kitchen Daily Pinterest Scheduler** runs at **11:00 Asia/Shanghai**, 2026-12-29 through 2027-01-06, with action `scripts/pinterest/publish-with-alert.mjs`. It publishes one recipe pin per day to the board `Chinese Home Cooking, Made Clear` through the user’s signed-in Edge. Exit 2 means the queue is exhausted and must stay silent. It must never touch `social/state.json`, the TikTok/X queue, or the user’s manual heat-cheat-sheet Pin (https://pin.it/4r2D7lPaD).
- **Never run the real publisher or trigger the task for testing.** Use `pnpm run pinterest:plan` (read only) and `pnpm run test:pinterest` (mocked unit tests) instead. Do not retry a pending or uncertain attempt from code or by hand: the next run only checks the board for that pending title and records it if present, otherwise stops without clicking Publish. A missing public match after an attempt is not permission to post again.
- The wrapper sends one Gmail failure notice using the existing DPAPI config when a run genuinely fails; success and exhausted are silent. Never print secrets. A failed mail alert must not hide the original exit code. The 11:30 DSH check `You & Me Kitchen Pinterest 每日发布验收` is verification, not the publisher.

## Workflow and handoff

- Follow the user's language for communication; keep code identifiers and CLI commands verbatim.
- Read `HANDOFF.md` at the start of a new session: it records live state, deployed links, decisions, accident history and scheduled followups. Read `README.md` for product structure. Do not overwrite history: append date-stamped facts and update only stale current-state references.
- Preserve user work and unrelated changes. Do not use destructive git operations, force push, or reset. Commit coherent changes with a clear conventional message; pushing `main` triggers Vercel production, the Pages workflow and CI.
- Verify claims against observed output, not memory. Report unknowns honestly (for example, scheduled ≠ actually posted; search submission ≠ indexed).
- Keep the software-craft glossary skill files intact. Before changing them, read their local You & Me Kitchen overlay/playbook; pulling upstream again would overwrite its Chinese description and project overlay.
