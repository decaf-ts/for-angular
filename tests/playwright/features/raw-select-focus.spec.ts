/**
 * @module tests/playwright/features/raw-select-focus.spec
 * @description The raw selects of the harness pages follow the text-field focus pattern: one strong border plus a 3px
 * ring and no second outline, with the keyboard and with the mouse (TICKET-22-12-2026-02).
 */
import { expect, test } from '@playwright/test';
import { openRoute } from './helpers';

const PAGES = [
  ['/harness/providers', 'select.harness-ai-input'],
  ['/harness/integrations', 'select.integrations__input'],
  ['/harness/agent-hierarchy', 'select.harness-hierarchy__input'],
  ['/harness/agentic-run', 'select.harness-agentic__input'],
] as const;

/** Focus border of the shared text field: primary in light, the primary step 300 in dark. */
const BORDER = {
  light: 'var(--dcf-color-primary)',
  dark: 'color-mix(in oklch, var(--dcf-color-primary) 50%, white)',
} as const;

for (const [route, selector] of PAGES) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`${route} select shows one focus indicator, ${scheme}`, async ({ page }) => {
      await openRoute(page, route, selector);
      await page.evaluate(
        (dark) => document.documentElement.classList.toggle('dcf-palette-dark', dark),
        scheme === 'dark'
      );
      const border = await page.evaluate((colour) => {
        const probe = document.body.appendChild(document.createElement('i'));
        probe.style.color = colour;
        const resolved = getComputedStyle(probe).color;
        probe.remove();
        return resolved;
      }, BORDER[scheme]);
      const select = page.locator(selector).first();
      // The agentic demo starts with a run in progress, which disables its select.
      await select.evaluate((element) => ((element as HTMLSelectElement).disabled = false));

      const expectFieldFocus = async (): Promise<void> => {
        await expect(select).toBeFocused();
        await expect(select).toHaveCSS('border-top-color', border);
        await expect(select).toHaveCSS('box-shadow', /0px 0px 0px 3px/);
        await expect(select).toHaveCSS('outline-color', 'rgba(0, 0, 0, 0)');
      };
      await page.keyboard.press('Shift');
      await select.focus();
      await expectFieldFocus();
      await select.blur();
      await select.click();
      await expectFieldFocus();
    });
  }
}
