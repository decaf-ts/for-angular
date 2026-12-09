---
author: claude/sonnet-5.5
session: 018GaXv1GXJmAYoptzJfij6J
date: 2026-10-20
---

# BUG: DcfLoadingComponent static `create` duplicates the rendering engine's component creation

## Context

Found on 2026-10-20 while fixing `NgxSpinner` and `NgxToast` failing in the ew-frontend consumer with `DcfLoadingComponent.create requires an EnvironmentInjector or an active NgxRenderingEngine.` (branch `refs1_renderOnce`). That fix is not part of this report. This entry records the structural defect found along the way so it can be handled later.

## Symptom and evidence

- `DcfLoadingComponent` has a static `create(options, injector?)` method at [loading.component.ts:458](file:///home/demerson/development/saaskit/angular/src/lib/components/loading/loading.component.ts#L458), already present in committed HEAD.
- That method re-implements component creation by hand:
  - resolves a parent injector (explicit injector, else `NgxRenderingEngine.environment`);
  - builds an `EnvironmentInjector` via `createEnvironmentInjector`;
  - creates a host `div`;
  - calls Angular `createComponent` directly;
  - copies option keys into inputs with `setInput`;
  - wires present and dismiss.
- [NgxRenderingEngine](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts) already owns component creation (`createComponent`, `createHostComponent`, `injectProviders`). The loading component therefore holds duplicated creation logic that belongs to the engine.
- `DcfToastComponent.create` ([toast.component.ts:539](file:///home/demerson/development/saaskit/angular/src/lib/components/toast/toast.component.ts#L539)) follows the same pattern.
- Callers:
  - [NgxSpinner.ts:113](file:///home/demerson/development/saaskit/angular/src/lib/utils/NgxSpinner.ts#L113) (`show`);
  - [NgxToast.ts:163](file:///home/demerson/development/saaskit/angular/src/lib/utils/NgxToast.ts#L163) (`create`).
- Owner statement: the static `create` should not live on the component. If it must exist, it should use the engine instead of rewriting the creation logic.

## Suggested fix and where to start

1. Remove the static `create` from the loading component and from the toast component.
2. Have `NgxSpinner` and `NgxToast` create the component through the engine: `NgxRenderingEngine.createHostComponent` with the injector from `NgxRenderingEngine.injectProviders`. Keep the present and dismiss behavior.
3. Update `NgxSpinner.spec.ts`, `NgxToast.spec.ts`, and the loading and toast component specs accordingly.
4. Use the modal path (`createHostComponent`) as the reference: it already goes through the engine.

## Closing

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
