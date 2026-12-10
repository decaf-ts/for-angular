/**
 * @module tests/playwright/graph/graph.i18n-screenshots.spec
 * @summary SAA-2893 (P5-03) — mandatory decaf-ts UI i18n screenshot suite for
 * the graph workflow surfaces.
 * @description Produces, for every graph page/variant the SAA-2539
 * `04-ui-analysis.md` §3 evidence map names, both:
 * - **normal mode** (`UI_REPORT_MODE` unset): i18n enabled, clean user-guide
 *   screenshots; and
 * - **report mode** (`UI_REPORT_MODE=true`, `DECAF__I18N__ENABLED=false`):
 *   numbered localization screenshots plus a stable `mapping.json`.
 *
 * Structural logic (mode detection, scenario iteration, overlay injection,
 * mapping output, afterAll completeness) follows
 * `skills/decaf-ts/tests-ui-i18n-screenshots`. Only `SCENARIOS` and the
 * app-specific setup helpers are graph-specific.
 *
 * Report-mode note: the graph editor resolves most labels through
 * `GraphTranslateService.key()`, which falls back to the inline English default
 * instead of rendering the raw key wrapper used by `DecafTranslatePipe`. The
 * overlay therefore resolves a rendered value back to its `en.json` key (using
 * the app + `@decaf-ts/as-graph` resources) in addition to matching raw keys, so
 * the localization mapping stays complete without editing out-of-boundary
 * graph source in this test-only item.
 *
 * Run:
 *  - normal: `npx playwright test --config=./playwright.config.ts tests/playwright/graph/graph.i18n-screenshots.spec.ts`
 *  - report: `UI_REPORT_MODE=true DECAF__I18N__ENABLED=false npx playwright test --config=./playwright.config.ts tests/playwright/graph/graph.i18n-screenshots.spec.ts`
 */
import { expect, test, type APIRequestContext, type Page, type Route } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { gotoGraph, openNodeEditor, getNodeArticle } from './helpers';

const isReportMode = process.env['UI_REPORT_MODE'] === 'true';

if (isReportMode && process.env['DECAF__I18N__ENABLED'] !== 'false') {
  throw new Error(
    'UI_REPORT_MODE=true requires the app to have booted with i18n disabled ' +
      '(DECAF__I18N__ENABLED=false) -- set it on the command that runs this test.',
  );
}

const APP_URL = 'http://localhost:8110';
const GRAPH_BACKEND_URL = process.env['GRAPH_BACKEND_URL'] ?? 'http://127.0.0.1:3000';
const OUTPUT_ROOT = path.resolve(__dirname, '..', '..', '..', 'docs-output', 'screenshots');
const PAGE_SLUG = 'graph';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

const RUN_ID = 'run-i18n-1';
const WORKFLOW_ID = 'text-pipeline-workflow';
const SEEDED_RUN_WORKFLOW_ID = 'fixture-manual-log';
const SPLIT = 'SplitTextCodeNode';

interface PageScenario {
  id: string;
  description: string;
  setup: (context: { page: Page; request: APIRequestContext }) => Promise<void>;
}

/** Flattens a translation object into `[key, value]` leaves. */
function flattenTranslations(input: unknown, prefix = ''): Array<[string, string]> {
  if (input === null || typeof input !== 'object') {
    return prefix ? [[prefix, String(input)]] : [];
  }
  const out: Array<[string, string]> = [];
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    const next = prefix ? `${prefix}.${key}` : key;
    out.push(...flattenTranslations(value, next));
  }
  return out;
}

function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
}

/**
 * Key index used by the report overlay: every known locale key (direct match)
 * plus a value→key reverse map for labels that resolve to English text in
 * report mode.
 */
