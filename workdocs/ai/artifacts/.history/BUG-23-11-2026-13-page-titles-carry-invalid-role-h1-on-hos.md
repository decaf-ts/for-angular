---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "invalid role attribute removed from eight page title hosts"
---

# BUG-23-11-2026-13 — Page titles carry an invalid `role="h1"` on the card-title host (heading nested in a heading)

## What was being done

On 2026-11-23, while resolving BUG-23-11-2026-12 (the scrum page section titles pass `role="h2"`), the page templates under `src/app/pages/` were searched for other `role="h*"` attributes passed to `ngx-decaf-card-title`. Every page title carries the same kind of attribute.

## Symptom and evidence

`role="h1"` sits on the `<ngx-decaf-card-title>` element of the page title, line 7 of each template below:

- `src/app/pages/gantt/gantt.page.html`
- `src/app/pages/kanban/kanban.page.html`
- `src/app/pages/math/math.page.html`
- `src/app/pages/calendar/calendar.page.html`
- `src/app/pages/code-editor/code-editor.page.html`
- `src/app/pages/barcode/barcode.page.html`
- `src/app/pages/chat/chat.page.html`
- `src/app/pages/scrum/scrum.page.html`

`DcfCardTitleComponent` (`src/lib/components/card/card.component.ts` lines 96-140) has no `role` input, so Angular has no binding to apply and the text becomes a static attribute on the custom element itself. Two defects follow:

1. `h1` is not a valid ARIA role (the valid value is `heading` plus `aria-level`), so the host element exposes an unknown role to assistive technology.
2. The component renders its own `<div role="heading" aria-level="1">` inside (template lines 100-101), so each page title is a level-1 heading nested inside a second heading-like element.

The visual result is unchanged; the defect is in the accessibility tree. The charts page (`src/app/pages/charts/charts.page.html` line 7) had the same attribute and is handled with its own change.

Reproduce: open any of the eight pages on the dev server and inspect the first `ngx-decaf-card-title` element: `role="h1"` is set on the host while its child carries `role="heading"` and `aria-level="1"`.

## Suggested fix / starting point

Remove the `role="h1"` attribute from the eight templates. The component already renders a level-1 heading through its `ariaLevel` input (default `'1'`), so nothing replaces it. `workdocs/ai/skills/decaf-angular-pages/SKILL.md` already states that `role` must never be passed to the card title.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (implementer agent, 2026-11-23): the eight page templates (gantt, kanban, math, calendar, code-editor, barcode, chat, scrum) no longer pass `role="h1"` to the card title host; the component already renders a level-1 heading. The charts page template (uncommitted new page) had the same attribute removed.

Verification (orchestrator, 2026-11-23): `npx ng test app --no-watch` run twice -> Test Files 337 passed (337); Tests 5036 passed | 1 skipped | 1 todo, both runs; `npx tsc -p tsconfig.spec.json --noEmit` exit 0; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0; `npx ng build app --configuration development` exit 0.

In-app browser: `/features/scrum` shows exactly one level-1 heading and zero `role="h1"` hosts; `grep -rnE 'role="h[1-6]"' src/app/pages --include=*.html` returns nothing.
