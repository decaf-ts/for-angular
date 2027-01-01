/**
 * @module tests/playwright/feature-flags.i18n-screenshots.spec
 * @description Mandatory decaf-ts UI i18n screenshot test for the lazy-loaded
 * `/feature-flags` route (SAA-2446). Produces the numbered localization
 * screenshots (report mode) and the plain user-guide screenshots (normal mode)
 * that Technical Documentation Specialist consumes, plus a stable `mapping.json`.
 *
 * Structural logic (mode detection, scenario iteration, overlay injection,
 * mapping output and the afterAll completeness check) is reused from the
 * `decaf-ts-tests-ui-i18n-screenshots` template. Only the SCENARIOS list and
 * the app-specific setup helpers are project-specific.
 *
 * Run:
 *  - normal:  `UI_REPORT_MODE=false npx playwright test --config=./playwright.config.ts tests/playwright/feature-flags.i18n-screenshots.spec.ts`
 *  - report:  `UI_REPORT_MODE=true DECAF__I18N__ENABLED=false npx playwright test --config=./playwright.config.ts tests/playwright/feature-flags.i18n-screenshots.spec.ts`
 */

import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const isReportMode = process.env['UI_REPORT_MODE'] === 'true';

// The app under test reads DECAF__I18N__ENABLED from globalThis at bootstrap
// (see src/app/app.config.ts). In report mode the app MUST have booted with i18n
// disabled so DecafTranslatePipe renders the raw key. The test-runner env var is
// a guard; the browser flag is set by addInitScript below.
if (isReportMode && process.env['DECAF__I18N__ENABLED'] !== 'false') {
  throw new Error(
    'UI_REPORT_MODE=true requires the app to have booted with i18n disabled ' +
      '(DECAF__I18N__ENABLED=false) -- set it on the npm script that runs this test.'
  );
}

// Every translation key the `/feature-flags` page can render. In report mode
// DecafTranslatePipe returns the raw key, so the overlay numbers every rendered
// element whose trimmed text equals one of these keys, in document order.
const MANDATED_KEYS = new Set([
  'menu.featureflags',
  'featureFlags.title',
  'featureFlags.intro',
  'featureFlags.provider_active',
  'featureFlags.provider_default',
  'featureFlags.loading',
  'featureFlags.on',
  'featureFlags.off',
  'featureFlags.panel.title',
  'featureFlags.panel.hint',
  'featureFlags.flags.demoClass',
  'featureFlags.flags.demoField',
  'featureFlags.flags.demoRender',
  'featureFlags.flags.demoHideAlias',
  'featureFlags.flags.demoStackA',
  'featureFlags.flags.demoStackB',
  'featureFlags.flags.demoComposeA',
  'featureFlags.flags.demoComposeB',
  'featureFlags.flags.demoFormFlag',
  'featureFlags.flags.baselineDenied',
  'featureFlags.flags.operationDelete',
  'featureFlags.states.renderAllowed',
  'featureFlags.states.renderDenied',
  'featureFlags.sections.class.title',
  'featureFlags.sections.class.hint',
  'featureFlags.sections.field.title',
  'featureFlags.sections.field.hint',
  'featureFlags.sections.baseline.title',
  'featureFlags.sections.baseline.hint',
  'featureFlags.sections.stacked.title',
  'featureFlags.sections.stacked.hint',
  'featureFlags.sections.composition.title',
  'featureFlags.sections.composition.hint',
  'featureFlags.sections.form.title',
  'featureFlags.sections.form.hint',
  'featureFlags.sections.evaluation.title',
  'featureFlags.sections.evaluation.hint',
  'featureFlags.sections.backend.title',
  'featureFlags.sections.backend.hint',
  'featureFlags.form.controls',
  'featureFlags.form.values',
  'featureFlags.form.valid',
  'featureFlags.form.submit',
  'featureFlags.form.submitted_valid',
  'featureFlags.evaluation.flag',
  'featureFlags.evaluation.value',
  'featureFlags.evaluation.reason',
  'featureFlags.evaluation.error',
  'featureFlags.evaluation.unknown',
  'featureFlags.evaluation.notReady',
  'featureFlags.backend.status',
  'featureFlags.fields.classField',
  'featureFlags.fields.flagField',
  'featureFlags.fields.renderField',
  'featureFlags.fields.hideAliasField',
  'featureFlags.fields.alwaysField',
  'featureFlags.fields.forwardStack',
  'featureFlags.fields.reverseStack',
  'featureFlags.fields.anyField',
  'featureFlags.fields.allField',
  'featureFlags.fields.hiddenRequired',
  'featureFlags.fields.renderRequired',
  'featureFlags.fields.flagRequired',
  'featureFlags.fields.formAlways',
  'featureFlags.fields.operationField',
]);

