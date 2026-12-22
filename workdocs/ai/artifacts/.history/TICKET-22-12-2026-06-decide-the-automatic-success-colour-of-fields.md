---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# TICKET-22-12-2026-06: decide the automatic success colour of fields

Found on 2026-12-22 while planning `BUG-22-12-2026-12`. The green border in the owner's screenshot comes from here.

## What happens today

A field that the user changed and left, and that is valid, turns green and stays green, also while it has focus:

- `src/lib/directives/form-field/form-field.directive.ts:565-566` sets `success` when the control is valid and not pristine.
- `src/lib/directives/form-field/config.ts:47` paints it. Text inputs and the `ion-select` branch do the same.
- In `pdm/harness` the colour is the harness success token `#4ade80`, the exact pixel of the screenshot. Its
  `src/frontend/src/global.scss` paints the state on purpose and a test guards it (`select-state-focus-css.test.ts`).

Reproduced twice on `/settings/workspace`: gray border when opened, gray after picking "Hidden", green after Tab, green
when opened again.

So the green is not inherited by mistake. It is a feature, described in the field READMEs, and the styling skill says the
success state keeps its own focus border. Master (`_outros/for-angular`) has no automatic success state in its form-field
directive or crud-field.

## Owner decision needed

- **A. Keep it.** No change.
- **B. Focus colour while focused, green only at rest.** Small change in `config.ts`, plus the rule in the harness.
- **C. No automatic green; only when the caller sets `[success]` (recommended).** Matches master. A valid preference such as
  "Hidden" is not news to the user, and the error state still says what is wrong. It changes every field of every consumer,
  so specs, READMEs and the harness test change with it.

Nothing is blocked, but the owner keeps seeing the green border until this is decided.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
