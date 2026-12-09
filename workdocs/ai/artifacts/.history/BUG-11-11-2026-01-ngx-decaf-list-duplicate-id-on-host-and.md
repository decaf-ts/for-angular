---
author: claude/sonnet-5.5
session: session_01RD8YPpkSjr4pVAqCkPxvj2
date: 2026-11-11
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "inner uid id dropped from the list; same binding removed from section and layout"
---

# BUG — ngx-decaf-list renders a duplicate `id` on the host and the inner `ion-list`

## Context

- **Found during:** browser review of spec `a11y-svg-port` on 2026-11-11 (accessibility review of rendered DOM).
- **Scope:** not part of that spec. The spec covers only ids repeated per row by `list-item`. This bug is in the list container and was not caused by the spec's changes (`list.component.html` was not touched by it).
- **Commit / branch:** working tree on `main` at the time of the review.

## Symptom

A rendered `ngx-decaf-list` produces the same `id` attribute on two elements:

1. the `ngx-decaf-list` host element, and
2. the nested `ion-list` element.

Both take the value of the component's `uid()`. The observed values look like numeric ids (for example `06528141`, `41769674`). A document containing two elements with the same `id` fails axe `duplicate-id` (WCAG 4.1.1 Parsing).

## Evidence

- Likely source: [list.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/list/list.component.html#L50) — the `ion-list` element binds `[id]="uid()"` (around line 50).
- The host element carries the same `uid()` value. Confirm the host binding in [list.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/list/list.component.ts) before fixing.
- Observed in the demo app category list page and in the list stories in Storybook.

## Reproduce

1. Start the demo app and open the category list page.
2. In the browser console, run:

   ```js
   const seen = {};
   document.querySelectorAll('[id]').forEach(el => {
     (seen[el.id] ??= []).push(el.tagName + ' ' + el.className);
   });
   Object.entries(seen).filter(([, v]) => v.length > 1);
   ```

3. Expected: no id appears twice. Actual: at least one `uid()` value is listed for both `ngx-decaf-list` and `ion-list`.

The same check on the list stories in Storybook reproduces the duplicate.

## Suggested fix (starting point, not a decision)

Give the inner `ion-list` a derived id (for example `${uid()}-list`), or drop the `id` from the inner `ion-list` if nothing references it. Check first whether any selector, test id or spec relies on the inner id before removing it.

## Sensitive data

None. Ids are generated values with no user or client data.

---

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.

## Same family, fixed in the same change (orchestrator, 2026-11-23): while verifying in the browser, every model route still rendered the uid twice through two more components that bound the uid as the id of an inner element while the host already carries it: `ngx-decaf-section` and `ngx-decaf-layout`, both with an inner `<section [id]=uid>`. The inner bindings were removed from src/lib/components/section/section.component.html and src/lib/components/layout/layout.component.html, both READMEs got the gotcha, layout spec C19 now asserts the uid on the host only, and the section spec asserts the same.

## Verification (orchestrator, 2026-11-23): `npx ng test app --no-watch` ->  Test Files 337 passed (337); Tests 5034 passed | 1 skipped | 1 todo (5036); `npx tsc -p tsconfig.spec.json --noEmit` exit 0; `npx ng build app --configuration development` exit 0 (dev server clean). In-app browser, whole document: zero duplicate ids and zero dangling `label[for]` on /features/charts, /models/code-editor-model, /models/scrum-model, /models/math-model, /demos/categories and /features/scrum. An earlier full run failed once on the unrelated flaky focus test tab.component.spec.ts (BUG-23-11-2026-07, still open); it passes 3 of 3 alone.
