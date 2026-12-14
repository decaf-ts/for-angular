---
author: claude/glm-5.3-flash
date: 2026-12-14
---

# TICKET-14-12-2026-08 - model-driven date field cannot be seeded with a value

## Context

Found 2026-12-12 while a consumer application piloted a migration of a review modal body to a model-driven crud-form. Its correction fields (`type: date`, `yyyy-MM-dd` strings) must open pre-filled with stored times. Every other field type seeds correctly from the model constructor (`new Model({ field: value })` -> definition `props.value` -> `NgxFormService.fromProps`), so the same path was tried for dates.

## What is broken

`NgxFormService.fromProps` (`src/lib/services/NgxFormService/NgxFormService.ts`, the `props.type === HTML5InputTypes.DATE` branch) calls `parseDate(props.format, props.value)` on any seeded value:

- Without a `format` prop, `parseDate(undefined, 'yyyy-MM-dd')` throws `Cannot read properties of undefined (reading 'match')` inside control creation. The error is swallowed by the nested renderer, and the whole crud-form renders empty (no fields, only the button bar).
- With an explicit `format` prop (`yyyy-MM-dd`, `YYYY-MM-DD` or `DATE`), control creation survives but the displayed input value is wrong or empty (`2026-12-07` displayed as `2026-12-06` with `yyyy-MM-dd`; empty with `DATE`/`YYYY-MM-DD` on a UTC-3 machine). Verified by unit probe and in the browser.

## Consumer-side workaround standing in place

Seed the values by patching the form group after render instead of the model constructor: an `@uionrender` handler waits for the control and calls `fg.patchValue({ ... })`. `patchValue` bypasses `fromProps` date parsing and displays verbatim. Consumers already use this path elsewhere.

## What is blocked

Any model-driven form that wants pre-filled date fields from the model instance. Until fixed, a handler render hook is mandatory for date seeding; a constructor-seeded date value silently kills the render.
