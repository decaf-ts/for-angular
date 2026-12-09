---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "role replaced by ariaLevel in MathPageModel and ScrumPageModel"
---

# BUG-23-11-2026-02 — Math and Scrum model routes pass `role` to the card title, which ignores it (headings render at level 1)

## What was being done

On 2026-11-23 the model route `/models/code-editor-model` (file `src/app/models/CodeEditorPageModel.ts`, handler `src/app/handlers/CodeEditorHandler.ts`) was reorganized to mirror the hand-written page `/features/code-editor` (`src/app/pages/code-editor/`). Both routes were compared in the in-app browser of the dev server, and their DOM and matched CSS rules were inspected. This defect was found on the sibling model routes `/models/math-model` and `/models/scrum-model` during that work.

## Symptom and evidence

On `/models/math-model` and `/models/scrum-model` every section title renders with `aria-level="1"`, the same level as the page title, so the document outline is flat (section titles such as "Examples", "LaTeX", "Result", "Backlog" and "Sprint board" are not nested under the page title).

- `DcfCardTitleComponent` (`src/lib/components/card/card.component.ts` lines 111-140) has no `role` input. Its heading level input is `ariaLevel`, default `'1'`; the template always renders `role="heading"` with `[aria-level]="ariaLevel()"`.
- `src/app/models/MathPageModel.ts` lines 53, 103 and 121 and `src/app/models/ScrumPageModel.ts` lines 158 and 191 declare `role: 'h2'` on `ngx-decaf-card-title` elements; the prop is silently dropped.
- Browser check on both routes: each rendered `ngx-decaf-card-title` has `aria-level="1"`.
- `src/app/models/CodeEditorPageModel.ts` had the same prop and now passes `ariaLevel: '2'` (section titles) and `ariaLevel: '3'` (count labels).

Reproduce: open `/models/math-model` and `/models/scrum-model` on the dev server and inspect the `aria-level` attribute of each rendered `ngx-decaf-card-title`.

## Suggested fix / starting point

Replace `role: 'h2'` with `ariaLevel: '2'` in both models. Consider making the kit fail loudly on unknown props, or accepting `role` as a deprecated alias, so a dropped prop does not pass silently again.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Verification (orchestrator, 2026-11-23)

Fix: `role: 'h2'` replaced by `ariaLevel: '2'` in src/app/models/MathPageModel.ts (three titles) and src/app/models/ScrumPageModel.ts (two titles).

- `npx ng build app --configuration development`: exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit`: exit 0.
- `npx ng test app --no-watch` with the handler, code editor, card and layout spec globs: `Test Files 11 passed (11)`, `Tests 131 passed (131)`.
- In-app browser: `/models/math-model` headings report `aria-level` 1 (Math), 2 (Examples), 2 (LaTeX), 2 (Result); `/models/scrum-model` 1 (Scrum), 2 (Backlog), 2 (Sprint board).
