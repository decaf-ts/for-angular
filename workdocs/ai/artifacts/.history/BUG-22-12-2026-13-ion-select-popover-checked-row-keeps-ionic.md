---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# BUG-22-12-2026-13: the ion-select popover keeps Ionic colours on the checked row

## Found while

Planning `BUG-22-12-2026-12`, by reading the matched rules of the `[native]="false"` branch of `ngx-decaf-select` on
`http://localhost:8110/features/form-elements`. Not part of that fix, and not what the owner's screenshot shows.

## Symptom and evidence

1. **The checked radio is hard to see in dark.** It is `rgb(91, 46, 204)` on `rgb(21, 26, 52)`: 2.20:1, below the 3:1 of
   WCAG 2.2 SC 1.4.11. Light is 6.53:1. The library sets it: `ion-popover.dcf-select-popover ion-radio` in
   `src/assets/theme/overrides/ionic.scss` uses `--color-checked: var(--dcf-color-primary)` and the dark block does not
   change it.
2. **Ionic paints the background of the checked row.** The library asks for `--background: transparent`, but Ionic's own
   `.item-radio-checked.sc-ion-select-popover-md` is more specific and wins with the primary at 8%. In light it also wins
   `--background-focused`, so the focused checked row is primary at 20% while the other rows are gray.

The rest of the popover (panel background, border, text) resolves to the library tokens in both palettes.

Reproduce: `node workdocs/ai/tasks/BUG-22-12-2026-12-harness-primary-tint-fades-the-select-chevron/evidence/ion-select-popover.cjs` from the repository root, with the
owner's server already up on 8110. It switches the first select to the `ion-select` branch through the Angular debug API.

## Suggested fix / starting point

In `ionic.scss`: a lighter step of the primary for `--color-checked` in the dark block, and a
`ion-item.item-radio-checked` rule that sets the row background and its focus colour on purpose. The custom panel of the
same component (`optionSelected` in the select `theme.ts`) is the look to match.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
