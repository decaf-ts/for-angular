---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-04"
resolution: "fixed"
resolution_note: "Added an optional ariaLive input to ngx-decaf-badge and set it to polite on the code editor model status badge. Counts and emitted code stay unannounced, as on the hand-written page."
---

# TICKET-23-11-2026-03 — No kit primitive that a handler can update announces its changes (live region)

## What was being done

On 2026-11-23, after reorganizing the code editor model route (`src/app/models/CodeEditorPageModel.ts`), the mandatory validation chain was run and the route was checked against the quality floor (text contrast in both palettes, keyboard focus) in the in-app browser. This gap was found during that check.

## What is missing

A kit primitive with an input the rendering engine can set that acts as a live region.

## What stands in its place

Nothing on the model route. The hand-written code editor page announces its syntax status through `<p aria-live="polite">` (`src/app/pages/code-editor/code-editor.page.html`, the syntax paragraph). `ngx-decaf-badge` renders its text with no live-region input (`src/lib/components/badge/badge.component.html`), so on `/models/code-editor-model` the status, the counts and the emitted code change silently for screen-reader users.

The kit does carry live regions, but only as fixed template attributes of components bound to one purpose each: for example `ngx-decaf-toast` and `ngx-decaf-spinner` (`role="status"`, `aria-live="polite"`), `ngx-decaf-empty-state` and `ngx-decaf-loading` (`role="status"`), `ngx-decaf-field-error` (`role="alert"`). No kit component has an input that turns it into a live region, and none of these is an inline text element for a status.

## What is blocked by its absence

Announcement parity between hand-written pages and model routes for any handler-driven status.

## Suggested starting point

Add an `ariaLive` input (or a `role="status"` treatment) to the badge, or to the text primitive asked in TICKET-23-11-2026-01; prove it with an a11y contract spec (rendered DOM: role or `aria-live` present when the input is set, absent otherwise); then set it on the status badge of `CodeEditorPageModel.ts`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
