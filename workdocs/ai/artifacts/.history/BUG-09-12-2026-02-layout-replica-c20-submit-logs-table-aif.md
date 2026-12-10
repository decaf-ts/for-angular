---
author: claude/sonnet-5.5
session: 2f91fb4e-c258-4bfe-8415-2bf316e578f2
date: 2026-12-09
resolved_by: "claude/sonnet-5.5"
resolved_session: "d4ee6d61-ec4b-4742-9691-eb94796fb4c6"
resolved_at: "2026-12-10"
resolution: "fixed"
resolution_note: "RAM adapter limitation; manyToMany replaced by a plain column on AIModel.features (owner decision)"
---

# BUG-09-12-2026-02 - layout-replica C20 submit logs "Table AIFeature2 not found"

## Context

Found while reading `npm run coverage` logs for BUG-08-12-2026-06. Present before that fix.

## Symptom

`src/app/pages/layout-replica/layout-replica.page.spec.ts`, `C20 valid submit emits layout-shaped payload`,
passes but logs:

`DcfRendererComponent2.submit - Error during create operation: [NotFoundError][404] Table AIFeature2 not found`

The test asserts only on `submitEvent`, so the failed create goes unnoticed.

## Starting point (not investigated)

`AIFeature2` is the bundler-renamed `AIFeature` class. Check which relation of the submitted model
resolves it, and whether the demo route fails the same way in the app.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