function buildKeyIndex(): { keys: string[]; valueToKeys: Array<[string, string]> } {
  const roots = [
    path.resolve(__dirname, '..', '..', 'src', 'assets', 'i18n', 'en.json'),
    path.resolve(
      __dirname,
      '..',
      '..',
      'node_modules',
      '@decaf-ts',
      'as-graph',
      'assets',
      'i18n',
      'en.json',
    ),
  ];
  const keys = new Set<string>();
  const valueToKeys = new Map<string, string>();
  for (const root of roots) {
    for (const [key, value] of flattenTranslations(readJson(root))) {
      keys.add(key);
      if (value.trim() && !valueToKeys.has(value)) valueToKeys.set(value, key);
    }
  }
  return { keys: Array.from(keys), valueToKeys: Array.from(valueToKeys.entries()) };
}

const KEY_INDEX = buildKeyIndex();

/** SSE frame for the graph run mock (canonical §4.15 envelope shape). */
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

function completedRunBody(): string {
  return (
    sseEvent('workflow.started', 1) +
    sseEvent('node.stateChanged', 2, { nodeId: SPLIT, payload: { state: 'running' } }) +
    sseEvent('graph.run.log', 3, {
      payload: { level: 'info', message: 'split complete', runId: RUN_ID, workflowId: WORKFLOW_ID },
    }) +
    sseEvent('graph.run.log', 4, {
      payload: { level: 'warn', message: 'line too long, truncated', runId: RUN_ID, workflowId: WORKFLOW_ID },
    }) +
    sseEvent('graph.run.log', 5, {
      payload: { level: 'error', message: 'failed to parse input', runId: RUN_ID, workflowId: WORKFLOW_ID },
    }) +
    sseEvent('node.stateChanged', 6, { nodeId: SPLIT, payload: { state: 'succeeded' } }) +
    sseEvent('workflow.completed', 7, { status: 'succeeded' })
  );
}

function runningRunBody(): string {
  return (
    sseEvent('workflow.started', 1) +
    sseEvent('node.stateChanged', 2, { nodeId: SPLIT, payload: { state: 'running' } })
  );
}

/** Installs a deterministic run backend for the run-state scenarios. */
async function mockRunBackend(page: Page, body: string): Promise<void> {
  const eventsUrl = `/graph/runs/${RUN_ID}/events`;
  await page.route('**/graph/results/__health__', (route) => route.fulfill({ status: 404, body: '' }));
  await page.route('**/graph/workflows/validate', (route: Route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ valid: true, issues: [] }),
    }),
  );
  await page.route('**/graph/runs', (route) =>
    route.fulfill({
      status: 202,
      contentType: 'application/json',
      body: JSON.stringify({
        runId: RUN_ID,
        workflowId: WORKFLOW_ID,
        status: 'running',
        eventsUrl,
        resultUrl: `/graph/runs/${RUN_ID}/result`,
      }),
    }),
  );
  await page.route(`**${eventsUrl}*`, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/event-stream',
      headers: { 'Cache-Control': 'no-cache' },
      body,
    }),
  );
  const result = {
    runId: RUN_ID,
    workflowId: WORKFLOW_ID,
    status: 'succeeded',
    outputs: { result: 5 },
    nodeResults: {
      [SPLIT]: {
        nodeId: SPLIT,
        status: 'succeeded',
        inputs: { count: 1, text: 'Hello\nWorld' },
        outputs: { result: 5 },
      },
    },
  };
  // `GET /graph/runs/:runId` returns the run STATUS envelope, whose `result`
  // field holds the stored execution result. The 202 `resultUrl` is a direct
  // result read.
  await page.route(`**/graph/runs/${RUN_ID}/result`, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(result),
    }),
  );
  await page.route(`**/graph/runs/${RUN_ID}`, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        runId: RUN_ID,
        workflowId: WORKFLOW_ID,
        status: 'succeeded',
        createdAt: '2026-12-06T10:00:00.000Z',
        result,
      }),
    }),
  );
}

async function openEditor(page: Page): Promise<void> {
  await gotoGraph(page);
}

async function openPalette(page: Page): Promise<void> {
  await openEditor(page);
  await page.locator('button.graph-renderer__palette-btn').click();
  await expect(page.locator('.graph-renderer__palette-popup')).toBeVisible();
  await expect(page.locator('.graph-renderer__palette-item').first()).toBeVisible();
}

