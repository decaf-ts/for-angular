# Report — stories by package move (2026-12-15)

## What moved

104 existing story files moved with `git mv` into flat `src/stories/<package>/` folders (lib stories stayed loose in `src/stories/`). 45 companion `*.stories.spec.ts` files moved with their stories (44 under `agent/`, `graph-sticky-note.stories.spec.ts` under `diagrams/`).

| Package | Stories moved (including co-located) |
| --- | --- |
| `agent` | 44 |
| `diagrams` | 38 (34 loose + 4 co-located) |
| `charts` | 3 |
| `cron` | 2 |
| `gantt` | 2 |
| `gen-ui`, `builders`, `barcode`, `calendar`, `camera`, `code-editor`, `files`, `kanban`, `math`, `primitives`, `scanner`, `scrum`, `slots`, `storyboard`, `terminal` | 1 each (20) |
| **Total** | **104** |

Full old → new map: `MOVE-MAP.md`.

## Helpers decision

- `src/stories/setup.ts`, `src/stories/utils/dark-mode.ts`, `src/stories/utils/story-meta.ts`, `src/stories/utils/graph-backend-mock.ts`, `src/stories/ram-seed.ts`, `src/stories/layout-demo.model.ts`, `src/stories/utils/contants.ts`, `src/stories/utils/types.ts` stayed in place because they are shared by lib stories and/or several packages. Moved stories import them as `../setup` and `../utils/<name>`.
- No helper was duplicated.

## References updated

- Relative imports in every moved file (`./utils/*` → `../utils/*`, `./setup` → `../setup`, `../lib|app|agent|cron|storyboard/*` → `../../...`); co-located graph-node stories now import their components via `src/diagrams/...`.
- `.github/scripts/check-graph-storybook-coverage.mjs` (`src/stories/diagrams/graph-node-workflows.stories.ts`).
- `src/diagrams/components/graph/catalog/GraphNodeBackendCatalogueCoverage.spec.ts` and `GraphNodeStoryCatalogueCoverage.spec.ts`.
- Package READMEs under `src/agent`, `src/barcode`, `src/charts`, `src/code-editor`, `src/cron`, `src/math`, `src/scrum`, `src/storyboard`.
- `workdocs/ai/skills/decaf-angular-storybook/SKILL.md` (convention plus `kanban` example path).
- `workdocs/ai/project/instructions.md` Decisions table (new row, nothing deleted).
- `.storybook/main.ts` glob `../src/**/*.stories.@(js|jsx|mjs|ts|tsx)` already matches subfolders (verified through the successful build). `tsconfig.spec.json` (`src/stories/**/*.stories.spec.ts`), `.storybook/tsconfig.json` and `angular.json` coverage excludes also already match subfolders.
- Historical records (`workdocs/ai/artifacts/`, `workdocs/ai/specs/.history/`, `workdocs/ai/specs/features/upstream-handover-prep/`, `workdocs/ai/skills/sync-components/references/d2-upstream-inventory-2026-12-08.md`, `workdocs/ai/LESSONS.md`, `workdocs/ai/lessons.json`, `workdocs/graphs/code.graph.json`) were left untouched as point-in-time/generated records.

## Story id before/after diff

Regenerated from `dist/storybook/for-angular/index.json` after `npm run storybook:build`, same format as the baseline evidence:

```text
$ diff <(sort evidence/story-ids-before.txt) <(sort evidence/story-ids-after.txt)
(no output, exit 0, 1661 ids)
$ diff <(cut -f1-3 evidence/story-index-before.tsv) <(cut -f1-3 evidence/story-index-after.tsv)
(no output, exit 0 — ids, titles and names identical)
$ diff evidence/story-index-before.tsv evidence/story-index-after.tsv | grep -c '^[<>]'
2246
```

Only the `importPath` column changed (moved files). After evidence saved as `evidence/story-ids-after.txt` and `evidence/story-index-after.tsv`.

## Gate results

- `npm run test:fast -- --include='stories/**/*.stories.spec.ts'`: 45 test files passed, 144 tests passed (matches baseline 45/144).
- `npx tsc -p tsconfig.app.json --noEmit`: exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit`: exit 0.
- `rtk proxy npm run lint`: exit 0 (0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts`, unrelated to this move).
- `npm run storybook:build`: completed successfully; output `dist/storybook/for-angular`.
- Extra check: `node .github/scripts/check-graph-storybook-coverage.mjs` reads the moved story path correctly (backend catalogue 143 kinds, `NODE_WORKFLOWS` 143 kinds); it reports a stale backend-catalogue fixture (pre-existing due to the installed `@decaf-ts/as-graph` catalogue, not caused by this move).

## Commits

- `b5e16e1d` — agent slice
- `587f9921` — diagrams slice
- `fd976e7d` — small-package slice
- final docs/spec commit — convention, instructions row, MOVE-MAP, REPORT, evidence

## DECISION FLAGGED FOR REVIEW

- `src/gen-ui/components/renderers/additive-renderers.stories.ts` named in the task does not exist in this checkout; it was deleted in commit `889d71fa` (gen-ui renderer stories migrated into `genui-renderers.stories.ts`). Only the four co-located graph-node stories were moved.
- The two co-located `graph-node-status.stories.ts` files (inspection and template) would collide when flattened; they were renamed `graph-node-inspection-status.stories.ts` and `graph-node-status-pill.stories.ts`. Their explicit meta titles keep story ids identical.
- Historical workdocs records and generated `workdocs/graphs/code.graph.json` were not rewritten; only active skills, project instructions and package READMEs were updated.
- Parallel work under `src/harness-ui/` was not touched.

## Token counts

not available

## Tokens

- Implementer (claudep): input 245840, output 46317, cache read 11026496, cache write not available, cost not available (session-usage.py)
- Reviewer (claudez): input 202332, output 26799, cache read 3686528, cache write not available, cost not available (session-usage.py)
- Planner: cancelled by the owner before it wrote prompt files; its baseline evidence was reused.
