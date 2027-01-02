import { Page, Locator, expect } from '@playwright/test';

export const GRAPH_URL = 'http://localhost:8110/features/graph';

export interface NodeInfo {
  id: string;
  title: string;
  kind: string;
  isBoundary?: boolean;
}

export const DEMO_NODES: NodeInfo[] = [
  { id: 'input-count', title: 'count', kind: 'value', isBoundary: true },
  { id: 'input-text', title: 'text', kind: 'value', isBoundary: true },
  { id: 'SplitTextCodeNode', title: 'Split', kind: 'core.utility.code' },
  { id: 'GraphForeachLoopNode', title: 'Foreach', kind: 'core.loop.foreach' },
  { id: 'ResultLogNode', title: 'Log Results', kind: 'core.flow.log' },
  { id: 'output-result', title: 'result', kind: 'value', isBoundary: true },
];

/**
 * Every canvas node the demo document projects (D2/G3-09 / F1): the two
 * workflow input badges, the three root member nodes, the workflow output
 * badge, and the four Foreach-body member nodes. The demo Foreach loop holds a
 * body, so there is no canvas-only `ghost-` containment placeholder.
 */
export const DEMO_NODE_IDS = [
  'input-count',
  'input-text',
  'SplitTextCodeNode',
  'GraphForeachLoopNode',
  'ResultLogNode',
  'output-result',
  'LoopItemLogNode',
  'EvenOddSwitchNode',
  'LogEvenCodeNode',
  'OddLogNode',
];

/**
 * Demo canvas edge count (F1): the 5 root relations plus the 6 Foreach-body
 * relations flattened onto the canvas (the body's two outputs both land on the
 * Foreach `loop` connection). The workflow-output edge projects as
 * `final-result`; there is no separate `loop` label.
 */
export const DEMO_EDGE_COUNT = 11;

/** Demo canvas edge labels after the Foreach body projects (F1). */
export const DEMO_EDGE_LABELS = [
  'count',
  'text',
  'lines',
  'results',
  'final-result',
  'item',
  'item',
  'even',
  'odd',
  'result',
  'result',
];

/**
 * Navigates to the demo graph editor and waits for the canvas to settle.
 * The graph route sets `showMenu: false`, so no `ion-menu` renders there; on desktop
 * viewports (`>= 1200`) waits for the shell's `ion-split-pane` to settle in its pinned
 * (`dcf-fixed`) or collapsed (`dcf-collapsed`) layout state before measuring the canvas.
 * Moves the pointer off (0,0) so no rail hover state can affect the canvas.
 * Mobile viewports (`< 1200`) render the page as a closed drawer and are left to settle as before.
 */
