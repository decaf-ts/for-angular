# REPORT — entry component contract port, gen-ui schedule and gantt

**Base commit:** `a4bfdd598f19ace13cb2e8500ef20e634f25ceeb` (branch `newForAngularMigrations`, 2026-12-16; the shared checkout was mid-move for harness-ui row 86, so the baseline gates were measured in a detached worktree at this commit)

## Cross-reference and owner instruction

This is the next spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3) and the delivered
in-tree slices (`entry-component-contract-port-recovery-card-genui-visual/` is the gen-ui
precedent). This spec takes rows 102 (`GenuiGanttComponent`) and 103 (`GenuiScheduleComponent`),
the next two `pending` gen-ui rows in roadmap order; rows 93-101 belong to other entries and are
out of scope.

Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 102 and 103 are set to
`in spec entry-component-contract-port-genui-gantt-schedule` in `roadmap.md` (status and spec
column) and in `evidence/inventory.tsv` (status column; the parent gate compares the two files, so
both move together). Rows 101 (`excluded`, graph editor) and 104 (`pending`) are untouched.

**Shared-file sequencing.** No file is shared with the in-flight harness-ui rows 86-92: those
touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only. Within
this spec, S1 and S2 both edit `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts` and
`src/gen-ui/components/genui-palette.spec.ts`, and a moved class without its import updates turns
the tree-wide spec typecheck red, so the slices run sequentially (S1 then S2). S3 owns the single
`src/gen-ui/README.md` edit after both. The gen-ui entry surface is not touched by any other
in-flight spec (rows 7-8 delivered).

## Playbook: feature

Route: **feature** via `spec-lean`. Two existing gen-ui renderers reach the component contract in
three sequential slices; their theme contract, stories, READMEs, evidence and the shared roadmap
state ship with them. No screenshot evidence is produced or required (`POLICY.md`, 2026-12-16).

## Trace

- Schedule current state: `src/gen-ui/components/renderers/genui-schedule.component.ts` (257
  lines; inputs at 109/111; signals at 114/116; computeds at 119/122/124/135/140/148; `t` at 156;
  methods 160-256), `genui-schedule.component.html` (94 lines; `data-genui-schedule` and `data-view`
  at 2, axis at 20-27, rows at 29-88, event at 38-68, tooltip at 70-84),
  `genui-schedule.component.scss` (344 lines; palette use/include at 1-3; 32 hex occurrences),
  `genui-schedule.component.spec.ts` (311 lines, 9 tests, stylesheet read at 49-51).
- Gantt current state: `src/gen-ui/components/renderers/genui-gantt.component.ts` (462 lines;
  interfaces 23-80; `readableOn` 113-128 with hex at 127; `@Component` 142-148; inputs 153/155;
  signals 158-164; computeds 167-275; methods 277-461), `genui-gantt.component.html` (316 lines;
  `data-genui-gantt` at 2, viewport 28-32, axis 40-76, groups 82-181, task template 189-315,
  tooltip 279-311), `genui-gantt.component.scss` (933 lines; palette use/include at 1-3; 81 hex
  occurrences including `#042f14`, `#0b1630`, `#0f172a`, `#202124`, `#555`, `#8885`),
  `genui-gantt.component.spec.ts` (352 lines, 11 tests, stylesheet read at 54-56).
- Consumers and wiring: `src/gen-ui/index.ts:51-52`; `src/gen-ui/genui.module.ts:8-9` and the
  `COMPONENTS` list 19-20; `src/gen-ui/components/genui-node/genui-node.component.ts:17-18` (tags
  rendered at `genui-node.component.html:779`/`:783`); `src/gen-ui/components/genui-palette.spec.ts`
  imports 12-13 and component table 43-44.
- Stories: `src/stories/gen-ui/genui-renderers.stories.ts` (161 lines; `ScheduleWeek` 50,
  `ScheduleTimeline` 53, `Gantt` 58, closing `Dark mode` 143) drives the block renderer and names
  neither class nor tag, which is why the roadmap records `no story` for both rows. The
  per-component precedent is `src/stories/gen-ui/genui-visual.stories.ts` plus its 3-test story
  spec.
- Entry README: `src/gen-ui/README.md` documents the additive renderers at line 31 (gantt bullets
  at 49), the theming contract at 100-115 (the `ngx-decaf-genui-schedule` example at 111) and the
  visual renderer from 117; it names the schedule tag but neither class.
