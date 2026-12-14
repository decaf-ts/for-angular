---
author: claude/claude-haiku-5-5
session: unknown
date: 2026-12-14
---

# TICKET-14-12-2026-11 - show and hide sibling form fields when a switch/toggle field changes

## Context

Found 2026-12-14 while resolving TICKET-14-12-2026-03 (model page list, form and event gaps), item 6b. Item 6a (crud-field forwards `switcher`) is fixed in that ticket.

Owner direction changed on 2026-12-14: this is NOT a spec and NOT a new decorator. It is a ticket in this repository (`for-angular`). The earlier plan to add a local dependency decorator is dropped.

Related: absorbs TICKET-14-12-2026-06 point 2 (a handler toggling a field's visibility). That point is resolved by this ticket; keep it open in TICKET-14-12-2026-06 until this one lands.

Depends on: ui-decorators TICKET-14-12-2026-01 (`showWhen` / `hiddenWhen` decorators, `workdocs/ai/artifacts/TICKET-14-12-2026-01-show-when-hidden-when-decorators.md` in the ui-decorators repository).

## What is missing

A handler on the controlling field (for example an `@uion` change handler on a switch, which is `ngx-decaf-checkbox` with `switcher: true`) can already call `formGroup.get('<sibling>').disable()` and `.enable()`. Angular then skips validation of the disabled control and leaves it out of the form value.

What it cannot do is hide the sibling on screen. The reason:

- `DcfCrudFieldComponent.isHidden` reads `visibility().hidden` (`src/lib/components/crud-field/crud-field.component.ts:288-290`).
- `visibility` is an `input()` that only the engine writes, at build time.
- A handler has no writable path to it after render.

Consumers currently fall back to `ComponentRef.setInput` (see TICKET-14-12-2026-06, point 2).

## What stands in its place

- Disable or enable the sibling control from the handler. This gives validation and submit behaviour, but the field stays visible.
- `ComponentRef.setInput` on the sibling's `visibility`, which is a consumer workaround and not a supported API.

## Blocked by its absence

Consumers cannot build conditional sub-forms (for example "show the address fields only when `hasAddress` is on") without the `setInput` workaround or a forked component.

## Wanted

1. Make the crud-field `visibility` a `model()`, so a handler can write `hidden` after render and the field reacts through `isHidden`. It must stay backward compatible: the engine must keep writing it at build time.
2. Verify how a handler reaches the SIBLING field's instance. The handler receives the controlling field's instance. Check whether the render session or the form already exposes components by name. If not, add the minimal access path.
3. Document the handler recipe in the crud-field README: hide the sibling and disable its control; show it and enable it. Add one demo example in the app that uses the recipe.
4. Open point for the planner: whether the typed value is kept (disable preserves it) or cleared when the field hides.

**Owner note, 2026-12-14:** once ui-decorators ships the `showWhen` / `hiddenWhen` decorators (ui-decorators TICKET-14-12-2026-01), bind the declared condition to the other field's value automatically: read it in the engine and react to `valueChanges`. Owner rule (2026-12-14): `visibility` stays a `model()` in every case. It is the single mechanism that shows or hides the field after render. With the ui-decorators `showWhen`/`hiddenWhen` decorators, the engine also writes `visibility` on each `valueChanges` of the controlling field, because a toggle changes value after render. A handler writes it the same way on the manual path.

## Acceptance

- A handler toggles the sibling's visibility live, in both directions (show to hide, hide to show).
- A hidden sibling is neither validated nor submitted.
- Specs cover both directions.
- There is one demo example.

## Suggested fix or starting point

- Read `src/lib/components/crud-field/crud-field.component.ts` (visibility input, `isHidden`), and the engine code that writes `visibility` at build time.
- Read the render session and `src/lib/services/NgxFormService.ts` to see how components are reachable by name.
- Read the crud-field README for the switch forwarding (`switcher`) added in TICKET-14-12-2026-03.
- Check the `visibility.hidden` / `includeHidden` row in `workdocs/ai/project/instructions.md` before changing how `visibility` is read; the row is the current contract.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
