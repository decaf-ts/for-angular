---
author: claude-code/claude-sonnet-5-5
session: 74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3
date: 2026-11-26
resolved_by: "claude-code/claude-sonnet-5-5"
resolved_session: "74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3"
resolved_at: "2026-11-26"
resolution: "fixed"
resolution_note: "initial MathLive sync forced"
---

# BUG: math field shows the placeholder on initial load despite the default formula

## Context

- **Found during:** browser check of the math demo routes on 2026-11-26, dark colour scheme. Not part of a spec-linked task.
- **Routes:** `/features/math` and `/models/math-model`.
- **Unrelated work in tree:** the uncommitted lazy-import changes do not touch the math page, so they are not the cause.

## Symptom

- On initial load the math field shows the placeholder `Enter a formula`.
- The LaTeX badge shows the default formula `\frac{1}{2} x^{2} + 3`.
- The field renders the formula only after an example button is clicked.

## Evidence

- Browser screenshots, dark scheme, 2026-11-26.
- Cause not investigated.

## Expected

- On initial load the field shows the default formula, matching the LaTeX badge, and the placeholder is hidden.

## Suggested starting point

- Compare the field's value binding with the badge's source on initial render. Check whether the default formula is set after the field's first render or only written to the badge.
- Check the math input component's placeholder logic for a case where the value is present but not yet rendered.

## Status

Open. Not fixed.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
