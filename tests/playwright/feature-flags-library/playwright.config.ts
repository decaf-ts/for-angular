import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/*
 * SAA-6233 — self-contained real-browser verification of the
 * `@decaf-ts/for-angular/feature-flags` library surface (`[dcfFeatureFlag]` and
 * `FeatureFlagsService`). The harness is a minimal standalone Angular app
 * served by a Vite dev server with `@analogjs/vite-plugin-angular`; it imports
 * only the real library subpath and wires a local controllable
 * `FeatureFlagAdapter` exposed on `window.__featureFlagsHarness`.
 *
 * The Paperclip sandbox has no /etc/fonts configuration; mirror the root
 * config's fontconfig workaround so Skia can start.
 */
const harnessDir = __dirname;
const needsSandboxFontConfig =
  !!process.env['PAPERCLIP_SANDBOX'] ||
  existsSync('/paperclip/.config/fontconfig/fonts.conf');

const PORT = 8137;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: harnessDir,
  // The repo-wide Vitest run collects `*.spec.ts`/`*.test.ts`; use the `.e2e.ts`
  // suffix so this browser suite is only run by this Playwright config.
  testMatch: '**/*.e2e.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [['list']],
  outputDir:
    process.env['FEATURE_FLAGS_LIBRARY_PW_OUT'] ||
    '/tmp/saa6233-feature-flags-library-playwright',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    ...(needsSandboxFontConfig
      ? {
          launchOptions: {
            env: {
              ...process.env,
              FONTCONFIG_FILE: '/paperclip/.config/fontconfig/fonts.conf',
              FONTCONFIG_PATH: '/paperclip/.config/fontconfig',
            },
          },
        }
      : {}),
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `npx vite --config ${JSON.stringify(
      `${harnessDir}/vite.config.ts`
    )} --host 127.0.0.1 --port ${PORT} --strictPort`,
    cwd: resolve(harnessDir, '..', '..', '..'),
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
