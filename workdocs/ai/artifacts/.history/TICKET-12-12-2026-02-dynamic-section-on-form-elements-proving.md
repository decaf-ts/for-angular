---
author: claude/neutron[1m]
session: 772751a8
date: 2026-12-12
resolved_by: "claude/neutron"
resolved_session: "702330cc-c386-448f-a7ad-df7b620bf668"
resolved_at: "2026-12-12"
resolution: "fixed"
---

# TICKET-12-12-2026-02: Dynamic section on /features/form-elements proving resolvedControl late join

## Found while

Writer run for the "Dynamic" section of the form-elements validation page (orchestrated
bug/ticket route), 2026-12-12, at base commit e6db9238. No code was changed.

## Missing behavior

`src/app/pages/form-elements/` has only two model-driven sections, Wrapped and Unwrapped
(`src/app/pages/form-elements/form-elements.page.html:7-11`). There is no third section that
renders a multiple fieldset whose required text input receives its `FormControl` after the first
render, so nothing exercises the late-join path of `DcfInputFieldComponent.resolvedControl`
(`src/lib/components/form-elements/input-field/input-field.component.ts:91-100`).

What stands in its place: nothing. No model under `src/app/forms/` declares a
`@uichild(..., 'ngx-decaf-fieldset', ..., true)`; the only multiple fieldset in the demo is
`FieldSetModel` (`src/app/models/FieldSetModel.ts:17`), whose leaves render through
`ngx-decaf-crud-field`, and `DcfCrudFieldComponent.ngOnInit` resolves its group once
(`src/lib/components/crud-field/crud-field.component.ts:177-190`), so the input's own computed
fallback is not the resolution path exercised there.

Blocked by its absence: a regression in which the input stays bound to its `internalControl`
(value never reaches the row `FormGroup`, validation never applies) is only observable manually;
there is no page and no spec pinning it.

## Suggested starting point

- Add `FormElementsDynamicForm` (and its item model) under `src/app/forms/`, mirroring the shape
  of `FieldSetModel` (`src/app/models/FieldSetModel.ts:17`) and the leaf declaration style of
  `FormElementsUnwrappedForm.text` (`src/app/forms/FormElementsUnwrappedForm.ts:62-70`), with the
  item's required text declared as `@uielement('ngx-decaf-input', ...)` directly (not
  `ngx-decaf-crud-field`) so the input resolves the control itself.
- Add the third section to `form-elements.page.html` / `.ts` and locale keys to
  `src/assets/i18n/en.json` and `src/assets/i18n/pt.json`.
- Pin it in `form-elements.page.spec.ts`: the value typed in the row input reaches the form group
  and the required validation fires when it is empty. No seed data.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it.
