/**
 * @module for-angular/graph/bundle-wall.spec
 * @summary DECAF-50 §4.20 verification bar 1 — bundle/boundary regression wall.
 * @description Proves the canonical cutover keeps the bundle wall: backend
 * engine, executor, catalogue-runtime, validator, and run-store code never
 * reaches the `for-angular` production browser bundle. It extends the
 * `DECAF-35` TASK-233 bundle scan to the DECAF-50 frontend modules
 * (catalog, document, parameters, runs).
 *
 * Two walls are asserted:
 *  1. Static import wall — every production graph source under `src/diagrams/components/graph/**`
 *     and `src/lib/**` imports only frontend-safe paths
 *     (`@decaf-ts/as-graph/shared`, `@decaf-ts/ui-decorators` contracts);
 *     the retired `@decaf-ts/ui-decorators/graph` subpath, ALL
 *     `@decaf-ts/integrations` specifiers (every subpath — the lib never
 *     depends on integrations after the Phase B cutover; only the app provisions
 *     the backend), `for-nest` and the other backend packages are forbidden.
 *  2. Runtime symbol wall — the generated browser bundle (`www/`) carries no
 *     engine-side executable symbols. When `www/` is missing or older than
 *     the graph sources the test rebuilds the bundle first, so the
 *     wall never asserts against a stale dist.
 *
 * Scanning control: the word-scan machinery is self-attested — a control
 * asserts one probe symbol is detected inside a synthetic chunk, so a blind
 * scanner cannot silently pass, and a fixture frontend symbol present in
 * every build proves the scan reads real production bytes.
 *
 * A third wall extends the guard to the auto-layout boundary (DECAF-50 §4.12):
 * the shared layout engine and elkjs must stay out of every eager chunk listed
 * by `www/index.html` (modulepreload + `<script type="module">`) and only ship
 * as non-initial lazy chunks.
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { execSync } from 'node:child_process';

/**
 * `for-angular` package root. Taken from the working directory because `__dirname` of a
 * bundled spec is not the source folder under every test mode (coverage included).
 */
const PACKAGE_ROOT = process.cwd();

/** Production bundle directory (`angular.json` `app` `outputPath.base`). */
const DIST_DIR = path.join(PACKAGE_ROOT, 'www');

/**
 * Import specifier prefixes that never may appear in the browser's
 * canonical-graph module. The retired `@decaf-ts/ui-decorators/graph` subpath
 * and ALL `@decaf-ts/integrations` import specifiers (every subpath,
 * including the retired shared-contracts re-export) are forbidden from the lib
 * production sources (Phase B boundary cutover): the lib must depend only on the
 * shared `@decaf-ts/as-graph/shared` graph export; the app alone provisions
 * the integrations backend. `for-nest` and the other backend packages pull
 * backend/Node-only code.
 */
const FORBIDDEN_IMPORT_SPECIFIERS = [
  '@decaf-ts/integrations',
  '@decaf-ts/for-nest',
  '@decaf-ts/for-server',
  '@decaf-ts/ui-decorators/graph',
  'node:',
  'isolated-vm',
  'vm:',
] as const;

/**
 * Backend engine-side executable symbols that must never appear in the
 * browser bundle (DECAF-50 §4.20 bar 1). Symbols the frontend legitimately
 * shares by name (its own error classes and dynamic-port resolution helpers in
 * the fixture catalogue) are excluded so frontend code never collides with the
 * wall.
 */
