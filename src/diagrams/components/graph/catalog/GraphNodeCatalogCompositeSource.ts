/** @module for-angular/graph/catalog/GraphNodeCatalogCompositeSource
 * @summary Live backend node catalogue with an offline snapshot fallback.
 * @description The live `GET /graph/node-types` catalogue is authoritative: it
 * lists exactly the kinds the selected engine runs, with their current ports.
 * The bundled snapshot is an offline fallback only — it serves the palette when
 * the backend is unreachable or answers out of contract. A degraded live fetch is
 * reported on {@link GraphNodeCatalogCompositeSource.failure} rather than
 * swallowed. The same live-then-fallback decision is exported as pure helpers so
 * the Storybook catalogue can reuse it without an Angular injector. Invocations
 * of node methods stay backend-only.
 */
import { Injectable, inject, signal } from '@angular/core';
import type { GraphJsonValue, GraphNodeInstance, GraphNodeManifest, GraphResolvedNodeManifest } from '@decaf-ts/as-graph/shared';
import { GraphNodeCatalogApi, graphNodeCatalogFailureOf } from './GraphNodeCatalogApi';
import type { GraphNodeCatalogFailure, GraphNodeCatalogSource } from './GraphNodeCatalogStore';
import { GraphNodeCatalogFixtureSource, GRAPH_NODE_MANIFEST_FIXTURES } from './GraphNodeManifestFixtures';

/**
 * Picks the catalogue the palette serves given a live backend answer and the
 * offline fallback: the live list is authoritative whenever it answers with at
 * least one manifest, otherwise the offline fallback stands alone. Pure so both
 * the composite source and the Storybook catalogue loader make the same choice.
 * @param live Manifests the backend returned (empty when it had none).
 * @param offline Offline fallback manifests.
 * @returns The manifests to serve.
 */
export function selectGraphNodeCatalogue(
  live: GraphNodeManifest[],
  offline: GraphNodeManifest[]
): GraphNodeManifest[] {
  return live.length > 0 ? live : offline;
}

/**
 * Finds a manifest by `kind` in a catalogue list.
 * @param manifests Catalogue to search.
 * @param kind Canonical node kind.
 * @returns The matching manifest, or `undefined` when the list does not carry it.
 */
export function findGraphNodeManifest(
  manifests: GraphNodeManifest[],
  kind: string
): GraphNodeManifest | undefined {
  return manifests.find((manifest) => manifest.kind === kind);
}

/** Result of the story-time catalogue load: the served manifests and where they came from. */
export interface GraphNodeStoryCatalogue {
  /** Manifests the Storybook catalogue should render (live when reachable, offline otherwise). */
  manifests: GraphNodeManifest[];
  /** Whether the manifests came from the live backend or the offline fallback. */
  source: 'live' | 'offline';
  /** Why the live backend was skipped, when it was unavailable or out of contract. */
  failure: GraphNodeCatalogFailure | null;
}

/**
 * Loads the node catalogue for Storybook with the same live-then-fallback
 * contract as {@link GraphNodeCatalogCompositeSource}, without an Angular
 * injector so a Storybook loader can call it. The live backend is asked first;
 * an unreachable or out-of-contract answer falls back to the offline snapshot
 * and reports the classified failure instead of throwing.
 * @param backendUrl Graph backend origin (the story's `?graphBackend=` value).
 * @param offline Offline fallback manifests (defaults to the bundled snapshot).
 * @param fetchImpl Fetch implementation (injectable for tests).
 * @returns The served catalogue plus its source and failure class.
 */
