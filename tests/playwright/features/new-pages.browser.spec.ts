/**
 * SAA-1473 — browser-level verification of the six new feature-demo routes.
 *
 * Each scenario drives the real demo page served by the Playwright `webServer`
 * on :8110: the model routes (`/features/barcode-model`, `/features/charts`,
 * `/features/code-editor`, `/features/math`, `/features/storyboard`) through
 * their `ngx-decaf-*` model DOM, and the hand-written `/features/diagrams`
 * page with the standalone diagrams canvas.
 */
import { expect, test, type Page } from '@playwright/test';
import { chartCanvasSignature, collectPageErrors, ensureArtifacts, openRoute, withoutKnownAssetNoise } from './helpers';

test.setTimeout(120_000);

test.beforeEach(() => {
  ensureArtifacts();
});

function barcodeSvg(page: Page) {
  return page.locator('ngx-decaf-barcode [role="img"] svg');
}

async function selectComboboxOption(page: Page, label: string, option: string): Promise<void> {
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}

test.describe('Barcode feature page', () => {
  test('payload and symbology edits re-render the SVG in place', async ({ page }) => {
    const errors = collectPageErrors(page);
    await openRoute(page, '/features/barcode-model', 'ngx-decaf-barcode [role="img"] svg');

    const initial = await barcodeSvg(page).innerHTML();
    await expect(page.getByLabel('Payload')).toHaveValue('DECAF-1234-5678');

    await page.getByLabel('Payload').fill('SAA-1473-PAYLOAD');
    await expect.poll(() => barcodeSvg(page).innerHTML(), { timeout: 10_000 }).not.toBe(initial);
    await expect(page.getByText('16 characters encoded')).toBeVisible();

    const afterPayload = await barcodeSvg(page).innerHTML();
    await selectComboboxOption(page, 'Symbology', 'qrcode');
    await expect.poll(() => barcodeSvg(page).innerHTML(), { timeout: 10_000 }).not.toBe(afterPayload);
    await expect(page.getByRole('combobox', { name: 'Symbology' })).toContainText('qrcode');

    const afterSymbology = await barcodeSvg(page).innerHTML();
    await page.getByLabel('Scale').fill('8');
    await expect.poll(() => barcodeSvg(page).innerHTML(), { timeout: 10_000 }).not.toBe(afterSymbology);

    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(page.getByLabel('Payload')).toHaveValue('DECAF-1234-5678');
    await expect(page.getByRole('combobox', { name: 'Symbology' })).toContainText('datamatrix');

    expect(errors, `console errors on /barcode: ${errors.join('\n')}`).toEqual([]);
  });

  test('first render exposes the symbology that the preview actually renders (SAA-1483 D1)', async ({ page }) => {
    await openRoute(page, '/features/barcode-model', 'ngx-decaf-barcode [role="img"] svg');

    const select = page.getByRole('combobox', { name: 'Symbology' });
    // D1: the select used to bind its value before the options existed,
    // painting gs1datamatrix while the signal and SVG were datamatrix.
    await expect(select).toContainText('datamatrix');
    const firstRender = await barcodeSvg(page).innerHTML();

    // The first option (gs1datamatrix) cannot encode the default payload and
    // renders the error state, so the first paint (a real DataMatrix SVG)
    // cannot have been gs1datamatrix.
    await selectComboboxOption(page, 'Symbology', 'gs1datamatrix');
    await expect(page.locator('ngx-decaf-barcode [role="alert"]')).toBeVisible();
    await expect(page.locator('ngx-decaf-barcode [role="img"]')).toBeHidden();

    // A different symbology must produce different markup; switching back to
    // datamatrix must reproduce the first render exactly, proving the first
    // SVG is datamatrix.
    await selectComboboxOption(page, 'Symbology', 'qrcode');
    await expect.poll(async () => barcodeSvg(page).innerHTML(), { timeout: 10_000 }).not.toBe(firstRender);

    await selectComboboxOption(page, 'Symbology', 'datamatrix');
    await expect.poll(async () => barcodeSvg(page).innerHTML(), { timeout: 10_000 }).toBe(firstRender);
  });

  test('an empty payload replaces the preview with the empty state', async ({ page }) => {
    await openRoute(page, '/features/barcode-model', 'ngx-decaf-barcode [role="img"] svg');

    await page.getByLabel('Payload').fill('   ');

    await expect(page.locator('ngx-decaf-barcode [role="img"]')).toBeHidden();
    await expect(page.locator('ngx-decaf-empty-state')).toBeVisible();
  });
});

