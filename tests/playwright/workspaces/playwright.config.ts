import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

/*
 * SAA-4397 — self-contained real-browser verification for the SAA-4366
 * workspace activity surface (active sessions, archive follow-up, bounded-index
 * tag). SAA-4366 is a `for-angular` component surface: the demo application does
 * not route `HarnessWorkspacesPage` and the isolated state is driven by the
 * `HarnessUiApi` fake, so this suite renders the activity markup from the same
 * pure model the component consumes (`workspace-activity-model.ts`), the
 * component `theme.ts` slots and the compiled `src/assets/core.css` utilities. The Vitest component spec
 * (`harness-workspaces-page.component.spec.ts`) pins the template parity with
 * the fake API; this suite captures the user-visible states in Chromium.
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
  outputDir: process.env['WORKSPACE_ACTIVITY_PW_OUT'] || '/tmp/saa4397-workspace-activity-playwright',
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
