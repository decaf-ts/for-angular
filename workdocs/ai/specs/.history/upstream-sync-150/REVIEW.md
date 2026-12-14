# Review: upstream sync to 1.5.0

**Base:** `7481adc72339d6876319bb4c1733054017e74f6f`
**Reviewed tree:** `e2c36305` + untracked spec artifacts
**Method:** the full diff (`git diff 7481adc7..HEAD`, 140 files, +39,682/-4,303) read by area; upstream `3a43bc5f` diffed against the ported files; every `checks.md` proof re-run; all 105 screenshots opened.
**Note:** the review is read-only. The only file written is this one.

## Gate results (re-run by the reviewer)

| Gate | Result |
| --- | --- |
| `port-check.py` `i18n`, `same`, `exports`, `renames`, `no-test-lost`, `deps`, `hygiene` | all exit 0 |
| `port-check.py` `titles` (every listed prefix) | all exit 0 |
| `npm run test:fast` | exit 0, 460 files, 7156 passed, 5 expected fail, 1 skipped, 1 todo (109s) |
| `npm run test:app` | exit 0, 58 files, 366 passed |
| `npm run lint` | exit 0, all files pass |
| `npm run build:lib` | exit 0, no warning; `src/assets/core.css` restored |
| `npm run build:prod` | exit 0, 8 warnings (same pre-existing 7 non-ESM + 1 budget); `environment.ts` and `core.css` restored |
| `npm run storybook:build` | exit 0, one chunk-size warning |
| C23 export-name greps, C4/C6/C12 title greps | pass |
| C27 | covered by the full `test:fast`/`test:app` runs (visibility, ui-decorators contract, AD-024 legacy readonly) |

The baseline counts and warnings match the planner's numbers. `git status` is clean after the builds (only the untracked task artifacts remain).

## Findings

### High

**H1 — C21/C22 are recorded as pass, but their own screenshots show raw locale keys and a `NaN` timestamp.**
`evidence/board-1440-light.png`, `board-1440-dark.png` and `board-390-light.png` render `harness.board.toolbar.project`, `harness.board.toolbar.newTask`, `harness.board.source.undefined`, `harness.board.drawer.un…` and `updated NaNd ago`. `evidence/integrations-1440-light.png` and `integrations-390-light.png` render `harness.integrations.title`, `.search`, `.provider.*`, `.connected`, `.lastSync`, `.testConnection`, `.save`, `.sync.*`, `.rule.*`, etc. as raw keys.
- Source of the keys: `src/harness-ui/board/harness-board-page.component.ts:85`, `:109`, `:1501`; `src/harness-ui/integrations/harness-integrations.page.ts:186`, `:249`, `:457`; `src/harness-ui/shell/session-grouping.ts:29-31`.
- Catalog: `src/lib/i18n/data/en.json` (and `pt.json`) contain none of `harness.board.toolbar.*`, `harness.board.route.*`, `harness.board.drawer.unassigned`, `harness.sessions.*`, nor most `harness.integrations.*`.
- `updated NaNd ago` comes from `cardMeta` → `relativeTime` (`src/harness-ui/board/harness-board-page.component.ts:1293-1307`), which does not guard a non-finite `updatedAt` (only `formatTime` guards). The walk fixture was invalid against `TaskView` (`updatedAt` is required, `src/harness-ui/api/types.ts:115-116`), so the evidence both hides a render defect and uses data the type forbids.
- The report flags the 141-key gap as a decision (`REPORT.md:31-35`), but the repo rule is that user-visible strings come from the catalogs, and the review instruction names "missing state or locale" as a finding. A flagged decision needs the owner's acceptance; with the evidence showing the break, the check cannot be recorded as pass.
- Required: add the keys the ported screens use to `en.json`/`pt.json` (they exist in the consuming harness app), or file a ticket and document the consumer-catalog contract in the affected component READMEs; guard `relativeTime` like `formatTime`; re-walk with valid `TaskView` fixtures (a `shared` visibility and an undefined `source` also leaked into the project/board screenshots).

**H2 — C22's "no clipped or overlapping content at 1440/390" fails on the integrations screen.**
`evidence/integrations-1440-light.png` shows the top-bar actions cut at the card edge (`harness.inte…`, the sync-direction select overflowing) and `evidence/integrations-390-light.png` shows provider rows whose text overlaps the card's controls. AC19 (`plan.md:105`) is not met by the evidence. The non-wrapping top bar is `src/harness-ui/integrations/harness-integrations.page.ts:750-758` (template `:231-260`); the narrow view needs a wrap/scroll treatment.
- Required: fix the top-bar/card overflow at 1440 and 390 and re-shoot.

