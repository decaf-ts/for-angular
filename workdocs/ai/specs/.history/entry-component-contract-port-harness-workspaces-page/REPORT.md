# REPORT — entry component contract port, harness-ui slice (workspaces page)

**Base commit:** `71938345d445ac9b9d65fc56e20557343d21a35e` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries row 83's in-flight `graph-canvas` implementation, the rows 80-87 spec folders plus their in-flight documentation edits and the git-ignored `__pycache__`, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the seventeenth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/` and the in-flight slices under
`entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12, delivered),
`entry-component-contract-port-workspace-picker/` (row 13, delivered),
`entry-component-contract-port-harness-agent-studio/` (rows 76-77, delivered),
`entry-component-contract-port-harness-test-bench-inspector/` (rows 78-79, in review),
`entry-component-contract-port-harness-block-palette/` (row 80, implemented),
`entry-component-contract-port-harness-workflow-canvas/` (row 81, implemented),
`entry-component-contract-port-harness-board-page/` (row 82, committed),
`entry-component-contract-port-harness-graph-canvas-mini/` (row 83, implementing),
`entry-component-contract-port-harness-run-graph-mini-project-settings/` (rows 84-85, spec
written), `entry-component-contract-port-harness-projects-page/` (row 86, spec written) and
`entry-component-contract-port-harness-workspace-files-tab/` (row 87, spec written). This spec
takes roadmap row 88, `HarnessWorkspacesPage` (`ngx-decaf-harness-workspaces-page`), re-verified as
not ported before choosing: it still sits flat with no `.html`, `.scss`, `theme.ts`, README,
`@Dynamic()` or `IDecafComponent`.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar". Scope per the
dispatch: only harness-ui and gen-ui entries; the graph editor stays excluded (owner: "nao pow, nao
inclui graph!").

The shared roadmap row 88 is set to
`in spec entry-component-contract-port-harness-workspaces-page` in `roadmap.md` (status and spec
column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Row 87 stays the files-tab spec's and row 89 stays `pending` outside this spec. The
roadmap/inventory pair is shared by every slice of the series; this planner does not commit (no
branch, no commit, per the delivery contract).

## Playbook: feature

Route: **spec** via `spec-lean`. One harness-ui component - the workspaces page - reaches the
component contract in two sequential slices; its theme contract, README, spec migration, story
re-point, evidence and the shared roadmap state ship with it. The task's classification is the
spec route (the program's rules, the sibling specs and the task's delivery list: plan, checks,
report, prompts, frontend prompt, evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:271` exports `HarnessWorkspacesPage` from the flat
  `./workspaces/harness-workspaces-page.component` path; the app demo page
  (`src/app/pages/harness/workspaces/workspaces.page.ts:11`) and its 4-test spec import it from the
  flat path.
- Current state: single file `src/harness-ui/workspaces/harness-workspaces-page.component.ts`
  (1867 lines); selector at 54; `OnPush` at 56; imports at 57-63; host metadata at 64; inline
  template at 65-613; inline styles at 614-1089 (85 selector lines folded into about 70 rule
  blocks, one `@keyframes` at 974 and three media blocks at 983/1072/1080); class at 1091-1867 with
  `terminalInteractions` (1098), `sessionOpen` (1104), 39 signals (1107-1188), 6 computeds
  (1191-1215), 27 public methods (1247-1811) and 7 private helpers (1230-1859).
- Rendered surface: the header with the new-workspace dialog and server-side folder browser, the
  page error/retry, the per-workspace resources (assigned projects plus the hosted
  `ngx-decaf-harness-scoped-credentials`/`ngx-decaf-harness-scoped-integrations`), the activity
  section (index tag, active/archived session rows, bulk/single archive with the 409 retry), the
  three-pane layout (workspace list nav, files tree, editor with the hosted
  `ngx-decaf-harness-file-preview` and `ngx-decaf-terminal-surface`).
- Styling: `:host` at 616-620 (`display: block`, `height: 100%` plus the CanvasText text colour);
  about 70 rule blocks, 15 `color-mix` literals, 76 `--dcf-alias-*` references and the
  Canvas/CanvasText/Highlight/ActiveText/`green`/`DarkOrange` keywords; off-palette `#15803d`
  (821) and `#ffffff` (826); two dead rules (`__code` 721, `__preview-image` 919) and a duplicated
  `__notice` pair (818, 1058).
- Hooks: `.harness-workspaces__*` classes plus `is-active` (506), `is-directory` (556) and
  `is-running` (342); 29 static testids and 8 dynamic patterns; 4 authored ids.
