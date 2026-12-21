---
author: claude/haiku-5.5
session: unknown (subagent; caller did not pass a session id)
date: 2026-12-21
---

# BUG-21-12-2026-05 - library i18n catalogs lack errors.type

## Context

Found 2026-12-21 while filing follow-ups on branch `DECAF-26_control-size-tokens`. Task: file bugs and tickets only, no code change.

## Symptom

A type validation error shows the raw translation key in consumer apps, because the library catalogs have no `errors.type` entry. The demo app only has it in its own catalogs.

## Evidence

- `src/lib/i18n/data/en.json:107` opens the `errors` block. Its keys are `required` ... `enum`, with no `type` key. Checked by parsing the file: `errors.type` is `undefined`.
- `src/lib/i18n/data/pt.json:107` has the same gap: `errors.type` is `undefined`.
- `src/assets/i18n/en.json:284` has `"type": "This value has an invalid type."`. `src/assets/i18n/pt.json` has the pt equivalent. This is the app-level catalog, which the component-key rule says must not hold component keys.

## Reproduce

1. In a consumer app that uses only the library catalogs (no app-level `errors.type`), trigger a type validation error on a form field.
2. Observe the raw key text instead of a message.

Not traced in this pass: the exact call site that builds the `errors.type` key. Start from the validator message lookup in the form/validation code.

## Suggested fix

Add `"type"` to `errors` in `src/lib/i18n/data/en.json` and `pt.json`, with the same wording as the assets catalogs. Consider a catalog spec that compares the library `errors` keys against the validation keys.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
