---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "role replaced by ariaLevel on the two scrum section titles"
---

# BUG-23-11-2026-12 — Scrum page section titles ignore `role="h2"` (headings render at level 1)

## What was being done

On 2026-11-23, while resolving BUG-23-11-2026-02 (the model routes `/models/math-model` and `/models/scrum-model` passed `role: 'h2'` to the card title, which ignores it), the hand-written page `/features/scrum` was checked for the same family of defect. It carries the same mistake in its template.

## Symptom and evidence

On `/features/scrum` the section titles ("Backlog" and "Sprint board") render with `aria-level="1"`, the same level as the page title, so the document outline is flat.

- `DcfCardTitleComponent` (`src/lib/components/card/card.component.ts` lines 96-140) has no `role` input. Its heading level input is `ariaLevel`, default `'1'` (line 123); the template always renders `role="heading"` with `[aria-level]="ariaLevel()"` (lines 100-101).
- `src/app/pages/scrum/scrum.page.html` lines 81 and 114 pass `role="h2"` to `ngx-decaf-card-title`. Angular has no matching input, so the text lands as a plain `role="h2"` attribute on the host element and the inner heading stays at level 1. `h2` is also not a valid ARIA role.

Reproduce: open `/features/scrum` on the dev server and inspect the `aria-level` attribute of the section `ngx-decaf-card-title` hosts (expect `2`, get `1`).

## Suggested fix / starting point

Replace both `role="h2"` with `ariaLevel="2"` in `src/app/pages/scrum/scrum.page.html`. Same fix as BUG-23-11-2026-02; `workdocs/ai/skills/decaf-angular-pages/SKILL.md` already documents that `role` must never be passed to the card title.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Verification (orchestrator, 2026-11-23): `npx ng test app --no-watch` run twice -> Test Files 337 passed (337); Tests 5036 passed | 1 skipped | 1 todo, both runs. The implementer ran it six more times (three sequential, one under a load average around 20), all green; with its probe active it saw zero orphan overlays at file start and zero focus hijacks. `NG0953` warnings per run are unchanged from the baseline.

Verification (orchestrator, 2026-11-23): `npx ng test app --no-watch` run twice -> Test Files 337 passed (337); Tests 5036 passed | 1 skipped | 1 todo, both runs; `npx tsc -p tsconfig.spec.json --noEmit` exit 0; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0; `npx ng build app --configuration development` exit 0.

In-app browser: `/features/scrum` headings report aria-level 1 (Scrum), 2 (Backlog), 2 (Sprint board); no element with `role="h1"` remains under src/app/pages (`grep -rnE 'role="h[1-6]"' src/app/pages` is empty).
