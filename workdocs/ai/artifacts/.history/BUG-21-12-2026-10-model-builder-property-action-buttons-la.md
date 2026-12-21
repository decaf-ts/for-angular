---
author: claude/deepseek-v4.1-flash
session: unknown
date: 2026-12-21
---

# BUG-21-12-2026-10 - model-builder property action buttons lack accessible names

## Found while

Resolving `TICKET-21-12-2026-03` (raw buttons not covered by the library controls rule) on
branch `DECAF-26_control-size-tokens`, 2026-12-21. Found by inspecting the rendered
`/builders/model` page and `src/lib/components/builders/model/model-builder.component.html`.

## Symptom and evidence

The three per-property action buttons — move up, move down and remove — are icon-only
`ngx-decaf-button` instances with no `ariaLabel` input and `aria-hidden="true"` on their
icons:

- `src/lib/components/builders/model/model-builder.component.html:289-300` — move up
  (`ti-arrow-up`), no `ariaLabel`.
- `src/lib/components/builders/model/model-builder.component.html:301-312` — move down
  (`ti-arrow-down`), no `ariaLabel`.
- `src/lib/components/builders/model/model-builder.component.html:313-324` — remove
  (`ti-x`, danger), no `ariaLabel`.

The rendered DOM exposes three unnamed `<button>` elements per property row (for example the
Playwright accessibility snapshot of `/builders/model` after clicking "Add Property" lists
`button [disabled]` with no accessible name). They also repeat the same bare action on every
row, which the accessibility contract in
`workdocs/ai/skills/decaf-angular-component/SKILL.md` ("Repeated rows" and "Accessible name")
forbids.

## Suggested fix

Add a translated `ariaLabel` to each action naming the row's property, following the reorder
handle at `src/lib/components/builders/model/model-builder.component.html:279-284` (translated
action + property name or the `unnamed` fallback), with new locale keys in
`src/lib/i18n/data/en.json` and `src/lib/i18n/data/pt.json` if the catalog lacks move up/down
and remove labels. Guard the accessible name with a spec assertion near the C20/C22 checks in
`model-builder.component.spec.ts`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the
same change that completes it; in a team-mode session the orchestrator's closing commit does
it, after the reviewer approves.
