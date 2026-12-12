---
author: claude/opus-5.5
session: e1398799-0596-495c-81a6-5f0d2ee245fc
date: 2026-12-11
resolved_by: "claude/sonnet-5.5"
resolved_session: "fad93cfa"
resolved_at: "2026-12-12"
resolution: "fixed"
resolution_note: "Fixed by earlier commits 55ccd7f0/157467b8 (date-picker errorId); gantt spec 66/66 green"
---

# Gantt rejection reason is not linked to the date field

## Found while

Running `npm run test:fast` (gate 4) for the `flexMode` input work. The failure reproduces with the
story changes stashed, so it predates that change.

## Symptom and evidence

`src/gantt/components/gantt/gantt.component.spec.ts` (test `shows the rejection reason next to the
field and emits the rejection output`, around line 780) fails with:

```
TypeError: Cannot read properties of null (reading 'getAttribute')
```

The test reads `const errorId = field.getAttribute('aria-describedby')` on the flatpickr visible
input and then resolves `#${errorId}`. Since the error-display alignment this returns `null`:
the input carries no `aria-describedby` at all, so the lookup becomes `#null`.

Root cause (verified at these lines):

- `fdedd630` removed the standalone error block (`@if (error() && !inCrudField) { <ngx-decaf-field-error ...> }`)
  from every form-element template, including `src/lib/components/form-elements/date-picker/date-picker.component.html:75-79`
  and `:137-141` (the two hint branches are all that remain). A standalone `ngx-decaf-date-picker`
  therefore renders no error element.
- `a9292c03` (BUG-11-12-2026-06, resolved) changed the ARIA reference to
  `[attr.aria-describedby]="error() && inCrudField ? name() + '-error' : null"` in
  `src/lib/components/form-elements/date-picker/date-picker.component.html:43` and `:105`, and the
  flatpickr sync does the same in `src/lib/components/form-elements/date-picker/date-picker.component.ts:297`
  (`const describedBy = this.error() && this.inCrudField ? ... : null`).
- The gantt detail fields are standalone (`src/gantt/components/gantt/gantt.component.html:272` and
  `:305`), and the gantt renders its own `<p role="alert">` whose id is
  `'gantt-' + dateError.field + '-' + resolvedInstanceId() + '-error'`
  (`src/gantt/components/gantt/gantt.component.html:324-331`). That id equals the old
  `<name>-error` reference (`name` is `'gantt-start-' + resolvedInstanceId()` at `:273`), so until
  BUG-06 the date-picker pointed `aria-describedby` at the gantt's own alert. The `inCrudField` guard
  cannot see that host-rendered element, so the link is now dropped for any standalone consumer that
  provides its own `-error` element.
- Consequences beyond the test: the alert is never associated with the input (screen readers do not
  announce it on focus) and `aria-invalid` has no referenced description.

## Suggested starting point

Owner decision on the standalone contract: either the date-picker (and the sibling form elements
touched by `fdedd630`) accept an explicit `errorId`/`describedBy` input that a host can point at its
own alert, or the guard stops assuming only a crud-field hosts an error element. Then update the
gantt detail fields to pass it. Do not "fix" this by re-adding the standalone error block inside the
date-picker: that would undo BUG-11-12-2026-06 and duplicate the gantt's message. The gantt waits for
the owner decision.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that
completes it.
