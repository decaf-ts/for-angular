/**
 * @module tests/playwright/feature-flags.spec
 * @description Functional end-to-end tests for the lazy-loaded `/features/feature-flags`
 * model route (SAA-2446, manifest v6.5). The model route evaluates the demo
 * models through `NgxRenderingEngine.getDecorators` and renders decision
 * readout badges instead of gated hosts: the specs assert those badges and the
 * form state/payload badges as toggles change. Requires the dev server on
 * port 8110 (started by playwright.config.ts).
 */

import { expect, test, type Page } from '@playwright/test';

const baseUrl = 'http://localhost:8110';

// Deterministic login: go straight to /login, wait for the form to be visible
// (not a fixed sleep), submit, then wait for the authenticated shell -- both the
// `window.loggedUser` marker LoginHandler sets and the post-login /dashboard
// navigation -- before returning. No fixed-time waits.
async function login(page: Page): Promise<void> {
  await page.goto(`${baseUrl}/login`);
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
}

// The custom-webpack dev-server does no SPA fallback for direct route hits, so
// navigate from the authenticated shell through the app menu. The ion-menu item
// carries the class `dcf-menu-featureflags`; its routerLink lives on the inner
// anchor (a real click on the ion-item host does not trigger Angular RouterLink
// navigation), so dispatch the click on the anchor -- works whether the drawer is
// open (desktop split-pane) or closed (mobile overlay). The item is awaited as
// attached before clicking.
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
  await expect(page.locator('.dcf-ff-badge-class')).toBeVisible({ timeout: 15000 });
}