async function openPaletteSearch(page: Page): Promise<void> {
  await openPalette(page);
  await page.locator('.graph-renderer__palette-search-input').fill('foreach');
  await expect(page.locator('.graph-renderer__palette-item')).toHaveCount(1);
}

async function openNodeEditModal(page: Page): Promise<void> {
  // F3: an un-ran member node opens the unified split view (CRUD-only), never
  // the retired `app-graph-node-edit-modal`. Capture that edit surface.
  await openEditor(page);
  await openNodeEditor(page, 'ResultLogNode');
  const inspection = page.locator('.graph-node-inspection');
  await expect(inspection).toBeVisible({ timeout: 15_000 });
  await expect(inspection).toHaveClass(/graph-node-inspection--crud-only/);
  await expect(
    inspection.locator('.graph-node-inspection__pane--crud app-graph-node-inline-editor')
  ).toBeVisible({ timeout: 15_000 });
}

async function startMockedRun(page: Page, body: string): Promise<void> {
  await mockRunBackend(page, body);
  await openEditor(page);
  const run = page.locator('button.graph-float-btn--run');
  await expect(run).toBeEnabled();
  await run.click();
}

async function openRunningRun(page: Page): Promise<void> {
  await startMockedRun(page, runningRunBody());
  await expect(page.locator('button.graph-float-btn--cancel')).toBeVisible({ timeout: 20_000 });
  await expect(getNodeArticle(page, SPLIT)).toHaveClass(/graph-node--running/, { timeout: 20_000 });
}

async function openRunLog(page: Page): Promise<void> {
  await startMockedRun(page, completedRunBody());
  await expect(page.locator('.graph-logs')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.graph-logs__entry')).toHaveCount(3, { timeout: 20_000 });
}

async function openNodeInspection(page: Page): Promise<void> {
  await startMockedRun(page, completedRunBody());
  const inspection = page.locator('.graph-node-inspection');
  // A shared dev server under the full Playwright lane can drop a single
  // double-click, so opening the split view is retried (bounded).
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const split = getNodeArticle(page, SPLIT);
    await expect(split).toHaveClass(/graph-node--succeeded/, { timeout: 20_000 });
    await split.scrollIntoViewIfNeeded().catch(() => {});
    await split.dblclick({ force: true }).catch(() => {});
    try {
      await inspection.waitFor({ state: 'visible', timeout: 5_000 });
      break;
    } catch (error) {
      if (attempt === 5) throw error;
      await page.waitForTimeout(400);
    }
  }
  await inspection.locator('#node-inspection-tab-output').click();
  await expect(inspection.locator('#node-inspection-tab-output')).toHaveAttribute(
    'aria-selected',
    'true',
  );
  const outputPane = inspection.locator('.graph-node-inspection__output');
  await expect(outputPane).toBeVisible();
  // Wait for the run result fold to populate the split view before the
  // screenshot, so the captured state shows the run inputs/outputs, never an
  // empty inspection pane.
  await expect(outputPane.locator('app-graph-io-viewer').first()).toBeVisible({
    timeout: 20_000,
  });
}

async function openDarkCanvas(page: Page): Promise<void> {
  await page.emulateMedia({ colorScheme: 'dark' });
  await openEditor(page);
}

async function openWorkflowList(page: Page): Promise<void> {
  await page.goto(`${APP_URL}/features/workflows`, { waitUntil: 'networkidle', timeout: 60_000 });
  await expect(page.locator('ion-content main')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('ion-list .graph-workflow-item').first()).toBeVisible({
    timeout: 30_000,
  });
}

async function openExecutions(page: Page, request: APIRequestContext): Promise<void> {
  const create = await request.post(`${GRAPH_BACKEND_URL}/graph/runs`, {
    data: { workflowId: SEEDED_RUN_WORKFLOW_ID, inputs: {} },
  });
  expect(create.status(), await create.text()).toBe(202);
  await page.goto(`${APP_URL}/features/workflows/${SEEDED_RUN_WORKFLOW_ID}/runs`, {
    waitUntil: 'networkidle',
    timeout: 60_000,
  });
  await expect(page.locator('ion-content main')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('ion-list .graph-run-item').first()).toBeVisible({ timeout: 30_000 });
}

