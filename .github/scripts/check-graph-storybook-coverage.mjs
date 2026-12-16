#!/usr/bin/env node
/**
 * P3-10 — Storybook coverage drift gate.
 *
 * Compares the backend node catalogue kinds published by `@decaf-ts/as-graph`
 * (the engine-neutral `GRAPH_BUILT_IN_NODE_MANIFESTS` plus the Mastra-owned
 * `MASTRA_NODE_MANIFESTS`) with the Storybook `NODE_WORKFLOWS` metadata, and
 * checks that the checked-in backend-catalogue fixture consumed by
 * `GraphNodeBackendCatalogueCoverage.spec.ts` is current.
 *
 * The gate fails (exit 1) on any:
 *   - missing entry (a backend kind with no NODE_WORKFLOWS story),
 *   - stale entry (a NODE_WORKFLOWS kind the backend does not publish),
 *   - duplicate NODE_WORKFLOWS kind,
 *   - stale fixture (the checked-in backend-catalogue fixture drifted from the backend).
 *
 * Usage:
 *   node .github/scripts/check-graph-storybook-coverage.mjs          # CI gate
 *   node .github/scripts/check-graph-storybook-coverage.mjs --write  # regenerate fixture
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO_ROOT = process.cwd();
// Paths are overridable so the drift logic can be exercised against fixtures in
// tests (and by contributors) without mutating the real sources.
const WORKFLOW_STORIES =
  process.env.GRAPH_WORKFLOW_STORIES ||
  path.join(REPO_ROOT, 'src/stories/diagrams/graph-node-workflows.stories.ts');
const FIXTURE =
  process.env.GRAPH_COVERAGE_FIXTURE ||
  path.join(REPO_ROOT, 'src/diagrams/components/graph/catalog/GraphNodeBackendCatalogueKinds.ts');
const WRITE = process.argv.includes('--write');

const failures = [];

/** Records a drift failure without throwing so the full report is printed once. */
function fail(message) {
  failures.push(message);
}

/** Prints a success line. */
function ok(message) {
  console.log(`[graph-storybook-coverage] ${message}`);
}

/**
 * Resolves the backend node catalogue kinds from the installed `@decaf-ts/as-graph`
 * build. `require.resolve` follows the package exports map to the CJS entry, from
 * which the sibling `node/manifests.cjs` and `mastra/nodes/manifests.cjs` are loaded.
 * @returns {string[]} The distinct backend kinds, deterministically sorted.
 */
function readBackendCatalogueKinds() {
  const require = createRequire(path.join(REPO_ROOT, 'package.json'));
  const entry = require.resolve('@decaf-ts/as-graph');
  const packageRoot = path.resolve(path.dirname(entry), '..', '..');
  const builtIn = require(path.join(packageRoot, 'lib/cjs/node/manifests.cjs'));
  const mastra = require(path.join(packageRoot, 'lib/cjs/mastra/nodes/manifests.cjs'));

  const builtInKinds = (builtIn.GRAPH_BUILT_IN_NODE_MANIFESTS || []).map(
    (manifest) => manifest.kind
  );
  const mastraArray =
    mastra.MASTRA_NODE_MANIFESTS ||
    mastra.GRAPH_MASTRA_NODE_MANIFESTS ||
    Object.values(mastra).find(
      (value) =>
        Array.isArray(value) &&
        value.length > 0 &&
        value[0] &&
        typeof value[0].kind === 'string'
    ) ||
    [];
  const mastraKinds = mastraArray.map((manifest) => manifest.kind);

  return [...new Set([...builtInKinds, ...mastraKinds])].sort();
}

/**
 * Parses the `kind` of every entry in the `NODE_WORKFLOWS` array.
 * @returns {string[]} The declared workflow kinds in source order (duplicates kept).
 */
function readNodeWorkflowKinds() {
  const source = fs.readFileSync(WORKFLOW_STORIES, 'utf8');
  const start = source.indexOf('export const NODE_WORKFLOWS');
  if (start < 0) throw new Error('NODE_WORKFLOWS not found in graph-node-workflows.stories.ts');
  const open = source.indexOf('[', start);
  const close = source.indexOf('\n];', open);
  if (open < 0 || close < 0) throw new Error('NODE_WORKFLOWS array not terminated');
  const block = source.slice(open, close);
  return [...block.matchAll(/\bkind:\s*['"]([^'"]+)['"]/g)].map((match) => match[1]);
}

