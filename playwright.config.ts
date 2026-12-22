import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
/*
 * The Paperclip CI sandbox has no /etc/fonts configuration, so Skia cannot
 * resolve fonts and Chromium crashes with `SkFontMgr_FontConfigInterface: Not
 * implemented`. Only apply the fontconfig workaround in that environment
 * (detected by the sandbox flag or the sandbox's own fontconfig file); all
 * other environments are unaffected.
 */
const needsSandboxFontConfig =
  !!process.env['PAPERCLIP_SANDBOX'] || existsSync('/paperclip/.config/fontconfig/fonts.conf');

/*
 * Fall back to any Chromium already in the local Playwright cache when the
 * revision this Playwright version expects is not installed (nothing is
 * downloaded). Override with PLAYWRIGHT_CHROMIUM_EXECUTABLE.
 */
function cachedChromium(): string | undefined {
  const override = process.env['PLAYWRIGHT_CHROMIUM_EXECUTABLE'];
  if (override) return override;
  const root = join(homedir(), '.cache', 'ms-playwright');
  if (!existsSync(root)) return undefined;
  const dirs = readdirSync(root).filter((d) => d.startsWith('chromium-'));
  for (const d of dirs.sort().reverse()) {
    const bin = join(root, d, 'chrome-linux', 'chrome');
    if (existsSync(bin)) return bin;
  }
  return undefined;
}
const expectedMissing = !readdirSync(join(homedir(), '.cache', 'ms-playwright')).some((d) =>
  d.startsWith('chromium_headless_shell-1255')
);
const chromiumPath = expectedMissing ? cachedChromium() : undefined;

/**
 * Selects the graph backend port: the first free port from 3000, or an existing
 * as-graph backend only when `/graph/health/live` answers 2xx with CORS allowed
 * for the dev-server origin (see `tests/playwright/graph/backend-port.cjs`).
 * Playwright rejects an async config factory, so the probe runs as a synchronous
 * child process. The main runner publishes the chosen origin in
 * `GRAPH_BACKEND_URL`; workers inherit it and skip the scan.
 *
 * @returns The selected port and whether it is a verified, reusable backend.
 */
function selectGraphBackend(): { port: number; reuse: boolean } {
  const inherited = process.env['GRAPH_BACKEND_URL'];
  const match = inherited ? /^http:\/\/127\.0\.0\.1:(\d+)$/.exec(inherited) : null;
  if (match) return { port: Number(match[1]), reuse: true };
  const helper = join(__dirname, 'tests', 'playwright', 'graph', 'backend-port.cjs');
  const output = execFileSync(process.execPath, [helper], { encoding: 'utf8', timeout: 60_000 });
  return JSON.parse(output) as { port: number; reuse: boolean };
}

const graphBackend = selectGraphBackend();
const graphBackendUrl = `http://127.0.0.1:${graphBackend.port}`;
process.env['GRAPH_BACKEND_URL'] = graphBackendUrl;

export default defineConfig({
  testDir: './tests/playwright',
  /* The per-engine and gantt lanes have their own config (real graph backend / static Storybook). */
  testIgnore: ['**/per-engine/**', '**/gantt/**'],
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env?.['CI'],
  /* Retry on CI only */
  retries: process.env?.['CI'] ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env?.['CI'] ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'http://localhost:8110',

    /* Hands the selected graph backend origin to the app at browser bootstrap. */
    storageState: {
      cookies: [],
      origins: [
        {
          origin: 'http://localhost:8110',
          localStorage: [{ name: 'dcf.graph-backend-url', value: graphBackendUrl }],
        },
      ],
    },

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    /* Video needs the ffmpeg build this Playwright expects; skip it when absent from the local cache. */
    video: existsSync(join(homedir(), '.cache', 'ms-playwright', 'ffmpeg-1013')) ? 'on' : 'off',

    launchOptions: {
      ...(chromiumPath ? { executablePath: chromiumPath } : {}),
      ...(needsSandboxFontConfig
        ? {
            env: {
              ...process.env,
              FONTCONFIG_FILE: '/paperclip/.config/fontconfig/fonts.conf',
              FONTCONFIG_PATH: '/paperclip/.config/fontconfig',
            },
          }
        : {}),
    },
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },

    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /*
   * Same stack as upstream, but the graph backend runs on the first free port
   * from 3000 (a foreign listener on :3000 is skipped) plus the app dev server
   * on :8110.
   */
  webServer: [
    {
      command: 'npm run start:backend',
      env: {
        /*
         * The as-graph package throttles every graph route at 60 req/min
         * (`BUG-22-12-2026-04`); the preload widens the named limits for the
         * Playwright-spawned backend only.
         */
        NODE_OPTIONS: [
          process.env['NODE_OPTIONS'],
          `--require ${join(__dirname, 'tests', 'playwright', 'graph', 'backend-rate-limit.cjs')}`,
        ]
          .filter(Boolean)
          .join(' '),
        GRAPH_BACKEND_PORT: String(graphBackend.port),
        ...(process.env['GRAPH_BINARY_STORE']
          ? {}
          : { GRAPH_BINARY_STORE: 'memory', BLOBS__MEMORY__SOURCE_ID: 'playwright-graph-backend' }),
      },
      url: `${graphBackendUrl}/graph/health/live`,
      reuseExistingServer: graphBackend.reuse,
      timeout: 120_000,
      stdout: 'pipe',
      stderr: 'pipe',
    },
    {
      command: 'npm run start',
      url: 'http://localhost:8110',
      reuseExistingServer: !process.env['CI'],
      timeout: 240_000,
      stdout: 'pipe',
      stderr: 'pipe',
    },
  ],
});