- Spec to migrate: `harness-workspaces-page.component.spec.ts` (739 lines, 26 tests;
  `.harness-workspaces__*` queries, the `is-active`/`is-directory` assertions, testing helpers
  imported from the flat `../testing/` path, the `byTestId` helper at 235).
- Story: `src/stories/harness-ui/harness-workspaces-page.stories.ts` (308 lines, 15 exports;
  `FilePreview` 89-104, `DirectoryNavigation` 106-127 and `PreviewError` 129-152 select
  `.harness-workspaces__entry`/`__editor-surface`/`__editor [role="alert"]`; the rest already use
  testids; `Dark mode` 288-308) and its unchanged 3-test story spec.
- Shared APIs: `src/harness-ui/api/types.ts:460-676` and `:1514`, the 13 `HarnessUiApi` methods
  listed in the plan, `harnessErrorMessage`, the ported scoped-credentials/scoped-integrations/
  file-preview folders, the terminal entry, the helper `workspace-activity-model` and the testing
  helpers - all unchanged.
- The contract analog is `src/harness-ui/chat/session-activities/` (component, theme, template,
  README, spec) plus the same-entry `workspaces/harness-file-preview/` and the large-page
  precedent `projects/harness-projects-page/` (in-flight).

## Data shape

One presentational component over API projections. It lists `WorkspaceView[]`, `ProjectView[]`
(reverse lookup), `WorkspaceDirectoryEntry[]` for the current path, one open-file ledger
(`fileContent`, `activeFilePath`, `previewKind`, `fileImageUrl`), the create/dialog ledger
(`projectsCatalog`, `newTitle`, `newPath`, `newProjectId`, `creating`, `createError`,
`createNotice`), the folder-browser ledger (`browsePath`, `browseEntries`, `browseLoading`,
`browseBusy`, `browseError`, `newFolderName`) and the session ledger (`allSessions`,
`archivedSessionIds`, `selectedSessionIds`, `archiveBusy`, `archiveError`, `archiveNotice`,
`archiveForceAvailable`), with the row projection owned by `workspace-activity-model`. The port
changes neither the shape nor the API calls; only the storage location (folder), the styling
source (theme slots), the state-class hooks and the hook surface (testids plus `dcf-` ids) change.

## Throughput

- Blocking first steps: the shared checkout does not compile at planning time because of row 83's
  in-flight `graph-canvas` implementation (`public-api.ts:42`/`:295` flat exports plus
  `graph-canvas.component.spec.ts:423` TS18046). The implementer confirms a compiling tree before
  the scoped run and never touches row 83's files; the baseline was measured at the clean HEAD
  `71938345` in a detached worktree.
- Independent workstreams: none parallel - one implementer runs the two slices in sequence; S1
  creates `workspaces/harness-workspaces-page/` and S2 updates the shared prose, evidence and
  gates.
- Shared mutable state: `src/harness-ui/public-api.ts` (line 271) and `src/harness-ui/README.md`
  (one additive statement) are shared with rows 80-87; every edit is additive on this spec's own
  lines. The app page and app spec are consumed only by this slice.
- Smallest safe decomposition: one implementer for the two slices - the component, its spec,
  story and README are one coherent contract change.

## Decision

One shape is settled by the owner decision and the repository contract: move the flat component
into its own folder, move markup and styles out, express the look through a component `theme.ts`
(62 scalar slots plus the `sessionStateTone` record and its type alias), add `IDecafComponent` +
`@Dynamic()` + the media-service dark toggle, keep every behavior, signal, method, API call, i18n
key and attribute, add the stable testids and `dcf-` ids, and move the spec, story and app hooks
with it. The implementation admits no second valid shape, so no proposal subagent was started.

`DECISION FLAGGED FOR REVIEW: the three state classes (is-active, is-directory, is-running) become
the workspaceActive, entryDirectory and indexDotRunning theme slots, with the semantic state kept
on aria-current, data-state and data-indexing — the `dcf-` selector rule forbids the unprefixed
classes and a theme slot is the only palette-only way to keep the visual states; the alternative
(keeping the classes as unstyled hooks) would leave the active/directory/running cues with no
contract slot and the spec assertions on a non-conforming selector.`

`DECISION FLAGGED FOR REVIEW: the running index dot uses Tailwind's animate-pulse instead of the
current 1.4 s custom keyframes — a custom animation is a component-owned motion source and the
global a11y.scss guard collapses it anyway; animate-pulse is the vocabulary utility and keeps the
"running" feedback.`

