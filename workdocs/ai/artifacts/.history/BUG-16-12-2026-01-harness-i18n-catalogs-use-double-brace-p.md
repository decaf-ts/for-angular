---
author: claude-code/glm-5.3-flash
session: not available
date: 2026-12-16
resolved_by: "claude-code/deepseek-v4.1-flash-2"
resolved_session: "03e7ee97-7970-4b28-824e-1011a51dd01d"
resolved_at: "2026-12-15"
resolution: "fixed"
resolution_note: "fixed by 627325f2: catalogs use single-brace placeholders; guard expanded; reviewer APPROVED"
---

# BUG-16-12-2026-01 - Harness i18n catalogs use double-brace placeholders outside harness.ai.providers

## Context

Found 2026-12-16 by the reviewer of BUG-15-12-2026-06 (task folder `workdocs/ai/tasks/BUG-15-12-2026-06-harness-provider-removal-dialog-renders/`, delivery commit `0cd5f8d6`, branch `task/BUG-15-12-2026-07`). That bug fixed the 8 `harness.ai.providers` keys only; the catalog-wide scan below found the same defect in other namespaces, which that artifact's scope excluded. Same root-cause family as BUG-18-11-2026-01 and BUG-15-12-2026-06.

## Symptom and evidence

25 keys per locale — the same key set in `src/lib/i18n/data/en.json` and `src/lib/i18n/data/pt.json` — use ngx-translate-style double-brace placeholders `{{param}}`, while this repository's global `I18nParser` (`src/lib/i18n/Loader.ts` `interpolate` → decaf `sf()`) substitutes SINGLE-brace `{param}` placeholders and renders the outer braces of `{{param}}` literally around the substituted value. Any of these keys interpolated with params renders e.g. `Could not move the task: {NoSuchRecord}` instead of `...: NoSuchRecord`.

Exact keys (both locales):

- `component.model_builder.build_success`
- `harness.board.moveRejected`
- `harness.board.activity.child`
- `harness.graph.nodeLabel`
- `harness.graph.miniSummary`
- `harness.graph.announce.picked`
- `harness.graph.announce.released`
- `harness.graph.announce.dropped`
- `harness.graph.announce.movedUp`
- `harness.graph.announce.movedDown`
- `harness.graph.announce.edge`
- `harness.projects.editNamed`
- `harness.projects.workspace.unknown`
- `harness.projects.workspace.reassignConfirm`
- `harness.projects.workspace.unassignConfirm`
- `harness.workspaces.created`
- `harness.studio.hierarchy.delete.prompt` (note: uses `{{ name }}` with inner spaces)
- `harness.credentials.removeConfirm`
- `harness.intBindings.removeConfirm`
- `harness.memory.skills.error`
- `harness.memory.skills.rename.title`
- `harness.memory.skills.merge.title`
- `harness.memory.skills.merge.evalCount`
- `harness.memory.skills.history.title`
- `harness.memory.skills.preview.summary`

Evidence: scan of both catalogs (values containing `{{` or `}}`) run by the reviewer at head `0cd5f8d6`; 25 hits per locale, 0 under `harness.ai` after the BUG-15-12-2026-06 fix. The catalog guard `src/harness-ui/ai/i18n.spec.ts` (`it('uses single-brace placeholders only, never double braces, in en and pt')`) covers only the flattened `harness.ai` subtree, so it cannot catch these.

## Reproduce

Run the app (`npm start`, port 8110) and trigger any of these keys with params (e.g. a rejected board move on `/harness/board` renders `harness.board.moveRejected`); the substituted value shows wrapped in literal braces.

## Suggested starting point

Same fix as BUG-15-12-2026-06: change `{{param}}` to `{param}` in all 25 keys in BOTH `src/lib/i18n/data/en.json` and `src/lib/i18n/data/pt.json`; extend the `src/harness-ui/ai/i18n.spec.ts` double-brace guard to the whole `harness` tree plus `component` (or the whole catalog, mind that the intentional `${credential:NAME}`-style literals must keep passing); verify the affected screens live (`/harness/board`, `/harness/workspaces`, `/harness/projects`, `/builders/model`, memory skills page).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