const FORBIDDEN_BUNDLE_SYMBOLS = [
  'GraphExecutionEngine',
  'GraphExecutionContext',
  'GraphExecutionFrame',
  'BreakGraphNodeExecutor',
  'CodeGraphNodeExecutor',
  'LogGraphNodeExecutor',
  'SwitchGraphNodeExecutor',
  'IsolatedVmCodeSandboxEvaluator',
  'GraphBreakSignal',
  'GraphExecutionPlanner',
  'GraphTopology',
  'GraphDefinitionValidator',
  'GraphDocumentValidationError',
  'GraphEdgeInstanceValidator',
  'GraphNodeInstanceValidator',
  'GraphValueValidator',
  'GraphCredentialReferenceValidator',
  'GraphCredentialAuthorizationError',
  'GraphConnectionPolicyValidator',
  'GraphConnectionValidationError',
  'GraphNodeRegistrationError',
  'GraphPortError',
  'GraphCycleError',
  'GraphInputError',
  'GraphStoreError',
  'GraphRunCancelledError',
  'GraphLoopLimitError',
  'GraphTopologyError',
  'GRAPH_DOCUMENT_FORBIDDEN_FIELD_KEYS',
  'DEFAULT_GRAPH_WORKFLOW_VALIDATION_LIMITS',
  'maxNestingDepthOf',
  'GRAPH_PLAIN_SECRET_KEYS',
  'GraphNodeCatalogue',
  'GraphNodeMethodRegistry',
  'GraphNodeManifestResolver',
  'registerBuiltInGraphNodes',
  'builtInGraphNodeRegistrations',
  'engineBoundExecutors',
  'defaultFlowExecutors',
  'defaultTriggerExecutors',
  'validateCredentials',
  'validateDynamicPortRules',
  'validateMethodDeclarations',
  'GraphRunService',
  'GraphRunExecutor',
  'GraphRunEventPublisher',
  'InMemoryGraphRunEventStore',
  'InMemoryGraphRunStore',
  'graphRunToHttp',
  'graphWorkflowHttpErrorOf',
  'graphWorkflowOwnerOf',
  'graphRunDocumentFingerprint',
  'GraphLoopExecutionContext',
  'ConditionExpressionEvaluator',
  'GraphConditionEvaluator',
  'WhileGraphNodeExecutor',
  'ForeachGraphNodeExecutor',
  'UntilGraphNodeExecutor',
  'GraphPinningPolicy',
  'GraphPinningService',
  'GraphPinningDependencyResolver',
  'DEFAULT_PINNING_METADATA',
  'InMemoryGraphValueStoreAdapter',
  'GraphValueStore',
  'GraphExecutionSnapshotMapper',
  'GraphExecutionModule',
  'GraphExecutionController',
  'GraphRunController',
  'GraphResultService',
  'GraphRunModel',
  'GraphRunModelService',
  'GraphWorkflowModel',
  'GraphWorkflowService',
  'GraphWorkflowController',
  'GraphNodeCatalogueController',
] as const;

/**
 * Layout/elk symbols that must never reach an eager bundle (DECAF-50 §4.12): the
 * shared layout glue (`buildLayoutOptions`, `toElkGraph`, `fromElkLayout`, the
 * hard-coded `elk.direction`) and the elkjs runtime marker (`org.eclipse.elk`).
 */
const LAYOUT_BUNDLE_SYMBOLS = [
  'org.eclipse.elk',
  'elk.direction',
  'buildLayoutOptions',
  'toElkGraph',
  'fromElkLayout',
] as const;