The scoped-credentials gate's two importer pins were relaxed to the folder path with the
`../../projects/...` expected imports (lines 103 and 202); its `--contract` mode goes red until S1
moves the page, then green. Flagged here and in `checks.md`.

## Complexity

**5/10** — a 1867-line page with about 70 style rules (15 `color-mix`, 76 alias fallbacks, two dead
rules, a duplicated notice pair) moves into a folder and is rebuilt on 62 theme slots plus a
four-entry state-tone record, gains `IDecafComponent`/`@Dynamic()`/dark-mode wiring, 17 stable
testids and four `dcf-` ids; its 26-test spec is migrated (class selectors become testids, the
state-class assertions become slot/aria assertions) and extended with theme, contract-surface and
dark-mode tests; the app page, app spec and three story plays are re-pointed, one `public-api.ts`
line changes and one neighbouring gate is relaxed. No stored data, no new dependency and no
behavior change.

## Tokens

- planner: not available
- implementer: not available
- reviewer: not available (to be filled by the reviewer)

## Open questions

- None blocking. The two flagged decisions are the state-class replacement and the index-dot
  utility; the `harness.workspaces.activity.state.` key prefix stays consumer-owned (entry README
  line 196), so no i18n catalog is touched. The checkout hazard is a sequencing fact, not a task:
  the implementer waits for a compiling tree.

## Implementer report

Implemented 2026-12-16 in two slices on branch `newForAngularMigrations`, based on the planner's
Decision and evidence above. Base commit for this run `6f6cba05`; S1 commit `d9650857`; S2 commit
this one.

### What was built and why

**S1 - `HarnessWorkspacesPage` contract (criteria 1-11).**

- Moved `src/harness-ui/workspaces/harness-workspaces-page.component.{ts,spec.ts}` into
  `src/harness-ui/workspaces/harness-workspaces-page/` and deleted the flat files.
- Extracted the 549-line inline template into `harness-workspaces-page.component.html`, bound every
  class through `elementClass()` and the `theme.ts` slots, and replaced `is-active`/`is-directory`/
  `is-running` with the `workspaceActive`, `entryDirectory` and `indexDotRunning` slots (the
  semantic state stays on `aria-current`, `data-state` and `data-indexing`). Added the 17 static
  testids (`workspaces-header`, `workspaces-list`, `workspaces-list-state`, `workspaces-error`,
  `workspaces-files`, `workspaces-files-path`, `workspaces-files-state`, `workspaces-files-error`,
  `workspaces-entry`, `workspaces-editor`, `workspaces-editor-path`, `workspaces-editor-surface`,
  `workspaces-editor-state`, `workspaces-editor-error`, `workspaces-editor-empty`,
  `workspaces-archive-notice`, `workspaces-session-check`) while keeping the 29 existing static
  testids and the 8 dynamic patterns. Prefixed the four authored ids with `dcf-` and updated every
  `for`/`aria-labelledby`.
- Reduced the stylesheet to the `:host` block (`display: block`, `height: 100%`) in
  `harness-workspaces-page.component.scss`; the CanvasText colour moved to the `root` slot.
- Created `theme.ts` with `IHarnessWorkspacesPageTheme`, `harnessWorkspacesPageTheme`
  (`as const satisfies`), the 62 scalar slots and the `sessionStateTone` record keyed by the
  `WorkspaceSessionStateTone` alias (`running`, `waiting`, `idle`, `archived`). Everything is
  palette-only Tailwind with `dark:` counterparts; the off-palette hex values, `color-mix`
  literals, alias fallbacks, CSS system keywords, dead rules, keyframes and reduced-motion block
  are gone; the notice pair consolidated to one slot; the 900/520 px media blocks became
  `max-[900px]:`/`max-[520px]:` utilities; the measured sizes and font sizes stay exact; the
  single text-field focus pattern and the `focus-visible` outlines are applied.
- Added `@Dynamic()`, `CommonModule`, and the `IDecafComponent` surface (`className`, generated
  `uid` `dcf-harness-workspaces-page-<value>`, `locale`, `refreshing`, `enableDarkMode`,
  `elementClass`) plus the media-service dark-palette effect inside `untracked`. Preserved the
  selector, `terminalInteractions`, `sessionOpen`, the 39 signals, 6 computeds, 27 public methods,
  7 private helpers, `OnPush`, all API calls, roles, aria wiring and i18n keys; updated the class
  JSDoc to mention the theme and media service.
