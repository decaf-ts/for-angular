/**
 * @module for-angular/graph/catalog/GraphNodeBackendCatalogueCoverage.spec
 * @summary P3-10 CI gate: the backend node catalogue kinds vs `NODE_WORKFLOWS` (R8).
 * @description The backend publishes its node catalogue through `@decaf-ts/as-graph`
 * (engine-neutral `GRAPH_BUILT_IN_NODE_MANIFESTS` plus the Mastra-owned
 * `MASTRA_NODE_MANIFESTS`). Angular code may only import `@decaf-ts/as-graph/shared`,
 * so the backend kind set is mirrored in the generated
 * {@link GRAPH_NODE_BACKEND_CATALOGUE_KINDS} fixture — regenerated and
 * freshness-checked by `.github/scripts/check-graph-storybook-coverage.mjs`.
 *
 * This gate fails when a backend kind has no `NODE_WORKFLOWS` story (missing) or
 * when a story references a kind the backend does not publish (stale). It also
 * pins the acceptance contract: the 128-kind report catalogue is fully covered,
 * and the only backend kinds outside it are the four documented P2 wrapper
 * additions (workspace / knowledge / A2A / browser) and the eleven P4-15
 * port/connector additions. That is the "128/128 kinds present, or a documented
 * limitation" acceptance for P3-10, extended for P4-15.
 */
import { NODE_WORKFLOWS } from 'src/stories/graph-node-workflows.stories';
import { GRAPH_NODE_BACKEND_CATALOGUE_KINDS } from './GraphNodeBackendCatalogueKinds';

/**
 * Backend kinds added by the P2 Mastra wrapper work (plan §11, "New kinds added
 * by P4 / P2"). They are genuine runtime kinds but sit outside the 128-kind
 * SAA-2539 report catalogue; documenting them here keeps the 128/128 gate exact
 * instead of silently widening it.
 */
const P2_WRAPPER_ADDITION_KINDS = [
  'core.agent.workspace',
  'core.agent.knowledge',
  'core.agent.a2a',
  'core.io.browser',
] as const;

/**
 * P4-15 port/connector additions (P4-01..P4-05). Like the P2 wrappers they are
 * genuine runtime kinds the backend now publishes outside the 128-kind SAA-2539
 * report catalogue; each ships a workflow and configuration story with a
 * documented limitation. Listing them keeps the 128/128 gate exact.
 */
const P4_PORT_ADDITION_KINDS = [
  'core.loop.batches',
  'core.flow.stopAndError',
  'core.io.compression',
  'core.trigger.imap',
  'core.trigger.rss',
  'core.trigger.ical',
  'core.trigger.file',
  'core.devops.totp',
  'core.devops.ssh',
  'core.devops.git',
  'core.utility.debug',
] as const;

describe('Backend catalogue vs NODE_WORKFLOWS (P3-10, R8)', () => {
  const backendKinds = [...GRAPH_NODE_BACKEND_CATALOGUE_KINDS];
  const workflowKinds = NODE_WORKFLOWS.map((spec) => spec.kind);

  it('publishes a unique, non-empty backend catalogue fixture', () => {
    expect(backendKinds.length).toBeGreaterThan(0);
    expect(new Set(backendKinds).size).toBe(backendKinds.length);
    expect(backendKinds).toEqual([...backendKinds].sort());
  });

  it('declares each NODE_WORKFLOWS kind exactly once', () => {
    const duplicates = workflowKinds.filter(
      (kind, index) => workflowKinds.indexOf(kind) !== index,
    );
    expect(duplicates).toEqual([]);
  });

  it('has a workflow story for every backend catalogue kind (no missing entries)', () => {
    const missing = backendKinds.filter((kind) => !workflowKinds.includes(kind));
    expect(missing).toEqual([]);
  });

  it('declares no workflow story for a kind the backend does not publish (no stale entries)', () => {
    const stale = workflowKinds.filter((kind) => !backendKinds.includes(kind));
    expect(stale).toEqual([]);
  });

  it('covers the 128-kind report catalogue plus the documented P2 wrapper and P4 port additions', () => {
    const additions = new Set<string>([
      ...P2_WRAPPER_ADDITION_KINDS,
      ...P4_PORT_ADDITION_KINDS,
    ]);
    const reportKinds = backendKinds.filter((kind) => !additions.has(kind));

    expect(reportKinds).toHaveLength(128);
    expect(backendKinds.filter((kind) => additions.has(kind)).sort()).toEqual(
      [...additions].sort(),
    );

    const missingReportStories = reportKinds.filter((kind) => !workflowKinds.includes(kind));
    expect(missingReportStories).toEqual([]);
  });
});
