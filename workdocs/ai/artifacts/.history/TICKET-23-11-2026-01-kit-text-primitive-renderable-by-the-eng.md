---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-05"
resolution: "wontfix"
resolution_note: "Owner decision: cosmetic parity for a test/demo app, not worth a new library primitive."
---

# TICKET-23-11-2026-01 — Kit lacks a text primitive the rendering engine can feed (body text and small labels)

## What was being done

On 2026-11-23 the model route `/models/code-editor-model` (file `src/app/models/CodeEditorPageModel.ts`, handler `src/app/handlers/CodeEditorHandler.ts`) was reorganized to mirror the hand-written page `/features/code-editor` (`src/app/pages/code-editor/`). Both routes were compared in the in-app browser of the dev server, and their DOM and matched CSS rules were inspected. This gap was found during that comparison.

## What is missing

A kit primitive that renders body text or a small label from an input the rendering engine can set.

## What stands in its place

- `ngx-decaf-card-meta`, `ngx-decaf-card-subtitle` and `ngx-decaf-card-description` (`src/lib/components/card/card.component.ts` lines 45-85 and 148-163) only accept `className` and render projected content, which the rendering engine cannot supply for a model route.
- Model routes fake a small label with `ngx-decaf-card-title` plus `!important` utility overrides (`LABEL_CLASS` in `src/app/models/CodeEditorPageModel.ts`: `text-theme-xs! font-normal! text-gray-500! ...`).
- A paragraph cannot be rendered at all: the intro text of `/features/code-editor` (translation key `codeEditorPage.intro`) has no counterpart on `/models/code-editor-model`.
- **Rejected alternative:** `ngx-decaf-label` (`src/lib/components/form-elements/label/label.component.ts`, template `label.component.html`) is `@Dynamic()`, takes a translated `label` and a `className`, but it renders a `<label [attr.for]>` with an optional required mark, i.e. a form-field label, so it is not a body-text or section-label primitive (a label without a control is the wrong semantics for a paragraph).

## What is blocked by its absence

Text parity between hand-written pages and model routes; every model route that needs a label repeats the override string.

## Suggested starting point

Add a `content` input (with `translatable`) to the text companions, or add a dedicated text primitive registered with `@Dynamic()`; update the card README, the card component spec (theme contract through the rendered DOM) and the card story in the same change; then replace `LABEL_CLASS` with it.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
