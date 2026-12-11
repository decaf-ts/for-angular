---
author: claude/sonnet-5.5
session: d4ee6d61-ec4b-4742-9691-eb94796fb4c6
date: 2026-12-11
resolved_by: "claude/glm-5.3-flash"
resolved_at: "2026-12-11"
resolution: "fixed"
resolution_note: "aria-describedby now carries the <name>-error id only when the error element exists (crud-field host or self-rendering component). Scoped specs 376/376 green; tsc app+spec clean."
---

# BUG-11-12-2026-06: standalone field in error points `aria-describedby` at an id nothing renders

## Found while

Updating specs and stories for fdedd630 (form-element error display).

## Evidence

- Outside `ngx-decaf-crud-field`, input-field, text-area, checkbox, radio, password-field, date-picker, time-picker and multi-input render no error element when `error()` is true.
- They still set `aria-describedby="<name>-error"`: `src/lib/components/form-elements/input-field/input-field.component.ts:78`, `text-area.component.html:95`, `password-field.component.html:52`, `checkbox.component.html:44` (same pattern in the others).
- The only `<name>-error` element for them is in `src/lib/components/crud-field/crud-field.component.html` (`@if (error())`).
- Effect: dangling ARIA reference, and `aria-invalid` with no error text (WCAG 3.3.1) for standalone use. Inside a crud field the reference resolves.

## Suggested starting point

Owner to confirm the standalone contract. Minimum fix: add the `-error` id only when `inCrudField` is true.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