export async function gotoGraph(page: Page): Promise<void> {
  await page.goto(GRAPH_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForSelector('ng-diagram', { timeout: 30000 });
  await page.waitForSelector('.ng-diagram-node', { timeout: 15000 });
  const viewport = page.viewportSize();
  if (viewport) {
    await page.mouse.move(viewport.width / 2, viewport.height / 2);
    if (viewport.width >= 1200) {
      await page
        .locator('ion-split-pane.dcf-fixed, ion-split-pane.dcf-collapsed')
        .first()
        .waitFor({ state: 'attached', timeout: 10000 });
    }
  }
  await page.waitForTimeout(3000);
}

export function getNodeHost(page: Page, nodeId: string): Locator {
  return page.locator(`[data-node-id="${nodeId}"]`);
}

export function getNodeArticle(page: Page, nodeId: string): Locator {
  return page.locator(`[data-node-id="${nodeId}"] article.graph-node, [data-node-id="${nodeId}"] article.graph-badge`);
}

export function isBoundaryNode(nodeId: string): boolean {
  return nodeId.startsWith('input-') || nodeId.startsWith('output-');
}

export async function getNodePorts(page: Page, nodeId: string, direction: 'in' | 'out'): Promise<string[]> {
  const isBoundary = isBoundaryNode(nodeId);
  const portClass = isBoundary ? `graph-badge__port--${direction}` : `graph-node__port--${direction}`;
  const host = getNodeHost(page, nodeId);
  return host
    .locator(`div.${portClass} [data-port-id]`)
    .evaluateAll((els) => els.map((e) => e.getAttribute('data-port-id') || ''));
}

export async function getAllNodeIds(page: Page): Promise<string[]> {
  return page.locator('[data-node-id]').evaluateAll((els) => els.map((e) => e.getAttribute('data-node-id') || ''));
}

export async function getEdgeCount(page: Page): Promise<number> {
  return page.locator('svg path.ng-diagram-edge__path').count();
}

export async function getPortCount(page: Page): Promise<number> {
  return page.locator('[data-port-id]').count();
}

export async function getPortLabels(page: Page, nodeId: string, direction: 'in' | 'out'): Promise<string[]> {
  const isBoundary = isBoundaryNode(nodeId);
  const portClass = isBoundary ? `graph-badge__port--${direction}` : `graph-node__port--${direction}`;
  const host = getNodeHost(page, nodeId);
  return host
    .locator(`div.${portClass} .graph-node__port-label, div.${portClass} .graph-badge__port-label`)
    .allTextContents();
}

export interface RenderedPort {
  id: string;
  classes: string;
  top: number;
}

/**
 * Rendered port handles of a node (D2): each port's `data-port-id`, class list,
 * and viewport `top` — the basis for visibility and vertical-distribution
 * assertions on the running demo.
 */
export async function getRenderedPorts(page: Page, nodeId: string, direction: 'in' | 'out'): Promise<RenderedPort[]> {
  const isBoundary = isBoundaryNode(nodeId);
  const portClass = isBoundary ? `graph-badge__port--${direction}` : `graph-node__port--${direction}`;
  const host = getNodeHost(page, nodeId);
  return host.locator(`div.${portClass}`).evaluateAll((els) =>
    els
      .map((el) => {
        const idEl = el.querySelector('[data-port-id]');
        const rect = el.getBoundingClientRect();
        return {
          id: idEl?.getAttribute('data-port-id') || '',
          classes: el.className,
          top: rect.top,
        };
      })
      .filter((port) => !!port.id)
  );
}

export async function getNodeAccentColor(page: Page, nodeId: string): Promise<string> {
  return getNodeArticle(page, nodeId).evaluate((el) => getComputedStyle(el).getPropertyValue('--graph-accent').trim());
}

export async function isNodeSelected(page: Page, nodeId: string): Promise<boolean> {
  return getNodeArticle(page, nodeId).evaluate(
    (el) => el.classList.contains('graph-node--selected') || el.classList.contains('graph-badge--selected')
  );
}

export async function isPortConnected(page: Page, nodeId: string, portId: string): Promise<boolean> {
  const isBoundary = isBoundaryNode(nodeId);
  const portClass = isBoundary ? 'graph-badge__port' : 'graph-node__port';
  const host = getNodeHost(page, nodeId);
  return host.locator(`div.${portClass}`).evaluateAll((els, pid) => {
    const el = els.find((e) => e.querySelector(`[data-port-id="${pid}"]`));
    if (!el) return false;
    return (
      el.classList.contains('graph-node__port--connected') || el.classList.contains('graph-badge__port--connected')
    );
  }, portId);
}

export async function openNodeEditor(page: Page, nodeId: string): Promise<void> {
  const article = getNodeArticle(page, nodeId);
  await article.evaluate((el: HTMLElement) => {
    const event = new MouseEvent('dblclick', { bubbles: true, cancelable: true });
    el.dispatchEvent(event);
  });
  await page.waitForTimeout(1500);
}

export async function closeModal(page: Page, action: 'save' | 'cancel' = 'cancel'): Promise<void> {
  const btnText = action === 'save' ? 'Save' : 'Cancel';
  const btn = page.locator('ion-modal button').filter({ hasText: btnText });
  await btn.click();
  await page.waitForTimeout(1000);
}

export async function getModalTitle(page: Page): Promise<string> {
  return (await page.locator('ion-modal h2').first().textContent()) || '';
}

export async function selectNode(page: Page, nodeId: string): Promise<void> {
  const article = getNodeArticle(page, nodeId);
  await article.evaluate((el: HTMLElement) => {
    const pointerdown = new PointerEvent('pointerdown', { bubbles: true, cancelable: true, isPrimary: true });
    el.dispatchEvent(pointerdown);
    const pointerup = new PointerEvent('pointerup', { bubbles: true, cancelable: true, isPrimary: true });
    el.dispatchEvent(pointerup);
  });
  await page.waitForTimeout(500);
}

export async function deleteNode(page: Page, nodeId: string): Promise<void> {
  const isBoundary = isBoundaryNode(nodeId);
  const btnClass = isBoundary ? 'graph-badge__btn--delete' : 'graph-node__btn--delete';
  const btn = getNodeHost(page, nodeId).locator(`button.${btnClass}`);
  await btn.evaluate((el: HTMLElement) => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    el.dispatchEvent(event);
  });
  await page.waitForTimeout(1000);
}

export async function pinNode(page: Page, nodeId: string): Promise<void> {
  const btn = getNodeHost(page, nodeId).locator('button.graph-node__btn--pin');
  await btn.evaluate((el: HTMLElement) => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    el.dispatchEvent(event);
  });
  await page.waitForTimeout(500);
}

/**
 * Whether a node is pinned (D4 data pinning). The document is the authority;
 * the pin button's `--pinned` class is the incidental visual reflection of the
 * canonical document's `pinned` field (the CSS `graph-node--pinned` class is no
 * longer the contract — see T4/DECAF-50 §4.24).
 */
