/**
 * @module for-angular/graph/components/graph-node-inspection/graph-node-pinning
 * @summary Editor client for the P1-03 engine pinning API (n8n-style data pins).
 * @description Drives the inspector's Pin/Unpin control through the graph run
 * controller's pinning endpoints:
 *
 * - `POST /graph/runs/{runId}/nodes/{nodeId}/pin` freezes the node's output
 *   data for the run so the next execution reuses it and skips the step.
 * - `DELETE /graph/runs/{runId}/nodes/{nodeId}/pin` releases the pinned data.
 *
 * The pin is always addressed against the run that produced the data, never a
 * client-composed document/result. Failures are mapped onto the Decaf error
 * hierarchy so the UI never surfaces a raw `Error` (contract §1.1.3); a network
 * failure is surfaced as {@link GraphBackendUnavailableError}. The service keeps
 * a per-node override signal so the Pin/Unpin affordance reflects the user's
 * action even for a terminal run whose event stream is already closed.
 */
import { Injectable, inject, signal } from "@angular/core";
import {
  BadRequestError,
  InternalError,
  NotFoundError,
} from "@decaf-ts/db-decorators";
import { AuthorizationError, ForbiddenError } from "@decaf-ts/core";

import {
  GRAPH_BACKEND_URL,
  GraphBackendUnavailableError,
} from "../../execution/GraphExecutionService";

/** Optional pin request body (`POST`/`DELETE /graph/runs/:runId/nodes/:nodeId/pin`). */
export interface GraphNodePinOptions {
  /** Also pin every upstream dependency (PIN request only; overrides the node default). */
  includeDependencies?: boolean;
  /** Optional namespace partition matching the run's pin namespace. */
  namespace?: string;
}

/** Response of the pin endpoint (`pinned` is `true` after a successful PIN). */
export interface GraphNodePinResponse {
  runId: string;
  nodeId: string;
  pinned: boolean;
}

/** Response of the unpin endpoint (extends {@link GraphNodePinResponse} with the removed count). */
export interface GraphNodeUnpinResponse extends GraphNodePinResponse {
  removed: number;
}

/**
 * Angular client for the engine pinning API, plus the editor's pin-state
 * projection. The pin state is keyed by node id and stays local to the editor
 * session; callers may seed a fallback from the run-state store.
 */
@Injectable({ providedIn: "root" })
export class GraphNodePinningService {
  private readonly baseUrl = inject(GRAPH_BACKEND_URL);

  /** Explicit per-node pin overrides written by the user's own pin/unpin action. */
  private readonly overrides = signal<Record<string, boolean>>({});
  /** Node ids with an in-flight pin/unpin request. */
  private readonly pendingNodes = signal<ReadonlySet<string>>(new Set());
  /** Last pin/unpin failure message, or `null` when the last call succeeded. */
  readonly lastError = signal<string | null>(null);

  /**
   * Pin state of a node: the user's own override when present, else the supplied
   * fallback (typically the run-state store's `pinned` flag).
   * @param nodeId The node id.
   * @param fallback Fallback pin state when the user has not toggled the node.
   */
  isPinned(nodeId: string, fallback = false): boolean {
    return this.overrides()[nodeId] ?? fallback;
  }

  /** Whether a pin/unpin request is in flight for the node. */
  isPending(nodeId: string): boolean {
    return this.pendingNodes().has(nodeId);
  }

  /**
   * Pins a node's run data (`POST /graph/runs/:runId/nodes/:nodeId/pin`).
   * @param runId The run that produced the pinned data.
   * @param nodeId The node to pin.
   * @param options Optional dependency/namespace options.
   * @return The backend-confirmed pin state for the node.
   */
  async pin(
    runId: string,
    nodeId: string,
    options: GraphNodePinOptions = {}
  ): Promise<boolean> {
    const body = await this.request("POST", runId, nodeId, options);
    this.setOverride(nodeId, body.pinned);
    return body.pinned;
  }

