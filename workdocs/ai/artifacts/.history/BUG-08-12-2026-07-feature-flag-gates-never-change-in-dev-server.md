---
author: zcode (resolved)
date: 2026-12-08
---

# BUG-08-12-2026-07 - feature-flag gates never change on /features/feature-flags (dev server)

## Symptom
Toggling a flag flips the value badge, but the gated host (class gate, field gates, stacked, composition, form field) keeps rendering. Playwright tests in `tests/playwright/feature-flags.spec.ts` were skipped as "suspected app bug".

## Root cause
Not the page: `classDef` recomputes and `getBooleanValue` returns `false`, yet `Metadata.get(Model, 'ui.visibility-gates')` is empty. `angular.json` `serve.options.prebundle.exclude` listed every `@decaf-ts/*` package except `@decaf-ts/integrations`, so the dev server pre-bundled integrations with its own inlined copy of `@decaf-ts/decoration`. `@featureFlag` wrote its gates into that private `Metadata` registry, which `@decaf-ts/ui-decorators` never reads, so no gate existed at all (it worked in Vitest and in node, which have one registry).

## Fix
Add `@decaf-ts/integrations` to `serve.options.prebundle.exclude` in `angular.json`. Dev-server only; production builds already bundle one copy.

## Proof
- `feature-flags.page.spec.ts` contract test on the prebundle exclude list: fails without the change, passes with it.
- Playwright `feature-flags.spec.ts`: the 5 un-skipped gate tests pass (class, field, form field, stacked, composition).
- Two tests stay skipped (baseline hide, `@hideOn` operation): they expect upstream Variant B (boolean-hidden host kept DOM-hidden); our contract omits it (AD-024), a deliberate divergence, not a bug.