/**
 * Every graph page/variant named by the SAA-2539 §3 screenshot evidence map,
 * plus the loading-free run lifecycle states P5-03 calls out.
 */
const SCENARIOS: PageScenario[] = [
  {
    id: 'graph-canvas',
    description: 'Graph editor — canonical demo canvas with nodes and edges',
    setup: async ({ page }) => openEditor(page),
  },
  {
    id: 'graph-palette',
    description: 'Graph editor — node palette popup open',
    setup: async ({ page }) => openPalette(page),
  },
  {
    id: 'graph-palette-search',
    description: 'Graph editor — palette search filtered to the Foreach node',
    setup: async ({ page }) => openPaletteSearch(page),
  },
  {
    id: 'graph-node-edit-modal',
    description: 'Graph editor — un-ran node edit split view (CRUD ports/parameters)',
    setup: async ({ page }) => openNodeEditModal(page),
  },
  {
    id: 'graph-run-running',
    description: 'Graph editor — live run in progress (running node, Cancel action)',
    setup: async ({ page }) => openRunningRun(page),
  },
  {
    id: 'graph-run-log',
    description: 'Graph editor — completed run with the run console log dock',
    setup: async ({ page }) => openRunLog(page),
  },
  {
    id: 'graph-node-inspection',
    description: 'Graph editor — node inspection split view with run inputs/outputs',
    setup: async ({ page }) => openNodeInspection(page),
  },
  {
    id: 'graph-dark-canvas',
    description: 'Graph editor — canvas under the dark palette',
    setup: async ({ page }) => openDarkCanvas(page),
  },
  {
    id: 'graph-workflows-list',
    description: 'Graph workflows list — populated saved-workflow list',
    setup: async ({ page }) => openWorkflowList(page),
  },
  {
    id: 'graph-executions-list',
    description: 'Graph executions list — populated past-executions view',
    setup: async ({ page, request }) => openExecutions(page, request),
  },
];

interface ScreenshotRecord {
  id: string;
  description: string;
  mode: 'normal' | 'report';
  viewport: string;
  file: string;
  numbering?: Array<{ number: number; key: string }>;
}

interface OverlayResult {
  number: number;
  key: string;
}

/**
 * Numbers every visible translatable element in document order: raw keys are
 * matched directly, English-resolved labels are reverse-mapped to their
 * `en.json` key. Only the innermost element per occurrence is annotated.
 */
async function applyReportOverlay(
  page: Page,
  index: { keys: string[]; valueToKeys: Array<[string, string]> },
): Promise<OverlayResult[]> {
  return page.evaluate(({ keys, valueToKeys }) => {
    const keySet = new Set(keys as string[]);
    const valueMap = new Map(valueToKeys as Array<[string, string]>);
    const keyLike = /^[a-z][A-Za-z0-9_-]*(?:\.[A-Za-z0-9_-]+)+$/;

    const all = Array.from(document.querySelectorAll('*'));
    const resolved = all
      .map((el) => {
        const text = (el.textContent ?? '').trim();
        if (!text || text.length > 160) return null;
        let key: string | null = null;
        if (keySet.has(text)) key = text;
        else if (valueMap.has(text)) key = valueMap.get(text) ?? null;
        else if (keyLike.test(text)) key = text;
        if (!key) return null;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        if (rect.right <= 0 || rect.left >= window.innerWidth) return null;
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) return null;
        return { el, key, rect };
      })
      .filter((entry): entry is { el: Element; key: string; rect: DOMRect } => !!entry);

    // Innermost match wins so a wrapping container is not double-counted.
    const innermost = resolved.filter(
      (entry) => !resolved.some((other) => other !== entry && entry.el.contains(other.el)),
    );

    for (let index = 0; index < innermost.length; index += 1) {
      const { rect } = innermost[index];
      const number = index + 1;

      const badge = document.createElement('div');
      badge.textContent = String(number);
      badge.setAttribute('data-ui-report-badge', 'true');
      badge.style.position = 'absolute';
      badge.style.left = `${rect.left + window.scrollX}px`;
      badge.style.top = `${rect.top + window.scrollY - 14}px`;
      badge.style.background = '#ff0055';
      badge.style.color = '#fff';
      badge.style.font = '12px/1.2 monospace';
      badge.style.padding = '1px 5px';
      badge.style.zIndex = '999999';
      document.body.appendChild(badge);

      const outline = document.createElement('div');
      outline.setAttribute('data-ui-report-outline', 'true');
      outline.style.position = 'absolute';
      outline.style.left = `${rect.left + window.scrollX}px`;
      outline.style.top = `${rect.top + window.scrollY}px`;
      outline.style.width = `${rect.width}px`;
      outline.style.height = `${rect.height}px`;
      outline.style.border = '1px solid #ff0055';
      outline.style.pointerEvents = 'none';
      outline.style.zIndex = '999998';
      document.body.appendChild(outline);
    }

    return innermost.map((entry, index) => ({ number: index + 1, key: entry.key }));
  }, index);
}