export async function isNodePinned(page: Page, nodeId: string): Promise<boolean> {
  const btn = getNodeHost(page, nodeId).locator('button.graph-node__btn--pin');
  if ((await btn.count()) === 0) return false;
  return btn.evaluate((el) => el.classList.contains('graph-node__btn--pinned'));
}

export async function getNodeIdByTitle(page: Page, title: string): Promise<string | null> {
  return page
    .locator('article.graph-node, article.graph-badge')
    .filter({ hasText: title })
    .evaluate((el, _t) => {
      const host = el.closest('[data-node-id]');
      return host?.getAttribute('data-node-id') ?? null;
    }, title);
}

/**
 * Manifest-authoritative geometry for the demo member nodes (D1/G3-03). These are
 * the `display.width`/`display.height` values the shared manifests declare; the
 * canvas host must render at exactly these sizes.
 */
export const DEMO_MANIFEST_DISPLAY: { id: string; width: number; height: number }[] = [
  { id: 'SplitTextCodeNode', width: 96, height: 96 },
  { id: 'GraphForeachLoopNode', width: 120, height: 140 },
  { id: 'ResultLogNode', width: 96, height: 96 },
];

/** Computed rendered size (CSS px) of the node's canvas host element. */
export async function getNodeComputedSize(page: Page, nodeId: string): Promise<{ width: number; height: number }> {
  return getNodeHost(page, nodeId).evaluate((el) => {
    const style = getComputedStyle(el);
    return { width: parseFloat(style.width), height: parseFloat(style.height) };
  });
}

export interface NodeFace {
  name: string;
  accent: string;
  shape: string | null;
  spriteHref: string | null;
  imageSrc: string | null;
  fallback: string | null;
  descriptionCount: number;
}

/** Rendered node-face facts: title, accent, icon representation, description. */
export async function getNodeFace(page: Page, nodeId: string): Promise<NodeFace> {
  return getNodeArticle(page, nodeId).evaluate((el) => {
    const article = el as HTMLElement;
    const use = article.querySelector('svg.tabler-icon use');
    const img = article.querySelector('img.graph-node__icon-img') as HTMLImageElement | null;
    return {
      name: article.querySelector('.graph-node__name')?.textContent?.trim() ?? '',
      accent: getComputedStyle(article).getPropertyValue('--graph-accent').trim(),
      shape: article.getAttribute('data-node-shape'),
      spriteHref: use?.getAttribute('href') ?? null,
      imageSrc: img?.getAttribute('src') ?? null,
      fallback: article.querySelector('.graph-node__icon-fallback')?.textContent?.trim() ?? null,
      descriptionCount: article.querySelectorAll('.graph-node__description').length,
    };
  });
}

/**
 * Picks one node entry from an already open palette (the P7 cutover's only
 * node-creation path). The palette opens as a right-side offcanvas: its first
 * step lists categories, then the category lists the nodes. Searching narrows
 * both steps, so when the query lands on a category row the helper opens it
 * before picking the node entry.
 */
export async function choosePaletteNode(page: Page, title: string): Promise<void> {
  const search = page.locator('.graph-renderer__palette-searchbar input');
  await expect(search).toBeVisible({ timeout: 10_000 });
  await search.fill(title);
  await expect(page.locator('.graph-renderer__palette-item').first()).toBeVisible({ timeout: 10_000 });
  let entry = page.locator('.graph-renderer__palette-item').filter({ hasText: title }).first();
  if (!(await entry.count())) {
    const category = page.locator('.graph-renderer__palette-item').first();
    await category.click();
    entry = page.locator('.graph-renderer__palette-item').filter({ hasText: title }).first();
  }
  await expect(entry).toBeVisible({ timeout: 10_000 });
  await entry.click();
  await page.waitForTimeout(1000);
}

/** Opens the palette from the canvas rail and adds one node through it. */
export async function addPaletteNode(page: Page, title: string): Promise<void> {
  await page.getByRole('button', { name: 'Add node', exact: true }).click();
  await choosePaletteNode(page, title);
}

/** Resolved `--dcf-color-success` token (rgb string) for state-colour assertions. */
export async function successColor(page: Page): Promise<string> {
  return page.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.color = 'var(--dcf-color-success)';
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
}

/** Edges carrying the succeeded stroke (`--edge-stroke: var(--dcf-color-success)`). */
export const EDGE_SUCCEEDED = 'ng-diagram-base-edge[class*="--edge-stroke:var(--dcf-color-success)"]';

/** Edges carrying the blocked stroke (`--edge-stroke: var(--dcf-color-warning)`). */
export const EDGE_BLOCKED = 'ng-diagram-base-edge[class*="--edge-stroke:var(--dcf-color-warning)"]';