**H3 — Several C22 screenshots do not prove the claimed screen; they show only an empty or degenerate state.**
- `evidence/workspace-session-1440-light.png` shows only "No workspaces available." — none of the transcript, session list, or inspector that the AC claims.
- `evidence/runners-1440-light.png`, `providers-1440-light.png`, `evals-1440-light.png`, `agent-hierarchy-1440-light.png` show registry/empty states, not the new readiness, catalog, eval, or hierarchy-tree UI.
- `evidence/plan-table-1440-light.png` renders rows 1–3 with empty step cells (`src/harness-ui/chat/harness-plan-table.component.ts:64` reads `step.label`; the temporary story appears to have supplied a different property). Blank labels are not a passing render.
A visual claim without a screenshot of the claimed content is a finding per the review contract (`REVIEWER-PROMPT.md:23`).
- Required: walk each screen with populated deterministic fixtures and re-shoot; fix or correct the fixture that produced blank plan labels.

### Medium

**M1 — Five `it.fails` tests encode real missing loading/error states, with no ticket.**
`src/harness-ui/evals/harness-evals.page.spec.ts:204,209`, `harness-eval-run.page.spec.ts:200,205`, `harness-eval-results.page.spec.ts:201`. They are faithfully ported upstream known gaps (`it.failing` upstream), but the pages expose `loading`/`error` inputs that render nothing. AGENTS.md requires findings outside the task to be filed in `workdocs/ai/artifacts/`; the only artifacts present are BUG-13-12-2026-01 (gitignore) and TICKET-13-12-2026-01 (lint scope).
`port-check.py no-test-lost`'s OFF regex (`port-check.py:21`) does not count `it.fails`/`it.failing`, so the "no weakened test" gate cannot see these five.
- Required: file a BUG/TICKET for the eval loading/error states (or implement them), and extend the OFF regex.

**M2 — No BEFORE screenshots for the changed screens.**
`evidence/` contains only AFTER shots. Changed screens here are board, projects, project settings, providers, runners, workspaces, workflow canvas, and the Studio agent screen; the review contract requires BEFORE and AFTER for a changed screen.
- Required: capture BEFORE shots from `7481adc7` (or state explicitly why a BEFORE cannot be produced, e.g. a screen that did not exist).

**M3 — Missing token report.**
`REPORT.md:100-101` says `Implementer: not available`. The review contract makes a missing or estimated token report a finding.

### Low

**L1 — Commit subjects are truncated mid-word with a literal `...`.**
Four of the eight commits: `DECAF-26 fix(storyboard): apply the dark palette and accent under None encaps...`, `DECAF-26 feat(harness-ui): port the board, workflow, studio, shell, chat, eva...`, `... the projects, workspaces, integrations and ru...`, `... slash-owner badge and trailing...`. They start with the required prefix and carry a `Status:` line, but the summary is incomplete. No attribution lines are present (good).

**L2 — `loadSessions` swallows its failure.**
`src/harness-ui/workspaces/harness-workspace-session.page.ts:944-946` sets `sessionsError` to `null` on error and falls back to id-titled rows, so the `sessionsError` alert branch (`:112`) is unreachable. Upstream parity, but it hides a failed session list; consider surfacing the error or deleting the dead branch.

**L3 — Storyboard dark selectors diverge from the styling skill rule.**
`src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss:151,157` use `:root.dcf-palette-dark`, while `decaf-angular-styling` says component SCSS uses `:host-context(.dcf-palette-dark)`. The deviation is technically correct (`ViewEncapsulation.None`, host moved to `body`), but the skill and the code now disagree; record the exception in the component README or the skill's gotcha.

**L4 — Evidence bookkeeping.**
`evidence/c21-board-1440-light.png` is byte-identical to `board-1440-light.png`; `REPORT.md:93-98` says 104 shots, the folder has 105. Harmless, but the report's count is not exact.

## What was verified and holds

- Three-way merges preserve local work: the ported harness files match `3a43bc5f` modulo the `Decaf→Dcf` rename and Prettier formatting; the `both:` files checked (projects, project settings, board, providers, runners, workspaces, workflow canvas, block inspector, studio editor/library/bench, shell, testing fake) keep the local `Dcf*` surface.
- The crud-field upstream change is correctly skipped: the local rewrite delegates ids to the child components, and `form-field.directive.spec.ts:1072,1129` proves two same-name fields keep unique, resolvable ids.
- No engine behaviour change: `ui-decorators-diff.md` lists only the plugin/version surface, and the visibility/decorator contract specs pass on 1.7.0.
- License/NOTICE/footer equal upstream; only version and the two dependency ranges moved; both packages install at 1.7.0.
- Public exports cover the upstream `/harness-ui` surface; the five `title-exceptions.txt`-free title proofs pass; `title-exceptions.txt` contains exactly the planner's one line.
- No new external-kit reference, `AGENTS.md`/`README.md` unchanged, no screenshot or prompt tracked, no attribution line in any commit.
- New pure modules (`workflow-live-run`, `workflow-stage`, `session-grouping`, `scoping-validation`, `harness-destinations`, `workspace-session-model`, `harness-agentic-model`, `harness-agentic-sse`) are covered and keep honest empty states rather than fabricating data.