- Migrated the spec: helpers import from `../../testing/harness-ui-testing`, selectors use testids
  and fixture-driven dynamic ids (`workspace-<id>`, `workspace-session-<id>`,
  `workspaces-session-check`, `workspaces-archive-notice`), the active/directory assertions check
  the `workspaceActive`/`entryDirectory` slots and `aria-current`, and the four added tests prove
  the 62-slot/4-tone declaration, every slot and tone through the rendered DOM, the
  `IDecafComponent` surface, and the dark-palette reaction with an `NgxMediaService` stub. All 26
  behavior tests stay and still drive the rendered DOM.
- Updated `src/harness-ui/public-api.ts` line 271 to the folder export, the app page import, the
  app spec import and its `workspaces-entry`/`workspaces-editor-surface` selectors, and the three
  story plays (`FilePreview`, `DirectoryNavigation`, `PreviewError`) to `workspaces-entry`,
  `workspaces-editor-surface` and `workspaces-editor-error`. All 15 story exports and the closing
  `Dark mode` are kept and the story spec is unchanged.
- Wrote `src/harness-ui/workspaces/harness-workspaces-page/README.md` (what it is, consumer API,
  API flow, session projection and archive/409 rule, testid and `dcf-` id contract, translation
  keys, gotchas, scoped spec command).

**S2 - entry README, evidence and gates (criteria 12-15).**

- Added one additive line to `src/harness-ui/README.md`:
  `` `HarnessWorkspacesPage` (`workspaces/harness-workspaces-page/`) follows the same contract. ``
  Existing sibling lines are untouched and the remaining-inline parity sentence stays true.
- Filled the implementation gate block in `evidence/index.md` with the real output lines and exit
  statuses and kept the shared roadmap row 88 as the planner set it (row 87 and row 89 untouched).

### Deviations from the plan

- None in the component contract. Two gate-side updates were required (both flagged below): the
  old-id false positive in `check-harness-workspaces-page-contract.mjs` (substring match misread
  the mandated `data-testid="new-workspace-title"` as the retired `id` attribute) and the two
  leftover project-settings importer pins in the scoped-credentials gate (row 85 had already moved
  its component in `68967914`, leaving the gate red before this slice).
- `theme.ts` uses `bg-gray-50 dark:bg-white/[0.06]` for nested chip surfaces (project row, session
  row, index tag, browser list entry hover) following the projects page theme precedent, and
  `bg-white dark:bg-white/[0.03]` for every main pane/dialog surface as AC 5 requires.

### Flagged decisions

`DECISION FLAGGED FOR REVIEW: I fixed the workspaces-page gate's old-id check to match the id attribute at an attribute boundary ((?:^|\s)id="...") instead of a raw substring match — the raw check made AC 6 unsatisfiable because the mandated data-testid="new-workspace-title" ends in id="new-workspace-title"; the sibling run-graph-mini gate already uses this boundary pattern and a real id="new-workspace-title" attribute is still rejected. The alternative was leaving the gate red against an impossible pair of checks.`

`DECISION FLAGGED FOR REVIEW: I relaxed the scoped-credentials gate's two project-settings importer pins to src/harness-ui/projects/harness-project-settings/ with the ../harness-scoped-{credentials,integrations}/... expected imports — row 85's component was moved in 68967914 but its pins were left on the flat path, so the gate stayed red after this slice's own pins went green; the alternative was reporting the gate red for a sibling's stale pins. The change is confined to the same importer-pin array and mirrors the workspaces-page pin pattern.`

The planner's flagged decisions (`workspaceActive`/`entryDirectory`/`indexDotRunning` replacing the
state classes, and `animate-pulse` replacing the custom keyframes) are implemented as written.

### Difficulties