/** Floating toolbar's Start (run) affordance: the only primary Start button on the canvas. */
export function runButton(page: Page): Locator {
  return page.locator('.graph-float-controls button').filter({ hasText: 'Start' });
}

/** Floating toolbar's Cancel affordance shown while a run is in flight. */
export function cancelButton(page: Page): Locator {
  return page.locator('.graph-float-controls button').filter({ hasText: 'Cancel' });
}

/** Floating toolbar's Back to edit mode affordance shown after a run. */
export function editButton(page: Page): Locator {
  return page.locator('.graph-float-controls button').filter({ hasText: 'Edit' });
}

/** Floating toolbar's Auto-arrange control. */
export function arrangeButton(page: Page): Locator {
  return page.locator('.graph-float-controls button').filter({ hasText: 'Arrange' });
}

/** Floating toolbar's invalid-graph status chip (`Invalid (n)`). */
export function invalidChip(page: Page): Locator {
  return page.locator('.graph-float-controls [role="status"]').filter({ hasText: /^Invalid \(/ });
}

/** Page top-row Save button (`Save` / `Saving…`). */
export function saveButton(page: Page): Locator {
  return page.getByRole('button', { name: /^Save(ing…)?$/ });
}

/** Page top-row Save options chevron. */
export function saveOptionsButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Save options' });
}

/** Opens the add-node palette offcanvas from the canvas rail. */
export async function openPalette(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Add node', exact: true }).click();
  await expect(page.locator('.graph-renderer__palette-body')).toBeVisible({ timeout: 10_000 });
}

/** Palette search input (kit searchbar inside the palette offcanvas). */
export function paletteSearchInput(page: Page): Locator {
  return page.locator('.graph-renderer__palette-searchbar input');
}

/** Inspector dock panel element; present only while the dock is open. */
export function dockPanel(page: Page): Locator {
  return page.locator('[data-testid="graph-dock"]');
}

/** Opens the inspector dock through the canvas rail when it is collapsed. */
export async function openInspectorDock(page: Page): Promise<void> {
  if ((await dockPanel(page).count()) === 0) {
    await page.getByRole('button', { name: 'Toggle inspector', exact: true }).click();
  }
  await expect(dockPanel(page)).toBeAttached({ timeout: 10_000 });
  // Let the dock width/fade transition (~320ms) settle before geometry assertions.
  await page.waitForTimeout(450);
}

/** Run console widget root. */
export function logsWidget(page: Page): Locator {
  return page.locator('[data-testid="graph-logs-widget"]');
}

/** Viewport centre of one node port handle (in/out), for drag gestures. */
export async function getPortCenter(
  page: Page,
  nodeId: string,
  portId: string,
  direction: 'in' | 'out'
): Promise<{ x: number; y: number }> {
  const isBoundary = isBoundaryNode(nodeId);
  const portClass = isBoundary ? `graph-badge__port--${direction}` : `graph-node__port--${direction}`;
  const port = getNodeHost(page, nodeId)
    .locator(`div.${portClass}`)
    .filter({ has: page.locator(`[data-port-id="${portId}"]`) })
    .first();
  const box = await port.boundingBox();
  if (!box) throw new Error(`Port ${nodeId}:${direction}:${portId} not visible`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * Drags a connection from a source output port and releases it over empty canvas
 * (R5): the release point is a canvas point far from any node/port.
 */
export async function dragPortToEmptyCanvas(
  page: Page,
  nodeId: string,
  portId: string,
  drop: { x: number; y: number }
): Promise<void> {
  const from = await getPortCenter(page, nodeId, portId, 'out');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + drop.x) / 2, (from.y + drop.y) / 2, { steps: 5 });
  await page.mouse.move(drop.x, drop.y, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(800);
}

/** Empty canvas point (viewport coords) that no node occupies. */
export async function emptyCanvasPoint(page: Page): Promise<{ x: number; y: number }> {
  return page.locator('.graph-renderer__canvas').evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return { x: rect.right - 80, y: rect.bottom - 80 };
  });
}

/** Viewport centre of a node's rendered article/badge. */
export async function getNodeCenter(page: Page, nodeId: string): Promise<{ x: number; y: number }> {
  const box = await getNodeArticle(page, nodeId).boundingBox();
  if (!box) throw new Error(`Node ${nodeId} not visible`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Drags a node by `delta` (viewport px) and waits for the gesture to commit. */
export async function dragNodeBy(page: Page, nodeId: string, delta: { x: number; y: number }): Promise<void> {
  const start = await getNodeCenter(page, nodeId);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + delta.x / 2, start.y + delta.y / 2, { steps: 8 });
  await page.mouse.move(start.x + delta.x, start.y + delta.y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(1000);
}