## Token counts

Reviewer: not available (no session token telemetry in this harness).

VERDICT: CHANGES REQUESTED

## Re-review 1

**Scope:** the incremental fix commit `38addc52` (`git diff e2c36305..HEAD`, 9 files) plus the
uncommitted `REPORT.md` `STATUS-R1: DONE` line, checked against the findings above. Screenshots
were skipped by owner decision 2026-12-13; M2 and the visual proof of H2/H3 were not checked and
are not findings. Only the gates the diff touches were re-run, one heavy job at a time.

### Gate results (re-run by the reviewer)

| Gate | Result |
| --- | --- |
| `port-check.py` `i18n` | exit 0 (proves no catalog key was added or changed vs BASE and upstream NEW) |
| `port-check.py` `no-test-lost` (new per-file OFF logic) | exit 0 |
| `port-check.py` `titles src/harness-ui` | exit 0 |
| `port-check.py` `renames`, `hygiene`, `exports` | exit 0 |
| `npm run test:fast -- --include='harness-ui/board/**/*.spec.ts' --include='harness-ui/integrations/**/*.spec.ts'` | exit 0, 2 files, 37 passed (includes the new em-dash guard test) |
| `npm run lint` (`ng lint for-angular`) | exit 0, all files pass |
| `npm run build:lib` | not run: no barrel, export or packaging change in the diff |

Note: an rtk-proxied eslint pass outside the Angular project (`bin/`, `.storybook/`, `.github/`
scripts) reported a fatal parse error on `.storybook/main.ts` — an artifact of that out-of-scope
runner, not of this tree; the real `ng lint for-angular` passes clean.

### Finding dispositions (all verified in the diff, not from the report)

- **H1 — resolved.** `relativeTime` guards non-finite input with the `—` placeholder
  (`src/harness-ui/board/harness-board-page.component.ts:1300`), and a spec proves no `NaN`
  renders (`harness-board-page.component.spec.ts:300`). No catalog copy invented: the diff
  touches no catalog file, `en.json`/`pt.json` contain none of the `harness.board.toolbar.*` /
  `harness.integrations.title` keys, and `harness.board.time.unknown` appears nowhere under
  `src/`. The consumer contract is filed as
  [TICKET-13-12-2026-03](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/artifacts/TICKET-13-12-2026-03-harness-user-visible-strings-need-the-co.md)
  (141 keys, dynamic prefixes, no invented copy) and documented in the new
  [src/harness-ui/README.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/README.md).
  The temporary story is not committed and no `src/stories` file is staged.
- **H2 — resolved in code.** `.integrations__topbar` wraps unconditionally (the dead 600px-only
  duplicate removed), the card gains `overflow-x: auto`, and provider rows ellipsize
  (`__item-text` flexes, `__item-name`/`__item-meta` truncate); the selectors exist in the
  template. Visual re-shoot skipped by owner decision.
- **H3 — resolved to the extent checkable without screenshots.** The populated-fixture walk was
  done through a temporary story that is deleted before commit, so no fixture remains to inspect;
  the blank-label claim (`HarnessPlanStep.label`) is recorded in REPORT.md. Visual proof skipped
  by owner decision.
- **M1 — resolved.** Eval loading/error states are filed as
  [TICKET-13-12-2026-02](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/artifacts/TICKET-13-12-2026-02-eval-loading-and-error-states-render-not.md)
  with a correct resolution path; `port-check.py` now counts `it.fails`/`it.failing` as off
  markers and compares per file against its reference (BASE for own files, upstream `3a43bc5f`
  for ported ones), so the five faithful tests are gate-visible without failing the gate —
  `no-test-lost` re-run exit 0. The takeover-restored script body is complete and coherent.
- **M2 — closed by owner decision** (skipped this round), recorded in REPORT.md.
- **M3 — rejected:** `not available` is the allowed value.
- **L1 — rejected** (truncated subjects are in history; new commits keep full subjects).
- **L2 — recorded** (upstream parity, correctly not changed in a sync spec).
- **L3 — resolved:** the `:root.dcf-palette-dark` / `ViewEncapsulation.None` exception is
  documented in `src/storyboard/components/storyboard-tutorial/README.md`.
- **L4 — recorded and corrected:** the folder holds exactly 107 PNGs (re-counted by this
  reviewer); the `c21-board` duplicate remains, as REPORT.md now states.

Commit `38addc52` has the full required format (`DECAF-26 fix(harness-ui): ...`, ticket lines,
`Status: in review`) and no attribution lines. No new findings.

### Token counts

Reviewer: not available (no session token telemetry in this harness).

VERDICT-R1: APPROVED
