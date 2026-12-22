---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# TICKET-22-12-2026-08: remove the clear button from typed inputs

Reported by the owner on 2026-12-22: an x button appears on every field. It makes no sense in a field where the user types and erases with the keyboard.

## What happens today

- `input-field.component.html:76` and `text-area.component.html:72` show the button on every optional field with a value: `(clearInput() || (!required() && value())) && value() && !disabled() && !readonly()`. No caller asks for it.
- `password-field.component.html:67` shows it only with `clearInput`.
- Measured on the running app: the optional text area of `/features/steps-form` and `/demos/noOperation`, and two optional inputs of `/builders/model`, have it. Required fields do not.

Master (`_outros/for-angular`, `eb5ed532`) has no such button. In `src/lib/components/crud-field/crud-field.component.html` the textarea (71-93) and the input of every other type (326-349) have none, and there is no `clearInput`. Only the select has a clear button (296-314).

## Owner decision

- Remove from: `input-field` (text, number, e-mail, tel, url), `text-area`, `password-field`.
- Keep in: `date-picker`, `time-picker` (browser date and time pickers are unreliable), `select`, `searchbar`, `cron-selector-field`.

## Starting point

The three templates above. Note that `ngx-decaf-crud-field` has no date branch: a model date field renders `ngx-decaf-input` with `type="date"`, a browser picker. The plan is in `workdocs/ai/tasks/TICKET-22-12-2026-08-remove-the-clear-button-from-typed-inputs/`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
