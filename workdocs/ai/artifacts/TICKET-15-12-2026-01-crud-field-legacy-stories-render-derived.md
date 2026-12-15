---
author: claude/glm-5.3-flash
session: bg-job e63d47ac (ai-memory dispatch, prompts/crud-field-options-stories.md)
date: 2026-12-15
---

# TICKET-15-12-2026-01 — Legacy crud-field stories render label-derived option keys

## Context

Found 2026-12-15 (~01:15 UTC) while writing the TICKET-14-12-2026-15 follow-up stories
(`Option sources` / `Options mapper` / `Registry override` in
`src/stories/crud-field.stories.ts`, commit of the stories dispatch). The existing `Types`
gallery was checked for regressions after the story file gained `import './setup'`.

## What is missing

Since the master `getOptions` parity landed (`68fe1576`), every option text is translated
through the label-derived key (`crud-field.component.ts` `applyOptionsPipeline`, README
gotcha 6). The pre-parity stories pass plain texts (`Admin`, `Editor`) under plain labels
(`Role`), so their catalogs have no such keys and the canvas renders the derived keys
verbatim: the `Types` gallery's radio field shows `role.admin`, `role.editor`,
`role.viewer` instead of "Admin", "Editor", "Viewer" (verified in DOM 2026-12-15 via the
Storybook dev server, story `components-crud-field--types`). The standalone
`RadioField` story shows the same. Confusing for readers of a storybook that now carries a
documentation set about option sources.

## What stands in its place

Nothing broken at the component level — this is the documented fallback ("with the
translation missing, the rendered text IS the derived key"). The stories simply never got
the translation-aware treatment the parity requires.

## Suggested fix

Either give the labels catalog-backed keys (like the new `Option sources` plain-array
canvas uses `category.period.label` + `category.period.options.*`) or bind
`[translatable]="false"` on the legacy radio/select option sources in
`src/stories/crud-field.stories.ts` (`Types` gallery, `RadioField`, `MultiSelectField`,
`SelectField`, `Dark mode`). Story-file-only change; the i18n catalogs must not gain
demo keys for this (owner rule: component keys only).

## Closing instruction

The agent that resolves this MUST move this file to
`workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode
session the orchestrator's closing commit does it, after the reviewer approves.
