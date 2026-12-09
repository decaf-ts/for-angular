---
author: claude/sonnet-5.5
session: 01SKGD1LZRtrNsNpmGKEXV6o
date: 2026-10-07
resolved_by: "claude/sonnet-5.5"
resolved_session: "38b06d86-902d-44f8-a704-ff3e7bafca6b"
resolved_at: "2026-10-08"
resolution: "fixed"
resolution_note: "Operation half fixed 2026-10-08: renderNode stamps the session operation only when the node declares none; readonly propagation, renderer selection and visibility use the node's effective operation. Owner rule: a child with an explicit operation in its @uichild keeps it, an undeclared child inherits the root. Verified: ui-decorators already returns the declared operation (Rendering.ts reapplies @uichild props after globals), the app-switcher does not override, 18 demo routes structurally unchanged, /layouts/grid Country list now READ, FieldSetModel with operation read renders as read."
---

# BUG — Child nodes receive the root session model and operation instead of their own

## Context

Found 2026-10-07 while writing characterization specs for the engine ([src/lib/engine/contract/child-model-contract.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/child-model-contract.spec.ts), 9 passing specs + 2 it.todo) and comparing with upstream for-angular. Observed on the demo routes /layout-replica-grid and /layout-replica.

## Symptom

A node rendered as a CHILD (a `@uichild` property) does not get its own model or the operation declared on its `@uichild` props; it gets the ROOT session model and operation. Consequences observed:

- A fieldset child's `modelProps()` are the ROOT layout props, so the layout inside the fieldset inherits the root `flexMode` (grid root + flex-declaring child → non-flex inner layout, all inner fields `1-1`; flex root + grid-declaring child → flex inner layout)
- A list child declared like ew-frontend's EpiLayout.document (`@uichild(Leaflet.name, 'ngx-decaf-list', { operation: READ, readonly: true, model: <instance>, title })`) gets `model()` = root model and `operation()` = the root operation (CREATE) although `getDecorators` correctly keeps `operation: 'read'` and the instance by reference.

## Root Cause

Local `NgxRenderingEngine.materializeDefinition` ([src/lib/engine/NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts) ~line 874) does `if (inputNames.has(ModelKeys.MODEL) && session.model !== undefined) inputs[ModelKeys.MODEL] = session.model` for every node, and `renderNode` (~lines 750-753) stamps `fieldDef.props.operation = session.operation` on every node rendered with a supplied session. The local layout ([src/lib/components/layout/layout.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.html)) renders each child definition through `ngx-decaf-renderer [definition] [session]`, so children go through these two lines.

Upstream: the engine override (`hasModel ? { model: this._model }`, upstream NgxRenderingEngine.ts ~line 254) only applies to nodes the ENGINE creates; the upstream layout creates children itself via `ngx-decaf-component-renderer [tag] [globals]="{ props: child.props }"` and `ComponentRendererComponent.createComponent` (component-renderer.component.ts ~lines 162-205) builds inputs from `child.props` with no model/operation override. ui-decorators puts `model: <child instance>` (or `undefined` when the parent already holds the child object) and the `@uichild` props into `child.props` (Rendering.ts `toFieldDefinition`, UIKeys.CHILD branch, ~lines 427-463), and upstream `NgxComponentDirective.setModelDefinitions` merges `getDecorators(model).props` UNDER the component props, so the child's own class decoration fills the keys the `@uichild` did not declare. Not verified at runtime in the upstream app (derived from code reading).

## Suggested Fix / Where to Start

Resolved below. The owner decided that explicit child operations win and absent child operations inherit the root.

## Status update 2026-10-07

**MODEL half: FIXED.** `NgxRenderingEngine.materializeDefinition` now keeps the node's own `model` input and falls back to `session.model` only when the node carries none. [src/lib/engine/contract/child-model-contract.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/child-model-contract.spec.ts) asserts the fix:

- A child with its own model keeps it.
- The fieldset/inner layout read the child model, not the root.
- A list child keeps its declared model.

**OPERATION half: STILL OPEN.** `renderNode` still stamps `session.operation` on every node rendered with a supplied session. A list child declared with operation `READ` runs as the root operation (e.g., CREATE). The spec test named "...the SESSION operation, not the declared READ" and two `it.todo` entries in child-model-contract.spec.ts pin the open behavior. This half awaits the owner's decision and explicit instruction.

## Related Note

The `1-1` inner columns on /layout-replica-grid are explained by this bug (the owner's rule: a child follows its `@uichild`, and the child's own decoration fills the rest).

## Resolution 2026-10-08

The operation override was local to `NgxRenderingEngine`: `renderNode` replaced every child's declared operation with the root session operation. `prepareChildren` also replaced an explicit operation while propagating readonly state. The owner rule is: an explicit child `@uichild.operation` wins; only an absent child operation inherits the root. `renderNode`, `prepareChildren`, and `materializeDefinition` now use the child's effective operation while preserving root inheritance. Contract specs prove definition metadata, explicit READ/CREATE, inherited CREATE/UPDATE, readonly-parent behavior, and an explicitly READ fieldset child. Upstream keeps child props through its layout/component-renderer path.

## Closing Instruction

The owner closes this artifact; keep it in place until then.