const OUTPUT_ROOT = path.resolve(__dirname, '..', '..', 'docs-output', 'screenshots');
// Namespaced under the page so this spec never overwrites the dashboard-builder
// `mapping.json` that shares the same mode folder.
const PAGE_SLUG = 'feature-flags';

const APP_URL = 'http://localhost:8110';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

interface PageScenario {
  /** Stable id -- used in screenshot filenames and the mapping file. */
  id: string;
  /** Human-readable description, goes verbatim into the mapping file. */
  description: string;
  /** Reaches the exact state this scenario screenshots. */
  setup: (page: Page) => Promise<void>;
}

// Deterministic login: go straight to /login, wait for the form to be visible
// (not a fixed sleep), submit, then wait for the authenticated shell -- both the
// `window.loggedUser` marker LoginHandler sets and the post-login /dashboard
// navigation -- before returning. No fixed-time waits.
async function login(page: Page): Promise<void> {
  await page.goto(`${APP_URL}/login`);
  const user = page
    .locator('[id="username"] input')
    .or(page.getByRole('textbox', { name: /user/i }))
    .first();
  await expect(user).toBeVisible({ timeout: 20000 });
  await user.fill('decaf');
  const pass = page
    .locator('[id="password"] input')
    .or(page.getByRole('textbox', { name: /password/i }))
    .first();
  await expect(pass).toBeVisible({ timeout: 20000 });
  await pass.fill('Passd123-');
  await page.getByRole('button', { name: /login/i }).click();
  await expect
    .poll(() => page.evaluate(() => Boolean((window as { loggedUser?: string }).loggedUser)), {
      timeout: 20000,
    })
    .toBe(true);
  await page.waitForURL('**/dashboard', { timeout: 20000 });
  await dismissLoginToast(page);
}

// The login handler shows a 3s success toast that would otherwise linger over
// the captured page. Wait for it to be presented (it is created asynchronously
// after login) and close it explicitly, then wait until its exit animation has
// removed it from the DOM.
async function dismissLoginToast(page: Page): Promise<void> {
  const toast = page.locator('.dcf-toast-container').filter({ hasText: 'Login successful!' });
  const appeared = await toast
    .locator('.dcf-toast-wrapper')
    .first()
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  if (appeared) {
    const close = toast.locator('button').first();
    await close.evaluate((el) => (el as HTMLButtonElement).click()).catch(() => undefined);
  }
  await expect
    .poll(() => page.locator('.dcf-toast-container').filter({ hasText: 'Login successful!' }).count(), {
      timeout: 15000,
    })
    .toBe(0);
}

