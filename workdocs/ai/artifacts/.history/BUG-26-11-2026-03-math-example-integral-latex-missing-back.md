---
author: claude-code/claude-sonnet-5-5
session: 74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3
date: 2026-11-26
resolved_by: "claude-code/claude-sonnet-5-5"
resolved_session: "74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3"
resolved_at: "2026-11-26"
resolution: "fixed"
resolution_note: "backslash escaped in math.page.ts"
---

# BUG: math example integral is written without a backslash before `dx`

## Context

- **Found during:** browser check of the math demo routes on 2026-11-26. Not part of a spec-linked task.
- **Routes:** `/features/math` and `/models/math-model`.
- **Unrelated work in tree:** the uncommitted lazy-import changes do not touch `src/app/pages/math/math.page.ts`, so they are not the cause.

## Symptom

- The LaTeX of the integral example loses the `\,` thin-space command, so the spacing before `dx` is wrong.
- `/features/math` evaluates the example to `(1/3, d * x)`.
- `/models/math-model` evaluates the same example to `0.3333333333333333`.

## Evidence

- Source: `src/app/pages/math/math.page.ts:35` contains `'\\int_0^1 x^{2} \, dx'`. In a TypeScript string literal `\,` is not an escape, so the backslash is dropped and the value becomes `\int_0^1 x^{2} , dx`. The `\,` command is lost.
- The two routes show different results for the same example, so each route likely handles the literal differently. Not yet traced.
- Browser observation, 2026-11-26.

## Expected

- Both routes show the integral with correct spacing and evaluate it to `0.3333333333333333`.

## Suggested starting point

- Open `src/app/pages/math/math.page.ts:35`. Write the example with a doubled backslash (`\\,`) or a template literal, and confirm the string that reaches the field matches on both routes.
- Check the model route's example source as well, so both routes use one literal.

## Status

Open. Not fixed.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
