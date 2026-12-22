#!/usr/bin/env node
/**
 * P3-10 — Storybook coverage drift gate.
 *
 * Compares the backend node catalogue kinds published by `@decaf-ts/as-graph`
 * (the engine-neutral `GRAPH_BUILT_IN_NODE_MANIFESTS` plus the Mastra-owned
 * `MASTRA_NODE_MANIFESTS`) with the Storybook `NODE_WORKFLOWS` metadata, checks
 * that the checked-in backend-catalogue fixture consumed by
 * `GraphNodeBackendCatalogueCoverage.spec.ts` is current, and generates /
 * freshness-checks `GraphNodeManifestSnapshot.ts` from the installed published
 * manifests.
 *
 * The gate fails (exit 1) on any:
 *   - missing entry (a backend kind with no NODE_WORKFLOWS story),
 *   - stale entry (a NODE_WORKFLOWS kind the backend does not publish),
 *   - duplicate NODE_WORKFLOWS kind,
 *   - stale fixture (the checked-in backend-catalogue fixture drifted from the backend),
 *   - missing, duplicate or wrongly sourced curated snapshot kind,
 *   - stale snapshot (the checked-in offline manifest snapshot drifted from the
 *     installed `@decaf-ts/as-graph` published manifests).
 *
 * Usage:
 *   node .github/scripts/check-graph-storybook-coverage.mjs          # CI gate
 *   node .github/scripts/check-graph-storybook-coverage.mjs --write  # regenerate fixture and snapshot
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
const SNAPSHOT = path.join(
  REPO_ROOT,
  'src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.ts'
);
const WRITE = process.argv.includes('--write');

/**
 * Curated offline snapshot kinds, deterministically kind-sorted. `core.agent`
 * comes from Mastra's `MASTRA_NODE_MANIFESTS`; the other 19 from the
 * engine-neutral `GRAPH_BUILT_IN_NODE_MANIFESTS`.
 */
const CURATED_SNAPSHOT_KINDS = [
  'core.agent',
  'core.flow.break',
  'core.flow.delay',
  'core.flow.errorBoundary',
  'core.flow.humanApproval',
  'core.flow.if',
  'core.flow.log',
  'core.flow.switch',
  'core.loop.foreach',
  'core.loop.until',
  'core.loop.while',
  'core.trigger.chat',
  'core.trigger.event',
  'core.trigger.form',
  'core.trigger.manual',
  'core.trigger.schedule',
  'core.trigger.webhook',
  'core.utility.code',
  'core.utility.log',
  'core.utility.map',
];

/** Curated snapshot kinds owned by the Mastra manifests array. */
const CURATED_MASTRA_KINDS = new Set(['core.agent']);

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
 * Loads the installed `@decaf-ts/as-graph` published manifests from its CJS build.
 * `require.resolve` follows the package exports map to the CJS entry, from which
 * the sibling `node/manifests.cjs` and `mastra/nodes/manifests.cjs` are loaded.
 * @returns {{builtIns: object[], mastra: object[]}} The engine-neutral and Mastra-owned manifest arrays.
 */
function readPublishedManifests() {
  const require = createRequire(path.join(REPO_ROOT, 'package.json'));
  const entry = require.resolve('@decaf-ts/as-graph');
  const packageRoot = path.resolve(path.dirname(entry), '..', '..');
  const builtIn = require(path.join(packageRoot, 'lib/cjs/node/manifests.cjs'));
  const mastra = require(path.join(packageRoot, 'lib/cjs/mastra/nodes/manifests.cjs'));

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

  return {
    builtIns: builtIn.GRAPH_BUILT_IN_NODE_MANIFESTS || [],
    mastra: mastraArray,
  };
}

/**
 * Resolves the backend node catalogue kinds from the installed published manifests.
 * @param {{builtIns: object[], mastra: object[]}} sources The published manifest arrays.
 * @returns {string[]} The distinct backend kinds, deterministically sorted.
 */
function readBackendCatalogueKinds(sources) {
  const builtInKinds = sources.builtIns.map((manifest) => manifest.kind);
  const mastraKinds = sources.mastra.map((manifest) => manifest.kind);

  return [...new Set([...builtInKinds, ...mastraKinds])].sort();
}

/**
 * Selects the curated offline snapshot manifests from the installed published
 * sources. Records a failure for every curated kind that is missing, duplicated,
 * or declared twice in the curated list itself.
 * @param {{builtIns: object[], mastra: object[]}} sources The published manifest arrays.
 * @returns {object[]} The curated manifests in curated (kind-sorted) order.
 */
function selectCuratedManifests(sources) {
  const curatedDuplicates = CURATED_SNAPSHOT_KINDS.filter(
    (kind, index) => CURATED_SNAPSHOT_KINDS.indexOf(kind) !== index
  );
  if (curatedDuplicates.length > 0) {
    fail(`duplicate curated snapshot kinds: ${[...new Set(curatedDuplicates)].join(', ')}`);
  }

  const selected = [];
  for (const kind of CURATED_SNAPSHOT_KINDS) {
    const mastraOwned = CURATED_MASTRA_KINDS.has(kind);
    const sourceLabel = mastraOwned
      ? 'MASTRA_NODE_MANIFESTS'
      : 'GRAPH_BUILT_IN_NODE_MANIFESTS';
    const pool = mastraOwned ? sources.mastra : sources.builtIns;
    const matches = pool.filter((manifest) => manifest.kind === kind);
    if (matches.length === 0) {
      fail(`curated snapshot kind '${kind}' is missing from installed ${sourceLabel}`);
      continue;
    }
    if (matches.length > 1) {
      fail(`curated snapshot kind '${kind}' is duplicated in installed ${sourceLabel}`);
      continue;
    }
    selected.push(matches[0]);
  }
  return selected;
}

