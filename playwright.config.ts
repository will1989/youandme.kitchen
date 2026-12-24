import { defineConfig } from '@playwright/test'

const port = 5174
const baseURL = `http://127.0.0.1:${port}`
const pnpm = process.env.npm_execpath
const channel = process.env.PLAYWRIGHT_CHANNEL ?? 'chrome'

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL,
    browserName: 'chromium',
    channel,
    headless: true,
    viewport: { width: 1440, height: 1000 },
    locale: 'en-US',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    // Running the suite from `pnpm test:e2e` hands us the pnpm entry point.
    // The fallback keeps `npx playwright test` working too.
    command: pnpm
      ? `"${process.execPath}" "${pnpm}" run dev`
      : 'npm run dev',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
})
