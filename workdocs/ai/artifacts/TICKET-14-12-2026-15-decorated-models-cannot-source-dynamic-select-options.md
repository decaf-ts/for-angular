---
author: claude/sonnet-5.5
date: 2026-12-14
---

# TICKET-14-12-2026-15 - decorated models cannot declare dynamic select options

## Context

Found 2026-12-14 while confirming gaps reported by a consumer application driving the library's forms from handlers. A select rendered by a crud-form needed an asynchronously-loaded option list; the field's options could not be declared where the rest of the field is declared — on the model.

Note: the original symptom of this ticket (no supported channel at all; the only workaround was reaching into the rendered session's `componentRefs`, finding the field ref by `name()` and calling `ComponentRef.setInput('options', ...)`) is already addressed on this branch by the handler-writable field-options registry (commits `5fdac709`, `737f95b4`, see sibling TICKET-14-12-2026-05). What is left open is declaration on the model and coverage outside a crud-form.

## What is missing

- A decorated model field still cannot source dynamic options. The `options` decorator prop stays static, and the only dynamic channel is the crud-form's field-options registry: `DcfCrudFormComponent.fieldOptions = model<Record<string, CrudFormFieldOptions>>({})` (`src/lib/components/crud-form/crud-form.component.ts:409`), published through definition props (`src/lib/components/crud-form/crud-form.component.ts:516,525`) and session globals (`src/lib/components/crud-form/crud-form.component.ts:420`), joined by field name in `DcfCrudFieldComponent.registryEntry` (`src/lib/components/crud-field/crud-field.component.ts:123`) and applied to dispatched selectors through `effectiveOptions` (`src/lib/components/crud-field/crud-field.component.ts:147`, template lines 54/75/95/162). The registry lives on the crud-form, keyed by field name — the model itself carries nothing.
- A render tree driven directly by the engine, without a crud-form as publisher, has no equivalent channel: no crud-form means no registry in the definition props or session globals, so handlers fall back to the old `componentRefs` scan with `ComponentRef.setInput('options', ...)` on `DcfCrudFieldComponent.options` (`src/lib/components/crud-field/crud-field.component.ts:104`).

## Suggested shape

- Accept a function-valued or resolver-valued `options` prop on the field decoration itself, resolved by the crud-field the same way the registry resolves its entries today, so the model declares where its options come from instead of a sibling registry keyed by field name.
- Or expose a session API to feed options by field name that works for any engine-rendered crud-field, independent of a crud-form publisher.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**
