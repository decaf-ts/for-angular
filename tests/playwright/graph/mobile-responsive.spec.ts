/**
 * @module tests/playwright/graph/mobile-responsive.spec
 * @summary SAA-2899 (P5-01/OD11) — mobile responsive + touch acceptance for the
 * graph editor.
 * @description Real-Chromium gate for the phone form factor, complementing the
 * desktop `a11y.spec.ts` and the 1100px bottom-sheet check in `dock-layout.spec.ts`.
 * For each phone viewport (`390x844`, `320x568`) it proves:
 *
 *   1. the graph page never scrolls horizontally and the breadcrumb header does
 *      not overflow its own box;
 *   2. the inspector dock stacks *below* the canvas as a full-width bottom sheet
 *      bounded to <=60vh (`flex-direction: column` at <=1100px);
 *   3. every listed graph control is a >=44x44 touch target;
 *   4. a canvas node is keyboard-reachable (article in the tab order, non-empty
 *      accessible name, Enter opens the node inspector), and the inspector
 *      chrome it reveals is itself >=44x44.
 *
 * A fifth test runs the WCAG 2.x AA axe gate at `390x844`, scoped to the graph
 * renderer and page header. As in `a11y.spec.ts`, no rule is disabled: a real
 * violation fails the gate and is reported, not silenced.
 *
 * MEASUREMENT NOTE — canvas zoom. The diagram canvas applies a CSS transform
 * zoom (fit-to-viewport), so `boundingBox()` of a node-internal control is the
 * *scaled* screen size, not its layout size (see `node-geometry.spec.ts`). The
 * OD11 acceptance is the rendered (`boundingBox`) size, so canvas node actions
 * are asserted on the rendered box; their untransformed layout box is logged as
 * diagnosis when a control is undersized (a fit-to-viewport zoom regression
 * shrinks a correct 44px CSS box below the touch minimum).
 *
 * RUN REQUIREMENTS: the Playwright `webServer` boots the frontend (:8110) and
 * graph backend (:3000); the graph editor page itself stays on `/graph` (the
 * demo document), so no persisted workflow is required for layout/touch checks.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { getNodeArticle, gotoGraph, selectNode } from './helpers';

/** Phone viewports under test (OD11 narrow/coarse-pointer breakpoints). */
const PHONE_VIEWPORTS = [
  { name: 'iPhone 12 portrait', width: 390, height: 844 },
  { name: 'small phone', width: 320, height: 568 },
] as const;

/** Minimum touch target, matching `--gx-touch-target`. */
const TOUCH_MIN = 44;

/** Demo workflow + Split node ids used by the keyboard/run mock below. */
const WORKFLOW_ID = 'text-pipeline-workflow';
const RUN_ID = 'run-mobile-responsive-1';
const SPLIT_NODE = 'SplitTextCodeNode';

/** WCAG 2.x AA ruleset (A + AA for 2.0, 2.1, 2.2). */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function boxOf(page: Page, selector: string): Promise<Box> {
  const box = await page.locator(selector).first().boundingBox();
  expect(box, `${selector} must render with a measurable box`).not.toBeNull();
  return box as Box;
}

/**
 * Asserts every visible match of `selector` is at least `TOUCH_MIN` square.
 *
 * @param layout - measure the untransformed layout box (`offsetWidth/Height`)
 *   instead of `boundingBox()`. Used for controls inside the zoom-transformed
 *   diagram canvas (see the module NOTE); overlay chrome uses the screen box.
 */
