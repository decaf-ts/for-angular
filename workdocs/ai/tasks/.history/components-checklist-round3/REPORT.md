# REPORT — bring COMPONENTS-TO-CHECK.md to the closed-program state

**Base commit:** 6170b914 (branch `newForAngularMigrations`)

## Playbook: small-fix

One root Markdown file, no source, no one-way door. The planner implements it in this run.

## Task

Dispatch page `prompts/smallfix-checklist-round3.md` (ai-memory, page id
`01a28391-4a2e-7c10-80d1-c95d0b10a10c`, read untruncated at 2,477 chars): replace the footer
note with a Status block at the top, backfill every `done` roadmap row missing from the
checklist, keep the id rule, re-run the existing id verifier.

## Steps and evidence

1. Read `COMPONENTS-TO-CHECK.md` (70 lines, rounds up to wave 7) and
   `workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md`.
2. Mechanical coverage check (inline Node script over the roadmap table, status column `done`):
   **88 `done` rows, 45 of them absent from the checklist**. `check-roadmap` at this head:
   `173 rows, 48 ported, 0 pending, 88 done, 0 in spec, 37 excluded` — matches the dispatch
   counts (88 / 48 / 37 / 0).
3. Story path, title and ids for each backfilled row taken from the archived flow folders
   (`workdocs/ai/specs/.history/**/REPORT.md`): `entry-component-contract-port`,
   `-harness-ui`, `-harness-provider-manager`, `-harness-memory-recovery`,
   `-recovery-card-genui-visual`, `-harness-decisions-plan-table`,
   `-scoped-credentials-integrations`, `-workspace-picker`, `-harness-agent-studio`,
   `-harness-test-bench-inspector`, `-harness-block-palette`, `-harness-workflow-canvas`,
   `-harness-board-page`, `-harness-graph-canvas-mini`, `-harness-run-graph-mini-project-settings`,
   `-harness-projects-page`, `-harness-workspace-files-tab`, `-harness-workspaces-page`,
   `-harness-command-palette-breadcrumb`, `-harness-rail-shell`, `-genui-gantt-schedule`,
   `-genui-social-diagram`, `-genui-echart-map`, `-genui-mermaid-plot`, `-genui-scene3d-svg`,
   `-genui-action-provenance-block`, `-genui-fence-node`, `-genui-panel-dock`.
   Every one of the 45 rows had its story file named in an archived report, so the
   `pre-existing port — no story recorded in this round` fallback was not needed anywhere.
4. Ids re-derived from the story files with the verifier's own algorithm
   (`title` + `export const X: Story`), never guessed.
5. Status block inserted below the intro, above the rules and tables; the old footer removed;
   roadmap link kept inside the Status block.

## Rows added

45 rows, one block labelled `Harness and Gen UI rounds (2026-12-16)`, inserted above
`Wave 2 (2026-12-16)` (newest-first by delivery commit, all 2026-12-16) and in roadmap row order
(newest component first):

- `1-13` harness-ui / gen-ui: file preview, rewind confirm, session activities, provider manager,
  memory skills, recoverable group, recovery card, gen-ui visual, decisions, plan table, scoped
  credentials, scoped integrations, workspace picker.
- `76-92` harness-ui: agent editor, agent library, agent test bench, block inspector, block
  palette, workflow canvas, board page, graph canvas, run graph mini, project settings, projects
  page, workspace files tab, workspaces page, command palette, breadcrumb, rail, shell.
- `102-104` gen-ui: gantt, schedule, social post.
- `110-121` gen-ui: diagram, echart, map, mermaid, plot, scene3d, svg, action provenance, block,
  fence, node, panel dock.

## Verifier

The archived verifier (`workdocs/ai/tasks/.history/components-checklist-round2/evidence/verify-ids.mjs`)
writes its evidence file into the pre-archive `components-checklist-round2/` folder, which no
longer exists. Per the dispatch ("adjust the path if the file moved") a copy with only the output
path changed ran from this task's evidence folder:

```text
node workdocs/ai/tasks/components-checklist-round3/evidence/verify-ids.mjs
derived ids: 2022, ids checked in COMPONENTS-TO-CHECK.md: 574
OK: every id in the checklist is produced by a story file.
```

Green, exit 0 (previous round checked 241 ids; the backfilled rows add the rest).

## Files

- `COMPONENTS-TO-CHECK.md` — Status block, 45 backfilled rows, footer removed. Committed.
- `workdocs/ai/tasks/components-checklist-round3/evidence/verify-ids.mjs` — copy of the archived
  verifier, output path adjusted. Not committed.
- `workdocs/ai/tasks/components-checklist-round3/evidence/story-ids.txt` — verifier output. Not
  committed.
- `workdocs/ai/tasks/components-checklist-round3/REPORT.md`, `REVIEWER-PROMPT.md`. Not committed.

## Complexity

2/10 — documentation-only edit of one file, shapes kept, proven by an existing mechanical
verifier.

## Tokens

- Planner: not available (harness exposes no token counters).
- Implementer: same run — not available.
