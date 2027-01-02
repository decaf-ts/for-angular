/**
 * @module tests/playwright/features/select-popover.spec
 * @description The options popover of the `ion-select` branch shows plain rows with legible text, tells the checked
 * row apart through its highlight (owner rule 2026-12-23: no radio marks in the native Ionic popover), and shows
 * which row holds the keyboard focus (BUG-22-12-2026-13).
 */
import { expect, test, type Page } from '@playwright/test';
import { openRoute } from './helpers';

/** Contrast of a row's mark, text and focus outline against the painted row, or 0 for a part that is not painted. */
interface IRowPaint {
  checked: boolean;
  focused: boolean;
  mark: number;
  text: number;
  outline: number;
  /** Painted row surface (panel + row layers over white), used to prove the checked highlight. */
  surface: number[];
}

/** Opens a real `ion-select` that carries the hook classes of `ngx-decaf-select` and has its second option checked. */
async function openPopover(page: Page, dark: boolean): Promise<void> {
  await openRoute(page, '/features/form-elements', 'ngx-decaf-select [role="combobox"]');
  await page.evaluate((isDark) => {
    document.documentElement.classList.toggle('dcf-palette-dark', isDark);
    const select = document.createElement('ion-select');
    select.className = 'dcf-select';
    select.setAttribute('data-testid', 'popover-probe');
    select.setAttribute('aria-label', 'Popover probe');
    for (const value of ['first', 'second', 'third']) {
      const option = document.createElement('ion-select-option');
      Object.assign(option, { value, textContent: value });
      select.append(option);
    }
    Object.assign(select, {
      interface: 'popover',
      interfaceOptions: { cssClass: 'dcf-select-popover' },
      value: 'second',
    });
    document.querySelector('ngx-decaf-select')?.before(select);
  }, dark);
  await page.getByTestId('popover-probe').click();
  await expect(page.locator('ion-popover ion-item.item-radio-checked')).toBeVisible();
}

const readRows = (page: Page): Promise<IRowPaint[]> =>
  page.evaluate(() => {
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const paint = (layers: Array<[string, number]>): number[] => {
      context.globalAlpha = 1;
      context.fillStyle = '#fff';
      context.fillRect(0, 0, 1, 1);
      for (const [colour, alpha] of layers) {
        context.globalAlpha = alpha;
        context.fillStyle = colour;
        context.fillRect(0, 0, 1, 1);
      }
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const luminance = (rgb: number[]): number => {
      const [r, g, b] = rgb.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const panel = document.querySelector('ion-popover')!.shadowRoot!.querySelector('[part~="content"]')!;
    return [...document.querySelectorAll('ion-popover ion-item')].map((item) => {
      const native = item.shadowRoot!.querySelector('.item-native')!;
      const state = getComputedStyle(native, '::after');
      const row: Array<[string, number]> = [
        [getComputedStyle(panel).backgroundColor, 1],
        [getComputedStyle(native).backgroundColor, 1],
        [state.backgroundColor, Number(state.opacity)],
      ];
      const contrast = (colour: string): number => {
        const [light, dark] = [luminance(paint([...row, [colour, 1]])), luminance(paint(row))].sort((a, b) => b - a);
        return (light + 0.05) / (dark + 0.05);
      };
      const mark = item.querySelector('ion-radio')!.shadowRoot!.querySelector('.radio-icon')!;
      const outline = getComputedStyle(item);
      return {
        checked: item.classList.contains('item-radio-checked'),
        focused: item.contains(document.activeElement),
        mark: mark.getBoundingClientRect().width > 0 ? contrast(getComputedStyle(mark).borderTopColor) : 0,
        text: contrast(getComputedStyle(native).color),
        outline:
          outline.outlineStyle !== 'none' && parseFloat(outline.outlineWidth) >= 2 ? contrast(outline.outlineColor) : 0,
        surface: paint(row),
      };
    });
  });

for (const scheme of ['light', 'dark'] as const) {
  test(`every option shows legible text and the checked row is highlighted, ${scheme}`, async ({ page }) => {
    await openPopover(page, scheme === 'dark');
    // Owner rule 2026-12-23: the native Ionic popover shows plain rows, no radio marks; the checked row is told
    // apart by its highlight. Assert no mark is forced visible and the checked row surface differs from the rest.
    const resting = await readRows(page);
    expect(resting.map((row) => row.checked)).toEqual([false, true, false]);
    expect(resting.map((row) => row.mark)).toEqual([0, 0, 0]);
    expect(resting[1].surface, 'checked row highlight').not.toEqual(resting[0].surface);
    expect(resting[0].surface).toEqual(resting[2].surface);
    for (const hovered of [0, 1, 2]) {
      await page.locator('ion-popover ion-item').nth(hovered).hover();
      await page.waitForTimeout(300);
      const rows = await readRows(page);
      expect(rows.map((row) => row.checked)).toEqual([false, true, false]);
      for (const row of rows) {
        expect(row.text, `text with row ${hovered} hovered`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test(`the row with the keyboard focus is outlined, ${scheme}`, async ({ page }) => {
    await openPopover(page, scheme === 'dark');
    await page.waitForTimeout(300);
    for (const [key, index] of [
      ['Tab', 1],
      ['ArrowDown', 2],
    ] as const) {
      await page.keyboard.press(key);
      await expect.poll(async () => (await readRows(page)).findIndex((row) => row.focused)).toBe(index);
      const rows = await readRows(page);
      expect(rows[index].outline).toBeGreaterThanOrEqual(3);
      expect(rows.filter((row) => row.outline > 0)).toHaveLength(1);
    }
  });
}