- Logic that must not move: `src/gen-ui/schedule-data.ts`, `src/gen-ui/limits.ts`,
  `src/gen-ui/types.ts` (`GenuiSchedule*`/`GenuiGantt*`, 1825-1950),
  `src/gen-ui/i18n/genui-i18n.ts` (`block.schedule.*` 75-77, `block.gantt.*` 78-89 plus the pt
  catalog) and `src/gen-ui/render-context.ts:103` (`GenuiBlockState`); all stay unchanged.
- Neither component declares a change-detection strategy; per `POLICY.md` none is added.

## Data shape

Two presentation-only renderers. Each receives a validated `GenuiSchedule`/`GenuiGantt` node plus
the shared `GenuiBlockState`, projects axis geometry, rows, tracks, milestones and progress into
local signals, and fires `state().fire(action, payload)` when a node carries an action. Nothing is
persisted or fetched, so the data shape does not change; only the storage location (folders), the
styling source (palette-only token SCSS plus `theme.ts` class slots) and the registration metadata
do.

## Throughput

- Blocking first steps: none in this spec's own files. The two slices are sequential because of the
  four shared wiring files; no file is shared with the in-flight harness-ui rows 86-92.
- Independent workstreams: none inside this spec - S1 then S2, then S3.
- Shared mutable state: `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
  `src/gen-ui/components/genui-node/genui-node.component.ts`,
  `src/gen-ui/components/genui-palette.spec.ts` (S1/S2, sequenced) and `src/gen-ui/README.md`
  (S3).
- Smallest safe decomposition: one implementer running the three slices in order (two medium
  components, 719 class lines and 1277 stylesheet lines together, one contract shape).

## Decision

One shape is settled by the program contract and the gen-ui precedent: move each component into a
per-component folder under `src/gen-ui/components/`, take its class hooks from `theme.ts` slots
(current hook names byte for byte), make the existing token-based SCSS palette-only and keep the
`_genui-palette.scss` dark mixin, add `IDecafComponent` + `@Dynamic()` + the media-service dark
toggle, keep every behavior, public member and `data-genui-*` hook, write both READMEs and add the
two per-component story sets closing with `Dark mode`.

DECISION FLAGGED FOR REVIEW: two components in one spec with sequential slices, versus two
separate specs - rows 102 and 103 are the next two `pending` in-scope rows, both under the
1144-line solo benchmark (462 and 257 class lines), and they share only the four wiring files and
the entry README; separate specs would re-plan the same wiring twice while still sequencing at it.

DECISION FLAGGED FOR REVIEW: move the renderers out of the shared `components/renderers/` folder
into `components/genui-schedule/` and `components/genui-gantt/`, versus keeping them flat there -
the component skill puts `theme.ts` and the README per component, and `renderers/` hosts three
components and cannot own one component's `theme.ts`/README; the move costs one import edit in each
of four files per component.

DECISION FLAGGED FOR REVIEW: `theme.ts` holds class-name slots (15 schedule, 29 gantt) whose
values are the current hooks byte for byte, and colours stay in the token-based `.scss` compiled
with `_genui-palette.scss`, versus Tailwind utility slots with renamed `dcf-genui-*` hooks - the
entry's published styling system is design-system token SCSS (the entry README and the delivered
`genui-visual` define it), the component specs and the ancestor social-post spec select the current
hooks, and POLICY's palette-only rule is enforced as zero off-palette hex through the token chain.
The Tailwind shape would change a published selector contract nobody asked to change.

DECISION FLAGGED FOR REVIEW: the gantt ink helper (`readableOn`) returns
`var(--dcf-color-contrast-black)` or `var(--dcf-color-contrast-white)` from the unchanged luminance
threshold 0.179, versus keeping the `#0d0d0d`/`#ffffff` literals - the palette-only rule bans the
near-black literal, and the contrast tokens exist for exactly this ink role. The threshold and the
chosen contrast direction are unchanged, so a model-supplied fill still gets readable text.

DECISION FLAGGED FOR REVIEW: new per-component story files (schedule: `Default`, `Timeline`,
`Empty`, `Dark mode`; gantt: `Default`, `GroupedAxis`, `Empty`, `Dark mode`) with 3-test story
specs, versus extending `genui-renderers.stories.ts` - the roadmap reads both rows as `no story`
because that file names neither class nor tag, and the entry convention is one story file per
component (`genui-visual`, `genui-panel-dock`, the engines).