test.describe('Charts feature page', () => {
  test('switching the family renders the matching chart component', async ({ page }) => {
    const errors = collectPageErrors(page);
    await openRoute(page, '/features/charts', '[data-testid="charts-chart"] canvas');

    await expect(page.locator('app-chart-family ngx-decaf-line-chart')).toHaveCount(1);
    const lineSignature = await chartCanvasSignature(page);

    await selectComboboxOption(page, 'Chart family', 'Bar');
    await expect(page.locator('app-chart-family ngx-decaf-bar-chart')).toBeVisible();
    await expect(page.locator('app-chart-family ngx-decaf-line-chart')).toHaveCount(0);

    await selectComboboxOption(page, 'Chart family', 'Pie');
    await expect(page.locator('app-chart-family ngx-decaf-pie-chart')).toBeVisible();

    await selectComboboxOption(page, 'Chart family', 'Scatter');
    await expect(page.locator('app-chart-family ngx-decaf-scatter-chart')).toBeVisible();

    await selectComboboxOption(page, 'Chart family', 'Line');
    await expect(page.locator('app-chart-family ngx-decaf-line-chart')).toBeVisible();
    await expect.poll(() => chartCanvasSignature(page), { timeout: 15_000 }).not.toBe(lineSignature);

    expect(errors, `console errors on /charts: ${errors.join('\n')}`).toEqual([]);
  });

  test('editing a dataset value and toggling options re-renders the live chart', async ({ page }) => {
    await openRoute(page, '/features/charts', '[data-testid="charts-chart"] canvas');
    const initial = await chartCanvasSignature(page);

    const valueInputs = page.locator('ngx-decaf-editable-table input[name="value"]');
    const valueInput = valueInputs.first();
    await valueInput.fill('180');
    await expect(valueInput).toHaveValue('180');
    await expect.poll(() => chartCanvasSignature(page), { timeout: 15_000 }).not.toBe(initial);

    await expect(valueInputs).toHaveCount(5);
    await page.getByRole('button', { name: 'Add row' }).click();
    await expect(valueInputs).toHaveCount(6);

    const legend = page.getByLabel('Show legend');
    await legend.uncheck();
    await expect(legend).not.toBeChecked();
    await page.getByRole('button', { name: 'Remove row 6' }).click();
    await expect(valueInputs).toHaveCount(5);
  });
});

test.describe('Code editor feature page', () => {
  test('typing emits codeChange and updates the live counters and syntax state', async ({ page }) => {
    const errors = collectPageErrors(page);
    await openRoute(page, '/features/code-editor', '.cm-content');

    const editor = page.locator('.cm-content');
    const status = page.locator('.dcf-code-editor-model-status');
    await editor.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('return 42;');

    await expect(page.locator('.dcf-code-editor-model-emitted')).toContainText('return 42;');
    await expect(page.locator('.dcf-code-editor-model-lines')).toHaveText('1');
    await expect(page.locator('.dcf-code-editor-model-characters')).toHaveText('10');
    await expect(status).toContainText('Syntax is valid.');

    await selectComboboxOption(page, 'Editor mode', 'Formula');
    await expect(page.locator('.dcf-code-editor-host--formula')).toBeVisible();
    await expect(status).toContainText('Formula mode is active.');

    await page.getByRole('button', { name: 'Range formula' }).click();
    await expect(page.getByRole('combobox', { name: 'Editor mode' })).toContainText('Formula');

    await page.getByRole('button', { name: 'Clear editor' }).click();
    await expect(page.locator('.dcf-code-editor-model-lines')).toHaveText('0');
    await expect(status).toContainText('Enter code to check its syntax.');

    expect(errors, `console errors on /code-editor: ${errors.join('\n')}`).toEqual([]);
  });

  test('accepts multi-statement code and flags malformed code (SAA-1483 D2)', async ({ page }) => {
    await openRoute(page, '/features/code-editor', '.cm-content');

    const editor = page.locator('.cm-content');
    const syntax = page.locator('.dcf-code-editor-model-status');

    // D2: validation wrapped the body in `return (...)`; a plain const
    // declaration is valid JavaScript but threw under that wrapper.
    await editor.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('const answer = 42;');
    await expect(syntax).toContainText('Syntax is valid.');
    await expect(syntax).not.toContainText('Syntax error');

    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('const value = ;');
    await expect(syntax).toContainText('Syntax error:');
    await expect(syntax).not.toContainText('Syntax is valid.');
  });
});

