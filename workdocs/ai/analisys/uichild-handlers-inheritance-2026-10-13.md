# @uichild handlers: inherit the linked model's `@uihandlers` or not

Status: open for team discussion. Date: 2026-10-13. Origin: TICKET-08-10-2026-01 (closed), commit 8d6d42e.

## The question

A property decorated with `@uichild` links to a model class. If that class declares `@uihandlers(...)`,
does the child node run those handlers?

## Current behavior

| Layer | Behavior |
| --- | --- |
| ui-decorators `toFieldDefinition` (child recursion) | Child receives the linked class `@uihandlers` at `props.handlers`, then the declared `@uichild` props are merged over it. The linked model's handlers are inherited. |
| upstream `for-angular` | Same as ui-decorators (it consumes that definition). |
| Local engine (commit 8d6d42e) | Deliberate divergence: `NgxRenderingEngine.toFieldDefinition` override (`src/lib/engine/NgxRenderingEngine.ts:362`) clears `props.handlers` on every `@uichild` recursion. Only handlers declared in the `@uichild` props, or in the property's own `@uionrender` / `@uion*`, reach the child. |

Nothing is ever inherited from the parent in either behavior (owner decision 2026-10-10).

## Owner position (2026-10-12) and its reversal (2026-10-13)

- 2026-10-12: a property that wants a hook must declare it on the property; using a handler is not inheriting one.
- 2026-10-13: accept the inheritance (the upstream behavior) for now and discuss with the team later.

## Arguments

For no inheritance (current local override):
- The declaration site is explicit: reading the property shows every hook it runs.
- A model reused as a child in many places does not fire its root hooks in each one (a `render` hook meant for a root form would fire per child node).
- Matches the separate rule that the parent never propagates handlers to a child.

For inheritance (upstream behavior):
- Zero divergence from ui-decorators and upstream: ew-frontend works unchanged.
- No override of a third-party method; no risk when ui-decorators changes how it applies `inheritProps` / `handlers`.
- Handlers on the linked model are a way to attach behavior to a model wherever it is rendered; removing it changes what `@uihandlers` on a class means.

## ew-frontend impact if the override stays

These registrations move to the matching `@uichild` props (details in the consumer-migration skill, api-map section 7):
- `ManufacturerAddress` Render: `BatchForm.address`
- `ProductStrength` / `ProductMarket` Submit: `EpiLayout.strengths` / `EpiLayout.markets`
- `Leaflet` Submit + Render: `getLeafletEpiProps`

If the override is removed, no ew-frontend change is needed.

## What changes if we accept inheritance

- Remove the override and the `handlers: {}` clearing in `NgxRenderingEngine.toFieldDefinition`.
- Flip back the contract assertions in `ui-decorators-contract.spec.ts` (child handlers, array-valued child, grandchild, `inheritProps`).
- Revert the Decisions row, READMEs, renderer/component/pages skills and the consumer-migration api-map section 7.
- Keep unchanged: root list receives the model `@uihandlers`; explicit `tag` + `model` is a direct-component render (separate decision, not part of this discussion).
- Known consequence to document: a render hook declared on a model that is also used as a child fires for the child node too.

## Open points for the team

1. Is the explicit-declaration rule worth a permanent divergence from ui-decorators, or should it be proposed upstream to ui-decorators as an option?
2. If inheritance stays, should the child be able to opt out (for example `handlers: {}` in the `@uichild` props)? Check that the merge order allows it.
3. Does the per-child-node firing of an inherited `render` hook cause observable problems in ew-frontend (toasts, duplicate requests)?

## Evidence

- `src/lib/engine/contract/ui-decorators-contract.spec.ts`: child, collection, grandchild and declared-handler cases.
- `src/lib/engine/contract/list-model-handlers-contract.spec.ts`.
- ui-decorators `Rendering.ts` `toFieldDefinition` child branch (~445-463).