// Navigate from the authenticated shell through the app menu; direct route hits
// have no SPA fallback on the custom-webpack dev server. `.dcf-menu-featureflags`
// is the ion-item; its routerLink lives on the inner anchor, so dispatch the click
// there (also works from the closed mobile drawer and in report mode where the
// label is a raw key). The item is awaited as attached before clicking.
// A programmatic menu-item click bubbles to the wrapping `ion-menu-toggle`, which
// opens the overlay menu asynchronously *after* navigation; while it is open its
// slotted ion-content/logo intercepts pointer events over the page controls. On
// mobile (overlay menu) keep closing it until it has stayed closed for a stable
// window so the subsequent toggle clicks are not blocked. On desktop the menu is
// a non-overlaying split-pane side panel, so only a best-effort close is needed.
async function closeMenu(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const menu = document.querySelector('ion-menu') as
      | (HTMLElement & {
          isOpen?: () => Promise<boolean>;
          close?: () => Promise<void>;
        })
      | null;
    const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    if (!menu || typeof menu.close !== 'function') return;

    if (window.matchMedia('(min-width: 1200px)').matches) {
      if (typeof menu.isOpen === 'function' && (await menu.isOpen())) await menu.close();
      return;
    }

    const visiblyOpen = () => menu.classList.contains('show-menu') && getComputedStyle(menu).display !== 'none';
    const isOpen = async () => (typeof menu.isOpen === 'function' ? await menu.isOpen() : false) || visiblyOpen();

    let closedStreak = 0;
    for (let attempt = 0; attempt < 100; attempt += 1) {
      if (await isOpen()) {
        await menu.close();
        closedStreak = 0;
      } else {
        closedStreak += 1;
        if (closedStreak >= 8) return;
      }
      await sleep(100);
    }
  });
}

async function navigateToFeatureFlags(page: Page): Promise<void> {
  const menuLink = page.locator('a[href$="/features/feature-flags"]').first();
  await expect(menuLink).toBeAttached({ timeout: 20000 });
  await menuLink.dispatchEvent('click');
  await page.waitForURL('**/features/feature-flags', { timeout: 20000 });
  await closeMenu(page);
  await waitForFeatureFlagsSettled(page);
  await expect(page.locator('.dcf-ff-badge-field')).toBeVisible({ timeout: 15000 });
}

// Waits until the Ionic route transition to /features/feature-flags has fully
// finished: exactly one routed page is still visible (the Feature Flags page,
// with the Ionic enter animation complete), its title is the topmost element
// at its own center, and the previous Dashboard page is hidden. Without this,
// the badge selectors are already in the DOM while the old Dashboard page is
// still topmost or cross-fading out, and screenshots capture the wrong page.
async function waitForFeatureFlagsSettled(page: Page): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const outlet = document.querySelector('ion-router-outlet');
          if (!outlet) return false;
          const visiblePages = Array.from(outlet.children).filter((el) => {
            const style = getComputedStyle(el);
            return (
              !el.classList.contains('ion-page-hidden') && style.display !== 'none' && style.visibility !== 'hidden'
            );
          });
          if (visiblePages.length !== 1) return false;
          const active = visiblePages[0] as HTMLElement;
          if (!active.classList.contains('ion-page') || active.classList.contains('ion-page-invisible')) {
            return false;
          }
          const style = getComputedStyle(active);
          if (style.opacity !== '1' || style.transform !== 'none' || style.pointerEvents === 'none') {
            return false;
          }
          if (!active.querySelector('.dcf-ff-badge-class') || !active.querySelector('.dcf-ff-badge-field')) {
            return false;
          }
          const title = Array.from(active.querySelectorAll('*')).find((el) => {
            const text = (el.textContent ?? '').trim();
            return (text === 'Feature Flags' || text === 'featureFlags.title') && el.children.length === 0;
          }) as HTMLElement | undefined;
          if (!title) return false;
          const rect = title.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return false;
          const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
          return Boolean(top && (top === title || title.contains(top) || top.contains(title)));
        }),
      { timeout: 20000 }
    )
    .toBe(true);
}

