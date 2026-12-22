import { expect, test } from '@playwright/test';

/**
 * Control size tokens: 36px / 14px base, raised to 44px / 16px only when the primary pointer is
 * coarse (touch). The viewport width never changes them. `hasTouch` is explicit in every case.
 */
const ROUTE = '/features/form-elements';
const CASES = [
  { name: 'fine pointer at 1280', width: 1280, touch: false },
  { name: 'fine pointer at 767', width: 767, touch: false },
  { name: 'fine pointer at 390', width: 390, touch: false },
  { name: 'touch at 390', width: 390, touch: true },
  { name: 'touch at 1280', width: 1280, touch: true },
];

for (const { name, width, touch } of CASES) {
  test.describe(name, () => {
    test.use({ viewport: { width, height: 900 }, hasTouch: touch });

    test(`tokens and real control sizes are ${touch ? '44px/16px' : '36px/14px'}`, async ({ page }) => {
      const control = touch ? 44 : 36;
      const font = touch ? 16 : 14;
      await page.goto(ROUTE);
      await page.locator('ngx-decaf-input input').first().waitFor({ timeout: 60_000 });
      const result = await page.evaluate(() => {
        const root = getComputedStyle(document.documentElement);
        const visible = (selector: string) =>
          [...document.querySelectorAll<HTMLElement>(selector)].find((el) => el.offsetParent && el.offsetHeight)!;
        const input = visible('ngx-decaf-input input');
        const button = visible('ngx-decaf-button button');
        return {
          coarse: matchMedia('(pointer: coarse)').matches,
          height: root.getPropertyValue('--dcf-control-height').trim(),
          size: root.getPropertyValue('--dcf-font-size').trim(),
          input: input.getBoundingClientRect().height,
          inputFont: getComputedStyle(input).fontSize,
          button: button.getBoundingClientRect().height,
        };
      });
      expect(result.coarse).toBe(touch);
      expect(result.height).toBe(touch ? '2.75rem' : '2.25rem');
      expect(result.size).toBe(touch ? '1rem' : '0.875rem');
      expect(result.input).toBe(control);
      expect(result.inputFont).toBe(`${font}px`);
      expect(result.button).toBe(control);
    });
  });
}