async function openPage(page: Page): Promise<void> {
  await login(page);
  await navigateToFeatureFlags(page);
  await expect(page.locator('.dcf-ff-badge-field')).toBeVisible();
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

test.describe('feature-flags demo — live render decisions', () => {
  test('loads without console errors and shows all gates on by default', async ({ page }) => {
    const consoleErrors: string[] = [];
    const httpErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      // Network failures are asserted precisely through `response` below.
      if (/Failed to load resource/i.test(message.text())) return;
      consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) {
        httpErrors.push(`${response.status()} ${response.url()}`);
      }
    });

    await openPage(page);

    await expect(page.locator('.dcf-ff-badge-class')).toContainText('allowed · fields: classField');
    await expect(page.locator('.dcf-ff-badge-field')).toContainText(
      'fields: flagField, renderField, hideAliasField, alwaysField'
    );
    await expect(page.locator('.dcf-ff-badge-form-state')).toContainText(
      'controls: [flagRequired, alwaysField] · valid=true'
    );
    await expect(page.locator('.dcf-ff-badge-provider-active')).toHaveText('decaf-in-memory');
    await expect(page.locator('input[name="demoClass"]')).toBeChecked();
    await expect(page.locator('input[name="baselineDenied"]')).toBeChecked();
    await expect(page.locator('input[name="operationDelete"]')).not.toBeChecked();

    expect(httpErrors, httpErrors.join('\n')).toEqual([]);
    expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
  });

  test('class-level feature flag flips the class decision readout', async ({ page }) => {
    await openPage(page);

    await setToggle(page, 'demoClass', false);
    await expect(page.locator('.dcf-ff-badge-class')).toContainText('denied · fields: none');

    await setToggle(page, 'demoClass', true);
    await expect(page.locator('.dcf-ff-badge-class')).toContainText('allowed · fields: classField');
  });

  test('field feature gates drop their field from the readout while the ungated field stays', async ({ page }) => {
    await openPage(page);

    const gates: Array<[string, string]> = [
      ['demoField', 'flagField'],
      ['demoRender', 'renderField'],
      ['demoHideAlias', 'hideAliasField'],
    ];
    const fieldBadge = page.locator('.dcf-ff-badge-field');

    for (const [toggleName, field] of gates) {
      await setToggle(page, toggleName, false);
      await expect(fieldBadge).not.toContainText(field);
      await expect(fieldBadge).toContainText('alwaysField');

      await setToggle(page, toggleName, true);
      await expect(fieldBadge).toContainText(field);
    }
  });

  test('feature-flag form field leaves no control, value or payload entry when off', async ({ page }) => {
    await openPage(page);

    await setToggle(page, 'demoFormFlag', false);

    const formState = page.locator('.dcf-ff-badge-form-state');
    await expect(formState).not.toContainText('flagRequired');
    await expect(formState).toContainText('controls: [alwaysField]');
    await expect(formState).toContainText('always-value');

    await page.getByRole('button', { name: /submit demo form/i }).click();
    const submitted = page.locator('.dcf-ff-badge-form-submit');
    await expect(submitted).toBeVisible();
    await expect(submitted).toContainText('valid=true');
    await expect(submitted).toContainText('always-value');
    await expect(submitted).not.toContainText('flagRequired');
    await expect(submitted).not.toContainText('flagged-value');
  });

  test('baseline hide reports hidden fields absent from controls/values/payload until the namespace is allowed', async ({
    page,
  }) => {
    await openPage(page);

    // Default: baseline namespace is denied, so the hidden and render-gated
    // fields are absent from the readout and from form participation.
    await expect(page.locator('input[name="baselineDenied"]')).toBeChecked();
    const baseline = page.locator('.dcf-ff-badge-baseline');
    await expect(baseline).toContainText('baseline: alwaysField');
    await expect(baseline).toContainText('skipped: 1');
    await expect(baseline).not.toContainText('hiddenRequired');
    await expect(baseline).not.toContainText('renderRequired');

    const formState = page.locator('.dcf-ff-badge-form-state');
    await expect(formState).toContainText('controls: [flagRequired, alwaysField]');
    await expect(formState).not.toContainText('hiddenRequired');
    await expect(formState).not.toContainText('renderRequired');
    await expect(formState).not.toContainText('kept-hidden-value');
    await expect(formState).toContainText('alwaysField');
    await expect(formState).toContainText('always-value');

    await page.getByRole('button', { name: /submit demo form/i }).click();
    const submitted = page.locator('.dcf-ff-badge-form-submit');
    await expect(submitted).toBeVisible();
    await expect(submitted).toContainText('valid=true');
    await expect(submitted).toContainText('always-value');
    await expect(submitted).not.toContainText('hiddenRequired');
    await expect(submitted).not.toContainText('kept-hidden-value');
    await expect(submitted).not.toContainText('renderRequired');
    await expect(submitted).not.toContainText('render-removed-value');

    // Allow the baseline namespace: hidden and render-gated fields reappear
    // in the readout and rejoin the form.
    await setToggle(page, 'baselineDenied', false);
    await expect(baseline).toContainText('hiddenRequired');
    await expect(baseline).toContainText('renderRequired');
    await expect(baseline).toContainText('skipped: 0');
    await expect(formState).toContainText('hiddenRequired');
    await expect(formState).toContainText('renderRequired');
    await expect(formState).toContainText('kept-hidden-value');
    await expect(formState).toContainText('render-removed-value');

    await page.getByRole('button', { name: /submit demo form/i }).click();
    await expect(submitted).toContainText('hiddenRequired');
    await expect(submitted).toContainText('kept-hidden-value');
    await expect(submitted).toContainText('renderRequired');
  });

  test('@hideOn hides the operation field only when the operation is DELETE', async ({ page }) => {
    await openPage(page);

    const baseline = page.locator('.dcf-ff-badge-baseline');
    // Default CREATE: operationField is present in the operation readout.
    await expect(page.locator('input[name="operationDelete"]')).not.toBeChecked();
    await expect(baseline).toContainText('op(create): operationField');
    await expect(baseline).toContainText('skipped: 1');

    // DELETE: operationField is removed from the operation readout.
    await setToggle(page, 'operationDelete', true);
    await expect(baseline).toContainText('op(delete): none');
    await expect(baseline).toContainText('skipped: 2');
    await expect(baseline).not.toContainText('operationField');

    await setToggle(page, 'operationDelete', false);
    await expect(baseline).toContainText('op(create): operationField');
    await expect(baseline).toContainText('skipped: 1');
  });

  test('stacked gates are order independent for every a/b combination', async ({ page }) => {
    await openPage(page);

    const combos: Array<{ a: boolean; b: boolean; present: boolean }> = [
      { a: true, b: true, present: true },
      { a: false, b: false, present: false },
      { a: false, b: true, present: false },
      { a: true, b: false, present: false },
    ];
    const stacked = page.locator('.dcf-ff-badge-stacked');

    for (const combo of combos) {
      await setFlags(page, {
        demoStackA: combo.a,
        demoStackB: combo.b,
      });

      if (combo.present) {
        await expect(stacked).toContainText('forwardStack');
        await expect(stacked).toContainText('reverseStack');
      } else {
        await expect(stacked).not.toContainText('forwardStack');
        await expect(stacked).not.toContainText('reverseStack');
      }
      await expect(stacked).toContainText('alwaysField');
    }
  });

  test('composition uses OR for match:"any" and AND for match:"all"', async ({ page }) => {
    await openPage(page);

    const combos: Array<{ a: boolean; b: boolean; any: boolean; all: boolean }> = [
      { a: true, b: true, any: true, all: true },
      { a: true, b: false, any: true, all: false },
      { a: false, b: true, any: true, all: false },
      { a: false, b: false, any: false, all: false },
    ];
    const composition = page.locator('.dcf-ff-badge-composition');

    for (const combo of combos) {
      await setFlags(page, {
        demoComposeA: combo.a,
        demoComposeB: combo.b,
      });

      if (combo.any) {
        await expect(composition).toContainText('anyField');
      } else {
        await expect(composition).not.toContainText('anyField');
      }
      if (combo.all) {
        await expect(composition).toContainText('allField');
      } else {
        await expect(composition).not.toContainText('allField');
      }
      await expect(composition).toContainText('alwaysField');
    }
  });

  test('evaluation details report unknown/not-ready codes and track the live value', async ({ page }) => {
    await openPage(page);
    const evaluation = page.locator('.dcf-ff-badge-eval');

    await expect(evaluation).toContainText('enabled=9/9');
    await expect(evaluation).toContainText('unknown=true/FLAG_NOT_FOUND');
    await expect(evaluation).toContainText('notReady=false/PROVIDER_NOT_READY');

    await setToggle(page, 'demoClass', false);
    await expect(evaluation).toContainText('enabled=8/9');
  });
});
