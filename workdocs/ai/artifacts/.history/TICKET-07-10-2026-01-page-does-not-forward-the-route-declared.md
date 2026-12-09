---
author: claude/sonnet-5.5
session: 01SKGD1LZRtrNsNpmGKEXV6o
date: 2026-10-07
resolved_by: "claude/sonnet-5.5"
resolved_session: "38b06d86-902d-44f8-a704-ff3e7bafca6b"
resolved_at: "2026-10-08"
resolution: "fixed"
resolution_note: "Resolved 2026-10-08: route accepts views {list, crud} plus list/crud shorthands, merged into one views object (shorthand wins by key); the page only selects the active view and forwards tag, model and globals to the renderer. View props now take effect, list.model and crud.model resolve (class, instance, lazy loader, name), and the renderer repository context resets when the model changes. Removed renderers end to end, OperationRendererMap, ignoreOperation, route data component, DEFAULT_LIST_COMPONENT and the dead listProps, formProps and formGlobals. Follow-up: TICKET-08-10-2026-01. Verified: 18 demo routes structurally unchanged, full suite green."
---

# TICKET — DcfPageComponent does not forward the route-declared renderers to the engine

## Context

On 2026-10-07, while making the demo route `/layout-replica-grid` ([src/app/AppRoutes.ts](file:///home/demerson/development/saaskit/angular/src/app/AppRoutes.ts) `layoutReplicaGrid`, model `ProductGridLayout`, `@uipage` without a pinned operation) a CRUD route whose list shows the `AIModel` records (AIModel already carries `@uilistmodel` and `@uilistprop`, [src/alfred/AI/AIModel.ts](file:///home/demerson/development/saaskit/angular/src/alfred/AI/AIModel.ts)) while forms render `ProductGridLayout`. Current state: `ProductGridLayout` is form-only (no `@uilistmodel`; the one added during the session was removed), so the route currently opens the create form; flex row work (ngx-decaf-grid + `dcf-flex-mode`) is committed.

## What is Missing

`DcfPageComponent` does not check whether the route declared a specific component for the current operation, and does not hand it to the renderer. Intended behavior (owner): whatever the route declares explicitly for the current operation must reach the renderer and override the component the model's decorators would resolve.

Facts (all verified by reading):

- The engine already has the right precedence: [src/lib/engine/NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts) `resolveModelComponent` (lines ~590-613): explicit component, then `renderers[operation]` (unless `ignoreOperation`), then list mode, then the `@uimodel` tag.
- The renderer already accepts it: `renderers` input in [src/lib/components/renderer/renderer.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts) (line ~71), forwarded to the engine.
- The route already produces it: [src/lib/engine/helpers.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/helpers.ts) (lines ~404-406) writes `data['renderers'] = { create, read, update, delete }` from `views.crud.tag`.
- The page never forwards it: DcfPageComponent has no `renderers` input and [page.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/page/page.component.html) does not bind `[renderers]` (grep finds zero occurrences of `renderers` in page.component.ts, page.component.html, page.directive.ts). `data['listProps']` (from `views.list.props`) and `data['formProps']` (from `views.crud.props`) have no reader either; `listProps` in [src/lib/directives/page/page.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/page/page.directive.ts) (line ~59) is a fixed computed.
- For the no-operation (list) case the explicit component is `component` (`views.list.tag`, or the default list tag for CRUD routes). The effect `clearComponentForModel` in [src/lib/components/page/page.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/page/page.component.ts) (lines ~98-103) sets `component` to '' when `modelName` is set, route `props` are non-empty and there is no operation, so the renderer falls to the model branch and the explicit list component is lost. Walkthrough: route data binds component/props/modelName on page creation; the effect runs when the page enters change detection; `[tag]="component()"` then sees ''. Observed result (not the clearing itself): with `page.props = { model: AIModel.name }` the list kept the ProductGridLayout model. Not tested with the effect removed.
- Precedence inside the route transformation is already page over data: [src/lib/engine/helpers.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/helpers.ts) lines ~441-445 `Object.assign(data, { route }, pageInputs)` runs after `views` and after `config.data`. That is only write order; the page can still discard values afterwards.
- Upstream for-angular and ew-frontend routes carry no `data` ([upstream for-angular app.routes.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/app/app.routes.ts), [ew-frontend app.routes.ts](file:///home/demerson/development/saaskit/ew-frontend/src/app/app.routes.ts): path + loadComponent, operation/modelId come from the URL `products/:operation/:modelId`); the pages decide themselves. The `data` channel exists only in the local route engine.

## What Currently Stands in its Place

Nothing; the declared `views.crud.tag` / `views.list.props` / `views.crud.props` are generated and only asserted by specs ([src/lib/engine/uidecorators/decorators.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/decorators.spec.ts) lines ~204, 277, 306-307, 325, 336, 379, 1038-1047). Blocked: choosing the list model/component per operation from the route declaration on `/layout-replica-grid`.

## Starting Point

Make the page respect what the route already declares for the current operation and pass it to the renderer; decide with the owner whether the list case (`component` + `props`, effect above) is handled by the same rule. Related, optional, owner suggestion: tighten typing and JSDoc of `@uipage` — `UiPageConfig` in [src/lib/engine/uidecorators/types.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/types.ts) types `views`, `handlers`, `menu` as `Record<string, unknown>` and has an index signature, while `IDcfUiRouteConfig` ([src/lib/engine/interfaces.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/interfaces.ts) ~line 158) already types `views` as `IDcfUiRouteViews`; document the precedence data < views < page in the decorator JSDoc.

Before coding, read the upstream for-angular page/renderer wiring and [src/lib/engine/uidecorators specs](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/decorators.spec.ts). Do not edit the engine without the owner's explicit instruction.

## Secondary Observation

On `/layout-replica-grid` the inner AIModel layout inside the fieldset gets `cols=1, flexMode=false` because the fieldset forwards `modelProps()['flexMode']` from the ROOT model ([src/lib/components/fieldset/fieldset.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.html) line ~57), while AIModel declares `@uilayout('ngx-decaf-crud-form', true, 1)` ([src/alfred/AI/AIModel.ts](file:///home/demerson/development/saaskit/angular/src/alfred/AI/AIModel.ts) line 20), so all inner fields come out `1-1`. Open question for the owner: should the fieldset use the child model's own `@uilayout`, or should inner layouts inherit from the root?

## Naming

The owner finds the name `renderers` (the existing `data['renderers']` key and the renderer's `renderers` input, type `OperationRendererMap`) unintelligible for this purpose, so any rename or alias is an OPEN owner decision. This ticket refers to it as `renderers` only because that is its current name in the code, and must not be read as a proposal to keep or to rename it.

## Closing Instruction

The owner closes resolved tickets; leave this file in place until then.

## Resolution 2026-10-08

- The route now accepts `views: { list, crud }` and top-level `list` / `crud` shorthands. The
  transformer merges these into one `views` object, with shorthand fields winning per key and
  nested props merged. Only `views` reaches the page.
- `DcfPageDirective` selects the active view and forwards its tag, model and globals. View props
  override page defaults. CRUD view model is the renderer's repository source; without it, the
  route model remains the source.
- Removed generated `component`, `renderers`, `listProps`, and `formProps` data plus the renderer's
  operation map and `ignoreOperation` API. Angular's own `Route.component` passthrough remains.
- The renderer still supports standalone tag/model/globals/props/handlers/operation use.
- Proof: `route-data-precedence-contract.spec.ts`, `views-route-contract.spec.ts`,
  `renderer.component.spec.ts`, and `page-component-selection-contract.spec.ts`.
