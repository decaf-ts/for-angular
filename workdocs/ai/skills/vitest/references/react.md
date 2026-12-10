# Vite and Vitest in React

React-specific Vite patterns. The generic config, env, proxy and Vitest rules live in `SKILL.md`.

## Basic Config

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': new URL('./src', import.meta.url).pathname },
  },
})
```

## React Plugins

| Plugin | Purpose | When to use |
|--------|---------|-------------|
| `@vitejs/plugin-react-swc` | React HMR + Fast Refresh via SWC | Default for React apps (faster than Babel variant) |
| `@vitejs/plugin-react` | React HMR + Fast Refresh via Babel | Only if you need Babel plugins (emotion, MobX decorators) |
| `vite-plugin-svgr` | Imports SVGs as React components | React apps using SVGs as components |

The React plugins handle HMR (Fast Refresh) automatically; use `import.meta.hot` only for custom stores or dev tools (see `references/build-and-library.md`).

## Vendor Chunks

```typescript
// vite.config.ts — build.rolldownOptions
build: {
  rolldownOptions: {
    output: {
      manualChunks: {
        'react-vendor': ['react', 'react-dom'],
        'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-popover'],
      },
    },
  },
}
```

## Warm-Up and Import Extensions

```typescript
// vite.config.ts
server: {
  warmup: {
    clientFiles: ['./src/main.tsx', './src/routes/**/*.tsx'],
  },
}
```

Import components with an explicit extension (`import Component from './Component.tsx'`) to skip `resolve.extensions` lookups.

## Library Mode

Externalize every React peer dependency, or consumers get duplicate-runtime errors:

```typescript
rolldownOptions: {
  external: ['react', 'react-dom', 'react/jsx-runtime'],
}
```

## Component Tests with Vitest

- Use `@testing-library/react` with a `jsdom` or `happy-dom` test environment, or Vitest browser mode when the test depends on real browser APIs.
- Query by role and visible text, not by implementation details or component internals.
- Wrap state updates the test triggers in the library's `user-event` calls and `await` them.

```typescript
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PriceTag } from './PriceTag.tsx'

describe('PriceTag', () => {
  it('renders the formatted price', () => {
    render(<PriceTag value={12.5} />)

    expect(screen.getByText(/12\.50/)).toBeTruthy()
  })
})
```
