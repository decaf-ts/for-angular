# REPORT — entry component contract port, harness-ui slice (decisions and plan table)

**Base commit:** `7c37a2258652cf04bb467c8ae881503cec744ec5` (branch `newForAngularMigrations`, 2026-12-16; the planning run started at `f5e2881e` and the sibling rows 5-6 slice committed `7c37a225`, a docs/evidence-only commit, during the run)

## Cross-reference and owner decision

This is the seventh spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2) and
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), and the in-flight
slices under `entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6) and
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8). This spec takes the next
two `pending` rows, 9 (`HarnessDecisionsComponent`) and 10 (`HarnessPlanTableComponent`), skipping
rows 4-8 as `in spec`.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 9 and 10 are set to
`in spec entry-component-contract-port-harness-decisions-plan-table` in `roadmap.md` (status and
spec column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Row 11 stays `pending`.

DECISION FLAGGED FOR REVIEW: rows 9 and 10 share one spec vs one spec per row — the task names both
rows, they are the next pending rows, both are small (340 and 191 lines) and their product folders
are disjoint; the roadmap allows up to two rows per spec when they share no file.

## Playbook: feature

Route: **spec** via `spec-lean`. Two harness-ui chat surfaces reach the component contract in three
sequential slices; their theme contract, stories, evidence and the shared roadmap state ship with
them. The task's classification is the spec route (the program's own rules and the sibling specs).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:120` exports `HarnessDecisionsComponent` and the
  `HarnessDecision` type; `:181-185` exports `HarnessPlanTableComponent` plus the `HarnessPlanStep`
  and `HarnessPlanStepStatus` types; both from the flat `./chat/*.component` paths.
- Decisions current state: single file `src/harness-ui/chat/harness-decisions.component.ts` (340
  lines) with an inline template at line 42, inline styles at line 121, class at line 325, no
  `theme.ts`, no README, no `@Dynamic()` and no `IDecafComponent`; the styles carry `#1a7f37`
  (lines 162, 196, 258), `#cf222e` (166, 199) and `#dafbe1` (259) as alias fallbacks plus two
  `color-mix(in srgb, Highlight 16%, transparent)` fallbacks; `OnPush` is already set.
- Decisions public contract: input `decisions` (line 326, readonly `HarnessDecision[]`, default
  `[]`), outputs `choose` (327, `{ id, option }`) and `discuss` (328, `string`), protected helpers
  `statusClass` (330) and `optionIndex` (337); the exported `HarnessDecision` interface at line 12;
  cards carry `data-status`; the seven testids and two per-id families are the query contract.
- Plan table current state: single file `src/harness-ui/chat/harness-plan-table.component.ts` (191
  lines) with an inline template at line 42, inline styles at line 81, class at line 182; the styles
  carry `#15803d` (line 167); `OnPush` already set; input `steps` (184, readonly `HarnessPlanStep[]`,
  default `[]`), no outputs, protected `stateClass` (186); exported types at lines 11 and 21.
- Specs to migrate: decisions 7 tests (class queries at lines 83, 103, 149, 157-158, 183; imports
  the `decision` fixture from `../evals/eval-fixtures`, which becomes `../../evals/eval-fixtures`
  after the move) and its 3-test story spec; plan table 3 tests (`.plan-state` query at line 85) and
  its 3-test story spec.
- Stories already carry the closing `Dark mode` export with the in-canvas toggle:
  `src/stories/harness-ui/harness-decisions.stories.ts` (meta at 92, six exports, `Dark mode` at
  132) and `harness-plan-table.stories.ts` (meta at 27, four exports, `Dark mode` at 55); both story
  specs assert the meta, default args and per-story args and import through the entry barrel.
- No demo page or route renders either tag (`grep` over `src/app` and `src/harness-ui` found no
  consumer besides the public API and the stories).
