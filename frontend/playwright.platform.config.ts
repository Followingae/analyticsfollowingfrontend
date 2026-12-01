import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { defineConfig } from '@playwright/test'

/* The browser tests of the platform, run by scripts/platform/gate.mjs: node <@playwright/test>/cli.js test -c playwright.platform.config.ts --project <name>.
   kit, a11y, keyboard and snapshots open a stage from disk (FP_STAGE) and need no server. routes, leaks, contract, speed and behaviour need the sealed
   server and a started build (FP_SERVER, FP_WORKBENCH, FP_PORT). Local paths come from the environment, never from this file. */
const copy = basename(dirname(process.cwd())), pictures = process.env.FP_SNAPSHOTS ?? join(tmpdir(), 'fp-snapshots')
// The door of tests/platform/pace.ts, once it stands: the browser of a project that walks today's pages goes through it, loopback addresses too.
const paced = process.env.FP_PACE ? { proxy: { server: process.env.FP_PACE, bypass: '<-loopback>' } } : {}
// No browser of a test reaches the internet: every name but this PC's is unknown to it. A page of today that asks for a payment script or for a
// picture from a store outside gets a failed request, at once, and the same one in every run. The door of pace.ts refuses the same for what goes through it.
const sealed = { args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] }
export default defineConfig({
  testDir: './tests/platform',
  globalSetup: './tests/platform/pace.ts',
  tsconfig: './tsconfig.platform.json',
  outputDir: process.env.FP_OUT ?? join(tmpdir(), `fp-playwright-${copy}`),
  reporter: 'list',
  forbidOnly: true,
  fullyParallel: true,
  retries: 0,
  timeout: 60_000,
  // A picture is accepted by a person, through gate.mjs --baseline, and by nothing else.
  updateSnapshots: 'none',
  snapshotPathTemplate: `${pictures.split('\\').join('/')}/kit/{arg}{ext}`,
  expect: { toHaveScreenshot: { threshold: 0.03, maxDiffPixels: 10, animations: 'disabled', caret: 'hide' } },
  use: { browserName: 'chromium', viewport: { width: 1280, height: 800 }, locale: 'en-GB', timezoneId: 'Asia/Dubai', colorScheme: 'light', launchOptions: sealed },
  projects: [
    { name: 'kit', testMatch: 'kit.spec.ts' },
    { name: 'a11y', testMatch: 'a11y.spec.ts' },
    { name: 'keyboard', testMatch: 'keyboard.spec.ts' },
    { name: 'snapshots', testMatch: 'snapshots.spec.ts' },
    { name: 'routes', testMatch: 'e2e/routes.spec.ts', fullyParallel: false },
    // A set of pages that differed is taken once more, to the pixel: a page of today may still be loading when its picture is taken.
    { name: 'leaks', testMatch: 'e2e/leaks.spec.ts', fullyParallel: false, retries: 1, use: paced },
    { name: 'contract', testMatch: 'e2e/contract.spec.ts' },
    { name: 'speed', testMatch: 'e2e/speed.spec.ts', fullyParallel: false },
    { name: 'behaviour', testMatch: 'behaviour/*.spec.ts' },
  ],
})