// Some scenarios scroll an element into view to assert it. Reset both the
// window and the active ion-content scroll container so every screenshot is
// captured at the top of the Feature Flags page.
async function scrollToTop(page: Page): Promise<void> {
  await page.evaluate(async () => {
    window.scrollTo(0, 0);
    const scrollingElement = document.scrollingElement as HTMLElement | null;
    if (scrollingElement) scrollingElement.scrollTop = 0;
    const contents = Array.from(document.querySelectorAll('ion-content')) as Array<
      HTMLElement & {
        scrollToTop?: (duration?: number) => Promise<void>;
        getScrollElement?: () => Promise<HTMLElement>;
      }
    >;
    for (const content of contents) {
      if (content.classList.contains('ion-page-hidden')) continue;
      try {
        if (typeof content.scrollToTop === 'function') await content.scrollToTop(0);
        const scrollElement = typeof content.getScrollElement === 'function' ? await content.getScrollElement() : null;
        if (scrollElement) scrollElement.scrollTop = 0;
      } catch {
        // Ignore content hosts that do not expose Ionic scroll helpers.
      }
    }
  });
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const contents = Array.from(document.querySelectorAll('ion-content')) as Array<
            HTMLElement & { getScrollElement?: () => Promise<HTMLElement> }
          >;
          let max = window.scrollY;
          for (const content of contents) {
            if (content.classList.contains('ion-page-hidden')) continue;
            const scrollElement =
              typeof content.getScrollElement === 'function'
                ? await content.getScrollElement()
                : (content.shadowRoot?.querySelector('.inner-scroll') as HTMLElement | null);
            if (scrollElement) max = Math.max(max, scrollElement.scrollTop);
          }
          return max;
        }),
      { timeout: 5000 }
    )
    .toBe(0);
}

// Deterministic capture preconditions shared by every scenario: the active
// Feature Flags page is settled and topmost, the login toast is gone, and the
// page is scrolled to the top in every viewport and mode.
async function prepareForCapture(page: Page): Promise<void> {
  await expect(page.locator('.dcf-toast-container').filter({ hasText: 'Login successful!' })).toHaveCount(0);
  await scrollToTop(page);
  await waitForFeatureFlagsSettled(page);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      })
  );
}

async function openPage(page: Page): Promise<void> {
  await login(page);
  await navigateToFeatureFlags(page);
}

function toggle(page: Page, propName: string) {
  return page.locator(`input[name="${propName}"]`);
}

async function setToggle(page: Page, propName: string, checked: boolean): Promise<void> {
  const box = toggle(page, propName);
  // The switch input is visually hidden (sr-only), so click it programmatically instead of by pointer.
  if ((await box.isChecked()) !== checked) await box.evaluate((el) => (el as HTMLInputElement).click());
}

async function setFlags(page: Page, toggles: Record<string, boolean>): Promise<void> {
  for (const [propName, checked] of Object.entries(toggles)) {
    await setToggle(page, propName, checked);
  }
}