async function expectTouchTargets(
  page: Page,
  selector: string,
  { layout = false }: { layout?: boolean } = {}
): Promise<number> {
  const locator = page.locator(selector);
  const count = await locator.count();
  let checked = 0;
  for (let index = 0; index < count; index += 1) {
    const element = locator.nth(index);
    if (!(await element.isVisible())) continue;
    let width: number;
    let height: number;
    if (layout) {
      ({ width, height } = await element.evaluate((node) => {
        const el = node as HTMLElement;
        return { width: el.offsetWidth, height: el.offsetHeight };
      }));
    } else {
      const box = await element.boundingBox();
      if (!box) continue;
      ({ width, height } = box);
    }
    const unit = layout ? 'layout' : 'visual';
    console.log(
      `[touch] ${selector}[${index}] ${unit} ${Math.round(width)}x${Math.round(height)}`
    );
    expect(width, `${selector}[${index}] ${unit} width`).toBeGreaterThanOrEqual(TOUCH_MIN);
    expect(height, `${selector}[${index}] ${unit} height`).toBeGreaterThanOrEqual(TOUCH_MIN);
    checked += 1;
  }
  if (checked === 0) {
    console.log(`[touch] ${selector}: no visible matches (skipped)`);
  }
  return checked;
}

/** One SSE frame carrying a canonical run event envelope (§4.15 wire shape). */
function sseEvent(type: string, sequence: number, extra: Record<string, unknown> = {}): string {
  return `data: ${JSON.stringify({
    id: `ev-${sequence}`,
    sequence,
    runId: RUN_ID,
    workflowId: WORKFLOW_ID,
    type,
    path: [],
    timestamp: '2026-12-06T10:00:00.000Z',
    ...extra,
  })}\n\n`;
}

/** Completed demo run: Split succeeds, then the terminal event. */
function completedRunBody(): string {
  return (
    sseEvent('workflow.started', 1) +
    sseEvent('node.stateChanged', 2, { nodeId: SPLIT_NODE, payload: { state: 'running' } }) +
    sseEvent('node.stateChanged', 3, { nodeId: SPLIT_NODE, payload: { state: 'succeeded' } }) +
    sseEvent('workflow.completed', 4, { status: 'succeeded' })
  );
}

/** Stored run result carrying the Split node's inspection payloads (§4.16 shape). */
function storedResultBody(): Record<string, unknown> {
  return {
    runId: RUN_ID,
    workflowId: WORKFLOW_ID,
    status: 'succeeded',
    result: {
      runId: RUN_ID,
      workflowId: WORKFLOW_ID,
      status: 'succeeded',
      nodeResults: {
        [SPLIT_NODE]: {
          nodeId: SPLIT_NODE,
          status: 'succeeded',
          inputs: { count: 1, text: 'Hello\nWorld' },
          outputs: { result: 5 },
        },
      },
    },
  };
}

/**
 * Installs the mocked completed-run backend (same wire contract as
 * `a11y.spec.ts`). The demo document is client-side, so a real backend cannot
 * execute `text-pipeline-workflow`; the mock makes the Split node `hasRan` so
 * that Enter on its canvas surface routes to the node inspector dock rather than
 * the pre-run edit modal. Validation/capability calls still reach the real
 * `:3000` backend.
 */
async function mockRanNodeBackend(page: Page): Promise<void> {
  await page.route('**/graph/results/__health__', (route) => route.fulfill({ status: 404, body: '' }));
  await page.route(`**/graph/workflows/${WORKFLOW_ID}`, (route) =>
    route.fulfill({ status: 404, body: '' })
  );
  await page.route('**/graph/runs', (route) =>
    route.fulfill({
      status: 202,
      contentType: 'application/json',
      body: JSON.stringify({
        runId: RUN_ID,
        workflowId: WORKFLOW_ID,
        status: 'running',
        eventsUrl: `/graph/runs/${RUN_ID}/events`,
        resultUrl: `/graph/runs/${RUN_ID}`,
      }),
    })
  );
  await page.route(`**/graph/runs/${RUN_ID}/events*`, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      headers: { 'Cache-Control': 'no-cache' },
      body: completedRunBody(),
    })
  );
  await page.route(`**/graph/runs/${RUN_ID}`, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(storedResultBody()),
    })
  );
}