DECISION FLAGGED FOR REVIEW: the four shared wiring files are edited by both slices, sequentially,
versus one S3 wiring slice - each component's moved spec and the palette spec import would not
compile between the move and a deferred wiring edit, so a wiring slice at the end would leave the
tree-wide typecheck red mid-delivery.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Gen UI/Schedule` and `Components/Gen UI/Gantt` in light and dark: the schedule week
board with grouped and bare rows, the timeline lane, the empty state and the event tooltip/action;
the gantt date roadmap with progress, milestone and now marker, the per-group axis, the collapsed
summary bracket and the task tooltip; both `Dark mode` stories enter dark with the in-canvas
toggle. It passes when the scoped spec runs are green and the contract gate exits 0 in both modes;
the visual check is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially - both components, their templates, stylesheets, specs, the palette mixin, the palette
spec membership and the schedule-data helpers exist and behave as specified; the contract
artifacts (`theme.ts`, folder READMEs, per-component stories, `@Dynamic()`, `IDecafComponent`, dark
toggle, palette-only styling) are missing, and both sit in the shared `renderers/` folder.

## Baseline gates

Measured in a detached worktree at HEAD `a4bfdd59` (the shared checkout was mid-move for row 86, so
the tree carried the untracked `src/harness-ui/projects/harness-projects-page/` folder; the
worktree is a clean HEAD checkout with the checkout's `node_modules` linked):

- Scoped lib unit: `npm run test:fast -- --include='**/genui-gantt.component.spec.ts' --include='**/genui-schedule.component.spec.ts' --include='**/genui-palette.spec.ts'`
  → 3 files, 31 tests passed (2.97 s): schedule 9, gantt 11, palette 11.
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
  → `TypeScript: No errors found`, exit 0 (re-confirmed in the shared tree as well).
- Parent roadmap gate after the rows 102-103 assignment:
  `check-roadmap: 173 rows, 48 ported, 56 pending, 3 done, 29 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode; red in `--contract` mode before implementation by
  design (30 errors: flat files still present, no folders, no theme/README/story/wiring/entry-README
  updates). Commands and outputs: `evidence/index.md`.

## Complexity

**7/10** — two presentation-only renderers (462 and 257 class lines, 933 and 344 stylesheet lines)
move into per-component folders and are rebuilt on 15 + 29 theme slots with a palette-only
conversion of 113 hex occurrences across two stylesheets and the gantt ink helper, gain
`IDecafComponent`/`@Dynamic()`/dark-mode wiring, two READMEs, theme-contract spec assertions and two
new story sets with play functions, while keeping every public member, behavior and
`data-genui-*` hook intact; four wiring files sequence the slices; no route, persistence or public
symbol change.

## Tokens