- `src/harness-ui/README.md:11-18` names the six converted screens (rows 1-6) and keeps the
  remaining-inline parity statement; the edit is additive and lands once, after S1 and S2.
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/` (component,
  theme, template, README, spec) and, behind it, `src/lib/shared/interfaces.ts:194`
  (`IDecafComponent`).

## Data shape

Two presentation-only components. Decisions renders the host-supplied decision set with its
options, recommendation and chosen state and emits `choose`/`discuss` intents; the host persists the
outcome and feeds the next state back. The plan table renders the host-supplied todo steps in order
and emits nothing. Nothing is persisted or fetched by either component, so the data shape does not
change; only the storage location (folders) and the styling source (theme slots) do.

## Throughput

- Two components, one implementer, three sequential slices: S1 decisions contract, S2 plan-table
  contract, S3 stories/entry README/evidence/roadmap/gates.
- Parallel safety: S1 and S2 both touch `src/harness-ui/public-api.ts` (one export line/block each)
  and are therefore sequenced. `src/harness-ui/README.md` is the one shared prose file and is edited
  once in S3, additively. Both files are also touched by the sibling slices (rows 5-6 in flight at
  planning time and committed `7c37a225` during the run; rows 7-8 about to implement); product
  folders are disjoint (`chat/harness-decisions/` and `chat/harness-plan-table/` versus `memory/`,
  `recovery/`, `providers/` and `src/gen-ui`). Every edit preserves the sibling lines.
- The scoped unit command runs once:
  `npm run test:fast -- --include='**/harness-decisions*.spec.ts' --include='**/harness-plan-table*.spec.ts'`
  (4 files, 16 tests).

## Decision

One shape is settled by the owner decision and the repository contract: move each flat component
into `src/harness-ui/chat/<name>/`, move markup and styles out of the class, express the look through
`theme.ts` slots with palette-only Tailwind classes, add `IDecafComponent` + `@Dynamic()` + the
media-service dark toggle, keep every behavior, exported type and data-testid, write both READMEs
and keep both stories. No subagent proposals were needed: only one valid shape exists under the
contract.

DECISION FLAGGED FOR REVIEW: move both flat files into per-component folders vs keeping them flat
with `theme.ts` beside them — the component skill scopes `theme.ts` to one component, the sibling
`chat/harness-rewind-confirm/` and `chat/session-activities/` folders are the pattern, and each move
costs one export line.

DECISION FLAGGED FOR REVIEW: additive test hooks `chat-decision-status-<id>`,
`chat-decision-option-index-<id>-<index>` and `chat-plan-state-<index>` vs keeping the specs'
styling-class queries — the theme conversion removes those class names, and a testid is the
repository's stable query contract; the hooks are additive and change no behavior.

DECISION FLAGGED FOR REVIEW: make the existing generated per-instance id the `IDecafComponent`
`uid` input default in both components vs keeping a private id and adding a separate contract
property — one value must feed the contract member; the input default preserves current behavior
and adds an opt-in override.

DECISION FLAGGED FOR REVIEW: express the decision kind through a `kindTone` map
(`question`/`approval`) vs keeping the unstyled `is-approval` modifier class — every visual class
comes from `theme.ts`, and the two map keys render in the existing tests, so both are provable;
no visual rule existed for the modifier.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Decisions` and `Components/Harness/Plan Table` in light and dark: the pending
question and approval cards with their option lists and recommendation badge, the settled states
(answered, approved, rejected, cancelled) with their chosen lines and disabled options, the empty
state, the long-content card; the three step statuses with their tone, the empty plan and the long
plan; both `Dark mode` stories enter dark with the in-canvas toggle. It passes when the scoped spec
run is green and the contract gate exits 0 in both modes; the visual check is recorded as prose
only, with no PNG (`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`,
2026-12-16).

## Already there

Partially — both components, their specs and both stories exist and behave as specified; the
contract artifacts (`theme.ts`, `.html`, `.scss`, READMEs, `@Dynamic()`, `IDecafComponent`, dark
toggle, palette-only styling, `IDecafComponent` members) are missing.

## Baseline gates

