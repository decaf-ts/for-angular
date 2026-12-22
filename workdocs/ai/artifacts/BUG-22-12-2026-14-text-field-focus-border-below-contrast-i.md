---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# BUG-22-12-2026-14: the focus border of text fields fails 3:1 in the error and success states

## Found while

Planning `TICKET-22-12-2026-02`, with the text input of `/features/form-elements` as the reference. Not part of that task.

## Symptom and evidence

When a field in error or success gets the focus, its border fades instead of getting stronger. Measured on the live page,
the lower of inside and outside the field; WCAG 2.2 SC 1.4.11 asks for 3:1:

| State | Light, rest | Light, focus | Dark, rest | Dark, focus |
| --- | --- | --- | --- | --- |
| Error | 4.83 | **2.02** | 3.42 | **1.03** |
| Success | **2.33** | **1.49** | 7.07 | **1.37** |

The classes are `focus:border-error-300 dark:focus:border-error-800` and the `success` pair in
`src/lib/directives/form-field/config.ts:46,48`. Code search finds `focus:border-error-300` or its `focus-within:` form also
in `input-field.component.ts:160`, `pin/theme.ts:152`, `multi-select/theme.ts:111` and `multi-input/theme.ts:91`; those were
not measured. What is left as an indicator is a 3px ring at 20% opacity.

Reproduce, with the owner's server up on 8110: `node workdocs/ai/tasks/TICKET-22-12-2026-02-native-and-ion-selects-outside-the-field/evidence/repro.cjs ion`, lines
marked `(reference)`.

## Suggested fix / starting point

Keep the resting border colour on focus: error `focus:border-error-500 dark:focus:border-error-400`. Success needs a darker
step in light (`--dcf-color-success-shade` measured 3.36:1 on white). `decaf-angular-styling`, "Text-field focus pattern",
says today that these states keep their focus borders untouched, so change the skill and the pinned specs together. See also
`TICKET-22-12-2026-06`: it may remove the automatic success state.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