  /**
   * Unpins a node's run data (`DELETE /graph/runs/:runId/nodes/:nodeId/pin`).
   * @param runId The run whose pins are released.
   * @param nodeId The node to unpin.
   * @param options Optional namespace option.
   * @return The backend-confirmed pin state for the node.
   */
  async unpin(
    runId: string,
    nodeId: string,
    options: GraphNodePinOptions = {}
  ): Promise<boolean> {
    const body = await this.request("DELETE", runId, nodeId, options);
    this.setOverride(nodeId, body.pinned);
    return body.pinned;
  }

  /** Clears every local pin override and the last error (run/session reset). */
  reset(): void {
    this.overrides.set({});
    this.pendingNodes.set(new Set());
    this.lastError.set(null);
  }

  private setOverride(nodeId: string, pinned: boolean): void {
    this.overrides.update((current) => ({ ...current, [nodeId]: pinned }));
  }

  private setPending(nodeId: string, pending: boolean): void {
    this.pendingNodes.update((current) => {
      const next = new Set(current);
      if (pending) next.add(nodeId);
      else next.delete(nodeId);
      return next;
    });
  }

  private async request(
    method: "POST" | "DELETE",
    runId: string,
    nodeId: string,
    options: GraphNodePinOptions
  ): Promise<GraphNodePinResponse | GraphNodeUnpinResponse> {
    if (this.isPending(nodeId)) {
      throw new InternalError(
        `A pin request is already in flight for node '${nodeId}'.`
      );
    }
    this.setPending(nodeId, true);
    this.lastError.set(null);
    const url = `${this.baseUrl}/graph/runs/${encodeURIComponent(runId)}/nodes/${encodeURIComponent(nodeId)}/pin`;
    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(options.includeDependencies !== undefined
            ? { includeDependencies: options.includeDependencies }
            : {}),
          ...(options.namespace !== undefined
            ? { namespace: options.namespace }
            : {}),
        }),
        credentials: "include",
        signal: AbortSignal.timeout(10_000),
      });
    } catch (err) {
      const unavailable = new GraphBackendUnavailableError(
        err instanceof Error && err.name === "TimeoutError"
          ? "Graph backend did not respond within 10 seconds. Is it running?"
          : "Graph backend is not running. Start it with `npm run start:backend`."
      );
      this.lastError.set(unavailable.message);
      this.setPending(nodeId, false);
      throw unavailable;
    }

    if (!response.ok) {
      const detail = await response.text().catch(() => response.statusText);
      const failure = graphNodePinHttpErrorOf(method, response.status, detail);
      this.lastError.set(failure.message);
      this.setPending(nodeId, false);
      throw failure;
    }

    const body = (await response.json().catch(() => null)) as
      | GraphNodePinResponse
      | GraphNodeUnpinResponse
      | null;
    this.setPending(nodeId, false);
    if (!body || body.nodeId !== nodeId || typeof body.pinned !== "boolean") {
      const malformed = new InternalError(
        `Graph node pin response is out of contract for node '${nodeId}'.`
      );
      this.lastError.set(malformed.message);
      throw malformed;
    }
    return body;
  }
}

/**
 * Maps the pin endpoint's HTTP failures onto the Decaf error hierarchy:
 * `400`→`BadRequestError`, `401`→`AuthorizationError`, `403`→`ForbiddenError`,
 * `404`→`NotFoundError`, everything else→`InternalError`.
 * @param method The pin call (`POST` pin / `DELETE` unpin).
 * @param status HTTP response status code.
 * @param detail Backend response body, when available.
 */
function graphNodePinHttpErrorOf(
  method: "POST" | "DELETE",
  status: number,
  detail: string
): Error {
  const op = method === "POST" ? "pin" : "unpin";
  const base = `Graph node ${op} failed: ${status} ${detail}`;
  if (status === 400) return new BadRequestError(base);
  if (status === 401) return new AuthorizationError(base);
  if (status === 403) return new ForbiddenError(base);
  if (status === 404) return new NotFoundError(base);
  return new InternalError(base);
}
