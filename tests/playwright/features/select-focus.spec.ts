/**
 * @module tests/playwright/features/select-focus.spec
 * @description The select draws one field box and one focus indicator when the caller styles it with
 * a bordered `className`, exactly like the text input (BUG-22-12-2026-09).
 */
import { expect, test, type Locator } from '@playwright/test';
import { openRoute } from './helpers';

/** Field classes a consumer passes as `className`; the component puts them on wrapper and trigger. */
const CALLER_CLASSES =
  'min-h-9 w-full rounded-md border border-gray-300 bg-white px-2 dark:border-gray-600 dark:bg-gray-900'.split(' ');

const focusStyle = (control: Locator) =>
  control.evaluate((element) => {
    const { borderTopWidth, borderTopColor, boxShadow, outlineStyle } = getComputedStyle(element);
    return { borderTopWidth, borderTopColor, boxShadow, outlineStyle };
  });

for (const width of [1440, 390]) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`select keeps one box at rest and focused, ${scheme} ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await openRoute(page, '/features/form-elements', 'ngx-decaf-select [role="combobox"]');
      await page.evaluate(
        (dark) => document.documentElement.classList.toggle('dcf-palette-dark', dark),
        scheme === 'dark'
      );
      const trigger = page.locator('ngx-decaf-select [role="combobox"]').first();
      const input = page.locator('ngx-decaf-input input').first();
      await trigger.evaluate((element, classes) => {
        element.classList.add(...classes);
        element.parentElement?.classList.add(...classes);
      }, CALLER_CLASSES);
      await input.evaluate((element, classes) => element.classList.add(...classes), CALLER_CLASSES);

      const wrapper = trigger.locator('..');
      const expectNoWrapperBox = async (): Promise<void> => {
        await expect(wrapper).toHaveCSS('border-top-width', '0px');
        await expect(wrapper).toHaveCSS('padding-left', '0px');
        await expect(wrapper).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        expect((await wrapper.boundingBox())?.width).toBe((await trigger.boundingBox())?.width);
      };
      await expectNoWrapperBox();

      await input.focus();
      await page.waitForTimeout(300);
      const expected = await focusStyle(input);
      expect(expected.boxShadow).toContain('0px 0px 0px 3px');

      await trigger.focus();
      await expect.poll(() => focusStyle(trigger)).toEqual(expected);
      await expectNoWrapperBox();

      await trigger.click();
      await expect.poll(() => focusStyle(trigger)).toEqual(expected);
      await expectNoWrapperBox();
    });
  }
}