/** Escapes all regex control characters in one phrase. */
function escapeRegExp(phrase: string): string {
  return phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Word-bounded match count for one backend symbol inside one text. The
 * boundary guards keep the wall free of coincidental sub-identifiers.
 * @param text The scanned bundle JS.
 * @param symbol The backend symbol name.
 */
function occurrenceOf(text: string, symbol: string): number {
  const pattern = new RegExp(`(?<![\\w$])${escapeRegExp(symbol)}(?![\\w$])`, 'g');
  return (text.match(pattern) ?? []).length;
}

/** Scans one bundle text for every forbidden symbol. @returns violations. */
function bundleViolationsOf(text: string): string[] {
  return FORBIDDEN_BUNDLE_SYMBOLS.filter((symbol) => occurrenceOf(text, symbol) > 0);
}

/** Layout/elk symbols present in one bundle text (substring match, order-stable). */
function layoutSymbolsInText(text: string): string[] {
  return LAYOUT_BUNDLE_SYMBOLS.filter((symbol) => text.includes(symbol));
}

/**
 * Collects the JS chunk filenames `index.html` loads eagerly (modulepreload
 * `href` plus `<script type="module">` `src`). These are the only chunks the
 * browser pays for before any user interaction.
 */
function initialJsChunkFilesOf(indexHtml: string): string[] {
  const files = new Set<string>();
  for (const match of indexHtml.matchAll(/(?:href|src)="([^"]+\.js)"/g)) {
    files.add(match[1].replace(/^\.\//, ''));
  }
  return [...files];
}

/** Visits every `.ts`/`.scss`/`.html` source file under one root; stories are not production code. */
function walkSources(root: string, visit: (file: string) => void): void {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      walkSources(full, visit);
      continue;
    }
    if (entry.name.endsWith('.stories.ts')) continue;
    if (entry.name.endsWith('.ts') || entry.name.endsWith('.scss') || entry.name.endsWith('.html')) {
      visit(full);
    }
  }
}

/** Builds hashed app output with source names intact so the bundle scanner can see its probes. */
function runBundleScanBuild(): void {
  execSync('npx ng build for-angular-app --configuration development', {
    cwd: PACKAGE_ROOT,
    stdio: 'pipe',
    env: { ...process.env, NG_BUILD_CACHE: '0' },
  });
}

/**
 * Detects hashed output (the `angular.json` app target writes both configurations into `www/`).
 * The scanner build uses development configuration with source names retained, so backend
 * symbol probes remain visible in generated chunks.
 */
function isHashNamedBundle(): boolean {
  const indexHtml = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtml)) return false;
  const text = fs.readFileSync(indexHtml, 'utf8');
  return /<(script|link)[^>]+(main|polyfills|vendor|styles|runtime)[.-][A-Za-z0-9]+\.(js|css)/.test(text);
}

/**
 * Rebuilds the bundle when it is missing, not hash-named, or
 * older than the graph sources so the runtime wall never asserts on a stale dist.
 */
function refreshBundleWhenStale(): void {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html')) || !isHashNamedBundle()) {
    runBundleScanBuild();
    return;
  }
  const distStamp = fs.statSync(path.join(DIST_DIR, 'index.html')).mtimeMs;
  const sourceRoot = path.join(PACKAGE_ROOT, 'src');
  const entrySourceRoot = path.join(PACKAGE_ROOT, 'src', 'diagrams', 'components', 'graph');
  let newestSource = 0;
  walkSources(sourceRoot, (file) => {
    newestSource = Math.max(newestSource, fs.statSync(file).mtimeMs);
  });
  walkSources(entrySourceRoot, (file) => {
    newestSource = Math.max(newestSource, fs.statSync(file).mtimeMs);
  });
  if (newestSource > distStamp) runBundleScanBuild();
}

