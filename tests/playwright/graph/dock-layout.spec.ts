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
 * Requires the Playwright webServer stack (:8110 + first free port from :3000). It is skipped from
 * the Jest lane and only runs under `npm run playwright`.
 */
import { expect, test, type Page } from '@playwright/test';
import { gotoGraph, openInspectorDock } from './helpers';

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
async function controlOrder(page: Page): Promise<{ key: string; index: number }[]> {
  return page.evaluate(() => {
    const toolbarButton = (label: string) =>
      Array.from(document.querySelectorAll('.graph-float-controls button')).find(
        (button) => (button.textContent || '').trim() === label
      ) ?? null;
    const dockTab = (label: string) =>
      Array.from(document.querySelectorAll('[data-testid="graph-dock"] [role="tab"]')).find(
        (tab) => (tab.textContent || '').trim() === label
      ) ?? null;
    const named: [string, () => Element | null][] = [
      [
        'save',
        () =>
          Array.from(document.querySelectorAll('button')).find((b) => (b.textContent || '').trim() === 'Save') ?? null,
      ],
      ['save-options', () => document.querySelector('button[aria-label="Save options"]')],
      ['undo', () => document.querySelector('button[aria-label="Undo"]')],
      ['redo', () => document.querySelector('button[aria-label="Redo"]')],
      ['arrange', () => toolbarButton('Arrange')],
      ['run', () => toolbarButton('Start')],
      ['tab-parameters', () => dockTab('Parameters')],
      ['tab-settings', () => dockTab('Settings')],
      ['tab-output', () => dockTab('Output')],
      ['tab-docs', () => dockTab('Docs')],
    ];
    const all = Array.from(document.querySelectorAll('button, input, textarea, select, a[href]'));
    return named.map(([key, resolve]) => {
      const element = resolve();
      return { key, index: element ? all.indexOf(element) : -1 };
    });
  });
}

test.describe('single inspector dock at 1440x900', () => {
  test.use({ viewport: VIEWPORT });

  test('canvas keeps >=70% of the viewport width and the dock is full height', async ({ page }) => {
    await gotoGraph(page);
    await openInspectorDock(page);

    await expect(page.locator('.graph-renderer__dock')).toHaveCount(1);
    await expect(page.locator('.graph-renderer__side')).toHaveCount(0);
    await expect(page.locator('.graph-renderer')).toHaveCSS('flex-direction', 'row');

    const canvas = await boxOf(page, '.graph-renderer__canvas');
    const dock = await boxOf(page, '.graph-renderer__dock');
    const renderer = await boxOf(page, '.graph-renderer');

    expect(dock.x, 'dock sits to the right of the canvas').toBeGreaterThanOrEqual(canvas.x + canvas.width - 1);
    // The contract is about the editor viewport: the app shell reserves a left
    // navigation column, so measure against the renderer box, not the browser
    // viewport. canvas + dock fill the renderer as a flex row.
    expect(
      canvas.width / renderer.width,
      `canvas width ${canvas.width}px must be >=70% of the editor width ${renderer.width}px`
    ).toBeGreaterThanOrEqual(0.7);
    // The canvas and the docked run-console bar stack in the editor column: the console sits
    // below the canvas and the column ends at the renderer bottom (no dead gap), canvas taking the rest.
    const consoleBox = await boxOf(page, '[data-testid="graph-logs-widget"]');
    expect(consoleBox.y, 'run console sits below the canvas').toBeGreaterThanOrEqual(canvas.y + canvas.height - 1);
    expect(consoleBox.y + consoleBox.height, 'canvas + run console reach the editor bottom').toBeGreaterThanOrEqual(
      renderer.y + renderer.height - 2
    );
    expect(canvas.height, 'canvas is the dominant editor surface').toBeGreaterThan(consoleBox.height);
    expect(dock.height, 'dock is full editor height').toBeGreaterThanOrEqual(renderer.height - 2);
  });

  test('tab order is save -> canvas controls -> run -> dock tabs with no removed controls', async ({ page }) => {
    await gotoGraph(page);
    await openInspectorDock(page);

    const order = await controlOrder(page);
    for (const control of order) {
      expect(control.index, `'${control.key}' must be rendered`).toBeGreaterThanOrEqual(0);
    }
    const indexes = order.map((control) => control.index);
    expect(indexes, `control order must be ${order.map((control) => control.key).join(' -> ')}`).toEqual(
      [...indexes].sort((a, b) => a - b)
    );

    // The removed Publish / version-history chrome and the removed floating
    // side panels must never re-enter the tab order.
    await expect(page.getByRole('button', { name: /publish|version history/i })).toHaveCount(0);
    await expect(page.locator('.graph-renderer__side, .graph-renderer__side-toggle')).toHaveCount(0);
  });
});

test.describe('narrow editor stacks the dock below the canvas', () => {
  test.use({ viewport: NARROW_VIEWPORT });

  test('dock becomes a full-width bottom sheet below the canvas at <=1100px', async ({ page }) => {
    await gotoGraph(page);
    await openInspectorDock(page);

    await expect(page.locator('.graph-renderer')).toHaveCSS('flex-direction', 'column');

    const renderer = await boxOf(page, '.graph-renderer');
    const canvas = await boxOf(page, '.graph-renderer__canvas');
    const dock = await boxOf(page, '.graph-renderer__dock');

    expect(dock.y, 'dock starts below the canvas').toBeGreaterThanOrEqual(canvas.y + canvas.height - 1);
    // Same editor-viewport basis (the app shell's nav column is not the dock's
    // constraint); the bottom sheet spans the renderer width.
    expect(dock.width / renderer.width, 'dock spans the editor width').toBeGreaterThanOrEqual(0.9);
    expect(dock.height, 'dock is a bounded bottom sheet').toBeLessThanOrEqual(NARROW_VIEWPORT.height * 0.6 + 2);
  });
});
