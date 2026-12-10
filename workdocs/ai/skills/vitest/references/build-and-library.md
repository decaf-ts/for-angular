# Build, Plugins, Library Mode and SSR

Less frequent Vite topics, shared by every framework.

## Authoring Custom Plugins

Authoring is rare — most needs are covered by existing plugins. When you do need one, start inline in `vite.config.ts` and only extract if reused.

```typescript
// vite.config.ts — minimal inline plugin
function myPlugin(): Plugin {
  return {
    name: 'my-plugin',                       // required, must be unique
    enforce: 'pre',                           // 'pre' | 'post' (optional)
    apply: 'build',                           // 'build' | 'serve' (optional)
    transform(code, id) {
      if (!id.endsWith('.custom')) return
      return { code: transformCustom(code), map: null }
    },
  }
}
```

**Key hooks:** `transform` (modify source), `resolveId` + `load` (virtual modules), `transformIndexHtml` (inject into HTML), `configureServer` (add dev middleware), `hotUpdate` (custom HMR — replaces deprecated `handleHotUpdate` in v7+).

**Virtual modules** use the `\0` prefix convention — `resolveId` returns `'\0virtual:my-id'` so other plugins skip it. User code imports `'virtual:my-id'`.

For full plugin API, see [vite.dev/guide/api-plugin](https://vite.dev/guide/api-plugin). Use `vite-plugin-inspect` during development to debug the transform pipeline.

## HMR API

Framework plugins handle HMR automatically. Reach for `import.meta.hot` directly only when building custom state stores, dev tools, or framework-agnostic utilities that need to persist state across updates.

```typescript
// src/store.ts — manual HMR for a vanilla module
if (import.meta.hot) {
  // Persist state across updates (must MUTATE, never reassign .data)
  import.meta.hot.data.count = import.meta.hot.data.count ?? 0

  // Cleanup side effects before module is replaced
  import.meta.hot.dispose((data) => clearInterval(data.intervalId))

  // Accept this module's own updates
  import.meta.hot.accept()
}
```

All `import.meta.hot` code is tree-shaken out of production builds — no guard removal needed.

## Manual Chunks

```typescript
// Function form: split by heuristic
manualChunks(id) {
  if (id.includes('node_modules')) return 'vendor'
}
```

Do not split every package into its own chunk: it creates hundreds of tiny files.

## Performance

- **Avoid barrel files.** An `index.ts` re-exporting a directory forces Vite to load every re-exported file even when you import one symbol. Import from the file directly (`@/utils/slash`, not `@/utils`).
- **Be explicit with import extensions.** Each implicit extension costs up to 6 filesystem checks via `resolve.extensions`. Narrow `resolve.extensions` and `allowImportingTsExtensions` to the extensions you use.
- **Warm up hot-path routes** with `server.warmup.clientFiles` to pre-transform entries before the browser requests them.
- **Profile a slow dev server** with `vite --profile`, interact with the app, press `p+enter` to save a `.cpuprofile`, and open it in [Speedscope](https://www.speedscope.app). Slow `buildStart`, `config` or `configResolved` hooks in community plugins are the usual cause.

## Library Mode

When publishing an npm package, use `build.lib`. Two footguns matter more than config detail:

1. **Types are not emitted** — add `vite-plugin-dts` or run `tsc --emitDeclarationOnly` separately.
2. **Peer dependencies MUST be externalized** — unlisted peers get bundled into your library, causing duplicate-runtime errors in consumers.

```typescript
// vite.config.ts
build: {
  lib: {
    entry: 'src/index.ts',
    formats: ['es', 'cjs'],
    fileName: (format) => `my-lib.${format}.js`,
  },
  rolldownOptions: {
    external: [/* every peer dep */],
  },
}
```

## SSR Externals

Bare `createServer({ middlewareMode: true })` setups are framework-author territory. Most apps should use a meta-framework (Nuxt, Remix, SvelteKit, Astro, TanStack Start, Analog) instead. What you *will* tweak as a framework user is the externals config when deps break in SSR:

```typescript
// vite.config.ts — ssr options
ssr: {
  external: ['node-native-package'],           // keep as require() in SSR bundle
  noExternal: ['esm-only-package'],            // force-bundle into SSR output (fixes most SSR errors)
  target: 'node',                              // 'node' or 'webworker'
}
```
