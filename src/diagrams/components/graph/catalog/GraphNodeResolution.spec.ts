/**
 * P3-09 — dynamic switch output ghost ports (P3-01 `dynamicPorts` hint).
 *
 * `resolveGraphDynamicPorts`/`resolveGraphNodeManifest` are the frontend mirror
 * of the engine resolver. This spec pins the ghost-port contract on the
 * catalogue's switch manifest: configured cases expand to concrete output ports,
 * the `default` toggle port appears when `hasDefault` is enabled, and an
 * unconfigured switch keeps one read-only `defaultPort` ghost so the editor and
 * catalogue never assume "no outputs = terminal".
 */
import type { GraphNodeManifest } from '@decaf-ts/as-graph/shared';
import { GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT } from './GraphNodeManifestSnapshot';
import {
  GRAPH_DYNAMIC_GHOST_HANDLE,
  graphRepeatGhostPortOf,
  resolveGraphDynamicPorts,
  resolveGraphNodeManifest,
} from './GraphNodeResolution';

function switchManifest(): GraphNodeManifest {
  const manifest = GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT.find(
    (candidate) => candidate.kind === 'core.flow.switch'
  );
  if (!manifest) throw new Error('The switch manifest is missing from the offline snapshot.');
  return manifest;
}

function outputIds(manifest: GraphNodeManifest, parameters: Record<string, never>): string[] {
  return resolveGraphDynamicPorts(manifest, parameters).outputs.map((port) => port.id);
}

describe('resolveGraphDynamicPorts — switch ghost-port contract (P3-09)', () => {
  it('exposes the P3-01 dynamicPorts hint on the switch manifest', () => {
    const manifest = switchManifest();
    expect(manifest.outputs).toEqual([]);
    expect(manifest.dynamicPorts?.map((rule) => rule.type)).toEqual([
      'repeatFromParameter',
      'togglePort',
    ]);
    const repeat = manifest.dynamicPorts?.find((rule) => rule.type === 'repeatFromParameter');
    expect(repeat).toMatchObject({ parameter: 'cases', direction: 'output' });
    expect(repeat && 'defaultPort' in repeat ? repeat.defaultPort?.id : undefined).toBe('case');
  });

  it('renders a single read-only ghost output when no cases are configured', () => {
    const resolved = resolveGraphDynamicPorts(switchManifest(), { cases: [] });

    expect(resolved.outputs).toHaveLength(1);
    expect(resolved.outputs[0].id).toBe('case');
    expect(resolved.outputs[0].direction).toBe('output');
    expect(resolved.outputs[0].metadata?.['ghost']).toBe(true);
    expect(resolved.outputs[0].handle).toBe(GRAPH_DYNAMIC_GHOST_HANDLE);
  });

  it('treats a missing cases parameter like an empty one (never terminal)', () => {
    const resolved = resolveGraphDynamicPorts(switchManifest(), {});

    expect(resolved.outputs.map((port) => port.id)).toEqual(['case']);
    expect(resolved.outputs[0].metadata?.['ghost']).toBe(true);
  });

  it('expands configured cases and hides the ghost placeholder', () => {
    const resolved = resolveGraphDynamicPorts(switchManifest(), {
      cases: [
        { outputPort: 'approved', label: 'Approved' },
        { outputPort: 'rejected', label: 'Rejected' },
      ],
    } as never);

    expect(resolved.outputs.map((port) => port.id)).toEqual(['approved', 'rejected']);
    expect(resolved.outputs.every((port) => port.metadata?.['ghost'] !== true)).toBe(true);
    expect(resolved.outputs.map((port) => port.label)).toEqual(['Approved', 'Rejected']);
  });

  it('shows the default branch only when hasDefault is enabled', () => {
    expect(outputIds(switchManifest(), { hasDefault: true } as never)).toEqual([
      'case',
      'default',
    ]);
    expect(outputIds(switchManifest(), { hasDefault: false } as never)).toEqual(['case']);
  });

  it('renders configured cases plus the enabled default branch together', () => {
    const resolved = resolveGraphDynamicPorts(switchManifest(), {
      cases: [{ outputPort: 'approved', label: 'Approved' }],
      hasDefault: true,
    } as never);

    expect(resolved.outputs.map((port) => port.id)).toEqual(['approved', 'default']);
    expect(resolved.outputs.some((port) => port.metadata?.['ghost'] === true)).toBe(false);
  });

  it('never duplicates a repeated output port id', () => {
    const resolved = resolveGraphDynamicPorts(switchManifest(), {
      cases: [
        { outputPort: 'approved', label: 'Approved' },
        { outputPort: 'approved', label: 'Approved again' },
      ],
    } as never);

    expect(resolved.outputs.map((port) => port.id)).toEqual(['approved']);
  });
});

describe('graphRepeatGhostPortOf — explicit defaultPort hint', () => {
  it('returns undefined when the rule declares no fallback port', () => {
    expect(
      graphRepeatGhostPortOf({
        type: 'repeatFromParameter',
        parameter: 'cases',
        itemIdPath: 'outputPort',
        direction: 'output',
        portIdTemplate: '${id}',
      })
    ).toBeUndefined();
  });

  it('clones the defaultPort hint so the manifest itself is never mutated', () => {
    const rule = switchManifest().dynamicPorts?.find(
      (candidate) => candidate.type === 'repeatFromParameter'
    );
    if (!rule || rule.type !== 'repeatFromParameter') throw new Error('repeat rule missing');

    const ghost = graphRepeatGhostPortOf(rule);

    expect(ghost?.id).toBe('case');
    expect(ghost?.handle).toBe(GRAPH_DYNAMIC_GHOST_HANDLE);
    expect(rule.defaultPort?.handle).toBeUndefined();
  });
});

describe('resolveGraphNodeManifest — switch effective surface (P3-09)', () => {
  it('keeps the input port and adds the ghost output for an unconfigured switch', () => {
    const resolved = resolveGraphNodeManifest(switchManifest(), {});

    expect(resolved.inputs.map((port) => port.id)).toEqual(['value']);
    expect(resolved.outputs.map((port) => port.id)).toEqual(['case']);
  });

  it('exposes configured case outputs and the default branch', () => {
    const resolved = resolveGraphNodeManifest(switchManifest(), {
      cases: [{ outputPort: 'approved', label: 'Approved' }],
      hasDefault: true,
    } as never);

    expect(resolved.outputs.map((port) => port.id)).toEqual(['approved', 'default']);
  });
});