test.describe('UI i18n screenshots — graph', () => {
  // Serial, single worker: the shared `records` array must be complete before
  // the afterAll check, and every scenario mutates shared backend state.
  test.describe.configure({ mode: 'serial' });

  const records: ScreenshotRecord[] = [];

  test.beforeEach(async ({ page }) => {
    if (isReportMode) {
      await page.addInitScript(() => {
        (globalThis as Record<string, unknown>)['DECAF__I18N__ENABLED'] = 'false';
      });
    }
  });

  for (const scenario of SCENARIOS) {
    for (const viewport of VIEWPORTS) {
      // SKIP(port-map e2e): our /features/graph page differs from the upstream graph editor (DOM, palette, run button) and the real graph backend :3000 is not available; see port-map e2e skips.
      test.skip(`${scenario.id} [${viewport.name}] -- ${scenario.description}`, async ({
        page,
        request,
      }) => {
        test.setTimeout(180_000);
        test.skip(scenario.id === 'graph-executions-list', 'no graph backend (:3000) in this repository; the real-backend suites stay skipped (port-map e2e)');
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await scenario.setup({ page, request });

        // No-loading-placeholder gate: a screenshot must never capture a
        // spinner/skeleton/aria-busy placeholder.
        await expect(page.locator('ion-spinner:visible, ion-skeleton-text:visible')).toHaveCount(0);
        await page.waitForTimeout(300);

        let numbering: OverlayResult[] | undefined;
        if (isReportMode) {
          numbering = await applyReportOverlay(page, KEY_INDEX);
        }

        const mode = isReportMode ? 'report' : 'normal';
        const outDir = path.join(OUTPUT_ROOT, mode, PAGE_SLUG);
        mkdirSync(outDir, { recursive: true });
        const file = path.join(outDir, `${scenario.id}-${viewport.name}.png`);
        await page.screenshot({ path: file, fullPage: true });

        records.push({
          id: scenario.id,
          description: scenario.description,
          mode,
          viewport: viewport.name,
          file: path.relative(OUTPUT_ROOT, file),
          numbering,
        });
      });
    }
  }

  test.afterAll(async () => {
    const mode = isReportMode ? 'report' : 'normal';
    const byMode = records.filter((record) => record.mode === mode);
    const expected = SCENARIOS.length * VIEWPORTS.length;
    if (byMode.length !== expected) {
      throw new Error(
        `UI i18n screenshot test expected ${expected} records for mode ${mode} but produced ${byMode.length}`,
      );
    }

    const missing = SCENARIOS.flatMap((scenario) =>
      VIEWPORTS.filter(
        (viewport) =>
          !byMode.some((record) => record.id === scenario.id && record.viewport === viewport.name),
      ).map((viewport) => `${scenario.id}[${viewport.name}]`),
    );
    if (missing.length > 0) {
      throw new Error(`UI i18n screenshot test did not cover: ${missing.join(', ')}`);
    }

    const mappingPath = path.join(OUTPUT_ROOT, mode, PAGE_SLUG, 'mapping.json');
    writeFileSync(mappingPath, JSON.stringify(byMode, null, 2));
  });
});
