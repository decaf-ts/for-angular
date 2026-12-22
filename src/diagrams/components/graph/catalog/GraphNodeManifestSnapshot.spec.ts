/**
 * @module for-angular/graph/catalog/GraphNodeManifestSnapshot.spec
 * @summary Contract guard for the generated offline node manifest snapshot (BUG-22-12-2026-05).
 * @description The offline fallback snapshot is generated from the installed
 * `@decaf-ts/as-graph` published manifests by
 * `.github/scripts/check-graph-storybook-coverage.mjs`, which also guards exact
 * manifest equality in CI. This bundle-safe unit guard (no `node:` or backend-root
 * imports) pins the curated 20-kind set, the membership of every kind in the
 * generated backend-catalogue fixture, the `graph.node.*` locale-key shape of
 * display and port/parameter/option labels, and the metadata-only JSON shape so
 * stale literal labels or class-style names cannot return silently.
 */
import type { GraphNodeManifest } from '@decaf-ts/as-graph/shared';

import { GRAPH_NODE_BACKEND_CATALOGUE_KINDS } from './GraphNodeBackendCatalogueKinds';
import { GRAPH_BUILT_IN_NODE_MANIFEST_KINDS, GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT } from './GraphNodeManifestSnapshot';

/** Curated offline snapshot kinds: 19 engine-neutral built-ins plus Mastra's `core.agent`. */
const CURATED_SNAPSHOT_KINDS: readonly string[] = [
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

/** Locale-key shape resolved by `GraphNodeCatalogService.localize()`. */
const GRAPH_LOCALE_KEY = /^graph\.[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$/;

/** Locale-key shape required for a node display name or description. */
const GRAPH_NODE_DISPLAY_KEY = /^graph\.node\.[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$/;

/**
 * Visits every string value in a manifest tree with its path.
 * @param value The value to walk.
 * @param visit Receives each string and its dotted/indexed path.
 * @param path Current path, used for failure messages.
 */
function walkStrings(value: unknown, visit: (text: string, path: string) => void, path = 'manifest'): void {
  if (typeof value === 'string') {
    visit(value, path);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => walkStrings(item, visit, `${path}[${index}]`));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      walkStrings(child, visit, `${path}.${key}`);
    }
  }
}

/**
 * Collects paths whose values are not JSON-serializable plain metadata.
 * @param value The value to inspect.
 * @param path Current path, used for failure messages.
 * @returns The offending paths (functions, undefined, non-plain objects, non-finite numbers).
 */
function nonSerializablePathsOf(value: unknown, path = 'manifest'): string[] {
  if (value === null) return [];
  if (typeof value === 'string' || typeof value === 'boolean') return [];
  if (typeof value === 'number') return Number.isFinite(value) ? [] : [path];
  if (typeof value !== 'object') return [path];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => nonSerializablePathsOf(item, `${path}[${index}]`));
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return [path];
  return Object.entries(value).flatMap(([key, child]) => nonSerializablePathsOf(child, `${path}.${key}`));
}

describe('GraphNodeManifestSnapshot generated contract (BUG-22-12-2026-05)', () => {
  const manifests: readonly GraphNodeManifest[] = GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT;
  const kinds = manifests.map((manifest) => manifest.kind);

  it('pins the curated 20 kinds, sorted and unique', () => {
    expect(kinds).toEqual([...CURATED_SNAPSHOT_KINDS]);
    expect(GRAPH_BUILT_IN_NODE_MANIFEST_KINDS).toEqual([...CURATED_SNAPSHOT_KINDS]);
    expect(new Set(kinds).size).toBe(kinds.length);
    expect([...kinds].sort((left, right) => left.localeCompare(right))).toEqual(kinds);
  });

  it('publishes only kinds present in the backend catalogue fixture', () => {
    const unknownKinds = kinds.filter((kind) => !GRAPH_NODE_BACKEND_CATALOGUE_KINDS.includes(kind));
    expect(unknownKinds).toEqual([]);
  });

  it('uses graph.node.* locale keys ending in .name/.description for display values', () => {
    const violations: string[] = [];
    for (const manifest of manifests) {
      for (const field of ['name', 'description'] as const) {
        const value = manifest.display?.[field];
        if (typeof value !== 'string' || !GRAPH_NODE_DISPLAY_KEY.test(value) || !value.endsWith(`.${field}`)) {
          violations.push(`${manifest.kind}.display.${field} = ${JSON.stringify(value)}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('keeps every graph.* label/placeholder string in the locale-key shape', () => {
    const violations: string[] = [];
    for (const manifest of manifests) {
      walkStrings(
        manifest,
        (text, path) => {
          if (text.startsWith('graph.') && !GRAPH_LOCALE_KEY.test(text)) {
            violations.push(`${manifest.kind} ${path} = ${JSON.stringify(text)}`);
          }
        },
        manifest.kind
      );
    }
    expect(violations).toEqual([]);
  });

  it('contains JSON-serializable metadata only', () => {
    expect(nonSerializablePathsOf(manifests)).toEqual([]);
    expect(JSON.parse(JSON.stringify(manifests))).toEqual(manifests);
  });
});
