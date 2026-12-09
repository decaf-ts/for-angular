---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-02"
resolution: "wontfix"
resolution_note: "Owner decision: keep the clear button behavior as is."
---

# TICKET-23-11-2026-05 — Form fields: no way to hide the clear button without marking the field required, and the clear button emits no change event

## What was being done

On 2026-11-23 the upstream `/charts` demo page was ported to `src/app/pages/charts/` (route `/features/charts`) and the orchestrator verified it in the in-app browser at 1280px, in dark mode and at 390px. This gap was found there.

## What is missing

An explicit switch to hide the clear button, and a change notification when it is used.

## What stands in its place

- `showClear()` in `src/lib/components/form-elements/select/select.component.ts` (lines 239-247) renders the clear button whenever `clearInput()` is true or the field is not required, and the input does the same in `src/lib/components/form-elements/input-field/input-field.component.html` (lines 63-68). The only way to hide it is `required`, which also shows the required asterisk and sets `aria-required`.
- `handleClearValue` in `src/lib/directives/form-field/form-field.directive.ts` (lines 401-409) writes `this.value.set(undefined)` and resets the form control; it emits neither `inputEvent` nor `changeEvent`, so a page bound to those events keeps stale data.
- On the charts page, still being edited when this was written, the table cells are marked `[required]="true"` only to suppress the clear button (no visible effect there because the labels are `sr-only`), and so are the two labelled selects (`src/app/pages/charts/charts.page.html`).

## What is blocked by its absence

Demo toolbars and editable grids that want no clear button without a false "required" cue; pages that cannot react to a cleared field unless they bind the `value` model.

## Suggested starting point

Add an `allowClear` input that defaults to today's behavior, make the clear handler emit `changeEvent`, update the form-field README and specs; then drop the `[required]` workaround from `src/app/pages/charts/charts.page.html`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