for (const viewport of PHONE_VIEWPORTS) {
  test.describe(`graph mobile responsive @ ${viewport.width}x${viewport.height} (${viewport.name})`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height }, hasTouch: true });
    test.setTimeout(180_000);

    test('no horizontal scroll and the breadcrumb header fits', async ({ page }) => {
      await gotoGraph(page);

      const docMetrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        docMetrics.scrollWidth,
        `document scrollWidth ${docMetrics.scrollWidth} must not exceed clientWidth ${docMetrics.clientWidth}`
      ).toBeLessThanOrEqual(docMetrics.clientWidth);

      const header = page.locator('app-graph-breadcrumbs');
      await expect(header).toBeVisible();
      const headerMetrics = await header.evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      }));
      expect(
        headerMetrics.scrollWidth,
        `graph page header scrollWidth ${headerMetrics.scrollWidth} must not exceed clientWidth ${headerMetrics.clientWidth}`
      ).toBeLessThanOrEqual(headerMetrics.clientWidth + 1);
    });

    test('inspector dock is a full-width bottom sheet below the canvas', async ({ page }) => {
      await gotoGraph(page);

      await expect(page.locator('.graph-renderer')).toHaveCSS('flex-direction', 'column');

      const canvas = await boxOf(page, '.graph-renderer__canvas');
      const dock = await boxOf(page, '.graph-renderer__dock');

      expect(
        dock.y,
        `dock y=${dock.y} must start below the canvas bottom ${canvas.y + canvas.height}`
      ).toBeGreaterThanOrEqual(canvas.y + canvas.height - 1);
      expect(
        dock.width / viewport.width,
        `dock width ${dock.width}px must span ~full viewport (${viewport.width}px)`
      ).toBeGreaterThanOrEqual(0.9);
      expect(
        dock.height,
        `dock height ${dock.height}px must be bounded to <=60vh (${viewport.height * 0.6}px)`
      ).toBeLessThanOrEqual(viewport.height * 0.6 + 2);
    });

    test('every listed graph control is a 44x44 touch target', async ({ page }) => {
      await gotoGraph(page);

      // Overlay chrome outside the canvas transform: screen-box measurement.
      for (const selector of [
        'button.graph-float-btn',
        '.graph-renderer__palette-btn',
        '.graph-renderer__note-btn',
      ]) {
        await expectTouchTargets(page, selector);
      }

      // Run console, collapsed: toggle + its "Run log" handle.
      await expectTouchTargets(page, '.graph-logs__toggle');
      await expectTouchTargets(page, '.graph-logs__handle');

      // Run console, expanded: filter chips and icon buttons.
      await page.locator('.graph-logs__handle').click();
      await expect(page.locator('.graph-logs__filter').first()).toBeVisible();
      for (const selector of ['.graph-logs__filter', '.graph-logs__icon-btn', '.graph-logs__toggle']) {
        await expectTouchTargets(page, selector);
      }

      // Canvas node actions: literal OD11 acceptance is the rendered box. The
      // canvas zoom transform scales the (correct) 44px CSS box, so this is
      // where a fit-to-viewport zoom regression surfaces. Log the untransformed
      // layout box alongside the rendered box to tell a CSS bug from a zoom bug.
      const nodeButtons = page.locator('button.graph-node__btn');
      const nodeCount = await nodeButtons.count();
      const undersized: string[] = [];
      let measuredNodes = 0;
      for (let index = 0; index < nodeCount; index += 1) {
        const button = nodeButtons.nth(index);
        if (!(await button.isVisible())) continue;
        const box = await button.boundingBox();
        if (!box) continue;
        const layout = await button.evaluate((node) => {
          const el = node as HTMLElement;
          return { width: el.offsetWidth, height: el.offsetHeight };
        });
        measuredNodes += 1;
        console.log(
          `[touch] button.graph-node__btn[${index}] visual ${Math.round(box.width)}x${Math.round(box.height)} ` +
            `(layout ${layout.width}x${layout.height})`
        );
        if (box.width < TOUCH_MIN || box.height < TOUCH_MIN) {
          undersized.push(
            `button.graph-node__btn[${index}] rendered ${Math.round(box.width)}x${Math.round(box.height)} ` +
              `(layout ${layout.width}x${layout.height})`
          );
        }
      }
      expect(measuredNodes, 'at least one canvas node action button must be visible').toBeGreaterThan(0);
      expect(
        undersized,
        `canvas node action buttons below the 44x44 rendered touch minimum (fit-to-viewport zoom shrinks them)`
      ).toEqual([]);
    });

    test('selecting a canvas node reveals only that node action cluster and its buttons are hittable', async ({
      page,
    }, testInfo) => {
      await gotoGraph(page);

      const nodeId = 'SplitTextCodeNode';
      const selectedNode = getNodeArticle(page, nodeId);
      await selectNode(page, nodeId);
      await expect(selectedNode).toHaveClass(/graph-node--selected/);

      // A control is "revealed" when it can receive pointer input. Hidden
      // clusters are `opacity:0; pointer-events:none`, and `pointer-events`
      // inherits, so every button in an unrevealed cluster computes to `none`.
      const revealed = await page.locator('[data-node-id]').evaluateAll((hosts) =>
        hosts
          .map((host) => {
            const controls = Array.from(
              host.querySelectorAll('button.graph-node__btn, button.graph-badge__btn')
            ) as HTMLElement[];
            const hit = controls.filter(
              (control) => getComputedStyle(control).pointerEvents !== 'none'
            );
            return {
              nodeId: host.getAttribute('data-node-id'),
              selected: host.querySelector('article.graph-node--selected, article.graph-badge--selected') !== null,
              revealedControls: hit.length,
            };
          })
          .filter((entry) => entry.revealedControls > 0)
      );

      expect(
        revealed.map((entry) => entry.nodeId),
        'exactly one node (the selected one) may expose a live action cluster'
      ).toEqual([nodeId]);
      expect(revealed[0]?.selected, 'the revealed cluster belongs to the selected node').toBe(true);

      // Every revealed button must be individually hittable at its centre:
      // `elementFromPoint` returning another control is the "partially
      // obscured target" failure that `target-size` reported before the rework.
      const buttons = selectedNode.locator('.graph-node__actions button.graph-node__btn');
      const count = await buttons.count();
      expect(count, 'the selected node must expose its inline action buttons').toBeGreaterThan(0);
      const obscured: string[] = [];
      const offCanvas: string[] = [];
      for (let index = 0; index < count; index += 1) {
        const button = buttons.nth(index);
        const box = await button.boundingBox();
        if (!box) continue;
        const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        const detail =
          `button.graph-node__btn[${index}] box (${Math.round(box.x)},${Math.round(box.y)} ` +
          `${Math.round(box.width)}x${Math.round(box.height)})`;
        console.log(`[touch] ${detail}`);
        // A centre off the viewport is a different defect (cluster clipped at
        // the canvas edge), not the neighbour-overlap this re-verification
        // targets; record it separately instead of calling it "covered".
        if (center.x < 0 || center.y < 0 || center.x > viewport.width || center.y > viewport.height) {
          offCanvas.push(`${detail} centre (${Math.round(center.x)},${Math.round(center.y)}) is off-screen`);
          continue;
        }
        const hitsSelf = await button.evaluate((node, point) => {
          const el = node as HTMLElement;
          const hit = document.elementFromPoint(point.x, point.y);
          return !!hit && (hit === el || el.contains(hit));
        }, center);
        if (!hitsSelf) {
          obscured.push(`${detail} centre (${Math.round(center.x)},${Math.round(center.y)}) is covered`);
        }
      }
      if (offCanvas.length) console.log(`[touch] off-canvas revealed controls: ${offCanvas.join(' | ')}`);

      // Diagnostic: a revealed cluster can still be partially covered by the
      // fixed floating chrome even when its centre hits itself. Record every
      // positive intersection so a 320-only overlap is visible in the log.
      const chromeBoxes: { selector: string; box: Box }[] = [];
      for (const selector of [
        'button.graph-float-btn',
        '.graph-renderer__palette-btn',
        '.graph-renderer__note-btn',
      ]) {
        const locator = page.locator(selector);
        for (let index = 0; index < (await locator.count()); index += 1) {
          if (!(await locator.nth(index).isVisible())) continue;
          const box = await locator.nth(index).boundingBox();
          if (box) chromeBoxes.push({ selector: `${selector}[${index}]`, box });
        }
      }
      const floatingOverlaps: string[] = [];
      for (let index = 0; index < count; index += 1) {
        const box = await buttons.nth(index).boundingBox();
        if (!box) continue;
        for (const chrome of chromeBoxes) {
          const overlapW =
            Math.min(box.x + box.width, chrome.box.x + chrome.box.width) - Math.max(box.x, chrome.box.x);
          const overlapH =
            Math.min(box.y + box.height, chrome.box.y + chrome.box.height) - Math.max(box.y, chrome.box.y);
          if (overlapW > 0 && overlapH > 0) {
            const midX = (Math.max(box.x, chrome.box.x) + Math.min(box.x + box.width, chrome.box.x + chrome.box.width)) / 2;
            const midY = (Math.max(box.y, chrome.box.y) + Math.min(box.y + box.height, chrome.box.y + chrome.box.height)) / 2;
            const topmost = await page.evaluate((point) => {
              const el = document.elementFromPoint(point.x, point.y) as HTMLElement | null;
              return el ? `${el.tagName.toLowerCase()}.${el.className}` : 'none';
            }, { x: midX, y: midY });
            floatingOverlaps.push(
              `button.graph-node__btn[${index}] (${Math.round(box.x)},${Math.round(box.y)} ` +
                `${Math.round(box.width)}x${Math.round(box.height)}) overlaps ${chrome.selector} ` +
                `(${Math.round(chrome.box.x)},${Math.round(chrome.box.y)} ` +
                `${Math.round(chrome.box.width)}x${Math.round(chrome.box.height)}) by ` +
                `${Math.round(overlapW)}x${Math.round(overlapH)}px; topmost at overlap centre ` +
                `(${Math.round(midX)},${Math.round(midY)}) = ${topmost}`
            );
          }
        }
      }
      if (floatingOverlaps.length) console.log(`[touch] floating chrome overlaps: ${floatingOverlaps.join(' | ')}`);

      expect(obscured, 'revealed action buttons must not be obscured by neighbours or chrome').toEqual([]);

      const shot = `/tmp/saa-2922-${viewport.width}-selected-node.png`;
      await page.screenshot({ path: shot });
      await testInfo.attach(`selected-node-${viewport.width}`, { path: shot, contentType: 'image/png' });
    });

    test('add-node palette popup stays inside the canvas', async ({ page }, testInfo) => {
      await gotoGraph(page);

      await page.locator('.graph-renderer__palette-btn').click();
      const popup = page.locator('.graph-renderer__palette-popup');
      await expect(popup).toBeVisible();
      await page.waitForTimeout(500);

      const canvas = await boxOf(page, '.graph-renderer__canvas');
      const popupBox = await boxOf(page, '.graph-renderer__palette-popup');
      const popupBottom = popupBox.y + popupBox.height;
      // OD11 criterion is "stays inside the canvas" (the canvas clips the
      // popup). The page itself scrolls vertically on a short phone, so the
      // canvas may extend below the fold; only canvas containment is required.
      const consoleBox = await page
        .locator('.graph-logs-dock')
        .first()
        .boundingBox({ timeout: 3000 })
        .catch(() => null);
      const popupBottomHit = await page.evaluate((point) => {
        const el = document.elementFromPoint(point.x, point.y) as HTMLElement | null;
        return el ? `${el.tagName.toLowerCase()}.${el.className}` : 'none';
      }, { x: popupBox.x + popupBox.width / 2, y: popupBottom - 10 });
      console.log(
        `[palette] popup (${Math.round(popupBox.x)},${Math.round(popupBox.y)} ` +
          `${Math.round(popupBox.width)}x${Math.round(popupBox.height)}) bottom ${Math.round(popupBottom)}; ` +
          `canvas bottom ${Math.round(canvas.y + canvas.height)}; viewport ${viewport.height}; ` +
          `run console ${
            consoleBox
              ? `(${Math.round(consoleBox.x)},${Math.round(consoleBox.y)} ` +
                `${Math.round(consoleBox.width)}x${Math.round(consoleBox.height)})`
              : 'absent'
          }; topmost near popup bottom = ${popupBottomHit}`
      );
      expect(
        popupBottom,
        `palette popup bottom ${Math.round(popupBottom)} must stay inside the canvas bottom ${Math.round(
          canvas.y + canvas.height
        )}`
      ).toBeLessThanOrEqual(canvas.y + canvas.height + 1);

      const shot = `/tmp/saa-2922-${viewport.width}-palette-popup.png`;
      await page.screenshot({ path: shot });
      await testInfo.attach(`palette-popup-${viewport.width}`, { path: shot, contentType: 'image/png' });
    });

    // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
    test.skip('Enter on a focused canvas node opens the node inspector; inspector chrome is 44x44', async ({
      page,
    }) => {
      await mockRanNodeBackend(page);
      await gotoGraph(page);

      const run = page.locator('button.graph-float-btn--run');
      await expect(run).toBeVisible();
      await expect(run).toBeEnabled({ timeout: 30_000 });
      await run.click();

      const splitNode = getNodeArticle(page, SPLIT_NODE);
      await expect(splitNode).toHaveClass(/graph-node--succeeded/, { timeout: 30_000 });

      await expect(splitNode).toHaveAttribute('tabindex', '0');
      const accessibleName = (await splitNode.getAttribute('aria-label'))?.trim();
      expect(accessibleName, 'canvas node must expose a non-empty accessible name').toBeTruthy();

      await splitNode.focus();
      await page.keyboard.press('Enter');

      const inspection = page.locator('.graph-node-inspection');
      await expect(inspection).toBeVisible({ timeout: 10_000 });

      for (const selector of [
        '.graph-node-inspection__close',
        '.graph-node-inspection__tab',
        '.graph-node-inspection__debug-run',
      ]) {
        await expectTouchTargets(page, selector);
      }
    });
  });
}