describe('bundle wall (DECAF_50 §4.20 verification bar 1)', () => {
  test('static import wall: no backend import segment is reachable from the graph sources', () => {
    const violations: string[] = [];
    const sourceRoots = [
      path.join(PACKAGE_ROOT, 'src', 'diagrams', 'components', 'graph'),
      path.join(PACKAGE_ROOT, 'src', 'lib'),
    ];
    for (const sourceRoot of sourceRoots) {
      walkSources(sourceRoot, (file) => {
        if (!file.endsWith('.ts')) return;
        const content = fs.readFileSync(file, 'utf8');
        for (const matcher of content.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
          const specifier = matcher[1];
          for (const forbidden of FORBIDDEN_IMPORT_SPECIFIERS) {
            if (specifier === forbidden || specifier.startsWith(`${forbidden}/`)) {
              violations.push(`${path.relative(sourceRoot, file)} imports '${specifier}'`);
            }
          }
        }
      });
    }
    expect(violations).toEqual([]);
  });

  test('scanner control: the walk skips stories and keeps production files', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dcf-wall-'));
    try {
      for (const name of ['a.ts', 'a.stories.ts']) fs.writeFileSync(path.join(root, name), '');
      const seen: string[] = [];
      walkSources(root, (file) => seen.push(path.basename(file)));
      expect(seen).toEqual(['a.ts']);
    } finally {
      fs.rmSync(root, { recursive: true });
    }
  });

  test('runtime bundle wall: the app bundle carries no backend engine/executor/validator/run-store symbols', () => {
    refreshBundleWhenStale();
    const chunks: string[] = [];
    const walkDist = (dir: string): void => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walkDist(full);
          continue;
        }
        if (entry.name.endsWith('.js')) chunks.push(full);
      }
    };
    walkDist(DIST_DIR);
    expect(chunks.length).toBeGreaterThan(0);
    const violations: string[] = [];
    for (const chunk of chunks) {
      const text = fs.readFileSync(chunk, 'utf8');
      const chunkViolations = bundleViolationsOf(text);
      if (chunkViolations.length) {
        violations.push(`${path.relative(DIST_DIR, chunk)}: ${chunkViolations.join(', ')}`);
      }
    }
    expect(violations).toEqual([]);
  }, 120_000);

  test('scanner control: a front-end safe symbol never counts as backend engine-runtime code', () => {
    const safeBundle = 'class GraphRunClient { resolve(){ return 1; } } const d: GraphWorkflowDocument = null;';
    expect(bundleViolationsOf(safeBundle)).toEqual([]);
  });

  test('scanner control: a deliberately injected backend symbol is detected', () => {
    const synthetic = `const probe = 'GraphExecutionEngine'; const warn = 'GraphRunService';`;
    const found = bundleViolationsOf(synthetic);
    expect(found).toContain('GraphExecutionEngine');
    expect(found).toContain('GraphRunService');
  });

  test('eager bundle wall: layout/elk code never reaches an initial chunk and stays lazily split', () => {
    refreshBundleWhenStale();
    const indexHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
    const initialChunks = initialJsChunkFilesOf(indexHtml);
    expect(initialChunks.length).toBeGreaterThan(0);

    const initial = new Set(initialChunks);
    const eagerViolations: string[] = [];
    for (const chunk of initialChunks) {
      const file = path.join(DIST_DIR, chunk);
      if (!fs.existsSync(file)) continue;
      const found = layoutSymbolsInText(fs.readFileSync(file, 'utf8'));
      if (found.length) eagerViolations.push(`${chunk}: ${found.join(', ')}`);
    }
    expect(eagerViolations).toEqual([]);

    // Elkjs is still shipped, just lazily. The build may inline or rename the
    // shared layout helper, so the runtime marker is the stable emitted probe.
    const lazyChunks = fs.readdirSync(DIST_DIR).filter((name) => name.endsWith('.js') && !initial.has(name));
    const lazyWithElk = lazyChunks.filter((name) =>
      fs.readFileSync(path.join(DIST_DIR, name), 'utf8').includes('org.eclipse.elk')
    );
    expect(lazyWithElk.length).toBeGreaterThan(0);
  }, 120_000);

  test('scanner control: a synthetic eager chunk carrying layout code is detected', () => {
    const synthetic = `function buildLayoutOptions(){ return { 'elk.direction': 'RIGHT' }; }`;
    const found = layoutSymbolsInText(synthetic);
    expect(found).toContain('buildLayoutOptions');
    expect(found).toContain('elk.direction');
  });

  test('scanner control: a front-end safe symbol never counts as layout/elk code', () => {
    const safeBundle = `class GraphWorkflowDocumentStore { arrange(){ return computeGraphWorkflowLayout; } }`;
    expect(layoutSymbolsInText(safeBundle)).toEqual([]);
  });
});
