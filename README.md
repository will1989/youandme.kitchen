# Wokwise

**Chinese cooking, finally made clear.**

Wokwise is a calm, local-first introduction to Chinese home cooking, written for curious cooks abroad. It teaches the moves behind the meal first, then turns those moves into dinner: six short lessons, sixteen everyday dishes, eleven repeatable techniques, and a practical pantry you can actually shop for.

No account, no ads, no external APIs. Progress stays in this browser.

**Live preview (GitHub Pages):** <https://will1989.github.io/youandme.kitchen/>

![Wokwise home page](docs/screenshots/home.png)

## Try it locally

Local address: <http://127.0.0.1:5174/>

1. **Start Lesson 01** on the home page. Read the three short ideas, answer the one-question check, and the lesson is marked complete. A wrong answer is gently explained and never marks progress.
2. **Open the practice dish** — or go to **Cookbook**. Search `fanqie`, `tomato`, `wok hei`, or an ingredient; then narrow the sixteen dishes with `Start here`, `Under 20 min`, `Vegetarian`, or `Saved`.
3. **Cook along.** On a recipe page, tick off the mise en place checklist, press `Start cook-along`, and move through the steps one at a time. Steps with a timer get a real kitchen timer. `Finish & mark cooked` records the dish and the techniques you practised.
4. **Explore the Pantry & techniques.** Fifteen ingredients are explained with pronunciation, taste, swaps, and allergen notes. Every technique links back to a dish where you can practise it.
5. **Visit My kitchen** to see lessons completed, dishes cooked, dishes saved, and the techniques you have practised. Resetting progress takes a second confirmation.

Everything is responsive and works in light or dark mode. On a narrow phone screen, open the menu with the button in the header.

## What is in this first version

- **6 short lessons** — setup, heat, aromatics, soy sauce, stir-fry rhythm, and balance; about 26 minutes of reading with one question and one practice dish each.
- **16 complete English recipes** — from Tomato & Egg Stir-Fry to Braised Pork Belly and Potato & Beef Stew. Six are `Start here`, ten take 20 minutes or less, and eight are vegetarian.
- **11 technique entries** — `mise`, `heat`, `aromatics`, `blanch`, `velvet`, `steam`, `braise`, `slurry`, `cold-toss`, `wok-hei`, and `balance`, each with a cue for what to look, listen, or smell for.
- **15 pantry entries** — eight on the starter shelf and seven worth upgrading to later; with honest substitutions, allergens, and a food-safety note for wood ear mushrooms.
- **Cook-along mode** — numbered steps, a `The cue` note for each step, kitchen timers, and a completion screen that marks the dish and its techniques.

### Data and privacy

- Progress is stored only in `localStorage` under the key `wokwise:v1`: completed lessons, cooked dishes, and saved dishes.
- The ingredient checklist and quiz answers are in-page session state, not saved between visits.
- There is no backend, account, payment, analytics, or third-party API. External network access is not needed to use the app; the only external link is the optional UNESCO source in the heritage band and footer.

### A note on UNESCO's recognition

In December 2026, UNESCO inscribed **“Chinese cuisine: knowledge and practices of the Chinese people regarding the preparation and enjoyment of food”** on the Representative List of the Intangible Cultural Heritage of Humanity.

- Official entry: <https://ich.unesco.org/en/RL/chinese-cuisine-knowledge-and-practices-of-the-chinese-people-regarding-the-preparation-and-enjoyment-of-food-02444>
- Wokwise is an independent learning project. It is **not affiliated with, endorsed by, or associated with UNESCO**. The heritage band and the UNESCO link are informational context, not an official endorsement.

## Screenshots

| Learning | Cooking |
| --- | --- |
| ![Learn page](docs/screenshots/learn.png) | ![Cookbook](docs/screenshots/cookbook.png) |
| ![Lesson quiz](docs/screenshots/lesson-quiz.png) | ![Cook-along step with timer](docs/screenshots/cook-timer.png) |
| ![Pantry guide](docs/screenshots/pantry.png) | ![My kitchen progress](docs/screenshots/my-kitchen.png) |

More product views, including mobile and dark mode, are in [`docs/screenshots/`](docs/screenshots/).

## Product direction

The product decision for this version is **web first**. The same responsive web app covers phones, tablets, laptops, and desktops, and it lets us validate the learning experience before paying for an Apple Developer account and maintaining native iOS code. If the experience proves valuable, the next steps are a PWA install experience, then a Capacitor wrapper if store distribution becomes important. Notifications, camera-heavy features, or store discovery would be the triggers to reconsider native code; none are in v1.

### Roadmap — ideas, not current features

These are deliberately kept outside the first version so that the learning experience stays focused, local, and trustworthy:

