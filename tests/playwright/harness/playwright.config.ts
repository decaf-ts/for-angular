import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

/*
 * SAA-4394 — self-contained real-browser verification for the SAA-4365 memory
 * skill-management surface.
 *
 * The shared `/workspaces/decaf-ts` tree exposes
 * `HarnessMemorySkillsComponent` from `@decaf-ts/for-angular/harness-ui` but the
 * demo application does not route it, and the B6 `memory` controller (SAA-4356)
 * is not mounted yet, so there is no live page to drive. This suite renders the
 * surface markup from the same pure helpers the component consumes
 * (`harness-memory.types.ts`) and the component's own inline styles, then
 * captures the user-visible discovery / rename / merge / custom-root / history
 * states in Chromium. The live backend integration run remains SAA-4370 once B6
 * lands.
 *
 * The Paperclip sandbox has no /etc/fonts configuration; mirror the root
 * config's fontconfig workaround so Skia can start.
 */
const needsSandboxFontConfig =
  !!process.env["PAPERCLIP_SANDBOX"] ||
  existsSync("/paperclip/.config/fontconfig/fonts.conf");

export default defineConfig({
  testDir: "./",
  // The repo-wide Vitest run collects `*.spec.ts`/`*.test.ts`; use the `.e2e.ts`
  // suffix so this browser suite is only run by this Playwright config.
  testMatch: "**/*.e2e.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  outputDir:
    process.env["MEMORY_SKILLS_PW_OUT"] || "/tmp/saa4394-memory-skills-playwright",
  use: {
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
    ...(needsSandboxFontConfig
      ? {
          launchOptions: {
            env: {
              ...process.env,
              FONTCONFIG_FILE: "/paperclip/.config/fontconfig/fonts.conf",
              FONTCONFIG_PATH: "/paperclip/.config/fontconfig",
            },
          },
        }
      : {}),
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