/**
 * Formats generated TypeScript with the repository Prettier configuration so the
 * writer and the freshness check agree with the formatter.
 * @param {string} source The unformatted module source.
 * @param {string} filePath Destination path used to resolve the Prettier config.
 * @returns {Promise<string>} The formatted source.
 */
async function formatWithPrettier(source, filePath) {
  let prettier;
  try {
    prettier = await import('prettier');
  } catch (error) {
    throw new Error(
      `prettier is required to generate/check ${path.relative(REPO_ROOT, filePath)}`,
      { cause: error }
    );
  }
  const config = (await prettier.resolveConfig(filePath)) || {};
  return prettier.format(source, { ...config, filepath: filePath, parser: 'typescript' });
}

/**
 * Renders the generated offline snapshot module from the curated published manifests.
 * @param {object[]} manifests Curated published manifests, kind-sorted.
 * @returns {Promise<string>} The formatted module source.
 */
async function renderSnapshot(manifests) {
  const serialized = JSON.stringify(manifests, null, 2);
  const source = `/**
 * @module for-angular/graph/catalog/GraphNodeManifestSnapshot
 * @summary Generated offline snapshot of the curated node manifests (DECAF-50 §4.26 R2-1).
 * @description Metadata-only snapshot of the node manifests published by the installed
 * \`@decaf-ts/as-graph\` package (\`GRAPH_BUILT_IN_NODE_MANIFESTS\` plus the Mastra-owned
 * \`MASTRA_NODE_MANIFESTS\`). This snapshot is the offline/demo fallback for the live
 * \`GET /graph/node-types\` catalogue — it carries no classes, constructors,
 * functions, or execute code, only the published \`GraphNodeManifest\` JSON shape.
 * Curated source rule: the explicit 20 kinds below, kind-sorted — \`core.agent\`
 * from \`MASTRA_NODE_MANIFESTS\` and the other 19 from
 * \`GRAPH_BUILT_IN_NODE_MANIFESTS\`. It is generated and freshness-checked by
 * \`.github/scripts/check-graph-storybook-coverage.mjs\`; do not edit by hand.
 *
 * Icons mirror the published effective category-resolved icons: the snapshot
 * carries what the installed package publishes, where the category icon wins
 * over an explicit per-node icon (\`ti-tool\` for \`core.utility.code\` and
 * \`core.flow.log\`, \`ti-player-stop\` for \`core.loop.until\`,
 * \`ti-arrows-loop\` for \`core.loop.while\`, and so on). That
 * category-icon-over-explicit-node-icon precedence in \`@decaf-ts/as-graph\`
 * remains a flagged upstream issue and is not fixed here.
 *
 * The snapshot lists published runtime kinds only. Structural/compiler concepts
 * (\`core.flow.parallel\`, \`core.flow.return\`) and the superseded \`core.flow.merge\`
 * alias are not catalogue kinds and must not appear here (the published merge is
 * \`core.data.merge\`); the Storybook coverage test enforces that.
 */
import type { GraphNodeManifest } from '@decaf-ts/as-graph/shared';

/** Serialized curated node manifests, kind-sorted; generated from the installed published \`@decaf-ts/as-graph\` manifests. */
export const GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT: GraphNodeManifest[] = ${serialized} as unknown as GraphNodeManifest[];

/**
 * Distinct node kinds the offline fallback publishes, deterministically sorted.
 * The Storybook catalogue and its coverage test read this list so the offline
 * fallback — not a second hand-maintained array — is the single source of truth
 * for which kinds a backend outage still serves.
 */
export const GRAPH_BUILT_IN_NODE_MANIFEST_KINDS: string[] = Array.from(
  new Set(GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT.map((manifest) => manifest.kind))
).sort((left, right) => left.localeCompare(right));
`;
  return formatWithPrettier(source, SNAPSHOT);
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

const publishedSources = readPublishedManifests();
const backendKinds = readBackendCatalogueKinds(publishedSources);
const workflowKinds = readNodeWorkflowKinds();
const workflowUnique = [...new Set(workflowKinds)];
const curatedManifests = selectCuratedManifests(publishedSources);
const renderedSnapshot = await renderSnapshot(curatedManifests);

if (WRITE) {
  fs.writeFileSync(FIXTURE, renderFixture(backendKinds));
  ok(`wrote ${backendKinds.length} backend catalogue kinds to ${path.relative(REPO_ROOT, FIXTURE)}`);
  fs.writeFileSync(SNAPSHOT, renderedSnapshot);
  ok(
    `wrote ${curatedManifests.length} curated node manifests to ${path.relative(REPO_ROOT, SNAPSHOT)}`
  );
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

const snapshotExists = fs.existsSync(SNAPSHOT);
const snapshotStale =
  snapshotExists && fs.readFileSync(SNAPSHOT, 'utf8') !== renderedSnapshot;
if (!snapshotExists) {
  fail(
    `node manifest snapshot is missing: ${path.relative(REPO_ROOT, SNAPSHOT)} (run with --write)`
  );
} else if (snapshotStale) {
  fail(
    `node manifest snapshot is stale (run with --write): ${path.relative(REPO_ROOT, SNAPSHOT)}`
  );
}

ok(`node manifest snapshot kinds: ${curatedManifests.length}`);

if (failures.length > 0) {
  for (const failure of failures) console.error(`[graph-storybook-coverage] FAIL: ${failure}`);
  process.exitCode = 1;
} else {
  ok(
    'no drift: backend catalogue, NODE_WORKFLOWS, the fixture and the node manifest snapshot agree'
  );
}
