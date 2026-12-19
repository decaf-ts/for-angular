# TICKET-18-12-2026-01 — ProvidersPage spec fails with missing ActivatedRoute provider

**Type:** ticket (baseline test failure owner)
**Found:** 2026-12-18, review round 2 of `theme-input-signal`
**Repository:** for-angular

## Summary

`src/app/pages/harness/providers/providers.page.spec.ts` fails with `NG0201: No provider found
for ActivatedRoute` on all 4 tests. The failure exists at base commit `26f8f60d` and is unrelated
to the theme-input-signal change.

## Reproduction

At base commit `26f8f60d` (detached worktree with current `node_modules`):

```bash
npm run test:app -- --include='app/pages/harness/providers/providers.page.spec.ts'
```

Result: 1 failed test file, 4 failed tests, 74 passed files, 435 passed tests.

Error:

```
NG0201: No provider found for `ActivatedRoute`. Source: DynamicTestModule.
Path: _NgxRouterService -> ActivatedRoute.
```

## Suspected cause

The page hosts components whose dependency chain reaches `NgxRouterService`, which injects
`ActivatedRoute`; the spec's `TestBed.configureTestingModule` provides neither `provideRouter([])`
nor an `ActivatedRoute` stub.

## Resolution

**Cause confirmed:** `ProvidersPage` imports `DcfCardComponent`/`DcfCardTitleComponent`; the card
parts extend `DcfBaseDirective`, which injects `NgxRouterService`
(`src/lib/directives/base/base.directive.ts:457`), and `NgxRouterService` injects `ActivatedRoute`
(`src/lib/services/router/router.service.ts:67`). The spec's TestBed provided no router.

**Fix:** added `import { provideRouter } from '@angular/router'` and `providers: [provideRouter([])]`
to `src/app/pages/harness/providers/providers.page.spec.ts`, matching the existing pattern in
`card.component.spec.ts`.

**Evidence:** `npm run test:app -- --include='app/pages/harness/providers/providers.page.spec.ts'`
— 75 files / 441 tests passed; junit suite `providers.page.spec.ts` (4 tests, 0 failures).
`rtk proxy npm run lint` — All files pass linting.