- planner: not available (the harness exposes no token counter for this run)
- implementer: not available (the harness exposes no token counter for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the pairing, the sequential slices, the folder moves, the theme shapes, the palette
conversion and the stories are flagged above for the owner and do not stop the deliverable.

## Implementation (implementer report)

Delivered 2026-12-16 in three slice commits on `newForAngularMigrations`: `afc908f2` (S1,
schedule), `954e255b` (S2, gantt) and the S3 commit carrying this report, the evidence index, the
entry README and the roadmap state.

### What was built

- **S1, schedule.** `GenuiScheduleComponent` moved from `components/renderers/` to
  `components/genui-schedule/` (`genui-schedule.component.ts/.html/.scss/.spec.ts`), with a new
  `theme.ts` (`IGenuiScheduleTheme` + `genuiScheduleTheme`, the 15 published slots byte for byte)
  and a folder `README.md`. The class now carries `@Dynamic()`, `implements IDecafComponent`
  (`className`, generated `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`),
  injects `NgxMediaService` and toggles `AngularEngineKeys.DARK_PALETTE_CLASS` inside `untracked`;
  `styleUrl` replaced `styleUrls`. Every slot is bound in the template and the root binds
  `elementClass()`. The stylesheet keeps `@use "../genui-palette"` plus the dark mixin as its first
  two rules and is palette-only: its 32 hex occurrences now resolve through
  `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` (state tones end in
  `--dcf-color-success-shade`/`-warning-shade`/`-danger`, surfaces/borders/text in
  `--dcf-color-contrast-white`/`gray-2`/`gray-5`/`gray-6`/`gray-9`, `#0002` became
  `rgb(0 0 0 / 13%)`). Four wiring imports plus the spec's stylesheet path updated; the 9 behavior
  tests stay and 2 new tests walk every theme slot through the DOM and prove the contract surface
  and dark reaction. New story set `Components/Gen UI/Schedule` (`Default`, `Timeline`, `Empty`,
  `Dark mode`) and its 3-test story spec.
- **S2, gantt.** The same shape for `GenuiGanttComponent` in `components/genui-gantt/` with
  `IGenuiGanttTheme`/`genuiGanttTheme` (29 slots), the four wiring imports, the spec path, the
  README and the story set `Components/Gen UI/Gantt` (`Default`, `Grouped axis`, `Empty`,
  `Dark mode`) plus its 3-test story spec. The 81 stylesheet hex occurrences resolve through the
  same token chain (state tone fills keep their direction by mixing the palette state step with
  `--dcf-color-contrast-black`), and `readableOn` now returns
  `var(--dcf-color-contrast-black)`/`var(--dcf-color-contrast-white)` from the unchanged `0.179`
  threshold. The 11 behavior tests stay; 2 new tests prove the 29 slots through the DOM and the
  contract surface/dark reaction.
- **S3.** `src/gen-ui/README.md` names both classes and folders additively in the additive
  renderers section (the theming section is untouched); the evidence index records every gate
  command and its real output; shared roadmap rows 102-103 read
  `in spec entry-component-contract-port-genui-gantt-schedule` in `roadmap.md` (status + spec) and
  `evidence/inventory.tsv` (status); rows 101 (`excluded`) and 104 (`pending`) are untouched.

### Deviations from the plan

- The gantt `Default` story renders the progress group with ONE task (QA pass) and keeps the
  milestone (`GA launch`) and the action bar (`Publish notes`) as bare rows. The component draws a
  summary bracket for any group with two or more tasks, so the planned "progress group + milestone
  + bare action task" shape showed the bracket before any collapse, contradicting the required
  play ("toggle a group and assert the collapsed summary bracket"). The single-task group keeps
  every required element and makes the collapse proof meaningful.
- The schedule spec's `resolvedFill` helper keeps `--dcf-color-*` token names while unwrapping the
  `var()` chain. The old helper stripped every variable without a literal fallback, so under the
  palette-only stylesheet the default tone would resolve to an empty string; the test's claim
  (invalid colours fall back to the non-transparent default tone) is unchanged.

### Flagged decisions raised by the run

DECISION FLAGGED FOR REVIEW: the planner's rows 102-103 roadmap/inventory assignment was
overwritten by a concurrent planner's whole-file write while this spec was built (both rows read
`pending`, and the shared diff at HEAD belonged to other specs). The implementer restored ONLY
rows 102 (gantt) and 103 (schedule) in `roadmap.md` (status + spec columns) and
`evidence/inventory.tsv` (status column), because AC 21 and the contract gate prove that state and
the implementer prompt permits a gate-proven shared-file update. No other row was touched, but the
owner should know the shared roadmap is being rewritten wholesale by concurrent planners.

DECISION FLAGGED FOR REVIEW: commit `954e255b` (S2) also carries six untracked
`workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/*` artifacts that a
concurrent session had staged in the shared git index when the commit ran (the pre-commit hook
reported an `index.lock` race). The tools were not changed; the files belong to that spec's
planner. Left in place rather than rewriting shared, unpushed history mid-flight; the sibling/owner
may want that commit split.

DECISION FLAGGED FOR REVIEW: the palette-only conversion substitutes palette tokens for the
current literal hues, so a few tone colours shift slightly: schedule success `#208563` →
`--dcf-color-success-shade` (`#009e89`), warning `#bb7d11` → `--dcf-color-warning-shade`
(`#e28600`), danger `#d64c65` → `--dcf-color-danger` (`#dc2626`); gantt tone fills mix their
palette state step with `--dcf-color-contrast-black` instead of the near-black literals. Direction
and ink contrast are preserved (gantt tone inks stay white), but the exact hue is now the library
palette.