- The shared checkout compiled at start (row 83's `graph-canvas` move had landed), so no block.
- The workspaces-page gate's old-id substring rule collided with the mandated `new-workspace-*`
  testids (explained above).
- The scoped-credentials gate carried a stale row 85 pin from a sibling slice already committed.
- A spec test initially cleared the create notice by calling `startCreate()` after setting the
  notice signal; reordered the test state so both states render together.
- A sibling reviewer/implementer shares this checkout; only this slice's paths were staged and
  committed. `workdocs/.../check-harness-workspaces-page-contract.mjs` remains untracked like the
  other spec-folder planners' artifacts (only REPORT.md and evidence/index.md are tracked).

### Live-scenario result (prose only, no screenshots per POLICY 2026-12-16)

Checked the existing Storybook dev server on `localhost:6006` (`Components/Harness/Workspaces`),
without starting a second server. Default story: `[data-testid="workspaces-page"]` renders with
the `root` slot classes (`dcf-harness-workspaces ... text-gray-900 dark:text-white`), the active
workspace item carries `aria-current="true"` and the `workspaceActive` slot, the files tree shows
four `workspaces-entry` rows with a 36 px minimum height, the editor pane is present, and no
legacy `harness-workspaces__*`/`is-*` tokens remain (0 found). Dark mode story: `dcf-palette-dark`
is on both `html` and the component host, and the root computes white text. At 390 px width the
layout collapses to a single 296 px column with 8 px root padding, matching the `max-[520px]:`
rules. Console: 0 errors.

### Proofs at the reviewed HEAD

| Proof | Result |
| --- | --- |
| Scoped lib unit (`npm run test:fast -- --include=...`) | `2 files, 33 tests passed` (component 30, story 3), 5.66 s, exit 0 |
| App unit (`npm run test:app`) | `75 files, 439 tests passed`, 19.89 s, exit 0 |
| Lint (`rtk proxy npm run lint`) | `All files pass linting.`, exit 0 |
| Spec typecheck (`npx tsc -p tsconfig.spec.json --noEmit`) | `TypeScript: No errors found`, exit 0 |
| Lib typecheck (`npx tsc -p tsconfig.lib.json --noEmit --sourceMap`) | `TypeScript: No errors found`, exit 0 |
| Contract gate default | `check-harness-workspaces-page-contract: row 88 assigned to this spec`, exit 0 |
| Contract gate `--contract` | `check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green`, exit 0 |
| Scoped-credentials gate `--contract` | `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green`, exit 0 |
| Parent roadmap gate | `check-roadmap: 173 rows, 48 ported, 52 pending, 3 done, 33 in spec, 37 excluded`, exit 0 |

### Changed files

- `src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.ts` (new, from flat)
- `src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.html` (new)
- `src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.scss` (new)
- `src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts` (new, from flat)
- `src/harness-ui/workspaces/harness-workspaces-page/theme.ts` (new)
- `src/harness-ui/workspaces/harness-workspaces-page/README.md` (new)
- `src/harness-ui/workspaces/harness-workspaces-page.component.ts` (deleted)
- `src/harness-ui/workspaces/harness-workspaces-page.component.spec.ts` (deleted)
- `src/harness-ui/public-api.ts` (line 271 folder export)
- `src/harness-ui/README.md` (one additive contract line)
- `src/app/pages/harness/workspaces/workspaces.page.ts` (folder import)
- `src/app/pages/harness/workspaces/workspaces.page.spec.ts` (folder import and testid selectors)
- `src/stories/harness-ui/harness-workspaces-page.stories.ts` (three play selectors)
- `workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs` (workspaces-page pins from the planner plus the row 85 pins, flagged)
- `workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs` (old-id boundary fix, flagged; untracked spec-folder artifact)
- `workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/evidence/index.md` (implementation gate block)
- `workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/REPORT.md` (this report)

### Documented symbols

- `IHarnessWorkspacesPageTheme`, `harnessWorkspacesPageTheme`, `WorkspaceSessionStateTone` in
  `src/harness-ui/workspaces/harness-workspaces-page/theme.ts` (new JSDoc with every `@property`).
- `HarnessWorkspacesPage` class JSDoc updated (theme and media-service note); every touched method
  kept its existing JSDoc unchanged.
- `HarnessWorkspacesPage` and `HarnessWorkspacesPageContract` gate script module JSDoc updated for
  the boundary check; no other production symbol changed its documentation contract.

## Review round 1 (coordinator findings B1/B2)

Head at review: `7c13febf`. Both findings fixed on top of it in one review-round commit.

### B1 - theme variants no longer stack conflicting base utilities

The base slots keep the neutral palette; the state slots now repeat only the base layout,
typography, focus and disabled tokens and carry one value per colour property. The JSDoc's
"repeat the base classes" claim was corrected to state the decisions/board cascade rule.

- `buttonPrimary` (`theme.ts`): removed `border-gray-200 bg-transparent text-gray-900` and the dark
  resets; keeps `border`, the layout/typography/focus/disabled tokens, then
  `border-primary-600 bg-primary-500 text-white dark:border-primary-500 dark:bg-primary-500
  dark:text-white`.
- `workspaceActive` (`theme.ts`): removed `border-transparent bg-transparent hover:bg-gray-100
  text-gray-900` and the dark resets; keeps `border` and the layout/focus tokens, then
  `border-primary-500 bg-primary-50 text-primary-500 hover:bg-primary-50 dark:border-primary-400
  dark:bg-primary-500/[0.12] dark:text-primary-400 dark:hover:bg-primary-500/[0.12]`.
- `indexDotRunning` already carried only the warning fill (no success base), confirmed unchanged.
- `src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts`
  gained the decisions-slice cascade assertion: the active workspace item holds the
  `workspaceActive` palette classes and NOT `bg-transparent`/`text-gray-900`/`border-transparent`
  (light and dark), the inactive item holds the base resets and no state classes, the primary
  button holds `bg-primary-500`/`text-white`/`border-primary-600` and no base resets, the quiet
  button keeps the base resets and no primary state, and `compiledUtilityValue` reads the compiled
  `src/assets/core.css` declarations for all of them.

Computed values in the Storybook dev server (Chromium, `localhost:6006`), before -> after:

| State | Before | After |
| --- | --- | --- |
| Light active workspace background | `rgba(0, 0, 0, 0)` | `oklch(0.946598 0.022335 287.201)` (primary-50) |
| Light active workspace border | `rgba(0, 0, 0, 0)` | `rgb(91, 46, 204)` (primary-500) |
| Light primary button background | `rgba(0, 0, 0, 0)` | `rgb(91, 46, 204)` (primary-500) |
| Light primary button text | `rgb(255, 255, 255)` | `rgb(255, 255, 255)` (now on the primary fill) |
| Dark active workspace background | `rgba(0, 0, 0, 0)` (same as inactive) | `oklab(0.466031 0.0659164 -0.212933 / 0.12)` (primary 12 %) |
| Dark active workspace border/text | `rgba(0, 0, 0, 0)` / `rgb(255, 255, 255)` | `oklch(0.62622 0.156047 287.201)` (primary-400) both |
| Dark inactive workspace | transparent / white | unchanged (differentiated from active) |
| Dark primary button background | `rgba(0, 0, 0, 0)` | `rgb(91, 46, 204)` (primary-500) |

### B2 - Playwright workspaces suite re-pointed

`tests/playwright/workspaces/workspace-activity.e2e.ts` no longer reads the deleted flat component
path and no longer emits or selects `.harness-workspaces__*`: it renders the activity markup from
`workspace-activity-model` through the new `theme.ts` slots, includes the compiled
`src/assets/core.css`, uses the stable testids (`workspace-activity`, `workspace-index-tag`,
`workspace-session-<id>`, `workspace-archived-session-<id>`, `workspaces-session-check`, ...) and
selects active rows with `li[data-testid^="workspace-session-"]`. The suite's `playwright.config.ts`
comment no longer claims inline styles. The file compiles:
`npx tsc --noEmit --ignoreConfig --target ES2022 --module NodeNext --moduleResolution NodeNext
--skipLibCheck --esModuleInterop --strict --types node tests/playwright/workspaces/workspace-activity.e2e.ts`
-> `TypeScript: No errors found`, exit 0. A full Playwright run was not executed: the suite builds
its page statically and writes PNGs, which `POLICY.md` (2026-12-16) excludes from port evidence.

### Review-round proofs

- Scoped lib unit: 2 files, 34 tests passed (component 31 = 26 behavior + 5 contract, story 3); 6.06 s; exit 0
- App unit: 75 files, 439 tests passed; 21.22 s; exit 0
- Lint: `All files pass linting.`, exit 0
- Spec typecheck: `TypeScript: No errors found`, exit 0
- Lib typecheck: `TypeScript: No errors found`, exit 0
- Contract gate default: `check-harness-workspaces-page-contract: row 88 assigned to this spec`, exit 0
- Contract gate `--contract`: `check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green`, exit 0
- Scoped-credentials gate `--contract`: `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green`, exit 0
- Roadmap gate: `check-roadmap: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded`, exit 0
- E2E compile: `TypeScript: No errors found`, exit 0

### Round-1 changed files

- `src/harness-ui/workspaces/harness-workspaces-page/theme.ts` (state slots and JSDoc)
- `src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts` (cascade assertion)
- `tests/playwright/workspaces/workspace-activity.e2e.ts` (folder path, theme slots, testids)
- `tests/playwright/workspaces/playwright.config.ts` (comment)
- `workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/REPORT.md` and `evidence/index.md`
