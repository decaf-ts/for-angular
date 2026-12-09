---
author: claude/sonnet-5.5
session: 018GaXv1GXJmAYoptzJfij6J
date: 2026-10-20
resolved_by: "codex/gpt-6-luna"
resolved_session: "01a21298-0f7d-78e3-8aff-18f1b48e630c"
resolved_at: "2026-11-25"
resolution: "fixed"
resolution_note: "Captured root injector at bootstrap or first render; later session injectors stay per-call. Full suite and library build passed."
---

# BUG: NgxRenderingEngine does not keep a permanent injector, so overlay helpers fail without an injector

## Context

Found on 2026-10-20 while fixing `NgxSpinner` and `NgxToast` failing in the ew-frontend consumer (branch `refs1_renderOnce`). The failures were:

- `DcfLoadingComponent.create requires an EnvironmentInjector or an active NgxRenderingEngine.`
- a later `NG0407` (`RendererFactory2` not injectable) when the modal was created with no injector.

The fix for those symptoms is not part of this report. This entry records the root cause for later. Nothing here was fixed in this session beyond the partial workaround described below.

## Symptom and evidence

- Upstream [NgxRenderingEngine](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxRenderingEngine.ts) keeps a static `_injector` (declared near line 83), captures it on the first render (near line 501: `if (!NgxRenderingEngine._injector) NgxRenderingEngine._injector = injector;`), and `createHostComponent` falls back to it (near line 386: `injector = NgxRenderingEngine._injector || Injector.create({ providers: [], parent: Injector.NULL })`).
- These upstream lines were seen in one grep. The rest of the upstream flow was not read in full, so the exact semantics are not yet fully confirmed.
- The local [NgxRenderingEngine](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts) was not ported faithfully on this point. It has no permanent injector capture. The comment at [line 999](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L999) says "No static injector fallback: an omitted injector must never resolve services from a...". When `createHostComponent` gets no injector it falls to an injector with a NULL parent, which has no `RendererFactory2`, giving NG0407.
- The local engine keeps a static `envInjector` field ([line 308](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L308)) with an `environment` getter/setter ([lines 341-346](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L341)). This was added in this session as a partial workaround, together with `injectProviders(component, injector)` ([line 980](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L980)). `provideEngineEnvironment()` in [providers.ts](file:///home/demerson/development/saaskit/angular/src/lib/shared/providers.ts) fills it.
- The overlay helpers call the engine through `injectProviders` ([NgxSpinner.ts:75](file:///home/demerson/development/saaskit/angular/src/lib/utils/NgxSpinner.ts#L75), [NgxToast.ts:66](file:///home/demerson/development/saaskit/angular/src/lib/utils/NgxToast.ts#L66)). The components' static `create` methods resolve their parent injector from `NgxRenderingEngine.environment` when none is passed ([loading.component.ts:466](file:///home/demerson/development/saaskit/angular/src/lib/components/loading/loading.component.ts#L466), [toast.component.ts:549](file:///home/demerson/development/saaskit/angular/src/lib/components/toast/toast.component.ts#L549)). If the environment was never set, these throw the "requires an EnvironmentInjector" error.
- A grep for `_injector` in the engine, the shared providers, the utils and the loading/toast components found no `NgxRenderingEngine['_injector']` read in the current tree. The earlier note that such reads existed is therefore not confirmed for the current state; the reads that exist go through `environment`/`envInjector`. Re-check this before editing.
- Owner statement: the engine was not ported from upstream on this point. An injector must always be available.

## Suggested fix and where to start

1. Port the upstream injector handling: a permanent static injector, captured once on the first render, and used as the fallback in `createHostComponent` and by the overlay helpers. Compare line by line with the upstream engine first, reading the whole flow and not only the grep hits.
2. Reconcile with the local workaround: `envInjector`/`environment`, `injectProviders` and `provideEngineEnvironment`. Keep one source of truth for the injector.
3. Check the session-scoped injector design recorded in [instructions.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md) so the permanent injector does not break it.
4. Remove the dead paths once a single source remains, and add a spec that calls the overlay helpers with no injector.
5. Per the project "not done here" rule, confirm with the owner if anything is still unclear after the comparison.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
