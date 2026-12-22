/**
 * @module tests/playwright/graph/backend-rate-limit
 * @summary Node preload that widens the Playwright-spawned graph backend rate limits.
 * @description Loaded with `node --require` (via `NODE_OPTIONS`) for the graph
 * backend started by `playwright.config.ts` only. It wraps the loaded
 * `GraphExecutionModule.cjs` module's `GraphExecutionModule.forRoot` and
 * injects wide limits (`windowMs: 60_000`, `maxRequests: 1_000_000`) into
 * `catalogue.resolveRateLimit`, `catalogue.methodsRateLimit` and
 * `engines.rateLimit`, leaving every other option untouched. The installed
 * `@decaf-ts/as-graph` applies its 60 req/min `resolve` limiter to every graph
 * route (`BUG-22-12-2026-04`), so a parallel Playwright run answers 429; this
 * helper is a test-lane workaround and never edits `node_modules`.
 */
'use strict';

const Module = require('node:module');

const RATE_LIMIT = Object.freeze({ windowMs: 60_000, maxRequests: 1_000_000 });
const PATCHED = Symbol('backend-rate-limit-patched');

/**
 * Wraps `GraphExecutionModule.forRoot` so the throttler limits are wide while
 * every caller-supplied option is preserved.
 *
 * @param {object} exported - Module exports loaded from `GraphExecutionModule`.
 * @returns {object} The same exports, with `forRoot` wrapped once.
 */
function patchExports(exported) {
  const GraphExecutionModule = exported && exported.GraphExecutionModule;
  if (
    !GraphExecutionModule ||
    typeof GraphExecutionModule.forRoot !== 'function' ||
    GraphExecutionModule[PATCHED]
  ) {
    return exported;
  }
  const originalForRoot = GraphExecutionModule.forRoot;
  GraphExecutionModule.forRoot = function forRootWithWideLimits(options = {}) {
    const catalogue = options.catalogue ?? {};
    const engines = options.engines ?? {};
    return originalForRoot.call(this, {
      ...options,
      catalogue: {
        ...catalogue,
        resolveRateLimit: { ...(catalogue.resolveRateLimit ?? {}), ...RATE_LIMIT },
        methodsRateLimit: { ...(catalogue.methodsRateLimit ?? {}), ...RATE_LIMIT },
      },
      engines: {
        ...engines,
        rateLimit: { ...(engines.rateLimit ?? {}), ...RATE_LIMIT },
      },
    });
  };
  Object.defineProperty(GraphExecutionModule, PATCHED, { value: true });
  return exported;
}

const originalLoad = Module._load;
Module._load = function loadWithWideGraphRateLimits(request, parent, isMain) {
  const exported = originalLoad.apply(this, arguments);
  if (typeof request !== 'string' || !/GraphExecutionModule(\.c?js)?$/.test(request)) {
    return exported;
  }
  return patchExports(exported);
};