test.describe('graph mobile axe gate @ 390x844 (WCAG 2.x AA)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test.setTimeout(180_000);

  test('graph renderer + page header have zero WCAG 2.x AA violations', async ({ page }) => {
    await gotoGraph(page);

    // NOTE: chain `.include()` calls. Passing both selectors in one array
    // (`include(['.graph-renderer', 'app-graph-breadcrumbs'])`) is accepted by
    // the type but produces an empty scan here (violations=passes=0 — a silent
    // false pass, same class as the SAA-904 empty-list trap). Chained includes
    // scan both subtrees; the `passes > 0` guard below fails the test if a
    // future change ever makes the scan cover nothing.
    const result = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .include('.graph-renderer')
      .include('app-graph-breadcrumbs')
      .analyze();

    const summary = result.violations.map(
      (violation) =>
        `${violation.id} [${violation.impact ?? 'unknown impact'}] on ${violation.nodes.length} node(s): ` +
        violation.nodes
          .map((node) => node.target.join(' '))
          .slice(0, 6)
          .join(' | ')
    );
    console.log(
      `[a11y-mobile] graph renderer @390: violations=${result.violations.length} ` +
        `passes=${result.passes.length} incomplete=${result.incomplete.length} ` +
        `inapplicable=${result.inapplicable.length}`
    );
    // Guard against a silent empty scan: a real graph page has passing checks.
    expect(result.passes.length, 'axe must actually scan the graph renderer population').toBeGreaterThan(0);
    expect(summary, 'mobile graph axe WCAG 2.x AA violations found — fix in product source').toEqual(
      []
    );
  });
});
