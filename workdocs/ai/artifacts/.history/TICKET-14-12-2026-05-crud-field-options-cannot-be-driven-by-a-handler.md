---
author: claude/opus-5.5
date: 2026-12-14
---

# TICKET-14-12-2026-05 - crud-field options cannot be driven by a handler

## Context

Found 2026-12-09, same consumer task as BUG-14-12-2026-02's original report: a screen whose select options load asynchronously could not be expressed as a pure crud-form model plus `NgxEventHandler`.

## What is missing

`ngx-decaf-crud-field` takes `options` as an Angular `input()`:

- `readonly options = input<InputOption[] | undefined>(undefined)` (`src/lib/components/crud-field/crud-field.component.ts`).

A model-route handler can only write `model()` signals. It cannot push an asynchronously loaded option list into a select rendered by a crud-form.

Other points:

- Decorator `options` are static.
- A function-valued `options` is only consumed on the checkbox-group seeding path (`src/lib/components/crud-field/crud-field.component.ts`, checkbox group seed from checked options). It is not resolved for selects.
- The inner selector directive already has `options` as `model()` (`options = model<(SelectOption | CheckboxOption)[] | undefined>()` in `DcfFormSelectorFieldDirective`, `src/lib/directives/form-selector-field/form-selector-field.directive.ts`). The crud-field does not forward a writable signal.

Also missing in the same area:

- `ICrudFormButtons` (`src/lib/shared/interfaces.ts`) offers only `submit`, and an optional `clear` that resets the form (`handleReset()` bound in the template, `src/lib/components/crud-form/crud-form.component.html`).
- There is no second action whose disabled state a handler controls.
- Below 576px, `.dcf-buttons-grid` uses `flex-direction: column-reverse` (`src/lib/components/crud-form/crud-form.component.scss`), so button order flips on mobile.

## What is blocked

Any screen whose select options load from data and reload, or that needs a second handler-driven action, cannot be a pure crud-form model plus `NgxEventHandler`. Consumer applications keep hand-written components in its place.

## Suggested starting point

- Make crud-field `options` a `model()`. This is backward compatible, as was done for other kit components.
- Or accept an async options resolver (`() => Promise<InputOption[]>`) that a handler can re-trigger.
- Consider an `extraActions` or `buttons.secondary` entry on `ICrudFormButtons` with a handler-controlled `disabled`.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**
