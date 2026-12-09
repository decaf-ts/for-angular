---
author: zcode/GLM-5.3-Flash
session: zcode-angular-2026-10-03-categories-popstate
date: 2026-10-03
resolved_by: "zcode/GLM-5.3-Flash"
resolved_session: "zcode-angular-2026-10-03-categories-popstate"
resolved_at: "2026-10-03"
resolution: "fixed"
resolution_note: "Fixed in resolveState list branch (model reset) + Ionic stack gate on onPageParams; regression spec added"
---

## 0. Frontmatter

See the frontmatter block above.

## 1. Context

Found while analyzing a user-reported rendering bug: clicking the browser back button (popstate) on a model-driven route (for example, `/Categories` after visiting `/Categories/read/2`) rendered an empty list. Reproduced live on the local development app (Categories list -> item -> browser back), 100% consistent for read/update/delete origins, never for create.

## 2. Bug symptom and evidence

- After popstate back to a model-driven list route, the page shell rendered but ngx-decaf-renderer stayed empty; the list never loaded.
- Console: `[InternalError][500] Failed to parse value of type infinite from number - 2`.
- Root cause chain (proven with live instrumentation):
  a) The Ionic outlet keeps the deactivated list page alive in its stack. That page's `onPageParams('/Categories')` subscription (`src/lib/directives/page/page.directive.ts`) fires on EVERY NavigationEnd whose URL starts with the base — including `/Categories/read/2` while the list page is stacked behind the read page.
  b) The stacked page therefore ran `resolveState('read','2')` -> `load()` -> `this.model.set(record)` (`src/lib/directives/model/model.directive.ts`), leaking the loaded CategoryModel(id=2) instance into the stacked list page's `model` signal.
  c) On popstate back, the outlet re-activated the stacked list page. Its renderer re-rendered in list state (globals = listProps containing `type: 'infinite'`, `createButton`, `route`) but with `model` = the stale loaded instance (page template binds `[model]="model() || modelName()"`).
  d) `NgxRenderingEngine.renderRequest` merged the request globals into the field definitions via `toFieldDefinition`: every field definition got `type: 'infinite'` (the list's accumulation type collides with the field's HTML5 type key) plus the instance values (`id: 2`).
  e) `prepareChildren` materialized the model's field children as form field components even though the selected root was `ngx-decaf-list`; `NgxFormService.fromProps` created `new FormControl({value: 2, disabled: false})`; the FormControl constructor ran `_applyFormState` -> `enable()` -> `typeValidator` -> `parseValueByType('infinite', 2)` (ui-decorators utils) which throws for an unknown type with a defined non-string value.
  f) The exception aborted the renderer effect mid-render (the ViewContainerRef had already been cleared), so the list tree never materialized: empty page.
- Why only read/update/delete: only those operations load a record with values (create builds an empty instance, so the validator parse never runs).

## 3. Fix

Implemented in the same session:

- `src/lib/directives/page/page.directive.ts` — `resolveState` list branch now resets `this.model.set(undefined)`: the `model` input holds the loaded record for CRUD views only (route transformation contract comment: "`page.model` already became `modelName`; the `model` input holds the loaded record").
- `src/lib/directives/page/page.directive.ts` — added an Ionic-lifecycle gate (`ionViewWillLeave` sets `stackedBehindActivePage = true`, `ionViewWillEnter` clears it): the `onPageParams` subscription ignores URL changes while the page is stacked behind the active page, so a stacked page never loads a foreign record.
- `src/lib/directives/page/page.directive.spec.ts` — regression test "clears the loaded record when returning to list state (browser back)".
- Verified live (list renders after popstate back) and via the suite: 1381 passed; the 14 failures in `AppRoutes.spec.ts` and `builder-dashboard.component.spec.ts` pre-exist this change (reproduced with the fix stashed).

## 4. Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
