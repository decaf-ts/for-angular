---
name: vitest
description: Vite and Vitest patterns - Vite config, plugins, HMR, env variables, proxy, SSR, library mode, pre-bundling and build optimization, plus Vitest unit and component testing, with framework references for Angular (Vite dev server, Vitest runner) and React. Use when working with vite.config.ts, vitest.config.ts, Vite plugins, Vitest tests, or Vite-based projects. Do NOT use for Playwright end-to-end tests (see playwright-tests).
license: MIT
metadata:
  author: Demerson Carvalho
  version: "1.1.0"
  domain: frontend
  triggers: Vite, Vitest, vite.config.ts, vitest.config.ts, Vite plugins, HMR, Angular Vitest, React Vitest, unit tests
  related-skills: angular, frontend-design, typescript, playwright-tests
  origin: ECC
  original-author: Affaan Mustafa (affaan-m)
  upstream-references: https://github.com/affaan-m/ecc/blob/main/skills/vite-patterns/SKILL.md
---

# Vitest

Build tool, dev server and test runner patterns for Vite 8+ and Vitest projects. This file holds what every framework shares; framework-specific and less frequent topics live in `references/`.

> Based on `vite-patterns` from [ECC](https://github.com/affaan-m/ecc/blob/main/skills/vite-patterns/SKILL.md) by Affaan Mustafa (affaan-m). Extended with the Vitest guidance and the Angular and React references.

## References

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Angular | `references/angular.md` | `angular.json` exists: Angular CLI builders, what replaces each Vite pattern, `TestBed` with Vitest |
| React | `references/react.md` | React app or library: React plugins, vendor chunks, Testing Library with Vitest |
| Build, plugins, library mode, SSR | `references/build-and-library.md` | Custom plugins, `import.meta.hot`, chunk splitting, dev-server performance, `build.lib`, SSR externals |

## When to Use

- Configuring `vite.config.ts`, `vite.config.js` or `vitest.config.ts`
- Setting up environment variables or `.env` files
- Configuring dev server proxy for API backends
- Writing or reviewing Vitest unit and component tests
- Troubleshooting dependency pre-bundling or CJS/ESM interop
- Debugging HMR, dev server, or build errors
- Choosing or ordering Vite plugins

## How It Works

- **Dev mode** serves source files as native ESM — no bundling. Transforms happen on-demand per module request, which is why cold starts are fast and HMR is precise.
- **Build mode** uses Rolldown (v7+) or Rollup (v5–v6) to bundle the app for production with tree-shaking, code-splitting, and Oxc-based minification.
- **Dependency pre-bundling** converts CJS/UMD deps to ESM once via esbuild and caches the result under `node_modules/.vite`, so subsequent starts skip the work.
- **Plugins** share a unified interface across dev and build.
- **Environment variables** are statically inlined at build time. `VITE_`-prefixed vars become public constants in the bundle; everything unprefixed is invisible to client code.

## Config

```typescript
// vite.config.ts
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd())   // VITE_ prefixed only (safe)

  return {
    plugins: [/* framework plugin first */],
    server: command === 'serve' ? { port: 3000 } : undefined,
    define: {
      __API_URL__: JSON.stringify(env.VITE_API_URL),
    },
  }
})
```

| Key | Default | Description |
|-----|---------|-------------|
| `root` | `'.'` | Project root (where `index.html` lives) |
| `base` | `'/'` | Public base path for deployed assets |
| `envPrefix` | `'VITE_'` | Prefix for client-exposed env vars |
| `build.outDir` | `'dist'` | Output directory |
| `build.minify` | `'oxc'` | Minifier (`'oxc'`, `'terser'`, or `false`) |
| `build.sourcemap` | `false` | `true`, `'inline'`, or `'hidden'` |

### Framework-Agnostic Plugins

| Plugin | Purpose | When to use |
|--------|---------|-------------|
| `vite-plugin-checker` | Runs `tsc` + ESLint in worker thread with HMR overlay | **Any TypeScript app** — Vite does NOT type-check during `vite build` |
| `vite-tsconfig-paths` | Honors `tsconfig.json` `paths` aliases | Any time you already have aliases in `tsconfig.json` |
| `vite-plugin-dts` | Emits `.d.ts` files in library mode | Publishing TypeScript libraries |
| `rollup-plugin-visualizer` | Bundle treemap/sunburst report | Periodic bundle size audits (use `enforce: 'post'`) |
| `vite-plugin-pwa` | Zero-config PWA + Workbox | Offline-capable apps |

Framework plugins (React, Vue, Angular) are in the matching reference.

## Environment Variables and Security

Vite loads `.env`, `.env.local`, `.env.[mode]`, and `.env.[mode].local` in that order (later overrides earlier); `*.local` files are gitignored and meant for local secrets. Client code sees only `VITE_`-prefixed vars plus `import.meta.env.MODE`, `BASE_URL`, `DEV`, `PROD` and `SSR`.

- **`VITE_` is NOT a security boundary.** Every `VITE_` var is inlined into the client bundle; minification and disabled source maps do not hide it. Only public values (API URLs, feature flags, public keys) go there. Secrets stay server-side.
- **`loadEnv(mode, root, '')` loads ALL env vars**, server secrets included. Pass an explicit prefix list: `loadEnv(mode, process.cwd(), ['VITE_', 'APP_'])`.
- **Never set `envPrefix: ''`**: it exposes every env var to the client.
- **Keep `build.sourcemap: false`** unless you upload maps to an error tracker and delete them locally afterward.
- **Gitignore** `.env.local`, `.env.*.local`, `dist/` and `node_modules/.vite`.

## Server Proxy

```typescript
// vite.config.ts — server.proxy
server: {
  proxy: {
    '/foo': 'http://localhost:4567',                    // string shorthand
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,                               // needed for virtual-hosted backends
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
}
```

For WebSocket proxying, add `ws: true` to the route config.

## Dependency Pre-Bundling

```typescript
// vite.config.ts — optimizeDeps
optimizeDeps: {
  include: ['lodash-es', 'cjs-package', 'deep-lib/components/**'],
  exclude: ['local-esm-package'],             // must be valid ESM if excluded
  force: true,                                // ignore cache, re-optimize (temporary debugging)
}
```

## Common Pitfalls

- **Dev does not match build.** CJS libraries can behave differently between dev transforms and the production bundle. Verify with `vite build && vite preview` before deploying.
- **`vite preview` is NOT a production server.** Deploy `dist/` to a real static host or a multi-stage Dockerfile.
- **`vite build` does not type-check.** Add `vite-plugin-checker` or run `tsc --noEmit` in CI.
- **Stale chunks after deployment.** Old sessions request chunk hashes that no longer exist. Keep old `dist/assets/` live for a deployment window, or catch dynamic import errors in the router and reload.
- **Docker.** Vite binds to `localhost`; set `server.host: true` (and `server.hmr.clientPort` behind a reverse proxy).
- **Monorepo.** Vite serves only the project root; allow the workspace root with `server.fs.allow: ['..']`.
- **Stale `node_modules/.vite`** after dep changes causes phantom errors. Clear it when switching branches or after patching deps.
- **No `require()` in app source.** Vite is ESM-first; use `import`.
- **`build.minify: 'esbuild'` is deprecated.** Use `'oxc'` (default) or `'terser'`.
- **`@vitejs/plugin-legacy` by default** bloats bundles about 40%. Gate it on real analytics.
- **Hand-rolled `resolve.alias` duplicating `tsconfig.json` paths.** Use `vite-tsconfig-paths`.

## Vitest Testing

Use Vitest for fast feedback loops, deterministic assertions, and lightweight component and service tests. Keep test setup minimal and focus on observable behavior.

### Core Rules

- Prefer Vitest for unit tests that do not need a full browser runtime.
- Keep test files colocated with the code they verify when that improves discoverability.
- Mock only external boundaries such as HTTP, storage, timers, and browser globals.
- Use `describe`, `it`, `expect`, `vi`, and lifecycle hooks consistently.
- Favor stable assertions over snapshot-heavy workflows unless snapshots are truly valuable.
- Use `vitest run` for one-shot CI execution and the watch runner for local iteration.

### Example

```typescript
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('formatPrice', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('formats currency deterministically', () => {
    const formatter = vi.fn((value: number) => `USD ${value.toFixed(2)}`);

    expect(formatter(12.5)).toBe('USD 12.50');
    expect(formatter).toHaveBeenCalledWith(12.5);
  });
});
```

### Async and Timers

```typescript
import { describe, expect, it, vi } from 'vitest';

describe('delayed work', () => {
  it('uses fake timers predictably', async () => {
    vi.useFakeTimers();

    const result = new Promise<string>((resolve) => {
      setTimeout(() => resolve('ready'), 1000);
    });

    await vi.advanceTimersByTimeAsync(1000);
    await expect(result).resolves.toBe('ready');

    vi.useRealTimers();
  });
});
```

### Configuration Guidance

- Vitest reads `vite.config.*` by default, so reuse existing Vite configuration when possible.
- Use a dedicated `vitest.config.*` when test-specific settings need to stay separate.
- Keep setup files small and predictable.
- Use browser mode only when a test depends on real browser APIs or visual behavior.

### Testing Style and Best Practices

- Prefer explicit arrange, act, assert structure.
- Keep assertions close to the behavior that matters.
- Use `vi.mock()` sparingly and reset spies and mocks between tests to avoid shared state.
- Keep async tests explicit by awaiting the observable result.
- Prefer fake timers for predictable time-based logic.
- Use snapshots only when the output is stable and structural change matters.
- Use `test.each` or `describe.each` when coverage varies only by input data.
- Use component tests only for rendered behavior that matters to users.

### Review Checklist

- The test name says what changes if the assertion fails.
- The setup is minimal and local.
- The test runner choice matches the test's risk and scope.
- Mocks do not hide important integration behavior.

## Quick Reference

| Pattern | When to Use |
|---------|-------------|
| `defineConfig` | Always — provides type inference |
| `loadEnv(mode, root, ['VITE_'])` | Access env vars in config (explicit prefix) |
| `vite-plugin-checker` | Any TypeScript app (fills the type-check gap) |
| `vite-tsconfig-paths` | Instead of hand-rolled `resolve.alias` |
| `optimizeDeps.include` | CJS deps causing interop issues |
| `server.proxy` | Route API requests to backend in dev |
| `server.host: true` | Docker, containers, remote access |
| `vitest run` | One-shot test run in CI |
| `vite build && vite preview` | Smoke-test prod bundle locally (NOT a prod server) |

## Related Skills

- `angular` — Angular itself (components, signals, DI); build and test runner details are in `references/angular.md`
- `frontend-design` — UI design direction for web interfaces built on Vite
- `typescript` — TypeScript typing and tsconfig paths used alongside Vite
- `playwright-tests` — end-to-end browser tests, which Vitest does not replace
