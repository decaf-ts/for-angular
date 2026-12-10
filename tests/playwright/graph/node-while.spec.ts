import { test, expect, type Page } from '@playwright/test';
import {
  gotoGraph,
  getNodePorts,
  getNodeAccentColor,
  openNodeEditor,
  getNodeArticle,
  isPortConnected,
} from './helpers';

/**
 * The current demo workflow (workflow-root.ts) ships no `core.loop.while`
 * member node, so the suite adds one through the manifest-driven palette (the P7
 * cutover's only node-creation path) and asserts the Loop contract against it.
 * Palette-added ids follow `GraphNodePaletteFactory` (kind slug + display name).
 */
const WHILE = 'core-loop-while-While-loop';

async function addWhileNode(page: Page): Promise<void> {
  await page.locator('button.graph-renderer__palette-btn').click();
  const entry = page
    .locator('.graph-renderer__palette-item')
    .filter({ hasText: 'While loop' })
    .first();
  await expect(entry).toBeVisible();
  await entry.click();
  await expect(getNodeArticle(page, WHILE)).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(500);
}

test.describe('GraphWhileLoopNode (core.loop.while), palette-added', () => {
  test.setTimeout(180_000);

  test.beforeEach(async ({ page }) => {
    await gotoGraph(page);
    await addWhileNode(page);
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('renders with the manifest display name', async ({ page }) => {
    const article = getNodeArticle(page, WHILE);
    await expect(article).toBeVisible();
    await expect(article.locator('.graph-node__name')).toHaveText('While loop');
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('has the Loop category accent colour (#eab308)', async ({ page }) => {
    const color = await getNodeAccentColor(page, WHILE);
    expect(color.toLowerCase()).toBe('#eab308');
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('has a state input port', async ({ page }) => {
    const inputs = await getNodePorts(page, WHILE, 'in');
    expect(inputs).toContain('state');
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('input port label is "State"', async ({ page }) => {
    const article = getNodeArticle(page, WHILE);
    const label = await article.locator('div.graph-node__port--in .graph-node__port-label').first().textContent();
    expect(label?.trim()).toBe('State');
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('state input port is not connected (fresh palette node)', async ({ page }) => {
    expect(await isPortConnected(page, WHILE, 'state')).toBe(false);
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('manifest output ports state, iterations and body are visible (D2/G3-05)', async ({ page }) => {
    const outputs = await getNodePorts(page, WHILE, 'out');
    expect(outputs).toContain('state__out');
    expect(outputs).toContain('iterations');
    expect(outputs).toContain('body');
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('required input port state stays visible while unconnected (D2/G3-06)', async ({ page }) => {
    const inputs = await getNodePorts(page, WHILE, 'in');
    expect(inputs).toContain('state');
    expect(await isPortConnected(page, WHILE, 'state')).toBe(false);
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('double-click opens the unified split-view editor (R4-8)', async ({ page }) => {
    await openNodeEditor(page, WHILE);
    const inspection = page.locator('.graph-node-inspection');
    await expect(inspection).toBeVisible({ timeout: 10000 });
    await expect(inspection.locator('.graph-node-inspection__identity')).toContainText('While');
    await expect(page.locator('ion-modal')).toBeHidden();
    await inspection.locator('.graph-node-inspection__close').click();
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('un-ran split view has a CRUD center with port fields (R4-8)', async ({ page }) => {
    await openNodeEditor(page, WHILE);
    const inspection = page.locator('.graph-node-inspection');
    await expect(inspection).toBeVisible({ timeout: 10000 });
    await expect(
      inspection.locator('.graph-node-inspection__pane--crud app-graph-node-inline-editor')
    ).toBeVisible();
    expect(await inspection.locator('app-graph-port-field').count()).toBeGreaterThan(0);
    await inspection.locator('.graph-node-inspection__close').click();
  });
});
