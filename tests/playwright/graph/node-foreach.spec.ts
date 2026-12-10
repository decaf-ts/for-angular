import { test, expect } from '@playwright/test';
import {
  gotoGraph,
  getNodePorts,
  getNodeAccentColor,
  openNodeEditor,
  getNodeArticle,
  isPortConnected,
  getAllNodeIds,
  getEdgeCount,
  emptyCanvasPoint,
  addPaletteNode,
} from './helpers';

/**
 * The canvas-only foreach containment ghost article. The demo Foreach loop now
 * holds a body (F1), so the ghost only exists for a palette-added **empty**
 * `core.loop.foreach`; `addEmptyForeach` creates exactly that.
 */
function getGhostArticle(page: Parameters<typeof getNodeArticle>[0]) {
  return page.locator('article.graph-ghost-node').first();
}

/** Palette-added empty `core.loop.foreach` instance id (kind slug + display name). */
const EMPTY_FOREACH = 'core-loop-foreach-Foreach-loop';

/** Adds an empty `core.loop.foreach` through the manifest palette. */
async function addEmptyForeach(page: Parameters<typeof getNodeArticle>[0]): Promise<void> {
  await addPaletteNode(page, 'Foreach loop');
  await expect(getGhostArticle(page)).toBeVisible({ timeout: 10_000 });
}

function edgeLabelCounts(labels: string[]): { item: number; loop: number } {
  return {
    item: labels.filter((label) => label === 'item').length,
    loop: labels.filter((label) => label === 'loop').length,
  };
}

async function edgeLabels(page: Parameters<typeof getNodeArticle>[0]): Promise<string[]> {
  return (await page.locator('.ng-diagram-default-edge-label').allTextContents()).map((label) =>
    label.trim()
  );
}

test.describe('GraphForeachLoopNode (core.loop.foreach)', () => {
  test.beforeEach(async ({ page }) => {
    await gotoGraph(page);
  });

  test('renders with correct title', async ({ page }) => {
    const article = getNodeArticle(page, 'GraphForeachLoopNode');
    await expect(article).toBeVisible();
    await expect(article.locator('.graph-node__name')).toHaveText('Foreach');
  });

  test('has the Loop category accent colour (#eab308)', async ({ page }) => {
    const color = await getNodeAccentColor(page, 'GraphForeachLoopNode');
    expect(color.toLowerCase()).toBe('#eab308');
  });

  test('has an items input port', async ({ page }) => {
    const inputs = await getNodePorts(page, 'GraphForeachLoopNode', 'in');
    expect(inputs).toContain('items');
  });

  test('input port label is "Items"', async ({ page }) => {
    const article = getNodeArticle(page, 'GraphForeachLoopNode');
    const label = await article.locator('div.graph-node__port--in .graph-node__port-label').first().textContent();
    expect(label?.trim()).toBe('Items');
  });

  test('items input port is connected from upstream Code node', async ({ page }) => {
    await expect.poll(() => isPortConnected(page, 'GraphForeachLoopNode', 'items')).toBe(true);
  });

  test('required output ports (item, completed) are visible (D2/G3-05)', async ({ page }) => {
    const outputs = await getNodePorts(page, 'GraphForeachLoopNode', 'out');
    expect(outputs).toContain('item');
    expect(outputs).toContain('completed');
  });

  test('required input port slice stays visible while unconnected (D2/G3-06)', async ({ page }) => {
    const inputs = await getNodePorts(page, 'GraphForeachLoopNode', 'in');
    expect(inputs).toContain('slice');
    expect(await isPortConnected(page, 'GraphForeachLoopNode', 'slice')).toBe(false);
  });

  test('double-click opens the unified split-view editor (R4-8)', async ({ page }) => {
    await openNodeEditor(page, 'GraphForeachLoopNode');
    const inspection = page.locator('.graph-node-inspection');
    await expect(inspection).toBeVisible({ timeout: 10000 });
    await expect(inspection.locator('.graph-node-inspection__identity')).toContainText(
      'Foreach'
    );
    await expect(page.locator('ion-modal')).toBeHidden();
    await inspection.locator('.graph-node-inspection__close').click();
  });

  test('un-ran foreach split view has a CRUD center with port fields (R4-8)', async ({ page }) => {
    await openNodeEditor(page, 'GraphForeachLoopNode');
    const inspection = page.locator('.graph-node-inspection');
    await expect(inspection).toBeVisible({ timeout: 10000 });
    await expect(
      inspection.locator('.graph-node-inspection__pane--crud app-graph-node-inline-editor')
    ).toBeVisible();
    expect(await inspection.locator('app-graph-port-field').count()).toBeGreaterThan(0);
    await inspection.locator('.graph-node-inspection__close').click();
  });
});