const SCENARIOS: PageScenario[] = [
  {
    id: 'feature-flags-default-all-on',
    description: 'Feature Flags -- default landing state, every feature flag on',
    setup: async (page) => {
      await openPage(page);
      await expect(page.locator('.dcf-ff-badge-class')).toContainText('allowed · fields: classField');
    },
  },
  {
    id: 'feature-flags-all-off',
    description: 'Feature Flags -- every feature toggle off (all render gates denied)',
    setup: async (page) => {
      await openPage(page);
      await setFlags(page, {
        demoClass: false,
        demoField: false,
        demoRender: false,
        demoHideAlias: false,
        demoStackA: false,
        demoStackB: false,
        demoComposeA: false,
        demoComposeB: false,
        demoFormFlag: false,
      });
      await expect(page.locator('.dcf-ff-badge-class')).toContainText('denied · fields: none');
      await expect(page.locator('.dcf-ff-badge-field')).not.toContainText('flagField');
    },
  },
  {
    id: 'feature-flags-stacked-mixed',
    description: 'Feature Flags -- stacked gates with stack.a on and stack.b off',
    setup: async (page) => {
      await openPage(page);
      await setFlags(page, {
        demoStackA: true,
        demoStackB: false,
      });
      const stacked = page.locator('.dcf-ff-badge-stacked');
      await expect(stacked).not.toContainText('forwardStack');
      await expect(stacked).not.toContainText('reverseStack');
    },
  },
  {
    id: 'feature-flags-composition-single',
    description: 'Feature Flags -- composition with only compose.a on (any=yes, all=no)',
    setup: async (page) => {
      await openPage(page);
      await setFlags(page, {
        demoComposeA: true,
        demoComposeB: false,
      });
      const composition = page.locator('.dcf-ff-badge-composition');
      await expect(composition).toContainText('anyField');
      await expect(composition).not.toContainText('allField');
    },
  },
  {
    id: 'feature-flags-baseline-denied',
    description: 'Feature Flags -- baseline namespace denied, hidden/render fields absent, form submitted',
    setup: async (page) => {
      await openPage(page);
      await expect(page.locator('input[name="baselineDenied"]')).toBeChecked();
      const baseline = page.locator('.dcf-ff-badge-baseline');
      await expect(baseline).not.toContainText('hiddenRequired');
      await expect(baseline).not.toContainText('renderRequired');
      await expect(baseline).toContainText('skipped: 1');
      await page
        .getByRole('button', { name: /featureFlags\.form\.submit|submit demo form/i })
        .click();
      await expect(page.locator('.dcf-ff-badge-form-submit')).toContainText('valid=true');
    },
  },
  {
    id: 'feature-flags-operation-delete',
    description: 'Feature Flags -- @hideOn(DELETE) removes the operation field from the readout',
    setup: async (page) => {
      await openPage(page);
      await setToggle(page, 'operationDelete', true);
      const baseline = page.locator('.dcf-ff-badge-baseline');
      await expect(baseline).toContainText('op(delete): none');
      await expect(baseline).not.toContainText('operationField');
    },
  },
  {
    id: 'feature-flags-evaluation-not-ready',
    description: 'Feature Flags -- evaluation details card with unknown-flag default and PROVIDER_NOT_READY paths',
    setup: async (page) => {
      await openPage(page);
      const evaluation = page.locator('.dcf-ff-badge-eval');
      await evaluation.scrollIntoViewIfNeeded();
      await expect(evaluation).toContainText('notReady=false/PROVIDER_NOT_READY');
      await expect(evaluation).toContainText('unknown=true/FLAG_NOT_FOUND');
    },
  },
];

interface ScreenshotRecord {
  id: string;
  description: string;
  mode: 'normal' | 'report';
  viewport: string;
  file: string;
  numbering?: Array<{ number: number; key: string }>;
}

