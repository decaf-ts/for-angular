/**
 * @module for-angular/graph/components/graph-node-inspection/graph-node-pinning.service.spec
 * @summary SAA-2876 (P4-12) — engine pinning client contract.
 * @description Proves {@link GraphNodePinningService} against the P1-03 pinning
 * API with `fetch` stubbed (no live backend):
 *
 * - `pin` POSTs to the encoded `/graph/runs/:runId/nodes/:nodeId/pin` route with
 *   `credentials: 'include'`, the optional dependency/namespace body, and a
 *   timeout signal; `unpin` DELETEs the same route.
 * - a successful call returns the backend-confirmed `pinned` value and writes
 *   the per-node override; `isPinned` prefers the override over the fallback.
 * - a duplicate in-flight call is rejected before a second request is sent.
 * - `reset` clears overrides, pending state, and the last error.
 * - `lastError` is set on failure and cleared on the next call.
 * - HTTP 400/401/403/404/5xx map onto the Decaf error hierarchy, a network
 *   failure (including the 10s timeout) becomes `GraphBackendUnavailableError`,
 *   and an out-of-contract 2xx body becomes an `InternalError`.
 */
import { TestBed } from '@angular/core/testing';
import { BadRequestError, InternalError, NotFoundError } from '@decaf-ts/db-decorators';
import { AuthorizationError, ForbiddenError } from '@decaf-ts/core';

import {
  GRAPH_BACKEND_URL,
  GraphBackendUnavailableError,
} from '../../execution/GraphExecutionService';
import { GraphNodePinningService } from './graph-node-pinning.service';

const BACKEND_URL = 'http://backend.test';
const RUN_ID = 'run-42';
const NODE_ID = 'node-7';

/** Fetch `Response`-shaped stub; the service only reads ok/status/text/json. */
function httpResponse(body: unknown, status = 200): Response {
  const text = JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    text: () => Promise.resolve(text),
    json: () => Promise.resolve(body),
  } as never as Response;
}

/** A manually-resolved promise, used to hold a request in flight. */
function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

/** The parsed JSON body of a fetched request. */
function bodyOf(init: RequestInit): unknown {
  return JSON.parse(String(init.body));
}

