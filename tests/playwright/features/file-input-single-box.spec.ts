/**
 * @module tests/playwright/features/file-input-single-box.spec
 * @description `ngx-decaf-file-input` shows one box at a time: the native input when empty, a preview
 * with a right-aligned Remove button once a file is chosen (TICKET-22-12-2026-04). Runs on the second
 * "File input" of `/features/form-elements`, the one bound to a real `FormGroup`.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { collectPageErrors, openRoute, withoutKnownAssetNoise } from './helpers';

/** A 1x1 PNG, generated here so the spec ships no binary. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);
const LONG_NAME = `${'very-long-file-name-'.repeat(8)}.png`;

const field = (page: Page): Locator => page.locator('ngx-decaf-file-input').nth(1);
const input = (page: Page): Locator => field(page).locator('input[type="file"]');
const preview = (page: Page): Locator => field(page).locator('[data-file-input-preview]');
const remove = (page: Page): Locator => field(page).locator('[data-file-input-remove] button');

async function expectOnly(page: Page, box: 'input' | 'preview'): Promise<void> {
  await expect(input(page)).toHaveCount(box === 'input' ? 1 : 0);
  await expect(preview(page)).toHaveCount(box === 'preview' ? 1 : 0);
}

for (const width of [1280, 390]) {
  for (const scheme of ['light', 'dark'] as const) {
    test.describe(`file input, ${scheme} ${width}px`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width, height: 1000 });
        await openRoute(page, '/features/form-elements', 'ngx-decaf-file-input input[type="file"]');
        await page.evaluate((dark) => document.documentElement.classList.toggle('dcf-palette-dark', dark), scheme === 'dark');
        await field(page).scrollIntoViewIfNeeded();
      });

      test('shows one box at a time through choose, Remove with the keyboard and choose again', async ({ page }) => {
        const errors = collectPageErrors(page);
        await expectOnly(page, 'input');

        await input(page).setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG });
        await expectOnly(page, 'preview');
        await expect(preview(page)).toContainText('logo.png');
        await expect(remove(page)).toBeFocused();

        await page.keyboard.press('Enter');
        await expectOnly(page, 'input');
        await expect(input(page)).toBeFocused();

        await input(page).setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG });
        await expectOnly(page, 'preview');

        expect(withoutKnownAssetNoise(errors).filter((e) => /InvalidStateError/.test(e))).toEqual([]);
        expect(withoutKnownAssetNoise(errors)).toEqual([]);
      });

      test('aligns Remove to the right inner edge of the row and keeps the row at control height', async ({ page }) => {
        await input(page).setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG });
        await expectOnly(page, 'preview');
        const geometry = await preview(page).evaluate((row) => {
          const style = getComputedStyle(row);
          const box = row.getBoundingClientRect();
          const inner =
            box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
          const button = row.querySelector('[data-file-input-remove]')!.getBoundingClientRect();
          const probe = document.createElement('div');
          probe.style.height = 'var(--dcf-control-height)';
          document.body.appendChild(probe);
          const control = probe.getBoundingClientRect().height;
          probe.remove();
          return { inner, right: button.right, height: box.height, control };
        });
        expect(Math.abs(geometry.right - geometry.inner)).toBeLessThanOrEqual(1);
        expect(geometry.height).toBeGreaterThanOrEqual(geometry.control);
      });

      test('cuts a long file name with an ellipsis and keeps Remove on one line', async ({ page }) => {
        await input(page).setInputFiles({ name: LONG_NAME, mimeType: 'image/png', buffer: PNG });
        await expectOnly(page, 'preview');
        const result = await preview(page).evaluate((row) => {
          const name = row.querySelector('span')!;
          const button = row.querySelector('[data-file-input-remove] button')!.getBoundingClientRect();
          return {
            overflow: row.scrollWidth - row.clientWidth,
            ellipsis: getComputedStyle(name).textOverflow,
            cut: name.scrollWidth > name.clientWidth,
            buttonHeight: button.height,
          };
        });
        expect(result.overflow).toBeLessThanOrEqual(0);
        expect(result.ellipsis).toBe('ellipsis');
        expect(result.cut).toBe(true);
        expect(result.buttonHeight).toBeLessThan(60);
      });

      test('a rejected file leaves no fakepath in the control', async ({ page }) => {
        await input(page).setInputFiles({ name: 'big.png', mimeType: 'image/png', buffer: Buffer.alloc(1024 * 1024 + 10) });
        await page.waitForTimeout(300);
        await expectOnly(page, 'input');
        const value = await field(page).evaluate((element) => {
          const ng = (window as unknown as { ng: { getComponent(e: Element): { formControl(): { value: unknown } } } }).ng;
          return String(ng.getComponent(element).formControl().value);
        });
        expect(value).not.toContain('fakepath');
      });
    });
  }
}
