---
author: claude/sonnet-5.5
session: 01SKGD1LZRtrNsNpmGKEXV6o
date: 2026-10-07
resolved_by: "claude/sonnet-5.5"
resolved_session: "38b06d86-902d-44f8-a704-ff3e7bafca6b"
resolved_at: "2026-10-09"
resolution: "fixed"
resolution_note: "Items c, d, e (no change) and f done; a, b skipped on purpose; g informational"
---

# TICKET — Dead local handler API and engine leftovers after the registries move

## Context

On 2026-10-07, handlers/events resolution, render-hook invocation, and `@uionclick` click dispatch were centralized in `NgxRenderingEngine.bindRegistries` ([src/lib/engine/NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts)), using exported helper functions `resolveHandler`, `resolveEvent`, `writeRegistry`, and `runRenderHooks` from [src/lib/engine/uidecorators/DecafComponent.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/DecafComponent.ts). `DcfBaseDirective` no longer resolves handlers directly. By design, handlers only enter through `@uihandlers` and `@uion*` decorators, so all handlers flow through the engine.

## What is Missing

Several local APIs and engine implementation details are now unused or redundant:

| Item                                                      | Location                                                                                                                                                                                      | Status           | Notes                                                                                                                                                                                                                                                         |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| a. `DecafComponent.parseHandlers` / `parseEvents` methods | [src/lib/engine/uidecorators/DecafComponent.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/DecafComponent.ts)                                              | Skipped          | Upstream's `DecafComponent` declares both protected methods, and its table calls inherited `parseEvents`; keep subclass contract.                                                                                                                             |
| b. `resolveEventHandlers` implementation                  | [src/lib/directives/base/helpers.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/helpers.ts)                                                                    | Skipped          | Characterization proves the table stores a factory's returned callback; `resolveEvent` stores the original factory. Replacing it changes table behavior.                                                                                                      |
| c. `NgxRenderingEngine.hasListModel`                      | [src/lib/engine/NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts)                                                                | Done             | Removed. Specs assert `modelSupport(... )?.list` for the same registered, instance, undecorated, unregistered and loader cases.                                                                                                                               |
| d. `NgxRenderingEngine.hydrate` unmapped-input warning    | [src/lib/engine/NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts)                                                                | Done             | Warning omits engine-owned `events` and `handlers`; genuine unknown properties still warn.                                                                                                                                                                    |
| e. `@uionclick` handler receives empty `uid`              | [src/lib/components/renderer/renderer.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts)                                      | Limited          | The engine creates nodes with `uid` as empty string (engine does not know record key; table passes record pk). Missing for persisted-record lookups.                                                                                                          |
| f. `DcfCrudFormComponent.handleEvent` duplication         | [src/lib/components/crud-form/crud-form.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-form/crud-form.component.ts)                                  | Code duplication | Duplicates base `handleEvent` except emits `listenEvent` after a handled event.                                                                                                                                                                               |
| g. Stacking `@uionrender` and `@uionclick` quirk          | [src/lib/engine/contract/ui-decorators-fields-contract.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/ui-decorators-fields-contract.spec.ts) (QUIRK spec) | Informational    | Stacking both decorators on one property overwrites the property's `events` (each decorator replaces the whole entry). Object form `@uion({ render, handleClick })` or separate properties avoid it. Belongs to `@decaf-ts/ui-decorators` library (upstream). |

## Suggested Fix

- **a.** Skipped: retain the protected methods because upstream declares them and subclasses call `parseEvents`.
- **b.** Skipped: retain `resolveEventHandlers`; its characterized factory-return behavior differs from shared `resolveEvent`.
- **c.** Done: removed `hasListModel`; specs read `modelSupport(... )?.list` directly.
- **d.** Done: exclude engine-owned `events` and `handlers` from the unmapped-input warning.
- **e.** Derive `uid` from the session model's primary key when the model is a persisted record (optional, depends on upstream table handler spec).
- **f.** Merge `DcfCrudFormComponent.handleEvent` into the base with `listenEvent` emission as an override hook (optional; depends on whether `listenEvent` is part of a stated contract).
- **g.** Informational only; no action needed in this repo.

## What is Blocked by its Absence

Nothing; this is cleanup debt with no functional impact. The engine works correctly despite the dead code.

## Status update 2026-10-08

Items a and b were skipped for the reasons above; c and d are done. Remaining:

- **e.** Open: separate operation/UID follow-up.
- **f.** Open: awaits a contract decision about `listenEvent`.
- **g.** Informational: upstream decorator behavior; no local change.

## Status update 2026-10-09 (verified against the upstream `for-angular` and the local code)

- **e.** No change, by the owner's "not done here is not a gap" rule: the upstream `NgxRenderingEngine` never sets or derives a
  `uid` for the nodes it creates (no `uid` reference in the whole file), so an empty `uid` for `@uionclick` on a model field is the
  expected behavior; only the table passes the record primary key. Nothing to port.
- **f.** Open, awaiting the owner. Not pure duplication: upstream `DcfCrudFormComponent` has NO `handleEvent` override (only the base
  `NgxComponentDirective.handleEvent`, which returns after a handled event and does not emit `listenEvent`). The local override
  (`crud-form.component.ts:306-339`) emits `listenEvent` after the handler ran, so the page/renderer still sees the event and runs
  its own handling. Deleting it restores upstream behavior but changes what the parents receive after a handled event (not
  verified which listeners depend on it, for example persistence on submit), so it is a behavior decision, not a cleanup. Do not
  touch without the owner.

## Status update 2026-10-09 (item f resolved, ticket closed)

- **f.** Done, by owner decision: the local `DcfCrudFormComponent.handleEvent` override and the extra `this.handleEvent(...)`
  call after `super.submit` were removed to follow the upstream contract. The form directive only emits `submitEvent`; the
  renderer's model-directive `handleEvent` runs the handler and returns (nothing bubbles when a handler exists); a handler for
  `submit` (or its `handle` fallback) owns persistence and calls `this.submit(event)`. The local `submit` parameter order
  `(event, repository?, redirect = false)` is a deliberate divergence (no `pk`), recorded in the consumer-migration skill.
- `DcfFormDirective.submit` was passing `componentName` and `eventName` to `submitEventEmit` swapped; the local crud-form passes
  a component name, so the emitted event name became that component name and no handler matched. Fixed together with this item.
- The handlers demos (`/handlers/classes`, `/handlers/route`) now persist from inside the handler through the received model
  directive; verified headless against HEAD (create and update persist, no console errors; `/handlers/property` and `/login` unchanged).

## Starting Point

See the engine cleanup plan at [.specs/engine-cleanup/plan.md](file:///home/demerson/development/saaskit/angular/.specs/engine-cleanup/plan.md) — this ticket is the builder follow-up it mentions. Review the seven items above in priority order (c, d are lowest-risk removals; b, f depend on spec verification).

## Closing Instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