/**
 * Reads the kinds from the checked-in backend-catalogue fixture.
 * @returns {string[]|null} The fixture kinds, or `null` when the fixture is absent.
 */
function readFixtureKinds() {
  if (!fs.existsSync(FIXTURE)) return null;
  const source = fs.readFileSync(FIXTURE, 'utf8');
  const start = source.indexOf('GRAPH_NODE_BACKEND_CATALOGUE_KINDS');
  const open = source.indexOf('[', start);
  const close = source.indexOf('];', open);
  if (start < 0 || open < 0 || close < 0) throw new Error('fixture array not found');
  // Prettier (`singleQuote: true`) normalizes the checked-in fixture to single-quoted
  // entries; accept both quote styles so a formatting pass is never read as drift.
  return [...source.slice(open, close).matchAll(/'([^']+)'|"([^"]+)"/g)].map(
    (match) => match[1] ?? match[2]
  );
}

/**
 * Renders the checked-in fixture module for the given kinds.
 * @param {string[]} kinds Sorted backend catalogue kinds.
 * @returns {string} The fixture source.
 */
function renderFixture(kinds) {
  // Single quotes match the repository Prettier configuration (`singleQuote: true`);
  // emitting double quotes made every formatting pass rewrite this generated file.
  const entries = kinds.map((kind) => `  '${kind}',`).join('\n');
  return `/**
 * @module for-angular/graph/catalog/GraphNodeBackendCatalogueKinds
 * @summary Generated backend node catalogue kinds for the Storybook coverage gate.
 * @description Snapshot of the kinds the backend publishes through
 * \`@decaf-ts/as-graph\` (engine-neutral \`GRAPH_BUILT_IN_NODE_MANIFESTS\` plus the
 * Mastra-owned \`MASTRA_NODE_MANIFESTS\`). Angular code cannot import the backend
 * root (only \`@decaf-ts/as-graph/shared\` is allowed), so this generated list is
 * the frontend-side mirror the P3-10 coverage spec compares against
 * \`NODE_WORKFLOWS\`. It is regenerated and freshness-checked by
 * \`.github/scripts/check-graph-storybook-coverage.mjs\`; do not edit by hand.
 */
export const GRAPH_NODE_BACKEND_CATALOGUE_KINDS: readonly string[] = [
${entries}
];
`;
}

const backendKinds = readBackendCatalogueKinds();
const workflowKinds = readNodeWorkflowKinds();
const workflowUnique = [...new Set(workflowKinds)];

if (WRITE) {
  fs.writeFileSync(FIXTURE, renderFixture(backendKinds));
  ok(`wrote ${backendKinds.length} backend catalogue kinds to ${path.relative(REPO_ROOT, FIXTURE)}`);
}

const duplicates = workflowKinds.filter((kind, index) => workflowKinds.indexOf(kind) !== index);
const missing = backendKinds.filter((kind) => !workflowUnique.includes(kind));
const stale = workflowUnique.filter((kind) => !backendKinds.includes(kind));

const fixtureKinds = readFixtureKinds();
const fixtureMissing =
  fixtureKinds === null
    ? backendKinds
    : backendKinds.filter((kind) => !fixtureKinds.includes(kind));
const fixtureStale =
  fixtureKinds === null ? [] : fixtureKinds.filter((kind) => !backendKinds.includes(kind));

ok(`backend catalogue kinds: ${backendKinds.length}`);
ok(`NODE_WORKFLOWS kinds: ${workflowUnique.length}`);

if (duplicates.length > 0) {
  fail(`duplicate NODE_WORKFLOWS kinds: ${duplicates.join(', ')}`);
}
if (missing.length > 0) {
  fail(`missing NODE_WORKFLOWS entries for backend kinds: ${missing.join(', ')}`);
}
if (stale.length > 0) {
  fail(`stale NODE_WORKFLOWS entries not published by the backend: ${stale.join(', ')}`);
}
if (fixtureKinds === null) {
  fail(
    `backend catalogue fixture is missing: ${path.relative(REPO_ROOT, FIXTURE)} (run with --write)`
  );
} else if (fixtureMissing.length > 0 || fixtureStale.length > 0) {
  fail(
    `backend catalogue fixture is stale (run with --write): missing=[${fixtureMissing.join(
      ', '
    )}] stale=[${fixtureStale.join(', ')}]`
  );
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`[graph-storybook-coverage] FAIL: ${failure}`);
  process.exitCode = 1;
} else {
  ok('no drift: backend catalogue, NODE_WORKFLOWS and the fixture agree');
}
