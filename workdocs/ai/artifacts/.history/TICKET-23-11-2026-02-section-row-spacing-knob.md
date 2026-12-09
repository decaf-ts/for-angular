---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-05"
resolution: "wontfix"
resolution_note: "Owner decision: cosmetic spacing parity is not worth it in a demo repository. No code change."
---

# TICKET-23-11-2026-02 — Section/layout has no row-spacing knob near the 8-12px the hand-written pages use, and no row-alignment knob either

## What was being done

On 2026-11-23 the model route `/models/code-editor-model` (file `src/app/models/CodeEditorPageModel.ts`, handler `src/app/handlers/CodeEditorHandler.ts`) was reorganized to mirror the hand-written page `/features/code-editor` (`src/app/pages/code-editor/`). Both routes were compared in the in-app browser of the dev server, and their DOM and matched CSS rules were inspected. This gap was found during that work.

## What is missing

A row-spacing control on `ngx-decaf-section` / `ngx-decaf-layout`. The `gap` presets also drive the vertical rhythm: `small` gives 28px between rows (`src/lib/components/layout/layout.component.scss` lines 64-74, `margin-bottom: 1.75rem` on sequenced small grids), `medium` gives 24px, and `collapse` gives 0px while also removing the column gutters (`src/assets/theme/utils/grid.scss`, collapse block). No preset sits near the 8-12px spacing of the hand-written pages.

A row-alignment control as well. The `centered` switch of `ngx-decaf-section` only centers a cell in the whole row (`sectionTheme.centered`, `src/lib/components/section/theme.ts`) or leaves it stretched, so nothing aligns the cells of one row on a shared bottom edge.

## What stands in its place

`src/app/models/CodeEditorPageModel.ts` overrides the row margins from the section `className` with arbitrary variants (`ROW_CLASS`: `[&_ngx-decaf-grid+ngx-decaf-grid]:mt-2! [&_ngx-decaf-grid]:mb-0! [&_ngx-decaf-grid]:items-end!`), which couples the caller to the internal row element of the layout. The sibling model routes keep the 28px rhythm, so model routes do not share one rhythm.

`ROW_CLASS` now also forces the bottom alignment of the layout rows. Without it, a button placed beside a labelled select sits above the select trigger, because the cell is centered in the whole row (label plus trigger). Measured on 2026-11-23: the trigger is 44px tall under a 20px label and the button is 34px; with row centering the button center was 11px above the trigger center, and with bottom alignment both bottoms share the same edge, like the hand-written page toolbar.

## What is blocked by its absence

Removing that override; a compact layout and a bottom-aligned row without reaching into layout internals.

## Suggested starting point

Add a row-gap input (or a dense preset) to the section with its `theme.ts` slot, a theme-contract spec and a story, and a row-alignment input next to it with the same coverage; then drop `ROW_CLASS` from the code editor model and migrate the other model routes if wanted.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