At the planning tree (the sibling rows 5-6 slice committed the docs-only `7c37a225` mid-run; the
scoped gates below are unaffected by that docs commit):

- Scoped lib unit: 4 files, 16 tests passed (4.85 s).
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  `TypeScript: No errors found`, exit 0.
- Parent roadmap gate after the rows 9-10 assignment:
  `check-roadmap: 173 rows, 48 ported, 78 pending, 3 done, 7 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode, red in `--contract` mode before implementation by
  design (6 errors: both flat files present, both folders missing, both entry-README names absent).
  Commands and outputs: `evidence/index.md`.

## Complexity

**4/10** — two small components (340 and 191 lines, one input plus two outputs total) move into
folders and are rebuilt on 29 + 13 theme slots with three keyed maps (2 + 2 + 5, and 3), gain
`IDecafComponent`/`@Dynamic()`/dark-mode wiring, two new READMEs and theme-contract spec assertions,
while keeping the decision/status/recommendation and numbering/empty behaviors, the exported types,
the data-testid contract and both stories intact; no route, consumer, persistence or public symbol
change.

## Tokens

- planner: not available
- implementer: not available (the implementer harness exposes no token counters for this run)
- reviewer: not available (to be filled by the reviewer)

## Implementation log

Three slices, one commit each, all in the task's file set:

- S1 `a021641` — `DECAF-26 feat(harness-ui): port the decisions cards to the component contract`.
  `HarnessDecisionsComponent` moved to `src/harness-ui/chat/harness-decisions/` with the six
  contract artifacts (component, external template, host stylesheet, `theme.ts` with the 29 slots
  and the `kindTone`/`statusTone`/`accent` maps, spec, README); `@Dynamic()`, `IDecafComponent`
  (`className`, generated-default `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`)
  and the media-service dark toggle inside `untracked` are in place; the spec queries testids and
  theme constants and keeps its 7 original tests beside 3 contract tests; `public-api.ts:120`
  exports the class and `HarnessDecision` from the folder. The flat files are gone.
- S2 `0a1938c` — `DECAF-26 feat(harness-ui): port the plan table to the component contract`.
  `HarnessPlanTableComponent` moved to `src/harness-ui/chat/harness-plan-table/` with the same six
  artifacts and the 13 requested slots plus `stateTone` (and the two shared chrome slots `row` and
  `cell`, see the flagged decision). The spec keeps its 3 original tests beside 3 contract tests;
  `public-api.ts` exports the class and both types from the folder.
- S3 this commit — entry README names both components among the `theme.ts`-converted screens
  (additively, sibling lines untouched), the evidence index carries the real gate output, and this
  report is updated. The two story files and their specs needed no change: both sets already carry
  every current export, the closing `Dark mode` story that enters dark with the in-canvas toggle,
  and the parity-enumerating module JSDoc.
- Review round 1 (reviewer findings B1/B2, new commit): the decisions state variants became
  COMPLETE class strings, mutually exclusive with their base slot — a chosen option renders
  `optionChosen` instead of `option`, an active A/B/C badge renders `optionIndexActive` instead of
  `optionIndex` — so no competing `bg-*`/`dark:bg-*` utility sits on one element. B2: the chosen
  surface now computes the success background in light. B1: the dark active badge now paints
  `dark:bg-primary-400` with `dark:text-gray-900` (contrast 4.77:1, was 1.10:1). The component spec
  gained a cascade test that pins the single-state contract against the compiled
  `src/assets/core.css` (chosen/active classes present, base classes absent, compiled declarations
  present); the README gotcha documents the rule.

## Reference Map (frontend)

- Target: `src/harness-ui/chat/harness-decisions/harness-decisions.component.ts` and
  `src/harness-ui/chat/harness-plan-table/harness-plan-table.component.ts`.
- Analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()` above `@Component`), `:55-56` (`templateUrl`/`styleUrl`), `:58`
  (`implements IDecafComponent`), `:65-73` (contract inputs), `:93` (`elementClass` computed),
  `:95-100` (dark effect with `untracked`); `theme.ts:57` (`as const satisfies`), `:74-80`
  (palette pairs per status); `.scss:1` (`:host` display only).
