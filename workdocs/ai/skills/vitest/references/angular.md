# Vite and Vitest in Angular

Angular CLI projects use Vite under the hood, but the CLI owns its configuration. Check how the project builds before applying the generic patterns in `SKILL.md`.

## Detect the Setup First

- Open `angular.json` and read the `build`, `serve` and `test` targets of the project.
- An `@angular/build:*` (or `@angular-devkit/build-angular:application`) builder means the Angular CLI drives esbuild and the Vite dev server. There is no `vite.config.ts` to edit: options such as proxy, port, host and env handling go in `angular.json` (for example `proxyConfig`) or the CLI flags.
- A `vite.config.ts` with an Angular Vite plugin (for example Analog) means a plain Vite project: the generic sections of `SKILL.md` apply directly.
- The `test` target names the unit-test runner. Do not switch runners (Karma, Jest, Vitest) as a side effect of another task; follow the one the project already uses.

## What Changes in an Angular CLI Project

| Generic Vite pattern | In an Angular CLI project |
|----------------------|---------------------------|
| `server.proxy` in `vite.config.ts` | `proxyConfig` file referenced from the `serve` target |
| `import.meta.env.VITE_*` | `environments/*.ts` with `fileReplacements`, or the CLI `define` option |
| `build.rolldownOptions.output.manualChunks` | Lazy routes (`loadComponent`, `loadChildren`) and `@defer` blocks |
| `vite-plugin-checker` for type errors | Not needed: `ng build` type-checks templates and TypeScript |
| Clearing `node_modules/.vite` | Clear `.angular/cache` (or run `ng cache clean`) |
| `vite build && vite preview` | `ng build --configuration production`, then serve `dist/` from a static host |

## Component Tests with Vitest

- Keep using `TestBed` for component tests; Vitest replaces only the runner and the assertion and mock API (`vi.fn`, `vi.spyOn`, `vi.useFakeTimers`).
- Run tests through the project's own `test` target (`ng test`) so the Angular compiler and the test setup the CLI generates are applied; do not call `vitest` directly unless the project is a plain Vite setup.
- Prefer Vitest fake timers over `fakeAsync`/`tick` in zoneless apps; `fakeAsync` depends on Zone.js.
- Read signals and component state through the rendered DOM or public inputs and outputs, then call `fixture.detectChanges()` or `await fixture.whenStable()` before asserting.
- Mock HTTP with `provideHttpClientTesting()` and `HttpTestingController` instead of `vi.mock` on `HttpClient`.

```typescript
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from 'vitest';
import { PriceTagComponent } from './price-tag.component';

describe('PriceTagComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PriceTagComponent] }).compileComponents();
  });

  it('renders the formatted price', async () => {
    const fixture = TestBed.createComponent(PriceTagComponent);
    fixture.componentRef.setInput('value', 12.5);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('12.50');
  });
});
```

For component design, signals, DI and the rest of Angular itself, invoke the `angular` skill.