test.describe('GraphForeachLoopNode — single loop discipline (G4-R2)', () => {
  test.beforeEach(async ({ page }) => {
    await gotoGraph(page);
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('an empty Foreach loop contributes exactly one ghost and one item/loop edge pair', async ({
    page,
  }) => {
    // The demo loop already holds a body, so it renders no ghost (F1). A
    // palette-added empty `core.loop.foreach` is the case that owns a ghost.
    const before = edgeLabelCounts(await edgeLabels(page));
    expect((await getAllNodeIds(page)).filter((id) => id.startsWith('ghost-'))).toHaveLength(0);

    await addEmptyForeach(page);

    const ids = await getAllNodeIds(page);
    expect(ids.filter((id) => id.startsWith('ghost-'))).toHaveLength(1);

    const after = edgeLabelCounts(await edgeLabels(page));
    expect(after.item).toBe(before.item + 1);
    expect(after.loop).toBe(before.loop + 1);
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('adding the first body node replaces the ghost with the canonical loop chain', async ({
    page,
  }) => {
    await addEmptyForeach(page);
    const edgesBefore = await getEdgeCount(page);
    const labelsBefore = await edgeLabels(page);

    await page.locator('.graph-ghost-node').first().click();
    await expect(page.locator('.graph-renderer__palette-list')).toBeVisible({ timeout: 10000 });
    await page
      .locator('.graph-renderer__palette-item')
      .filter({ hasText: 'Utility Log' })
      .first()
      .click();
    await page.waitForTimeout(1200);

    // The ghost is the affordance of an EMPTY loop: the first body node
    // materialises the canonical chain `for-each:item → <added> → for-each:loop`
    // and the ghost retires (GraphDiagramAdapter: "once the loop holds a real
    // body node the ghost disappears"). Its two canvas-only edges are replaced
    // by the two document edges, so the SVG edge count is unchanged.
    expect(await getEdgeCount(page)).toBe(edgesBefore);
    const ids = await getAllNodeIds(page);
    expect(ids.filter((id) => id.startsWith('ghost-'))).toHaveLength(0);

    const labelsAfter = await edgeLabels(page);
    const countOf = (labels: string[], label: string) =>
      labels.filter((candidate) => candidate === label).length;
    // The ghost's single `item`/`loop` pair is replaced by the body's
    // `item`/`loop` pair, so the totals stay the same while the loop stays
    // single-bodied.
    expect(countOf(labelsAfter, 'item')).toBe(countOf(labelsBefore, 'item'));
    expect(countOf(labelsAfter, 'loop')).toBe(countOf(labelsBefore, 'loop'));

    // The added node joined the loop body (the Foreach item output is now
    // connected through it) and the loop still holds exactly one body.
    await expect.poll(() => isPortConnected(page, EMPTY_FOREACH, 'item')).toBe(true);
  });
});

test.describe('GraphForeachLoopNode — R2-3(5) ghost affordance lifecycle', () => {
  test.beforeEach(async ({ page }) => {
    await gotoGraph(page);
    // Re-anchored to a palette-added empty loop (F1): the demo loop holds a body
    // and therefore renders no ghost.
    await addEmptyForeach(page);
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('keeps the ghost visible while the loop holds no body node', async ({ page }) => {
    const ghost = getGhostArticle(page);
    await expect(ghost).toBeVisible();
    await expect(ghost).not.toHaveClass(/graph-ghost-node--muted/);
  });

  // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
  test.skip('retires the ghost once the loop holds a body node', async ({ page }) => {
    // Add a real loop body through the ghost's own add-node anchor.
    await page.locator('.graph-ghost-node').first().click();
    await expect(page.locator('.graph-renderer__palette-list')).toBeVisible({ timeout: 10000 });
    await page
      .locator('.graph-renderer__palette-item')
      .filter({ hasText: 'Utility Log' })
      .first()
      .click();
    await page.waitForTimeout(1200);

    // A populated loop renders the canonical body chain, not a faded ghost
    // (GraphDiagramAdapter removes the empty-loop affordance). The muted/hover
    // projection of a populated-loop ghost remains covered by
    // graph-ghost-node-template.component.spec.ts, which exercises it directly
    // because this canvas path can no longer reach it.
    await expect(page.locator('article.graph-ghost-node')).toHaveCount(0);
    await expect
      .poll(() => page.locator('.ng-diagram-default-edge-label').allTextContents())
      .toContain('loop');
  });
});
