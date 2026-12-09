---
author: claude/sonnet-5.5
session: 01SKGD1LZRtrNsNpmGKEXV6o
date: 2026-10-07
resolved_by: "claude/sonnet-5.5"
resolved_session: "a25a7031-551e-466d-b967-d9b329ffc6ca"
resolved_at: "2026-10-13"
resolution: "wontfix"
resolution_note: "Owner decision 2026-10-13: a cached Ionic page keeps its state after the hook ran, and upstream does not rerun component render hooks on re-entry (it only refreshes the model in ionViewWillEnter). Popstate rerun stays as is (not negotiable). Spec page-render-hook-contract.spec.ts dropped."
---

# TICKET — Render hooks do not rerun when an Ionic page is reentered through the menu

## Context

On 2026-10-07, the handlers/events resolution and render-hook invocation were moved from `DcfBaseDirective` into the rendering engine. The refactor committed `NgxRenderingEngine.bindRegistries` with shared helper functions `resolveHandler`, `resolveEvent`, `writeRegistry`, and `runRenderHooks` in [src/lib/engine/uidecorators/DecafComponent.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/DecafComponent.ts). Demo route `/handlers/property` ([src/app/AppRoutes.ts](file:///home/demerson/development/saaskit/angular/src/app/AppRoutes.ts)) tests render hooks with model [src/app/models/PropertyEventsDemoModel.ts](file:///home/demerson/development/saaskit/angular/src/app/models/PropertyEventsDemoModel.ts) and handler [src/app/handlers/RenderProbeHandler.ts](file:///home/demerson/development/saaskit/angular/src/app/handlers/RenderProbeHandler.ts). All work is committed.

## What is Missing

Render hooks fire once when the engine materializes each node and do not refire when an Ionic page is reentered through the side menu navigation.

Current behavior (reported by the owner in the browser; the cause was read from the code, not reproduced):

- First entry: render hook runs (node creation).
- Browser Back (popstate): hook reruns — `DcfBaseDirective` has an effect on `popStateSignal` that calls `beforeInitialize`, after which `runRenderHooks` is invoked ([src/lib/directives/base/base.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.ts)).
- Ionic menu back-navigation: hook does NOT rerun — Ionic's navigation stack keeps the previous page alive and only calls `ionViewWillLeave`/`ionViewWillEnter` on the page component; the node components (fieldsets, buttons) are never recreated, so the creation-time hook never fires again.

Upstream parity (for-angular):

[src/lib/engine/NgxModelPageDirective.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxModelPageDirective.ts) line ~91 calls `refresh(modelId)` from `ionViewWillEnter()`, and app pages call `super.ionViewWillEnter()`. No component-level render-hook rerun was found in upstream sources; the owner has indicated an alternate solution exists upstream but did not specify where.

Local state:

`DcfPageDirective` ([src/lib/directives/page/page.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/page/page.directive.ts)) has `ionViewWillLeave` active (~lines 163-165) and `ionViewWillEnter` commented out (~lines 166-177). The page tracks whether it has left the stack via `hasLeftActiveView`, a private plain boolean field (~line 154).

## Suggested Design (owner-approved)

`DcfPageDirective.ionViewWillEnter` must rerun the render hooks of the entire tree, but only when the page had previously left (`hasLeftActiveView === true`), so the first entry does not double-run.

Implementation sketch:

1. The engine session already tracks materialized components via `RenderSession.track` ([src/lib/engine/NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts)). The session must expose a method that reruns the render hooks of every tracked component by calling `runRenderHooks(instance, name, value)` for each.

2. `DcfRenderableComponentDirective` owns `ownedSession` ([src/lib/directives/renderable-component/renderable-component.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/renderable-component/renderable-component.directive.ts)) and must expose a public method to trigger the rerun.

3. `DcfPageDirective` obtains a reference to the renderer via a `@ViewChild` on [src/lib/components/page/page.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/page/page.component.html) and calls the renderer's rerun method from `ionViewWillEnter` when `hasLeftActiveView` is true.

Critical constraint (owner caution):

**DO NOT ACCUMULATE EVENTS.** The rerun must only call `runRenderHooks`. It must NOT:

- Call `initialize` (no second setup).
- Call `refresh` (no re-subscription to repository observers).
- Call `bindEvents` (no double-wrapping of outputs).
- Call `handleClick` rewraps.

Verify with a spec that two re-entries do not multiply subscriptions or hook call counts — each hook must fire exactly once per re-entry.

## What is Blocked by its Absence

- Render-hook demos on the demo page cannot demonstrate re-entry behavior.
- Any handler whose logic must run every time a cached page is shown (for example a render handler that refreshes data or updates UI state) will behave differently on first entry versus return through the menu, breaking user expectations for menu-driven UX.

## Starting Point

1. Review the tracked-components mechanism: `RenderSession.track` in [src/lib/engine/NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts).
2. Check the popstate effect in `DcfBaseDirective` constructor where `runRenderHooks` is invoked after `beforeInitialize`: [src/lib/directives/base/base.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.ts).
3. Review the commented `ionViewWillEnter` in [src/lib/directives/page/page.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/page/page.directive.ts).
4. Check the directive's session ownership: [src/lib/directives/renderable-component/renderable-component.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/renderable-component/renderable-component.directive.ts).
5. Check the page template: [src/lib/components/page/page.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/page/page.component.html).
6. Verify the spec does not leak subscriptions or multiply hook calls via two re-entries (write a minimal regression test if one does not exist).

Related ticket: TICKET-07-10-2026-01 (page forwarding renderers) is independent; do not conflate them.

## Closing Instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
