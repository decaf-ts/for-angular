---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# BUG-22-12-2026-12: the harness fades the select chevron in dark

## Found while

Owner report on 2026-12-22, with a screenshot of a select ("Icons" / "Hidden") in the dark palette: "it seems to be
inheriting colors it should not", with a hint to look in `pdm/harness`. Bases: this repository `ccd2fb9f`; `pdm/harness`
working tree over `30a90baa`, branch `refactoring`.

## Where it is

The harness page `/settings/workspace`, field "Collapsed sidebar"
(`src/frontend/src/app/models/WorkspacePreferencesSettings.ts`). It is **not** an `ion-select`: the page has none. It is
`ngx-decaf-select` in its default mode, a `role="combobox"` trigger with its own panel. No Ionic colour reaches it.

## Symptom and evidence

In dark, the chevron is painted with 16% opacity: 1.53:1 against the field (WCAG 2.2 SC 1.4.11 asks 3:1). All 20 harness
palettes fail in dark, from 1.14:1 to 1.55:1; none fails in light. The library demo gives 15.14:1 for the same element.

- The library paints dark icons and focus outlines with `primary-tint`, an opaque light colour (`#f0eaff`,
  `src/assets/theme/variables.scss:22`). The chevron is `src/lib/components/form-elements/select/theme.ts:108`.
- The harness maps that variable to its soft fill: `src/ui/harness/styles/variables.css:131,327,586` read
  `--dcf-harness-color-primary-tint`, which is the primary at 16% (`src/ui/harness/styles/tokens.css:866`, and
  `src/ui/harness/theme/theme-palette.service.ts:99` for the other palettes).

The select is only where it was seen. The library themes hold 15 `dark:text-primary-tint` and 25
`dark:focus-visible:outline-primary-tint`, so clear buttons and keyboard focus outlines read the same faded value.

Owner of the fix: `pdm/harness`. Change in this library: none.

The other colours of the screenshot are in the verdict table of the task's `REPORT.md`. The green border is **not** this
bug: it is the library's success state, waiting for an owner decision in `TICKET-22-12-2026-06`.

How to reproduce: `workdocs/ai/tasks/BUG-22-12-2026-12-harness-primary-tint-fades-the-select-chevron/evidence/REPRO.md`.

## Suggested fix / starting point

In dark, give the two library variables the opaque harness primary, in `src/frontend/src/global.scss` of `pdm/harness`.
Decision, rejected options and prompts: `workdocs/ai/tasks/BUG-22-12-2026-12-harness-primary-tint-fades-the-select-chevron/`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