export async function loadGraphNodeStoryCatalogue(
  backendUrl: string,
  offline: GraphNodeManifest[] = GRAPH_NODE_MANIFEST_FIXTURES,
  fetchImpl: typeof fetch = fetch
): Promise<GraphNodeStoryCatalogue> {
  let response: Response;
  try {
    response = await fetchImpl(`${backendUrl.replace(/\/$/, '')}/graph/node-types`);
  } catch (error) {
    // The transport failed before the backend answered: this is a backend outage.
    return {
      manifests: offline,
      source: 'offline',
      failure: {
        kind: 'backend-down',
        message: error instanceof Error ? error.message : String(error),
      },
    };
  }
  if (!response.ok) {
    return {
      manifests: offline,
      source: 'offline',
      failure: { kind: 'backend-down', message: `GET graph/node-types answered ${response.status}.` },
    };
  }
  try {
    const payload = (await response.json()) as unknown;
    const candidates = Array.isArray(payload)
      ? payload
      : ((payload ?? {}) as { nodes?: unknown[]; manifests?: unknown[] }).nodes ??
        ((payload ?? {}) as { manifests?: unknown[] }).manifests;
    if (!Array.isArray(candidates) || candidates.length === 0) {
      return {
        manifests: offline,
        source: 'offline',
        failure: {
          kind: 'malformed-response',
          message: 'Graph node catalogue response carried no manifest array.',
        },
      };
    }
    return { manifests: candidates as GraphNodeManifest[], source: 'live', failure: null };
  } catch (error) {
    return { manifests: offline, source: 'offline', failure: graphNodeCatalogFailureOf(error) };
  }
}

/** Catalog source serving the live backend catalogue and falling back to the offline snapshot when the backend is down. */
@Injectable({ providedIn: 'root' })
export class GraphNodeCatalogCompositeSource implements GraphNodeCatalogSource {
  private readonly live = inject(GraphNodeCatalogApi, { optional: true });
  private readonly fixed = inject(GraphNodeCatalogFixtureSource);
  /**
   * Failure class of the last degraded live fetch (G3-27): `null` while the
   * live source is healthy (or absent), otherwise the classified failure the
   * palette renders alongside the fixture fallback.
   */
  private readonly failureSignal = signal<GraphNodeCatalogFailure | null>(null);

  /**
   * Serves the live backend catalogue when it answers with at least one manifest,
   * otherwise the offline fallback alone. A degraded live fetch is recorded on
   * {@link failure} instead of being swallowed (G3-27).
   */
  async fetchManifests(): Promise<GraphNodeManifest[]> {
    const fixed = await this.fixed.fetchManifests();
    if (!this.live) {
      this.failureSignal.set(null);
      return fixed;
    }
    try {
      const live = await this.live.fetchManifests();
      this.failureSignal.set(null);
      // The backend catalogue is authoritative: it lists exactly the kinds the
      // selected engine runs, with their current ports. The bundled snapshot
      // is an offline fallback only — preferring it showed stale port ids and
      // offered kinds the engine cannot execute.
      return selectGraphNodeCatalogue(live, fixed);
    } catch (error) {
      // backend down (or out of contract) → fixtures only, but never silently
      this.failureSignal.set(graphNodeCatalogFailureOf(error));
      return fixed;
    }
  }

  /**
   * Last degraded live fetch's failure class, or `null` while the live source is
   * healthy or absent (G3-27).
   */
  failure(): GraphNodeCatalogFailure | null {
    return this.failureSignal();
  }

  /**
   * Serves the live manifest of a kind, falling back to the offline snapshot when
   * the backend has none or is unreachable.
   */ async fetchManifest(kind: string): Promise<GraphNodeManifest | undefined> {
    if (this.live) {
      try {
        const served = await this.live.fetchManifest(kind);
        if (served) return served;
      } catch (error) {
        // backend down (or out of contract) → fixtures only, but never silently
        this.failureSignal.set(graphNodeCatalogFailureOf(error));
      }
    }
    return this.fixed.fetchManifest(kind);
  }

  async resolveManifest(
    kind: string,
    instance: Pick<GraphNodeInstance, 'parameters' | 'metadata'>
  ): Promise<GraphResolvedNodeManifest> {
    if (this.live) {
      try {
        return await this.live.resolveManifest(kind, instance);
      } catch (error) {
        this.failureSignal.set(graphNodeCatalogFailureOf(error));
      }
    }
    return this.fixed.resolveManifest(kind, instance);
  }

  async invokeMethod(kind: string, method: string, request: Record<string, GraphJsonValue>): Promise<GraphJsonValue> {
    if (this.live) {
      return this.live.invokeMethod(kind, method, request);
    }
    return this.fixed.invokeMethod();
  }
}