test.describe('Math feature page', () => {
  test('evaluates examples, live input, and clears back to the empty state', async ({ page }) => {
    const errors = collectPageErrors(page);
    await openRoute(page, '/features/math', 'math-field');

    const result = page.locator('ngx-decaf-badge').last();
    await expect(result).toContainText('x');

    await page.getByRole('button', { name: /fractions/i }).click();
    await expect(page.locator('ngx-decaf-badge').first()).toContainText('\\frac{3}{4}');
    await expect(result).toHaveText('0.875');

    await page.getByRole('button', { name: /definite integral/i }).click();
    await expect.poll(async () => Number(await result.innerText()), { timeout: 10_000 }).toBeCloseTo(1 / 3, 6);

    await page.locator('math-field').evaluate((element) => {
      const field = element as HTMLElement & { value: string };
      field.value = '5+7';
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(result).toHaveText('12');

    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    await expect(result).toHaveText('');

    expect(withoutKnownAssetNoise(errors), `console errors on /math: ${errors.join('\n')}`).toEqual([]);
  });

  test('rejects invalid LaTeX instead of printing a parse error as a result (SAA-1483 D3)', async ({ page }) => {
    const errors = collectPageErrors(page);
    await openRoute(page, '/features/math', 'math-field');

    const result = page.locator('ngx-decaf-badge').last();
    await expect(result).toContainText('x');

    // D3: an incomplete fraction parses to an invalid expression whose error
    // object used to be stringified into the result as if it were a value.
    await page.locator('math-field').evaluate((element) => {
      const field = element as HTMLElement & { value: string };
      field.value = '\\frac{1}{';
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await expect(result).toHaveText('Not a computable formula.');
    await expect(page.locator('[role="alert"]')).toHaveCount(0);

    // A valid formula recovers from the error state.
    await page.locator('math-field').evaluate((element) => {
      const field = element as HTMLElement & { value: string };
      field.value = '\\frac{1}{2}';
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(result).toHaveText('0.5');

    expect(withoutKnownAssetNoise(errors), `console errors on /math: ${errors.join('\n')}`).toEqual([]);
  });
});

test.describe('Storyboard feature page', () => {
  test('runs the start/next/confirm/end tour lifecycle', async ({ page }) => {
    const errors = collectPageErrors(page);
    await openRoute(page, '/features/storyboard', '.dcf-storyboard-model-controls');

    const next = page.locator('.dcf-storyboard-model-next');
    const previous = page.locator('.dcf-storyboard-model-previous');
    const end = page.locator('.dcf-storyboard-model-end');
    const status = page.locator('[data-testid="storyboard-status"]');
    const activeStep = page.locator('[data-testid="storyboard-active-step"]');

    await expect(status).toHaveText('Idle');
    await expect(next).toBeDisabled();
    await expect(previous).toBeDisabled();
    await expect(end).toBeDisabled();

    await page.locator('.dcf-storyboard-model-start').click();
    await expect(status).toHaveText('Running');
    await expect(next).toBeEnabled();
    await expect(activeStep).toContainText('Welcome');
    await expect(page.locator('ngx-decaf-storyboard-tutorial')).toBeAttached();

    await next.click();
    await expect(activeStep).toContainText('Type your name');

    await page.locator('#tutorial-name').fill('Demo user');
    await next.click();
    await expect(activeStep).toContainText('Confirm the value');

    await page.locator('.dcf-storyboard-model-confirm').click();
    await expect(page.locator('[data-testid="storyboard-confirmed"]')).toContainText('Demo user');

    await next.focus();
    await page.keyboard.press('Enter');
    await expect(activeStep).toContainText('Tour complete');

    await end.click();
    await expect(status).toHaveText('Completed');
    await expect(page.locator('[data-testid="storyboard-last-event"]')).toContainText('Completed');
    await expect(next).toBeDisabled();
    await expect(page.locator('ngx-decaf-storyboard-tutorial')).toHaveCount(1);

    expect(errors, `console errors on /storyboard: ${errors.join('\n')}`).toEqual([]);
  });
});

test.describe('Diagrams feature page', () => {
  test('renders the two-node preview without touching the /graph document store', async ({ page }) => {
    const errors = collectPageErrors(page);
    const mutations: string[] = [];
    page.on('request', (request) => {
      // Only API traffic counts: the app's own lazy script chunks may carry "Workflow" in their file name.
      if (request.resourceType() !== 'fetch' && request.resourceType() !== 'xhr') return;
      const url = request.url();
      if (request.method() !== 'GET' || /workflow|document/i.test(new URL(url).pathname)) {
        mutations.push(`${request.method()} ${url}`);
      }
    });

    await openRoute(page, '/features/diagrams', '.ng-diagram-node');

    await expect(page.locator('.ng-diagram-node')).toHaveCount(2);
    const nodeText = page.locator('.ng-diagram-node');
    await expect(nodeText.filter({ hasText: 'Transform' })).toBeVisible();
    await expect(nodeText.filter({ hasText: 'Log result' })).toBeVisible();
    const meta = page.locator('ngx-decaf-card-meta');
    await expect(meta.filter({ hasText: '2 nodes' })).toBeVisible();
    await expect(meta.filter({ hasText: '1 connections' })).toBeVisible();
    await expect(page).toHaveURL(/\/features\/diagrams$/);

    expect(
      mutations,
      `the /diagrams preview must not mutate the /graph workflow store: ${mutations.join(', ')}`
    ).toEqual([]);
    expect(errors, `console errors on /diagrams: ${errors.join('\n')}`).toEqual([]);
  });
});
