---
author: claude/sonnet-5.5
session: 38b06d86-902d-44f8-a704-ff3e7bafca6b
date: 2026-10-08
status: open
type: ticket
resolved_by: "claude/sonnet-5.5"
resolved_at: "2026-10-13"
resolution: "fixed"
resolution_note: "lists receive model uihandlers; a @uichild child uses only handlers declared in its @uichild props"
---

# TICKET-08-10-2026-01 - Decide whether list containers should receive the model's @uihandlers

## What was being done

The views/crud refactor (TICKET-07-10-2026-01) stopped pinning the default list tag on model routes. A list opened from a model route with no operation now renders through the model source branch of `NgxRenderingEngine.renderRequest` in `src/lib/engine/NgxRenderingEngine.ts`. There, `toFieldDefinition` puts the model's `@uihandlers` into `props.handlers`, and the tag is then replaced by the list container (`LIST_CONTAINER_TAG`). The list therefore bound handlers that were meant for the model's form.

## Symptom and evidence

- Live check on `/handlers/classes` with `HandlersDemoModel`: a "Render hook fired:" toast appeared when the LIST opened. Before the refactor it did not.
- Owner decision (2026-10-08): for now lists do NOT receive the model's decorator handlers, which is the pre-change behavior. Route-level handlers (`data.handlers`, commit 7645a78) still reach the list.
- Upstream evidence (for-angular, read 2026-10-08): `src/app/pages/model/model.page.html` renders the list directly with `<ngx-decaf-list [model]="model" ...>`, never through the model definition. `list.component.ts` has no handlers reference. Only CRUD goes through `ngx-decaf-model-renderer`.
- ew-frontend evidence (read 2026-10-08): `products.page.html:33` also renders the list directly. `BatchForm.ts` keeps its `@uihandlers` commented out next to `@uilistmodel`.
- ui-decorators `Rendering.ts` (about L325 and L620) always carries handlers in the definition props, for list and form alike. Whether a list uses them is the consumer's call.

## Current state (temporary guard)

- A guard marked `TODO(TICKET-PENDING-list-model-handlers)` sits in `src/lib/engine/NgxRenderingEngine.ts` around L626, inside `if (selected === NgxRenderingEngine.LIST_CONTAINER_TAG)`. It resets `props.handlers` to `request.handlers ?? {}` for the list container.
- Contract spec: `src/lib/engine/contract/list-model-handlers-contract.spec.ts`.

## What is missing / to decide

1. Whether a list container should ever receive the model's `@uihandlers`. Lean: no, matching upstream and ew-frontend. The guard becomes the permanent rule.
2. If some list hooks are needed, which keys and where they belong. Options: a render hook on the list node only (declared through an explicit list-level decorator or route `handlers`), or item-level hooks declared on `@uilistmodel` / `@uilistprop`. Lean: item-level hooks on the list item metadata, not the model handlers.
3. Once decided, replace the guard with the chosen behavior, update `list-model-handlers-contract.spec.ts`, and remove the TODO marker.

## Suggested fix

Keep the guard as the default. Decide item 1 and item 2 with the owner first. Then implement the chosen behavior in the engine (single place where the list container is selected), not in the page or directive. Do not add providers or handler copies in routes to work around it.

## Closing

When resolved: update the affected READMEs and contract spec in the same change, replace the `TODO(TICKET-PENDING-list-model-handlers)` marker, and move this file to `workdocs/ai/artifacts/.history/` in the same change.
