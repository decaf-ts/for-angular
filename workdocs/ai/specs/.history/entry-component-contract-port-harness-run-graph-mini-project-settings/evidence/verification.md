# Verification — entry component contract port, harness-ui slice (run graph mini and project settings)

Reviewer run: 2026-12-16, branch `newForAngularMigrations`. Reviewed state: the three delivery
commits `a3a2ce23` (S1, `RunGraphMini`), `68967914` (S2, `HarnessProjectSettings`) and `a4bfdd59`
(S3, docs/evidence) on base `55f90bc1`; no uncommitted change exists in the delivery's own files.
The shared checkout also carries the planner's uncommitted `roadmap.md`/`evidence/inventory.tsv`
rows and a partially updated `graphify-out/`; sibling slices (row 86 and later) were read only
where they share those files and were not judged. No screenshot was produced, stored or indexed
(`POLICY.md`, 2026-12-16); the live check is prose below.

## Gates rerun at the reviewed state

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/graph/run-graph-mini.component.spec.ts' --include='**/graph/run-graph-mini/run-graph-mini.component.spec.ts' --include='**/harness-run-graph-mini.stories.spec.ts' --include='**/projects/harness-project-settings.component.spec.ts' --include='**/projects/harness-project-settings/harness-project-settings.component.spec.ts' --include='**/harness-project-settings.stories.spec.ts' --include='**/harness-workspace-session.page.spec.ts'` | `Test Files 5 passed (5)` / `Tests 49 passed (49)`; 5.09 s (mini 12, mini story 3, settings 22, settings story 2, workspace-session page 10) — matches the evidence index |
| App unit | `npm run test:app` | `Test Files 75 passed (75)` / `Tests 439 passed (439)`; 20.77 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/check-harness-run-graph-mini-project-settings-contract.mjs` | `check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec`, exit 0 |
| Contract (gate) | `node .../check-harness-run-graph-mini-project-settings-contract.mjs --contract` | `check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 58 pending, 3 done, 27 in spec, 37 excluded`, exit 0 (counts advanced by sibling rows 86-87 in the shared checkout; the evidence index recorded 60/25 earlier) |
| Parent roadmap contract | `node .../check-roadmap.mjs --contract` | `... 27 in spec, 37 excluded, contract green`, exit 0 |
| `graph-layout.ts` | `sha256sum src/harness-ui/graph/graph-layout.ts`; `git diff 55f90bc1..HEAD --stat -- src/harness-ui/graph/graph-layout.ts` | `b0773b4f98260e98773c5ed0b0089f88a6a13c803efdb43684b93221675439b1` = the gate constant; empty diff |

## Contract items and flagged decisions

- Both folders hold the six artifacts (`component.ts/.html/.scss`, `theme.ts`, `component.spec.ts`,
  `README.md`); the flat files and specs are gone (`ls` reports "No such file"); `public-api.ts`
  exports both from the folder paths (lines 256 and 296); the workspace page imports the mini and
  the projects page imports the settings from their folder paths.
- Theme contracts: mini `IHarnessRunGraphMiniTheme`/`harnessRunGraphMiniTheme` with exactly the 11
  scalar slots; settings `IHarnessProjectSettingsTheme`/`harnessProjectSettingsTheme` with exactly
  the 22 scalar slots; both `as const satisfies`; the templates bind `theme.` slots and
  `elementClass()`.
- `@Dynamic()`, `implements IDecafComponent` (`className`, generated `uid`, `locale`, `refreshing`,
  `enableDarkMode`, `elementClass`), preserved `ChangeDetectionStrategy.OnPush`, and the dark
  palette effect toggles `AngularEngineKeys.DARK_PALETTE_CLASS` from
  `NgxMediaService.isDarkModeSignal()` inside `untracked` in both classes.
- Palette-only: independent grep over the four production files of each folder for hex,
  `color-mix(`, `--dcf-alias-`, `Canvas|CanvasText|ActiveText|Highlight|Mark|GrayText` and relative
  `(../)+lib/` imports finds no product hit (only doc prose); each `.scss` holds one `:host
  { display: block }` block; the contract gate's palette/alias/keyword/import scans pass.
- Public contracts preserved: selectors; mini inputs `graph`/`projectId`/`rootTaskId`/`label` with
  `null`/`null`/`null`/`''`; settings no-input/no-output native surface; mini `view`/`loading`/
  `error` signals, `effectiveView`/`layout`/`summary` computeds and `load`; settings' nine signals,
  `selectedProject`, non-nullable `form`, eight public methods and three private helpers; all roles,
  aria wiring, `<title>`s, the 18-character truncation and every `harness.graph.*`/
  `harness.projects.*`/`harness.common.*` key unchanged. The settings class body diff against base
  is additive only (theme/media/`IDecafComponent` members, `elementClass`, `textareaClass`,
  `formRowClass`); `commitWorkspace`, `setWorkspaceLocked`, `resetForm`, `load`, `cancel`,
  `selectProject` are byte-identical to base.
- Hooks: six `run-graph-mini*` testids plus the settings testids (`project-settings`,
  `settings-project-select`, `settings-edit`, `settings-edit-panel`, `settings-error`,
  `settings-empty`, `settings-saved`, `settings-facts`, the four `settings-fact-<key>` rows, the
  three confirmation testids and `settings-save`); the five ids are `dcf-settings-project`,
  `dcf-settings-edit-panel`, `dcf-settings-description`, `dcf-settings-branch`,
  `dcf-settings-visibility`, every `for` resolves and `aria-controls` equals the form id
  (`#dcf-settings-edit-panel`). No file selects `.harness-run-graph__*`/`.harness-project-settings__*`
  or imports a flat path (grep + gate flat-import scan).
- READMEs read: consumer API, data flow, i18n, data-testid contract, Gotchas and the scoped spec
  command in both; hosted children and bindings documented in the settings README. Entry README
  names both components additively (lines 30-33).
- Stories: mini 8 exports and settings 7 exports, each closing `Dark mode` with the in-canvas
  toggle; the mini story is untouched; the settings story changed only its three play selectors;
  both story specs are unchanged and green.
- Flagged decision — contract-gate old-id scan patched to `(?:^|\s)id="<old-id>"`: accepted. Node
  check at this head: `(?:^|\s)id="settings-edit-panel"` matches `<form id="settings-edit-panel">`
  (`true`) but not `data-testid="settings-edit-panel"` (`false`), and the prefixed ids do not match;
  the mandated testid string no longer false-positives and a real old id still fails.
- Flagged decision — settings `EditPanel`/`Save` plays re-pointed from `#settings-edit-panel` to
  `[data-testid="settings-edit-panel"]`: accepted and required by AC 15; both plays ran green in the
  live Storybook check below.
- Flagged decision — root `aria-label` (`harness.projects.settingsTitle`) on the settings section:
  accepted; it names the section, both axe renders pass, and no attribute or behaviour was removed.
- Planner flagged decisions (folder moves, 11/22 theme shapes, additive testids/`dcf-` ids, SVG
  `stroke-dasharray` attributes) were implemented as planned.

## Checks

| Check | Verdict | Evidence |
| --- | --- | --- |
| C1 mini artifacts, flat files gone, folder export | pass | six artifacts listed; flat `.ts`/`.spec.ts` absent; `public-api.ts:296` exports `./graph/run-graph-mini/run-graph-mini.component`; contract gate green |
| C2 mini `templateUrl`/`styleUrl`, no inline template/styles/host, `.scss` only `:host` | pass | metadata read; `.scss` 3 lines, one `:host` block, no component rule/media/keyframes; gate green |
| C3 mini public contract, OnPush, 7 behavior tests | pass | selector/inputs/defaults/no outputs/signals/computeds/`load`/OnPush/JSDoc present; class body diff vs base additive only; 7 behavior tests present and green |
| C4 mini 11 slots and DOM walk | pass | `Object.keys` exact 11; the spec walks all 11 slots through the DOM from `harnessRunGraphMiniTheme` (state and error mounted separately); theme slot assertions green |
| C5 mini palette-only, 220 px cap, dash attributes, no scss rule | pass | grep clean; viewport slot carries `max-h-[220px]`; template binds `[attr.stroke-dasharray]` (`null` base, `'5 4'` depends) — spec asserts `[null, '5 4']`; `.scss` host-only |
| C6 mini a11y, testids, i18n | pass | template keeps `aria-busy`, status/alert/group/img roles, viewport and svg labels, title elements, truncation; six testids render (live + spec); all 11 keys present in en/pt (gate) |
| C7 mini behaviors | pass | loading/error/empty/supplied graph/label/viewport/axe tests green; layout reads the unchanged `graph-layout.ts` |
| C8 mini `IDecafComponent`, `@Dynamic`, dark toggle in `untracked` | pass | class read; spec asserts the signal surface, generated `uid` prefix, caller class joining and dark toggle on/off with `enableDarkMode` |
| C9 mini consumers | pass | workspace page imports folder path and hosts by tag; app spec selects `run-graph-mini-svg` and its `title`s; lib page spec and page story keep tag queries; no flat import or old selector (grep + gate) |
| C10 settings artifacts, flat files gone, folder export | pass | six artifacts; flat files absent; `public-api.ts:256` folder export; gate green |
| C11 settings `templateUrl`/`styleUrl`, no inline template/styles/host, `.scss` only `:host` | pass | metadata read; `.scss` 3 lines `:host` only; gate green |
| C12 settings public contract, OnPush, 18 behavior tests | pass | nine signals, `selectedProject`, `form`, eight public methods, three private helpers, OnPush and JSDoc present; class body diff vs base additive only; 18 behavior tests green |
| C13 settings 22 slots and DOM walk | pass | exact key set asserted; the spec walks all 22 slots through the DOM (summary/form/confirm/saved/error/empty states), including the converted `factTerm`/`fieldTextarea` claims |
| C14 settings palette-only, focus pattern, 480 px and `[hidden]` utilities | pass | grep clean (`#ffffff` absent); `fieldControl` carries the single focus pattern (live: primary border + 3 px ring, buttons keep `focus-visible` outline); 390 px live = one grid track, no overflow; collapsed form live = `display: none` |
| C15 settings labels, aria, testids, `dcf-` ids, hosted children | pass | template read + live: labels/`for` resolve, `aria-expanded`/`aria-controls`, `aria-live` confirmation, all testids (live fact rows `settings-fact-{workspace,branch,visibility,description}`), five prefixed ids, three hosted children with unchanged bindings |
| C16 settings behaviors | pass | load/empty/error, first-project selection, summary refresh, edit prefill/reset/focus restore, save pipeline + saved status, the full confirmation state machine (direct first assign, inline confirm, frozen picker, confirmed target wins, cancel restore), disabled states and both axe renders — 18 tests green |
| C17 settings `IDecafComponent`, `@Dynamic`, dark toggle, spec conversion | pass | class read; spec has no class queries (gate), the two inline-CSS claims are now `fieldTextarea`/`factTerm` slot assertions bound to the rendered element; theme/surface/dark tests green |
| C18 settings consumers and story | pass | projects page imports folder path; app spec imports folder path and selects `settings-fact*`, `settings-edit-panel`, `#dcf-settings-description`; story keeps 7 exports + `Dark mode`; plays re-pointed and green live; no old class/id or flat import |
| C19 settings README | pass | sections read: what it is, consumer API, API flow, workspace confirmation rule, i18n, data-testid contract, `dcf-` ids, hosted children, gotchas, spec command |
| C20 entry README | pass | additive statement naming `RunGraphMini` and `HarnessProjectSettings`; remaining-inline parity statement intact |
| C21 evidence index | pass | implementation block records every gate with its real output; matches this rerun (roadmap counts drifted with sibling rows); no screenshot path |
| C22 shared roadmap and gates | pass | rows 84/85 are `in spec entry-component-contract-port-harness-run-graph-mini-project-settings` in `roadmap.md` and `inventory.tsv`; row 83 stays the canvas spec's; row 86 is the projects-page spec's; roadmap default and `--contract`, contract state and `--contract` all exit 0 (rows live in the working tree — see closing actions) |
| C23 scoped and app runs, lint, both typechecks | pass | 5 files / 49 tests; 75 files / 439 tests; `All files pass linting.`; both `tsc` exit 0 |

## Live scenario (prose only, `POLICY.md`)

Reused the Storybook dev server already up on port 6006 (nothing started or stopped); checked the
built stories through their iframe URLs and read the DOM/computed styles, no screenshot.

- `Components/Harness/Run Graph Mini` — Default renders 6 nodes, 2 edges, the translated visible
  title "Task graph", the accessible viewport (`role="group"`, `tabindex="0"`), the node titles
  with translated statuses ("To do", "In progress", "Done"...), 18-character truncation
  ("Classify inbound …"), the dash attributes and the stable testids. Error story shows
  "Graph unavailable." with `role="alert"` in the danger tone; empty/loading states reachable.
- `Components/Harness/Project Settings` — Default renders the `project-ops` select, the four
  `settings-fact-*` rows (picked up by the app spec's selector), the collapsed
  `settings-edit-panel` (`display:none`, id `dcf-settings-edit-panel`, `aria-controls` matching),
  the root `aria-label` "Project settings" and the three hosted child components. `Edit panel`
  opens the form prefilled (description/branch/visibility), focuses the description textarea
  (`96px` min-height, `resize: vertical`), and at 390 px the form collapses to one grid track with
  no horizontal overflow; the focused text field shows the primary border plus the 3 px ring while
  the unfocused field keeps the neutral border. `Save` persists through the demo API and shows
  `settings-saved` ("Saved", `role="status"`, success tone) with the panel collapsed. Error story
  shows `Projects unavailable.` with `role="alert"`; Empty shows "No projects yet." with
  `role="status"` and no select.
- Both closing `Dark mode` stories enter dark: the host carries `dcf-palette-dark` and the canva
  toggle works both ways (toggle to light removes the class and restores the dark text colour;
  toggle back re-adds it). The mini text and node titles are white, viewport `bg-white/[0.03]` with
  a gray-700 border; the settings root text is white, fact terms the gray-400 pairing, the pill
  `bg-white/10` with gray-700 border and the form `bg-white/[0.03]` with gray-700 border.

One pre-existing defect was observed and is reported as a note, not a block: the mini's
`summary` computed calls `TranslateService.instant` outside any signal, so in Storybook the SVG
accessible name stays the raw key `harness.graph.miniSummary` even after the catalogue loads. The
component and story code that causes this are byte-identical to base (the port did not introduce
or change it), so it is out-of-scope for this delivery.

## Code-reviewer findings (`code-reviewer` skill: `rules/universal.md`, `languages/typescript.md`)

- PR analyzer over base..HEAD (13 commits incl. siblings) flagged no high issue; the two
  `sql_concatenation` hits are `graphify-out/graph.json` and a sibling workflow-canvas template,
  not this delivery; the two `analyzer_disable` hits are the pre-existing, justified
  `component-class-suffix` eslint comments on the two moved classes.
- Quality checker: both component `.ts` files score 100; remaining smells are theme-token
  "magic numbers" and spec test names (false positives per the skill's do-not-flag list). No SOLID
  violations, no `any`, no `@ts-ignore`, no debug statements, no floating promises; subscriptions
  use `takeUntilDestroyed`; no security-relevant sink touched by the port.
- No blocking finding.

## Notes (non-blocking)

1. The settings story module JSDoc still says "The component exposes no inputs or outputs." The
   component now has the `IDecafComponent` inputs/models; the component README states it precisely.
   Fix the one sentence when the closing docs are touched.
2. The mini README says `graph/layout` helpers once; the helper is `src/harness-ui/graph/graph-layout.ts`
   (named correctly twice in the same README).
3. `projects.page.spec.ts` selects facts with `[data-testid^="settings-fact"]`, which also matches
   the `settings-facts` container; the assertion stays true but no longer distinguishes the rows.
   The row testids are proven by the component spec and the contract gate. Consider
   `[data-testid^="settings-fact-"]`.
4. The four fact rows bind `[attr.data-testid]="'settings-fact-' + 'workspace'"` (constant
   concatenation) because the gate requires the dynamic expression substring; a static
   `data-testid="settings-fact-workspace"` plus a gate that matches `data-testid="settings-fact-`
   would read cleaner.
5. `expectSlotRendered` (both specs, copied from the picker analog) proves a slot class appears
   somewhere in the DOM, not on the intended element; it would still fail if a slot were dropped,
   so the check holds, but the binding is not pinned per element.
6. The mini's node `edge`/`edgeDepends` strokes now differ slightly (gray-400/gray-500 vs the
   identical stroke the base used with only the dash), and the settings error line gains
   `text-[0.85rem]`; both are look normalisations of the palette port, not behaviour changes.
7. Roadmap gate counts in `evidence/index.md` (60 pending / 25 in spec) differ from the current
   run (58 / 27) because sibling rows advanced in the shared checkout; the gate's result line and
   exit 0 are what the check requires.

## Closing actions for the orchestrator

- The shared `roadmap.md` and `evidence/inventory.tsv` rows 84-85 (and the sibling rows in the
  same files) exist only in the working tree, not in the reviewed commits; the closing chore must
  stage them.
- The implementer bypassed the lefthook `pre-commit` (`--no-verify`), so graphify never ran: the
  committed `HEAD:graphify-out/graph.json` still lists both components at their flat paths, and
  the working-tree graph has the mini folder but still the flat settings paths. The closing commit
  must run normally (the hook runs `graphify update .` and stages `graph.json` +
  `GRAPH_REPORT.md`) or run `graphify update .` itself and stage both files in that commit.

## Tokens

- reviewer: not available (the harness exposes no input/output token counters for this run)

## Verdict

APPROVED - 0 blocking findings; the notes and the two closing actions above are non-blocking.
