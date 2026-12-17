# REPORT — root component checklist with story URLs

**Base commit:** 014ef1d1bb8cd68d10e7da14cc10c117e0b3bf11

## Playbook: small-fix

Documentation-only change in the current checkout, on branch `newForAngularMigrations`: one root
Markdown file, no source file, no one-way door. The planner also implements, in this run.

## Task

Create `COMPONENTS-TO-CHECK.md` at the repository root: the standing checklist of the components
delivered by the entry-component-contract-port program, newest round first, each row with its story
file, story title, real Storybook story ids and a working Storybook URL, plus the external reference
where one exists.

Rounds included, as the dispatch page lists them:

- Wave 3 (2026-12-17): rows 20, 21, 51, 53, 125, 126, 127, 128.
- Wave 2 (2026-12-16): rows 18, 19, 46, 47, 95, 96, 123, 124, plus the toast options change
  (`ngx-decaf-toast`).
- Builder dashboard (2026-12-16): row 15.

## Files to change

- `COMPONENTS-TO-CHECK.md`
- `workdocs/ai/tasks/components-checklist/REPORT.md`
- `workdocs/ai/tasks/components-checklist/REVIEWER-PROMPT.md`
- `workdocs/ai/tasks/components-checklist/evidence/story-ids.txt`
- `workdocs/ai/tasks/components-checklist/evidence/verify-ids.txt`

Only `COMPONENTS-TO-CHECK.md` is committed by this task; the flow folder is committed by the
orchestrator's closing commit.

## Sources read, in the dispatch's order

1. Archived flow folders under `workdocs/ai/specs/.history/**/REPORT.md` — one per lane:
   `entry-component-contract-port-builder-dashboard`, `-apex-charts`, `-chat-code-block-conversation`,
   `-primitive-badge-model`, `-at-file-composer-dock`, `-apex-line-pie`,
   `-chat-history-knowledge-base`, `-at-file-picker-settings`, `-terminal-approval-question`, and
   `toast-options-relaxation`. These supplied the round/row mapping, the story paths and the
   primary story ids.
2. The story files themselves under `src/stories/**` — the `title` of each `meta` and every
   `export const X: Story` decide the ids. Read in full: the 14 story files listed in
   `evidence/story-ids.txt`.
3. ai-memory (24 h window, only for the reference column): page
   `prompts/wave4-lane-q-apex-parity-planner.md` supplied the TailAdmin chart page URLs paired with
   the existing prints under `workdocs/ai/reports/tailadmin-charts/`.
4. `workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` — row numbers,
   component classes, tags and delivered commits.

## How each story id was derived

Storybook derives an id as `<sanitized title>--<sanitized story export name>`; the sanitizer splits
camelCase into words, lowercases and joins with `-` (`BadgeTones` → `badge-tones`, `readOnly` →
`read-only`). No id was invented: `evidence/story-ids.txt` is the extraction of every `meta.title`
and every `export const X: Story` from the 14 story files, run at this head, and its ids match the ids
the archived lane reports recorded (e.g. `libraries-primitives-model--badge-tones`,
`libraries-charts-apex--stacked-bar`, `for-angular-toast--all-color-variants`).

`evidence/verify-ids.txt` is the mechanical proof: it re-derives the ids from the story files and
fails if any id written in `COMPONENTS-TO-CHECK.md` (story-id cells and URL columns) is not produced
by a story file. Result at this head: `derived ids: 114, ids checked … 114 — OK: every id in the
checklist is produced by a story file.`

## Baseline gates

The change touches no test, source or configuration file:

- unit tests: not applicable — no `src/**` file changes; no test targets a root Markdown file.
- `typecheck` / `lint`: not applicable — neither reads `COMPONENTS-TO-CHECK.md`.
- Full suite: not run — the change cannot affect it.
- The named proof is the id verification command above (cheap, deterministic, re-runnable by the
  reviewer).

## Decision

