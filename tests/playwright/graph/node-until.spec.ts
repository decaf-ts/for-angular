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
 * The current demo workflow (workflow-root.ts) ships no `core.loop.until`
 * member node, so the suite adds one through the manifest-driven palette (the P7
 * cutover's only node-creation path) and asserts the Loop contract against it.
 * Palette-added ids follow `GraphNodePaletteFactory` (kind slug + display name).
 */
const UNTIL = 'core-loop-until-Until-loop';

async function addUntilNode(page: Page): Promise<void> {
  await page.locator('button.graph-renderer__palette-btn').click();
  const entry = page.locator('.graph-renderer__palette-item').filter({ hasText: 'Until loop' }).first();
  await expect(entry).toBeVisible();
  await entry.click();
  await expect(getNodeArticle(page, UNTIL)).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(500);
}

test.describe('GraphUntilLoopNode (core.loop.until), palette-added', () => {
  test.setTimeout(180_000);

  test.beforeEach(async ({ page }) => {
    await gotoGraph(page);
    await addUntilNode(page);
  });

  test('renders with the manifest display name', async ({ page }) => {
    const article = getNodeArticle(page, UNTIL);
    await expect(article).toBeVisible();
    await expect(article.locator('.graph-node__name')).toHaveText('Until loop');
  });

  test('has the Loop category accent colour (#eab308)', async ({ page }) => {
    const color = await getNodeAccentColor(page, UNTIL);
    expect(color.toLowerCase()).toBe('#eab308');
  });

  test('has a state input port', async ({ page }) => {
    const inputs = await getNodePorts(page, UNTIL, 'in');
    expect(inputs).toContain('state');
  });

  test('input port label is "State"', async ({ page }) => {
    const article = getNodeArticle(page, UNTIL);
    const label = await article.locator('div.graph-node__port--in .graph-node__port-label').first().textContent();
    expect(label?.trim()).toBe('State');
  });

  test('state input port is not connected (fresh palette node)', async ({ page }) => {
    expect(await isPortConnected(page, UNTIL, 'state')).toBe(false);
  });

  test('manifest output ports state, iterations and body are visible (D2/G3-05)', async ({ page }) => {
    const outputs = await getNodePorts(page, UNTIL, 'out');
    expect(outputs).toContain('state__out');
    expect(outputs).toContain('iterations');
    expect(outputs).toContain('body');
  });

  test('required input port state stays visible while unconnected (D2/G3-06)', async ({ page }) => {
    const inputs = await getNodePorts(page, UNTIL, 'in');
    expect(inputs).toContain('state');
    expect(await isPortConnected(page, UNTIL, 'state')).toBe(false);
  });

  test('double-click opens the unified split-view editor (R4-8)', async ({ page }) => {
    await openNodeEditor(page, UNTIL);
    const inspection = page.locator('[data-testid="graph-node-view"]');
    await expect(inspection).toBeVisible({ timeout: 10000 });
    await expect(inspection.locator('[data-testid="graph-node-view-header"]')).toContainText('Until');
    await expect(page.locator('ion-modal')).toBeHidden();
    await inspection.locator('[data-testid="graph-node-view-close"]').click();
  });

  test('un-ran split view has a CRUD center with port fields (R4-8)', async ({ page }) => {
    await openNodeEditor(page, UNTIL);
    const inspection = page.locator('[data-testid="graph-node-view"]');
    await expect(inspection).toBeVisible({ timeout: 10000 });
    await expect(inspection.locator('[data-pane="parameters"] app-graph-node-inline-editor')).toBeVisible();
    expect(await inspection.locator('app-graph-port-field').count()).toBeGreaterThan(0);
    await inspection.locator('[data-testid="graph-node-view-close"]').click();
  });
});