1. **Sharing** — later, optional one-click sharing to TikTok, X, or Instagram, subject to each platform's current sharing APIs and policies. No tracking pixels or auto-posting in v1.
2. **Ingredient and cookware discovery** — later, clearly labelled links to shops for ingredients and tools. Affiliate relationships would be disclosed, and links would never change a lesson's recommendation without that label.
3. **Advertising** — only after there is validated usage. Ads would be clearly marked and would not break the current local-only privacy promise.
4. **Vertical marketplace** — much later, if the community and the learning experience validate demand. V1 contains no cart, checkout, or payments.

## Development

Requirements: **Node.js 24+**, **pnpm 10.34.5**. The current project uses Node 26.15 locally. Google Chrome is needed for the Playwright end-to-end tests.

```sh
pnpm install
pnpm dev        # Vite Node SSR → http://127.0.0.1:5174/
pnpm build      # official cf build → Cloudflare Worker bundle
pnpm run build:pages  # static prerender → dist-pages/client/
```

`pnpm build` produces an optional Cloudflare Worker bundle locally through the official `cf` CLI. The public preview is hosted on GitHub Pages from the static export instead.

On this Windows machine the `workerd` child process could not create its cache directory, so `pnpm dev` uses Vite's built-in Node dev server instead. `vite.config.ts` attaches the Cloudflare plugin only for `command === 'build'`, where the official `cf build` still produces the Worker bundle. The same workerd limitation also requires disabling runtime type generation for the local build.

### GitHub Pages deployment

- **Project site:** <https://will1989.github.io/youandme.kitchen/>
- [`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds, uploads, and deploys `dist-pages/client/` on every push to `main` and on manual dispatch.
- `pnpm run build:pages` pre-renders 27 routes (home, learn, cook, pantry, my-kitchen, six lessons, and sixteen recipes), plus a branded `404.html` fallback and `.nojekyll`. It passes `WOKWISE_BASE_PATH` to Vite and TanStack Router; the local default is `/youandme.kitchen/`. CI supplies the `base_path` output from `actions/configure-pages`, so the same code works at a project path or a custom-domain root. Root-path mode has also been verified locally with `WOKWISE_BASE_PATH=/`.
- **Custom domain later:** no custom domain is attached yet. After `youandme.kitchen` is registered, add it under **Settings → Pages → Custom domain**, follow GitHub's DNS instructions (ALIAS/A records for an apex domain as documented by GitHub, or a CNAME for `www`), wait for verification, enable **Enforce HTTPS**, and re-run the `Deploy to GitHub Pages` workflow. `configure-pages` will then return an empty `base_path`; `scripts/build-pages.mjs` normalizes that to `/`, and the re-run switches links, assets, and routing to the root automatically.

### Checks

```sh
pnpm run lint         # Biome check
pnpm run typecheck    # generate routes + tsc --noEmit
pnpm run test:app     # 19 Node logic tests (data, search, filters, progress, timers)
pnpm run test:e2e     # 10 Playwright tests in Chrome (lesson, cookbook, cook-along, kitchen, mobile, dark)
pnpm test             # build → typecheck → test:app → test:e2e
pnpm run build:pages  # static export used by the GitHub Pages workflow
```

### Stack and structure

- **TanStack Start** with **React 19** and **Vite 8**; TypeScript; plain CSS built on the `--a7s-*` token system.
- **GitHub Pages** hosts the public static export, deployed by GitHub Actions from `main`.
- **Cloudflare Workers** is an optional build target via the official `cf` CLI (`pnpm build`); it is not deployed by these scripts.
- **Biome** for linting, Node's built-in test runner for logic, and **Playwright** with the installed Chrome channel for browser flows.

```
src/
  routes/          TanStack Start file routes (/, /learn, /cook, /pantry, /my-kitchen)
  school/
    types.ts       typed domain model: recipes, lessons, techniques, pantry, progress
    recipes.ts     16 complete recipes
    lessons.ts     6 lessons with checks and practice dishes
    guides.ts      11 techniques and 15 pantry entries
    logic.ts       pure filtering, searching and progress helpers
    store.ts       localStorage-backed progress store
    *.tsx          pages, shared UI, icons and the original wok illustration
  style.css        responsive light/dark visual system
tests/
  school/          logic tests
  e2e/             Playwright product flows
docs/screenshots/  current product screenshots
.github/workflows/ CI and GitHub Pages deployment definitions
scripts/build-pages.mjs  static export, fallback and .nojekyll builder
```

## Credits and license

Built on the **a7S Builder v1.0.0** open-source starter (MIT) and scaffolded with the official starter generator. The original license is preserved in [LICENSE](LICENSE).