One obvious shape: a single root Markdown file generated from the archived lane reports plus the
story files, with ids mechanically derived and verified. No competing hypothesis, so no fix-proposal
subagent was started and no `IMPLEMENTER-PROMPT.md` was written. The narrowest layer owning the
"missing story URL" need is the checklist document itself; nothing under `src/**`, specs or the
roadmap changes.

## Resolution

Created `COMPONENTS-TO-CHECK.md`: header (how to run Storybook on port 6006, ports/prereqs in
`AGENTS.md`, URL form, newest-round-first append rule, reference-column rule), one table with the
required columns and 18 rows (8 wave 3, 9 wave 2 + toast, 1 builder dashboard), footer pointing at
the program roadmap.

- Proof before/after: a wrong id would be caught by `evidence/verify-ids.txt`; the check prints
  `OK` at this head and lists the 114 derived ids. There was no failing before-state to capture: the
  file is new and the proof is the consistency check between the document and the story files.
- Changed files: `COMPONENTS-TO-CHECK.md` (new); flow folder files listed above.
- Deviations: none in scope.

DECISION FLAGGED FOR REVIEW: chart rows carry the TailAdmin reference (URL + print) vs leaving the
Reference column empty for them — the chart families are the current visual-parity target (wave-4
lane Q) and the dispatch page names those pages as today's references, so the owner has the
comparison at hand; every other row stays empty.

DECISION FLAGGED FOR REVIEW: the progress-bar reference (`https://angular-demo.tailadmin.com/progress-bar`)
has no row — the rounds the dispatch page lists contain no progress-bar delivery (lane P is not in the
delivered set), so the reference stays unused for now; it belongs to the progress row when that round
lands.

Observation, out of scope, not acted on: `src/stories/files/at-file-settings.stories.ts` also exports
the helper `atFileServiceStub` without an `excludeStories` entry, so Storybook indexes one inert extra
story id (`libraries-files-at-file-settings--at-file-service-stub`). It is not listed in the checklist
(main ids only) and no file outside this task was changed; the owning lane should decide whether to
add `excludeStories`.

## Round 2 — reviewer notes applied (2026-12-17)

The reviewer approved with three non-blocking notes; notes 1 and 2 applied, note 3 filed.

1. Row 20 (line) and row 19 (bar) listed the family `--dark-mode` id as if it rendered their
   component. `src/stories/charts/apex-chart.stories.ts:161-177` renders
   `ngx-decaf-apex-pie-chart` in the dark story, so both rows now annotate it as the family dark
   entry that renders the pie; row 21 (pie) keeps it as its own dark entry.
2. The header pointed at `AGENTS.md` for ports/prerequisites it does not hold. It now names
   `npm run storybook` and the port line [`angular.json:65`](../../../../angular.json) (6006), and
   keeps `AGENTS.md` only for the dev-server rules.
3. Note 3 filed as
   `TICKET-17-12-2026-02-settings-story-indexes-the-stub-export.md` under `workdocs/ai/artifacts/`
   (helper `atFileServiceStub` without `excludeStories`; fix suggested at the meta). The story file
   itself was not touched — it belongs to the `files` entry lane.

Proof re-run after the edits: `derived ids: 114, ids checked … 114` → `OK` (same command, output
overwritten in `evidence/verify-ids.txt`).

Commits: `ceea47aecc319168dcf353030b46f718be05632b` — `DECAF-26 docs: annotate the family dark
story and the Storybook pointer` (`COMPONENTS-TO-CHECK.md`) and
`c2f0747238c2c464eefea0800494701b298c98c8` — `DECAF-26 docs(tickets): record the indexed stub
export in the settings story` (the ticket file), both `Status: in review`, each path committed alone.

The handoff generator left `workdocs/ai/skills/handoff/scripts/__pycache__/` untracked in the tree;
removal was denied by the permission layer and was not worked around — the orchestrator may drop it
or add it to the ignore set.

## Complexity

2/10 — one new root Markdown file assembled from already-recorded facts, with a mechanical id check;
no code, no behaviour, no one-way door.

## Tokens

- planner (this run): not available (harness exposes no token counts)
