---
author: claude/sonnet-5.5
session: 01SKGD1LZRtrNsNpmGKEXV6o
date: 2026-10-07
resolved_by: "claude/sonnet-5.5"
resolved_session: "01SKGD1LZRtrNsNpmGKEXV6o"
resolved_at: "2026-10-07"
resolution: "fixed"
resolution_note: "Fixed 2026-10-07: events and handlers are resolved by the upstream parseEvents/parseHandlers contract (DecafComponent), now run by NgxRenderingEngine.bindRegistries; async () => Class also resolves (owner decision). Proven by render-hook-contract.spec.ts and DecafComponent.spec.ts; the owner confirmed the render toast in the browser."
---

# BUG — @uionrender lazy handler class never reaches the render hook

## Context

Found 2026-10-07 while writing characterization specs for the engine ([src/lib/engine/contract/render-hook-contract.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/render-hook-contract.spec.ts)).

## Symptom

A field decorated with `@uionrender(() => HandlerClass)` (the ew-frontend style: `uionrender(() => ProductHandler)(Product, 'productCode')`, [ew-frontend src/app/layouts/ProductLayout.ts](file:///home/demerson/development/saaskit/angular/src/app/layouts/ProductLayout.ts)) never runs `HandlerClass.render(component, name, value)` when the field renders. The same class declared through `@uihandlers({ render: HandlerClass })` DOES run (on every node, including the root layout with an empty name). 

Reproduce: `npx ng test app --watch=false --include='**/contract/render-hook-contract.spec.ts'`; the spec "DIVERGENCE vs upstream: @uionrender(() => Class) never reaches the handler render hook" asserts that no call happens, and an `it.todo` records the expected behavior.

## Root Cause

`@uionrender(handler)` writes `props.events = { render: handler }` (ui-decorators `uion`, observed in ui-decorators-fields-contract.spec.ts: `events.render` is the arrow). In [src/lib/directives/base/base.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.ts) `parseProps` (~line 800) copies `events` verbatim into the `events` signal and nothing calls `parseEvents` (defined ~line 821, never invoked; only the helper `resolveEventHandlers` in [src/lib/directives/base/helpers.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/helpers.ts) is reused by [src/lib/components/table/table.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/table/table.component.ts)). 

`beforeInitialize` (~lines 583-593) then treats the arrow as a plain function (`event.prototype instanceof Object` is false for an arrow) and calls it, which only RETURNS the class; the `render` hook is never invoked. 

Upstream resolves it: NgxComponentDirective `parseProps` (~lines 938-939) calls `parseEvents(events, this)`, and ui-decorators `DecafComponent.parseEvents` does `fn()` -> `isClassConstructor` -> `new Class()[key]`. Note `async () => Class` (used in ew BatchLayout) does not work upstream either (the arrow returns a Promise).

## Suggested Fix / Where to Start

Resolve `events` through the existing `parseEvents` (and `resolveEventHandlers`) when `parseProps` applies the `events` key, then turn the `it.todo` in render-hook-contract.spec.ts into a real assertion and flip the DIVERGENCE spec. Read upstream NgxComponentDirective.parseProps/parseEvents first. Do not edit the engine without the owner's explicit instruction.

## Closing Instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
