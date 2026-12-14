/**
 * @module tests/playwright/graph/dock-layout.spec
 * @summary SAA-2603 (P1-08) — single inspector dock layout at 1440x900, the
 * narrow-screen bottom sheet, and the editor focus order.
 * @description The single right-hand inspector dock must share the viewport as
 * a flex row with the canvas at 1440x900: the canvas keeps at least 70% of the
 * viewport width and the dock spans the full editor height. At <=1100px the
 * dock stacks below the canvas as a bottom sheet instead of overlaying it.
 *
 * jsdom cannot measure layout (every `getBoundingClientRect` is zero), so the
 * geometric half of this contract lives here in real Chromium. The deterministic
 * DOM focus order itself is also pinned in the renderer unit spec; this file
 * re-checks it against the composed page and proves the removed Publish /
 * version-history / side-panel controls are not in the tab order.
 *
 * Requires the Playwright webServer stack (:8110 + :3000). It is skipped from
 * the Jest lane and only runs under `npm run playwright`.
 */
import { expect, test, type Page } from '@playwright/test';
import { gotoGraph } from './helpers';

const VIEWPORT = { width: 1440, height: 900 } as const;
const NARROW_VIEWPORT = { width: 1100, height: 900 } as const;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function boxOf(page: Page, selector: string): Promise<Box> {
  const box = await page.locator(selector).boundingBox();
  expect(box, `${selector} must be rendered with a measurable box`).not.toBeNull();
  return box as Box;
}

/** Document positions of the named editor controls (the tab-order source). */
async function controlOrder(
  page: Page
): Promise<{ key: string; index: number }[]> {
  return page.evaluate(() => {
    const named: [string, string][] = [
      ['undo', 'button[aria-label="Undo"]'],
      ['redo', 'button[aria-label="Redo"]'],
      ['arrange', 'button.graph-float-btn--arrange'],
      ['save', 'button.graph-float-btn--save'],
      ['save-options', 'button.graph-float-btn--save-menu'],
      ['run', 'button.graph-float-btn--run'],
      ['tab-parameters', '#graph-dock-tab-parameters'],
      ['tab-settings', '#graph-dock-tab-settings'],
      ['tab-docs', '#graph-dock-tab-docs'],
      ['tab-output', '#graph-dock-tab-output'],
    ];
    const all = Array.from(
      document.querySelectorAll('button, input, textarea, select, a[href]')
    );
    return named.map(([key, selector]) => {
      const element = document.querySelector(selector);
      return { key, index: element ? all.indexOf(element) : -1 };
    });
  });
}

test.describe('single inspector dock at 1440x900', () => {
  test.use({ viewport: VIEWPORT });

  test('canvas keeps >=70% of the viewport width and the dock is full height', async ({
    page,
  }) => {
    await gotoGraph(page);

    await expect(page.locator('.graph-renderer__dock')).toHaveCount(1);
    await expect(page.locator('.graph-renderer__side')).toHaveCount(0);
    await expect(page.locator('.graph-renderer')).toHaveCSS('flex-direction', 'row');

    const canvas = await boxOf(page, '.graph-renderer__canvas');
    const dock = await boxOf(page, '.graph-renderer__dock');
    const renderer = await boxOf(page, '.graph-renderer');

    expect(dock.x, 'dock sits to the right of the canvas').toBeGreaterThanOrEqual(
      canvas.x + canvas.width - 1
    );
    // The contract is about the editor viewport: the app shell reserves a left
    // navigation column, so measure against the renderer box, not the browser
    // viewport. canvas + dock fill the renderer as a flex row.
    expect(
      canvas.width / renderer.width,
      `canvas width ${canvas.width}px must be >=70% of the editor width ${renderer.width}px`
    ).toBeGreaterThanOrEqual(0.7);
    expect(canvas.height, 'canvas fills the editor height').toBeGreaterThanOrEqual(
      renderer.height - 2
    );
    expect(dock.height, 'dock is full editor height').toBeGreaterThanOrEqual(
      renderer.height - 2
    );
  });

  test('tab order is canvas controls -> save -> run -> dock tabs with no removed controls', async ({
    page,
  }) => {
    await gotoGraph(page);

    const order = await controlOrder(page);
    for (const control of order) {
      expect(control.index, `'${control.key}' must be rendered`).toBeGreaterThanOrEqual(0);
    }
    const indexes = order.map((control) => control.index);
    expect(
      indexes,
      `control order must be ${order.map((control) => control.key).join(' -> ')}`
    ).toEqual([...indexes].sort((a, b) => a - b));

    // The removed Publish / version-history chrome and the removed floating
    // side panels must never re-enter the tab order.
    await expect(page.getByRole('button', { name: /publish|version history/i })).toHaveCount(0);
    await expect(page.locator('.graph-renderer__side, .graph-renderer__side-toggle')).toHaveCount(
      0
    );
  });
});

test.describe('narrow editor stacks the dock below the canvas', () => {
  test.use({ viewport: NARROW_VIEWPORT });

  test('dock becomes a full-width bottom sheet below the canvas at <=1100px', async ({
    page,
  }) => {
    await gotoGraph(page);

    await expect(page.locator('.graph-renderer')).toHaveCSS('flex-direction', 'column');

    const renderer = await boxOf(page, '.graph-renderer');
    const canvas = await boxOf(page, '.graph-renderer__canvas');
    const dock = await boxOf(page, '.graph-renderer__dock');

    expect(dock.y, 'dock starts below the canvas').toBeGreaterThanOrEqual(
      canvas.y + canvas.height - 1
    );
    // Same editor-viewport basis (the app shell's nav column is not the dock's
    // constraint); the bottom sheet spans the renderer width.
    expect(dock.width / renderer.width, 'dock spans the editor width').toBeGreaterThanOrEqual(0.9);
    expect(dock.height, 'dock is a bounded bottom sheet').toBeLessThanOrEqual(
      NARROW_VIEWPORT.height * 0.6 + 2
    );
  });
});