DECISION FLAGGED FOR REVIEW: the schedule `Default` story play asserts only the `fn()` payload
(the planned claim). An extra assertion that no tooltip remains after the click was dropped: the
click leaves the event focused/hovered, and the tooltip is the hover surface by design; the unit
spec already proves that an action clears the OPEN detail. This was caught in the live Storybook
check (the play failed with that extra assertion and passed after removing it).

### Live scenario result

Checked in the Storybook dev server already running in this checkout (`:6006`, reused, never
restarted; no screenshot produced or stored per `POLICY.md`):

- `Components/Gen UI/Schedule` `Default`: week board with the clock axis/ticks, the Monday group
  packing three overlapping events into tracks, and the bare Review row; the play clicked Lab and
  fired `open-lab`; the hover/focus tooltip shows the label, time, group and hint.
- `Schedule` `Timeline`: `data-view="timeline"`, one shared clock lane, timed events.
- `Components/Gen UI/Gantt` `Default`: date roadmap with 8 inclusive day columns (weekend band and
  today highlight), progress bar, milestone diamond and now lines; the play fired `publish-notes`
  and collapsed the Core group into the summary bracket (`aria-expanded="false"`).
- `Gantt` `Grouped axis`: per-group ruler with its own now marker and no summary bracket.
- Both `Dark mode` stories enter dark (`dcf-palette-dark` on `<html>`) and the compiled palette
  resolves `--decaf-surface-color` to the dark gray step; the in-canvas theme toggle is present.
- The console was clean on the four stories checked after the play assertion was corrected.

The shared `:6006` Playwright tab is also used by the in-flight harness-ui implementer, so the tab
was re-navigated between checks; every assertion above was read from the story DOM in this run.

### Changed files

- `src/gen-ui/components/genui-schedule/genui-schedule.component.ts` (moved + contract surface),
  `.html` (slot bindings, `elementClass`), `.scss` (palette-only), `.spec.ts` (moved, new path,
  2 new tests, token-aware fill helper), `theme.ts` (new), `README.md` (new).
- `src/gen-ui/components/renderers/genui-schedule.component.{ts,html,scss,spec.ts}` (deleted by
  the move).
- `src/gen-ui/components/genui-gantt/genui-gantt.component.ts` (moved + contract surface +
  `readableOn` tokens), `.html` (slot bindings), `.scss` (palette-only), `.spec.ts` (moved, new
  path, 2 new tests), `theme.ts` (new), `README.md` (new).
- `src/gen-ui/components/renderers/genui-gantt.component.{ts,html,scss,spec.ts}` (deleted by the
  move).
- `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
  `src/gen-ui/components/genui-node/genui-node.component.ts`,
  `src/gen-ui/components/genui-palette.spec.ts` (folder imports).
- `src/stories/gen-ui/genui-schedule.stories.ts`, `genui-schedule.stories.spec.ts` (new);
  `src/stories/gen-ui/genui-gantt.stories.ts`, `genui-gantt.stories.spec.ts` (new).
- `src/gen-ui/README.md` (additive names), `workdocs/.../roadmap.md` + `evidence/inventory.tsv`
  (rows 102-103 only, gate-proven), `workdocs/.../evidence/index.md`, this report.

### Gate results at the delivered HEAD

Run one at a time, in the checks.md order:

| Gate | Result |
| --- | --- |
| Scoped lib unit (`genui-gantt*`, `genui-schedule*`, `genui-palette`) | `Test Files 5 passed (5)`, `Tests 41 passed (41)` (gantt 13, schedule 11, palette 11, story specs 3+3), exit 0 |
| `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract gate (state mode) | `check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec`, exit 0 |
| Contract gate (`--contract`) | `check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green`, exit 0 |
| Parent roadmap gate | `check-roadmap: 173 rows, 48 ported, 64 pending, 3 done, 21 in spec, 37 excluded`, exit 0 |

The full suite, `build:lib`, `storybook:build` and Playwright e2e were not run (owner test
economy; not this spec's gates).

### Documented symbols

JSDoc updated on `GenuiScheduleComponent` and `GenuiGanttComponent` (class summaries, contract
paragraphs, `theme`, contract inputs, `elementClass`), `readableOn`, `ink`, and both new `theme.ts`
modules (`IGenuiScheduleTheme`, `genuiScheduleTheme`, `IGenuiGanttTheme`, `genuiGanttTheme`), all
following the gen-ui precedent style.