describe('GraphNodePinningService (P4-12 pin/unpin client)', () => {
  let service: GraphNodePinningService;
  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    TestBed.configureTestingModule({
      providers: [
        GraphNodePinningService,
        { provide: GRAPH_BACKEND_URL, useValue: BACKEND_URL },
      ],
    });
    service = TestBed.inject(GraphNodePinningService);
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    TestBed.resetTestingModule();
  });

  describe('pin', () => {
    it('POSTs to the encoded pin route with credentials, body, and a timeout signal', async () => {
      const fetchMock = jest.fn().mockResolvedValue(
        httpResponse({ runId: 'run/42 a', nodeId: 'node/x', pinned: true }),
      );
      globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch;

      await service.pin('run/42 a', 'node/x', {
        includeDependencies: true,
        namespace: 'ns',
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        `${BACKEND_URL}/graph/runs/run%2F42%20a/nodes/node%2Fx/pin`,
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }),
      );
      const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(bodyOf(init)).toEqual({ includeDependencies: true, namespace: 'ns' });
      expect(init.signal).toBeInstanceOf(AbortSignal);
    });

    it('sends an empty body and preserves an explicit includeDependencies: false', async () => {
      const fetchMock = jest.fn().mockResolvedValue(
        httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: true }),
      );
      globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch;

      await service.pin(RUN_ID, NODE_ID);
      await service.pin(RUN_ID, NODE_ID, { includeDependencies: false });

      const first = bodyOf((fetchMock.mock.calls[0] as [string, RequestInit])[1]);
      const second = bodyOf((fetchMock.mock.calls[1] as [string, RequestInit])[1]);
      expect(first).toEqual({});
      expect(second).toEqual({ includeDependencies: false });
    });

    it('returns the backend-confirmed pinned value and writes the override', async () => {
      globalThis.fetch = jest
        .fn()
        .mockResolvedValue(
          httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: true }),
        ) as unknown as typeof globalThis.fetch;

      await expect(service.pin(RUN_ID, NODE_ID)).resolves.toBe(true);
      expect(service.isPinned(NODE_ID)).toBe(true);
    });
  });

  describe('unpin', () => {
    it('DELETEs the pin route and clears the override', async () => {
      globalThis.fetch = jest
        .fn()
        .mockResolvedValueOnce(
          httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: true }),
        )
        .mockResolvedValueOnce(
          httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: false, removed: 1 }),
        ) as unknown as typeof globalThis.fetch;

      await service.pin(RUN_ID, NODE_ID);
      await expect(service.unpin(RUN_ID, NODE_ID, { namespace: 'ns' })).resolves.toBe(
        false,
      );

      const fetchMock = globalThis.fetch as unknown as jest.Mock;
      const [url, init] = fetchMock.mock.calls[1] as [string, RequestInit];
      expect(url).toBe(
        `${BACKEND_URL}/graph/runs/${RUN_ID}/nodes/${NODE_ID}/pin`,
      );
      expect(init.method).toBe('DELETE');
      expect(bodyOf(init)).toEqual({ namespace: 'ns' });
      expect(service.isPinned(NODE_ID, true)).toBe(false);
    });
  });

  describe('isPinned fallback semantics', () => {
    it('uses the fallback until an override exists, then the override wins', async () => {
      expect(service.isPinned(NODE_ID)).toBe(false);
      expect(service.isPinned(NODE_ID, true)).toBe(true);

      globalThis.fetch = jest
        .fn()
        .mockResolvedValueOnce(
          httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: true }),
        )
        .mockResolvedValueOnce(
          httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: false, removed: 1 }),
        ) as unknown as typeof globalThis.fetch;

      await service.pin(RUN_ID, NODE_ID);
      expect(service.isPinned(NODE_ID, false)).toBe(true);

      await service.unpin(RUN_ID, NODE_ID);
      expect(service.isPinned(NODE_ID, true)).toBe(false);
    });
  });

  describe('pending guard', () => {
    it('tracks the node as pending during flight and rejects a duplicate request', async () => {
      const gate = deferred<Response>();
      const fetchMock = jest.fn().mockReturnValue(gate.promise);
      globalThis.fetch = fetchMock as unknown as typeof globalThis.fetch;

      const first = service.pin(RUN_ID, NODE_ID);
      expect(service.isPending(NODE_ID)).toBe(true);

      await expect(service.pin(RUN_ID, NODE_ID)).rejects.toBeInstanceOf(
        InternalError,
      );
      expect(fetchMock).toHaveBeenCalledTimes(1);

      gate.resolve(httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: true }));
      await expect(first).resolves.toBe(true);
      expect(service.isPending(NODE_ID)).toBe(false);
    });
  });

  describe('reset', () => {
    it('clears overrides, pending state, and the last error', async () => {
      globalThis.fetch = jest
        .fn()
        .mockResolvedValueOnce(
          httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: true }),
        )
        .mockResolvedValueOnce(httpResponse({ message: 'boom' }, 500)) as unknown as typeof globalThis.fetch;

      await service.pin(RUN_ID, NODE_ID);
      await expect(service.unpin(RUN_ID, NODE_ID)).rejects.toBeInstanceOf(
        InternalError,
      );
      expect(service.isPinned(NODE_ID)).toBe(true);
      expect(service.lastError()).not.toBeNull();

      service.reset();

      expect(service.isPinned(NODE_ID)).toBe(false);
      expect(service.isPinned(NODE_ID, true)).toBe(true);
      expect(service.isPending(NODE_ID)).toBe(false);
      expect(service.lastError()).toBeNull();
    });
  });

  describe('lastError', () => {
    it('is set on failure and cleared on the next call', async () => {
      globalThis.fetch = jest
        .fn()
        .mockResolvedValueOnce(httpResponse({ message: 'down' }, 500))
        .mockResolvedValueOnce(
          httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: true }),
        ) as unknown as typeof globalThis.fetch;

      await expect(service.pin(RUN_ID, NODE_ID)).rejects.toBeInstanceOf(
        InternalError,
      );
      expect(service.lastError()).toContain('500');

      await service.pin(RUN_ID, NODE_ID);
      expect(service.lastError()).toBeNull();
    });

    it('clears synchronously at the start of the next request', async () => {
      globalThis.fetch = jest
        .fn()
        .mockResolvedValueOnce(httpResponse({ message: 'down' }, 500)) as unknown as typeof globalThis.fetch;
      await expect(service.pin(RUN_ID, NODE_ID)).rejects.toBeInstanceOf(
        InternalError,
      );
      expect(service.lastError()).not.toBeNull();

      const gate = deferred<Response>();
      globalThis.fetch = jest.fn().mockReturnValue(gate.promise) as unknown as typeof globalThis.fetch;
      const next = service.pin(RUN_ID, NODE_ID);
      expect(service.lastError()).toBeNull();

      gate.resolve(httpResponse({ runId: RUN_ID, nodeId: NODE_ID, pinned: true }));
      await next;
    });
  });

  describe('HTTP and transport error mapping', () => {
    it.each([
      [400, BadRequestError],
      [401, AuthorizationError],
      [403, ForbiddenError],
      [404, NotFoundError],
      [500, InternalError],
      [503, InternalError],
    ])('maps HTTP %i onto %p', async (status, expected) => {
      globalThis.fetch = jest
        .fn()
        .mockResolvedValue(httpResponse({ message: 'nope' }, status)) as unknown as typeof globalThis.fetch;

      await expect(service.pin(RUN_ID, NODE_ID)).rejects.toBeInstanceOf(expected);
      expect(service.lastError()).not.toBeNull();
    });

    it('maps a network failure onto GraphBackendUnavailableError', async () => {
      globalThis.fetch = jest
        .fn()
        .mockRejectedValue(new TypeError('Failed to fetch')) as unknown as typeof globalThis.fetch;

      await expect(service.pin(RUN_ID, NODE_ID)).rejects.toBeInstanceOf(
        GraphBackendUnavailableError,
      );
      expect(service.lastError()).toContain('not running');
    });

    it('maps the AbortSignal timeout onto a GraphBackendUnavailableError', async () => {
      const timeout = new Error('The operation was aborted due to timeout');
      timeout.name = 'TimeoutError';
      globalThis.fetch = jest
        .fn()
        .mockRejectedValue(timeout) as unknown as typeof globalThis.fetch;

      await expect(service.pin(RUN_ID, NODE_ID)).rejects.toBeInstanceOf(
        GraphBackendUnavailableError,
      );
      await expect(service.pin(RUN_ID, NODE_ID)).rejects.toThrow(
        /within 10 seconds/u,
      );
    });

    it.each([
      ['an empty body', null],
      ['a body addressed to another node', { runId: RUN_ID, nodeId: 'other', pinned: true }],
      ['a non-boolean pinned flag', { runId: RUN_ID, nodeId: NODE_ID, pinned: 'yes' }],
    ])('maps %s onto an InternalError', async (_label, body) => {
      globalThis.fetch = jest
        .fn()
        .mockResolvedValue(httpResponse(body)) as unknown as typeof globalThis.fetch;

      await expect(service.pin(RUN_ID, NODE_ID)).rejects.toBeInstanceOf(
        InternalError,
      );
      expect(service.isPending(NODE_ID)).toBe(false);
      expect(service.lastError()).toContain('out of contract');
    });
  });
});
