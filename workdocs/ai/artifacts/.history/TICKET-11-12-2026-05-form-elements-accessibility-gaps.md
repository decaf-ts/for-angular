---
author: claude/orchestrator
session: orchestrator-form-elements-a11y-check-2026-12-11
date: 2026-12-11
---

# TICKET-11-12-2026-05: Form elements accessibility gaps found in the form-elements page audit

## Found while

Accessibility check of the form-elements work, on the `/features/form-elements` route of the
local dev server, in the light and dark palettes (`dcf-palette-dark` on the `html` element).
The check was read-only: no code was changed. These gaps predate that work and are deferred;
they are not regressions of it.

## What passed

- Text contrast of at least 4.5:1 for labels, input text, helper, error, multi-select chips,
  options and search box, in both palettes.
- Error and focus borders at least 3:1.
- Chip remove hit area 42x36 through the `dcf-touch-target-hit` pseudo element.
- Escape closes the multi select and returns focus to the trigger. Moving focus outside closes it.
- Range fill matches `aria-valuenow` on load.

## What is missing

1. **Multi select listbox lacks `aria-multiselectable="true"`.** The element with `role="listbox"`
   in `src/lib/components/form-elements/multi-select/multi-select.component.html` does not expose
   the attribute. WCAG 4.1.2.
2. **Chip remove buttons share one accessible name, "Remove option".** The name comes from the
   translation key `component.multi_select.remove_option`. Each name must include its option text
   so every button is unique. Same file. WCAG 2.4.6 and 4.1.2.
3. **Helper and hint text is not referenced by `aria-describedby`.** For the multi select, only the
   error id is referenced, and only while in error. The text input already does this: its helper
   `<p>` has id `<name>-helper`, and `describedBy` in
   `src/lib/components/form-elements/input-field/input-field.component.ts` appends it last. In the
   wrapped case, `src/lib/components/crud-field/crud-field.component.html` passes it through
   `ariaDescribedBy`. Repeat the same for multi-select, select, text-area, password-field, checkbox,
   radio, date-picker, time-picker, file-input and multi-input. WCAG 1.3.1 and 3.3.2.
4. **Range hint text is not referenced by `aria-describedby`** of the range input in
   `src/lib/components/form-elements/range/range.component.html`. Same criteria as item 3.
5. **Duplicate ids.** Error and helper ids derive from `name()` (`<name>-error`, `<name>-helper`).
   Two forms on one page with equal field names therefore produce duplicate ids, and
   `aria-describedby` resolves to the first match. Observed on the form-elements page: `text-error`,
   `text-helper`, `number-error`, `number-helper`, `email-error` and `email-helper` each exist twice,
   once in the wrapped section and once in the unwrapped section. Every form element and the
   crud-field is affected. Needs an id scheme unique per field instance, for example based on
   `inputId()`. WCAG 1.3.1 and 4.1.2.

## Suggested fix and order

Start with item 5 (id scheme), because items 3 and 4 depend on unique ids. Then do items 3 and 4
on top of it. Finish with items 1 and 2, which are independent of the id scheme.

Starting points: the `describedBy` computation in `input-field.component.ts`, the
`ariaDescribedBy` pass-through in `crud-field.component.html`, and the id derivation from `name()`
used by the error and helper elements in each form element component.

## Verification

Rerun the same browser check on `/features/form-elements` in light and dark palettes. Confirm:

- no duplicate ids on the page;
- every `aria-describedby` id exists exactly once;
- the multi select listbox exposes `aria-multiselectable`;
- chip remove buttons have unique accessible names.

Each form element's README and its spec should assert the described-by ids.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

STATUS: OPEN
