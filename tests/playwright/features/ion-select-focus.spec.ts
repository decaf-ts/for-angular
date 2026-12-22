/**
 * @module tests/playwright/features/ion-select-focus.spec
 * @description The `ion-select` branch shows one focus indicator, a border of at least 3:1 plus a 3px ring, in every state
 * (TICKET-22-12-2026-02).
 */
import { expect, test } from '@playwright/test';
import { selectTheme } from '../../../src/lib/components/form-elements/select/theme';
import { openRoute } from './helpers';

for (const scheme of ['light', 'dark'] as const) {
  for (const state of ['', 'dcf-select-error', 'dcf-select-success']) {
    test(`ion-select ${state || 'default'} shows one focus indicator, ${scheme}`, async ({ page }) => {
      await openRoute(page, '/features/form-elements', 'ngx-decaf-select [role="combobox"]');
      await page.evaluate(
        ([classes, dark]) => {
          document.documentElement.classList.toggle('dcf-palette-dark', dark === 'dark');
          const select = document.createElement('ion-select');
          select.className = classes;
          select.setAttribute('data-testid', 'focus-probe');
          select.setAttribute('aria-label', 'Focus probe');
          document.querySelector('ngx-decaf-select')?.before(select);
        },
        [`${selectTheme.ionicTrigger} ${state}`, scheme]
      );
      const select = page.getByTestId('focus-probe');
      await page.keyboard.press('Shift');
      await select.locator('button').focus();
      await page.waitForTimeout(300);

      await expect(select).toHaveCSS('outline-style', 'none');
      await expect(select).toHaveCSS('box-shadow', /0px 0px 0px 3px/);
      const contrast = await select.evaluate((element) => {
        const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        const luminance = (colours: string[]): number => {
          context.fillStyle = '#fff';
          context.fillRect(0, 0, 1, 1);
          for (const colour of colours) {
            context.fillStyle = colour;
            context.fillRect(0, 0, 1, 1);
          }
          const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((channel) => {
            const value = channel / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const behind: string[] = [];
        for (let node = element.parentElement; node; node = node.parentElement)
          behind.unshift(getComputedStyle(node).backgroundColor);
        const { borderTopColor, backgroundColor } = getComputedStyle(element);
        const border = luminance([...behind, backgroundColor, borderTopColor]);
        return [luminance([...behind, backgroundColor]), luminance(behind)].map(
          (side) => (Math.max(border, side) + 0.05) / (Math.min(border, side) + 0.05)
        );
      });
      expect(Math.min(...contrast)).toBeGreaterThanOrEqual(3);
    });
  }
}
