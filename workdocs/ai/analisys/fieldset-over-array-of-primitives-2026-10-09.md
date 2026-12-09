---
author: claude/sonnet-5.5
session: 38b06d86-902d-44f8-a704-ff3e7bafca6b
date: 2026-10-09
status: analysis (no ticket yet)
type: analysis
---

# Analysis - Fieldset over an array of primitives (for example string[]), not an array of models

## What was being done

Owner question (2026-10-09): upstream for-angular does not cover a fieldset whose items are primitives. How would this repository handle it? Analysis only, read from the code. No implementation in this ticket.

## Symptom and evidence (what is missing today)

- A fieldset is a repeatable group of model fields. The model side is `FieldSetModel.category` (`CategoryModel[]`, `@oneToMany`, `@uichild(CategoryModel.name, 'ngx-decaf-fieldset', { max: 2, ... }, true)`): [FieldSetModel.ts](file:///home/demerson/development/saaskit/angular/src/app/models/FieldSetModel.ts).
- The form tree is `FormArray<FormGroup>`, one group per row, built from the child model's field definitions. `NgxFormService.getFormData` emits a multiple FormArray as an array of objects (`isMultipleArray` branch): [NgxFormService.ts](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts). Commits 3295226 and 7974888 also drop untouched rows at any nesting level.
- `@uichild` cannot declare a primitive item. ui-decorators throws `RenderingError` `Child "<name>" must be a model.` (case `UIKeys.CHILD`, about L405-420 of [Rendering.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/ui-decorators/src/ui/Rendering.ts)) unless `Model.build({}, name)` or `Model.isPropertyModel` resolves a model. `Model.get('String')` does not. So a `string[]` cannot be rendered as a fieldset today.
- The only primitive array in the app is `DemoModel.tags` (`@list(String)` plus a multi-select with FIXED options, about L196-209 of [DemoModel.ts](file:///home/demerson/development/saaskit/angular/src/app/models/DemoModel.ts)). A free-entry list (emails, phone numbers, URLs, keywords typed by the user) has no component.
- The fieldset component depends on a model per row: `getMapper` derives row title and description from model keys; pk handling (`cloneFormControl` resets pk controls, `isUniqueOnGroup` uses the pk); `handleCreateItem` validates the active group and appends a fresh one. The engine's `definitionModel` (commit 6d85a3f) derives the child schema for array-valued `@uichild` and forwards the collection as `_data`. None of these has a meaning for a bare value.

## What is missing / impact map

1. **Declaration.** Need a way to say "array of primitives rendered as a repeatable single field", with item type and item props (type text/email/number/url, pattern, minlength, label, placeholder, required). There is no child model to hang them on. Candidate shapes:
   - (a) extend `@uielement('ngx-decaf-fieldset', { itemType, itemProps, min, max })` on the array property;
   - (b) a primitive-aware variant of `@uichild` in ui-decorators (ui-decorators is OURS, so the decorator itself can change: no local wrapper needed);
   - (c) a synthesized hidden row model with one `value` field per primitive type.
2. **Form tree and payload.** Either:
   - keep `FormArray<FormGroup>` with one synthetic key, reuse the fieldset UX (add, update, remove, reorder, pages), and UNWRAP at the boundary (`getFormData` emits `['a','b']` instead of `[{value:'a'}]`; hydration wraps `['a','b']` back into rows); or
   - use `FormArray<FormControl>` and a dedicated component (simpler shape, loses the fieldset UX).
     The row-emptiness rule must map: a blank string row is untouched and never enters the payload; there is no pk, so "persisted" has no meaning; no partial state.
3. **Fieldset component.** Mapper/title shows the value itself; pk and uniqueness become optional uniqueness by value (policy decision); min/max items; ordering; READ and DELETE views show the values read-only.
4. **Validation.** Model-level `@list(String)` validates the array type. Per-item rules (email, pattern, minlength) have no home today because the property is the array, so item rules must live in the item descriptor and be applied per row. `required` means at least one item.
5. **Engine and hydration.** Arrays of primitives must not go through `definitionModel`'s child-schema path, since the property is not an `@uichild`. The stored value is a plain array in the RAM adapter; update loads `['a','b']` and rebuilds the rows.
6. **Specs and demo.** A demo model and route (no new seeds: see the Decision in `workdocs/ai/project/instructions.md`). Real-flow specs like the fieldset ones: add, blank/partial row, update hydration, max, READ. A form-service payload spec for the unwrap. Docs: fieldset README and the `decaf-angular-component` / `decaf-angular-renderer` skills.

## Open decisions for the owner

- Declaration API: (a), (b) or (c).
- Reuse the fieldset with a synthetic single-field row and unwrap at the boundary (recommended: keeps the UX and the add/validate/remove flow, change contained in `NgxFormService` and the fieldset), or a dedicated list-field component.
- Duplicate policy: allow duplicate values or not.
- Where per-item validators live.
- Which decorator change in ui-decorators (ours) is the right one; see the owner corrections below.

## Not in scope

- Arrays of models (already done).
- The disabled FormArray handling in `getFormData`. Owner: do not touch.

## Suggested fix

Decide the declaration API and the reuse-vs-dedicated-component question with the owner first. Then implement in one layer: the declaration in the engine/decorator wrapper, the unwrap in `NgxFormService`, the rendering in the fieldset. Do not add per-page or per-route workarounds.

## Closing

This file is an analysis, not a ticket. Once the owner and I settle the direction, open a TICKET (via the handoff-author) that links here, then implement it.

## Owner corrections (2026-10-09) - supersede the wording above

1. **ui-decorators is ours.** It is not upstream or consumer-owned: the declaration problem can be solved in the decorators themselves (`@uichild` guard in `src/ui/Rendering.ts` ~L405-420, `uielement`, `list`), together with the Angular side. The earlier "local wrapper" fallback is not needed; the read-only rule in AGENTS.md for the ui-decorators checkout still means: change it only when the owner asks, and the owner has now said it is in play for this feature.
2. **The fieldset must be compatible with `@uielement`, not only with `@uichild`.** Today the fieldset is reachable only as a child model (`@uichild(Model.name, 'ngx-decaf-fieldset', props, true)`), which forces a model per row. A primitive array is naturally a property decorated with `@uielement('ngx-decaf-fieldset', {...})` (the property IS the field, like `DemoModel.tags` uses `@uielement('ngx-decaf-crud-field', ...)` with `@list(String)`). So the direction to think through is: the fieldset as a regular field component (uielement) whose item can be (a) a child model (what exists) or (b) a primitive described by the element props, instead of a primitive special case bolted onto `@uichild`. That also changes how the form tree is built for it: the field-level path (`addControlFromProps` for a uielement) rather than the child-model path (`childOf`, `definitionModel`).
3. **Status:** analysis only; no ticket. Next step is a design discussion: how a `uielement` fieldset declares its item (type, props, min/max, uniqueness), how the form tree (`FormArray<FormGroup>` with a synthetic key versus `FormArray<FormControl>`) and `getFormData` (unwrap to `['a','b']`) follow, and what the model-of-models case shares with it.
