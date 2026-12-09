import { InternalError } from "@decaf-ts/db-decorators";
import { normalizeCostRow, type HarnessCostRow } from "./types";

/**
 * @description Error raised by the harness cost client.
 * @summary Thrown when {@link createHarnessCostClient} cannot find a fetch
 * implementation, when the cost endpoint rejects the request, or when its
 * response is not a cost-row array.
 * @class HarnessCostClientError
 * @extends InternalError
 * @category Harness UI
 */
export class HarnessCostClientError extends InternalError {
  constructor(message: string) {
    super(message);
    this.name = "HarnessCostClientError";
  }
}

/**
 * @description Optional filters for a cost-row query.
 * @summary Narrows the cost endpoint by session, project, task, agent, run,
 * provider, or model, and by an inclusive time window (`from`/`to`). Empty or
 * undefined fields are omitted from the request.
 * @interface HarnessCostQuery
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessCostQuery {
  sessionId?: string;
  projectId?: string;
  taskId?: string;
  agentId?: string;
  runId?: string;
  provider?: string;
  model?: string;
  from?: string | number;
  to?: string | number;
}

/**
 * @description Minimal cost-read client contract.
 * @summary Exposes a single {@link HarnessCostClient.list} method that fetches
 * cost rows, optionally filtered by {@link HarnessCostQuery}. Implemented by
 * {@link createHarnessCostClient} and easy to fake in tests.
 * @interface HarnessCostClient
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessCostClient {
  list(query?: HarnessCostQuery): Promise<HarnessCostRow[]>;
}

/**
 * @description Construction options for {@link createHarnessCostClient}.
 * @summary Supplies the endpoint `baseUrl`, an optional `fetchImpl` override
 * (defaults to the global `fetch`), extra request `headers`, and the `path`
 * appended to the base URL (defaults to `/ai/cost`).
 * @interface HarnessCostClientOptions
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessCostClientOptions {
  baseUrl: string;
  fetchImpl?: typeof fetch;
  headers?: Record<string, string>;
  path?: string;
}

function appendQuery(
  url: string,
  query: HarnessCostQuery | undefined,
): string {
  if (!query) return url;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const suffix = search.toString();
  return suffix.length ? `${url}?${suffix}` : url;
}

/**
 * @description Build a cost client backed by a REST cost endpoint.
 * @summary Creates a {@link HarnessCostClient} that issues a `GET` to
 * `${baseUrl}${path}` (with the query serialized as URL parameters), maps each
 * response entry through {@link normalizeCostRow}, and returns the valid cost
 * rows, dropping malformed entries. A missing fetch implementation, a non-OK
 * response, a malformed JSON payload, or a non-array payload raises
 * {@link HarnessCostClientError}.
 * @param {HarnessCostClientOptions} options - endpoint and transport options.
 * @returns {HarnessCostClient} the configured cost client.
 * @throws {HarnessCostClientError} when no fetch implementation is available,
 * the endpoint rejects the request, the payload is malformed JSON, or the
 * payload is not an array.
 * @function createHarnessCostClient
 * @memberOf module:for-angular/harness-ui/ai
 */
export function createHarnessCostClient(
  options: HarnessCostClientOptions,
): HarnessCostClient {
  const baseUrl = options.baseUrl.replace(/\/+$/, "");
  const path = options.path ?? "/ai/cost";
  const fetchImpl =
    options.fetchImpl ??
    (globalThis as unknown as { fetch?: typeof fetch }).fetch?.bind(
      globalThis,
    );

  return {
    async list(query?: HarnessCostQuery): Promise<HarnessCostRow[]> {
      if (!fetchImpl) {
        throw new HarnessCostClientError(
          "The cost client requires a fetch implementation",
        );
      }
      const response = await fetchImpl(appendQuery(`${baseUrl}${path}`, query), {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...(options.headers ?? {}),
        },
        cache: "no-store",
      });
      if (!response.ok) {
        throw new HarnessCostClientError(
          `Cost endpoint rejected the request with status ${response.status}`,
        );
      }
      const payload: unknown = await response.json().catch(() => {
        throw new HarnessCostClientError(
          "Cost endpoint returned a malformed JSON payload",
        );
      });
      if (!Array.isArray(payload)) {
        throw new HarnessCostClientError(
          "Cost endpoint did not return a cost row array",
        );
      }
      return payload
        .map((entry) => normalizeCostRow(entry))
        .filter((row): row is HarnessCostRow => row !== undefined);
    },
  };
}
