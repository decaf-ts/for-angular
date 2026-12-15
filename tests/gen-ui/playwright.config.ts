import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

/*
 * SAA-4377 — self-contained real-browser verification for the GenUI freeform
 * `visual` renderer (`buildVisualDocument`). These specs build the isolated
 * double-sandbox document straight from `src/gen-ui/visual-document.ts` and
 * drive it in Chromium, so the suite needs neither the demo application nor the
 * graph backend. Keeping it off the root webServer keeps it fast and immune to
 * concurrent app mutations.
 *
 * The Paperclip sandbox has no /etc/fonts configuration; mirror the root
 * config's fontconfig workaround so Skia can start.
 */
const needsSandboxFontConfig =
  !!process.env['PAPERCLIP_SANDBOX'] || existsSync('/paperclip/.config/fontconfig/fonts.conf');

export default defineConfig({
  testDir: './',
  // The repo-wide Vitest run collects `*.spec.ts`/`*.test.ts`; use the `.e2e.ts`
  // suffix so this browser suite is only ever run by this Playwright config.
  testMatch: '**/*.e2e.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list']],
  outputDir: process.env['GENUI_VISUAL_PW_OUT'] || '/tmp/saa4377-genui-visual-playwright',
  use: {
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
});