// Finds every rendered element (in document order) whose trimmed text is one of
// the mandated translation keys, keeps only the innermost match per key, and
// annotates it with a sequential number badge + outline. Returns the
// number-to-key pairs so mapping.json does not re-derive numbering.
async function applyReportOverlay(page: Page): Promise<Array<{ number: number; key: string }>> {
  return page.evaluate((keys) => {
    const keySet = new Set(keys as string[]);
    const all = Array.from(document.querySelectorAll('*'));
    const matches = all.filter((el) => {
      const text = (el.textContent ?? '').trim();
      if (!text || !keySet.has(text)) return false;
      const rect = el.getBoundingClientRect();
      // Ignore elements laid out horizontally off-screen (e.g. the closed mobile
      // drawer) so numbering matches what the screenshot shows.
      return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < window.innerWidth;
    });
    // Keep only the innermost element for each key (no descendant also matches),
    // so a wrapping container is not double-counted for the same key.
    const innermost = matches.filter((el) => !matches.some((other) => other !== el && el.contains(other)));

    for (let index = 0; index < innermost.length; index += 1) {
      const el = innermost[index];
      const number = index + 1;
      const rect = el.getBoundingClientRect();

      const badge = document.createElement('div');
      badge.textContent = String(number);
      badge.setAttribute('data-ui-report-badge', 'true');
      badge.style.position = 'absolute';
      badge.style.left = `${rect.left + window.scrollX}px`;
      badge.style.top = `${rect.top + window.scrollY - 14}px`;
      badge.style.background = '#ff0055';
      badge.style.color = '#fff';
      badge.style.font = '12px/1.2 monospace';
      badge.style.padding = '1px 5px';
      badge.style.zIndex = '999999';
      document.body.appendChild(badge);

      const outline = document.createElement('div');
      outline.setAttribute('data-ui-report-outline', 'true');
      outline.style.position = 'absolute';
      outline.style.left = `${rect.left + window.scrollX}px`;
      outline.style.top = `${rect.top + window.scrollY}px`;
      outline.style.width = `${rect.width}px`;
      outline.style.height = `${rect.height}px`;
      outline.style.border = '1px solid #ff0055';
      outline.style.pointerEvents = 'none';
      outline.style.zIndex = '999998';
      document.body.appendChild(outline);
    }

    return innermost.map((el, index) => ({
      number: index + 1,
      key: (el.textContent ?? '').trim(),
    }));
  }, Array.from(MANDATED_KEYS));
}

test.describe('UI i18n screenshots -- feature-flags', () => {
  // Run serially in a single worker so the shared `records` array is fully
  // populated before the afterAll completeness check and mapping output.
  test.describe.configure({ mode: 'serial' });

  const records: ScreenshotRecord[] = [];

  test.beforeEach(async ({ page }) => {
    if (isReportMode) {
      // Must run before the Angular app module evaluates so
      // src/app/app.config.ts reads the flag from globalThis.
      await page.addInitScript(() => {
        (globalThis as Record<string, unknown>)['DECAF__I18N__ENABLED'] = 'false';
      });
    }
  });

  for (const scenario of SCENARIOS) {
    for (const viewport of VIEWPORTS) {
      test(`${scenario.id} [${viewport.name}] -- ${scenario.description}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });

        await scenario.setup(page);
        await prepareForCapture(page);

        let numbering: Array<{ number: number; key: string }> | undefined;
        if (isReportMode) {
          numbering = await applyReportOverlay(page);
        }

        const mode = isReportMode ? 'report' : 'normal';
        const outDir = path.join(OUTPUT_ROOT, mode, PAGE_SLUG);
        mkdirSync(outDir, { recursive: true });
        const file = path.join(outDir, `${scenario.id}-${viewport.name}.png`);
        await page.screenshot({ path: file, fullPage: true });

        records.push({
          id: scenario.id,
          description: scenario.description,
          mode,
          viewport: viewport.name,
          file: path.relative(OUTPUT_ROOT, file),
          numbering,
        });
      });
    }
  }

  test.afterAll(async () => {
    const byMode = records.filter((r) => r.mode === (isReportMode ? 'report' : 'normal'));
    const expected = SCENARIOS.length * VIEWPORTS.length;
    if (byMode.length !== expected) {
      throw new Error(
        `UI i18n screenshot test expected ${expected} records for mode ${isReportMode ? 'report' : 'normal'} but produced ${byMode.length}`
      );
    }

    const missing = SCENARIOS.flatMap((s) =>
      VIEWPORTS.filter((v) => !byMode.some((r) => r.id === s.id && r.viewport === v.name)).map(
        (v) => `${s.id}[${v.name}]`
      )
    );
    if (missing.length > 0) {
      throw new Error(`UI i18n screenshot test did not cover: ${missing.join(', ')}`);
    }

    const mode = isReportMode ? 'report' : 'normal';
    const mappingPath = path.join(OUTPUT_ROOT, mode, PAGE_SLUG, 'mapping.json');
    writeFileSync(mappingPath, JSON.stringify(byMode, null, 2));
  });
});