- Kit primitives: none new; the decision/option/discuss controls stay native `button`, the list
  `ul role="list"`, the plan table the semantic `table`/`th scope="col"` per the plan's out-of-scope
  row. `DcfTranslatePipe` from `@decaf-ts/for-angular` is the only library import.
- Styles and tokens inherited: `src/tailwind.theme.css` palette utilities (`primary-*`,
  `success-*`, `warning-*`, `error-*`, `gray-*`, `white`) with `dark:` counterparts in the same
  string; hook classes carry the `dcf-` prefix.
- Repository rules applied: `decaf-angular-component` (theme.ts contract, README, `@Dynamic`),
  `decaf-angular-styling` (palette only, muted-text pairing, focus rings, `dcf-` hooks),
  `decaf-angular-storybook` (closing `Dark mode` kept), `decaf-angular-testing` (theme slots
  proved through the DOM from the theme constant, media-service stub, no class hardcoding).
- Gaps: the old inline CSS used `--dcf-alias-*` tokens with hex fallbacks; the contract requires
  palette Tailwind utilities, so the values are a palette mapping of the same rules, not a byte
  copy (the contract's stated goal). Noted for the reviewer.

## Deviations and flagged decisions (implementation)

DECISION FLAGGED FOR REVIEW: `src/harness-ui/evals/eval-fixtures.ts` import updated (outside the
prompt's file list) — the fixture imported the `HarnessDecision` type from the deleted flat path
and the compile gate failed; the one-line type import now points at
`../chat/harness-decisions/harness-decisions.component`. The fixture module's shape is unchanged.

DECISION FLAGGED FOR REVIEW: scoped run count 22 tests, not the planner's 16 — criteria C5, C9,
C13 and C15 require theme-contract, `IDecafComponent` surface and dark-mode assertions in the
component specs; they are added beside the kept 7 + 3 tests, the exact shape the rows 5-6 and
rows 7-8 slices shipped. The kept tests are unchanged in count.

DECISION FLAGGED FOR REVIEW: the plan-table theme adds `row` and `cell` slots — the old
`.plan-table td` descendant rule (padding, border bottom, last-row border removal) has no
equivalent in the 13 listed slots; without them the table loses its row chrome. The plan allows
adding a slot, never renaming or dropping one. `row` carries `last:border-b-0` so no
compiled-order conflict exists.

DECISION FLAGGED FOR REVIEW: `optionRecommended` uses `inset-ring-*` rather than a border colour
— the recommended option can also be the chosen one, and two competing border colours on one
element would resolve by compiled CSS order (styling skill gotcha); the inset ring paints inside
the border and never fights it.

## Implementation gates (at the S2 code HEAD; S3 changes no source)

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-decisions*.spec.ts' --include='**/harness-plan-table*.spec.ts'` | `Test Files 4 passed (4)`, `Tests 23 passed (23)`, exit 0; 4.17 s test time, 28.7 s wall (review-round 1 HEAD; 22 tests before the cascade test) |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0; 12.1 s |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0; 11.6 s |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0; 5.1 s |
| Contract gate | `node .../check-harness-decisions-plan-table-contract.mjs` | `rows 9 and 10 assigned to this spec`, exit 0 |
| Contract gate `--contract` | `node .../check-harness-decisions-plan-table-contract.mjs --contract` | `rows 9 and 10 assigned to this spec, contract green`, exit 0 (red before the implementation: both flat files present, both folders missing, both entry-README names absent) |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 76 pending, 3 done, 9 in spec, 37 excluded`, exit 0 |

## Visual check (prose only, no screenshots — POLICY 2026-12-16)

Walked in the already-running Storybook dev server (port 6006; no server started by this
implementation) at 1280 px and 390 px width:

- `Components/Harness/Decisions` Default/States/Empty/Long content and Dark mode render; the
  five card statuses paint their accent and pill tone (pending brand, answered/approved success,
  rejected/cancelled danger), settled options are disabled, the recommendation badge and A/B/C
  badges render, the discuss action shows on pending cards only, the empty state renders with
  count 0 and `role="status"`. The Dark mode story enters dark (`dcf-palette-dark` on `html` and
  on the host) with the in-canvas toggle and paints white/3% card surfaces with white text.
- `Components/Harness/Plan Table` Default/Empty/Long content and Dark mode render; the three step
  tones paint (success/primary/gray), rows are numbered with `th scope="col"` and `data-status`,
  the last row loses its bottom border, the empty story renders no table and the `role="status"`
  empty state, and the Dark mode story enters dark with the toggle.
- At 390 px no horizontal overflow (`document.documentElement.scrollWidth` = 390) and the pill
  labels do not wrap.

## Quality checklist

- Decoration: `verified` — no new decoration; the card left accent, A/B/C badges and status pills
  are the existing identity.
- States and feedback: `verified` — empty, pending, settled, disabled options and the three plan
  tones are reachable in the stories and covered by the specs.
- Accessibility: `verified` — `role="list"`/`role="status"`, native `button type="button"` with
  `disabled`, `aria-hidden` badge, semantic table with `th scope="col"`, focus-visible rings on
  options and the discuss button, 24 px minimum targets on interactive controls.
- Localization: `verified` — every string still goes through the existing
  `harness.chat.decisions.*` / `harness.chat.plan.*` keys; no new key.
- Kit findings worth a ticket: none.

## Review round 1: cascade fix (B1/B2)

Reviewer blockers, both real and reproduced:

| Finding | Before (reviewer DOM proof / compiled CSS) | After (browser computed style) |
| --- | --- | --- |
| B2 — chosen option surface, light | Background `rgba(0, 0, 0, 0)`; `src/assets/core.css` emits `.bg-success-50` before `.bg-transparent`, so the base `bg-transparent` won | `backgroundColor: oklch(0.972 0.0133 178.265)` (success-50), text `oklch(0.21 0.034 264.665)` (gray-900), border `rgb(0, 191, 165)` (success-500) |
| B1 — active A/B/C badge, dark | Contrast 1.10:1; the base `dark:bg-white/10` won the background while the active `dark:text-gray-900` won the text | Background `oklch(0.626 0.156 287.2)` (primary-400), text `oklch(0.21 0.034 264.665)` (gray-900), contrast **4.77:1** (AA for the 10.5px bold text); light badge: `rgb(91, 46, 204)` primary-500 with `rgb(255, 255, 255)` text |

Root cause and prevention: the theme appended state slots to base slots whose class strings
declared the same property; the compiled CSS order, not the markup order, decided the winner
(styling-skill gotcha). The state slots are now complete alternatives and never appended; the
component spec's cascade test fails if a base utility is ever stacked back onto a state element
or if the compiled utility disappears from `src/assets/core.css`.

DECISION FLAGGED FOR REVIEW: no `getComputedStyle` assertion could be written in the unit spec —
the Angular jsdom test runner does not load Tailwind and resolves neither `var()` nor
`color-mix()` palette declarations. Verified with a temporary probe: with `src/assets/core.css`
injected in the spec, both orderings of `bg-transparent` and `bg-success-50` still compute
`rgba(0, 0, 0, 0)`, so a computed-style assertion would be vacuous and would have passed the
bug. The spec instead pins the cascade mechanically (state classes present, base classes absent,
compiled declarations present in `core.css`), the repository's established pattern
(`chat-greeting.component.spec.ts` "keeps one state class over its base slot in computed style
with core.css loaded"), and the real computed numbers above were taken in the browser and are
recorded here.

## Open questions

None blocking — the two-row scope, folder moves, additive hooks, `uid` inputs and the `kindTone`
map are flagged above for the owner and do not stop the deliverable.
