# REPORT — entry component contract port, harness-ui slice (workflow canvas)

**Base commit:** `96a264b8a14c9436c2c3197225b5d78bb5306be1` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries row 13's in-flight workspace-picker implementation, its `public-api.ts` edit and the sibling spec folders, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the twelfth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3) and the in-flight
slices under `entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12, delivered),
`entry-component-contract-port-workspace-picker/` (row 13, implementing now),
`entry-component-contract-port-harness-agent-studio/` (rows 76-77) and
`entry-component-contract-port-harness-test-bench-inspector/` (rows 78-79). This spec takes
roadmap row 81, `HarnessWorkflowCanvas` (`ngx-decaf-harness-workflow-canvas`), re-verified as not
ported before choosing: it still sits flat with no `.html`, `.scss`, `theme.ts`, README,
`@Dynamic()` or `IDecafComponent`. Row 80 (`HarnessBlockPalette`) and row 82
(`HarnessBoardPage`) stay outside.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap row 81 is set to
`in spec entry-component-contract-port-harness-workflow-canvas` in `roadmap.md` (status and spec
column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Rows 80 and 82 stay `pending`.

## Playbook: feature

Route: **spec** via `spec-lean`. One harness-ui screen — the workflow editor canvas — reaches the
component contract in two sequential slices; its theme contract, README, spec migration, consumer
selector re-points, story, evidence and the shared roadmap state ship with it. The task's
classification is the spec route (the program's rules, the sibling specs and the task's delivery
list: plan, checks, report, prompts, frontend prompt, evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:331` exports `HarnessWorkflowCanvas` from the flat
  `./workflow/harness-workflow-canvas.component` path; the demo page
  `src/app/pages/harness/workflow-canvas/workflow-canvas.page.ts:10` imports it from the flat path
  and hosts it at `workflow-canvas.page.html:10`.
- Current state: single file `src/harness-ui/workflow/harness-workflow-canvas.component.ts`
  (2261 lines); `LAST_WORKFLOW_KEY` at 30; imports at 1-56 including `HarnessBlockPalette` at 38
  and `HarnessBlockInspector` at 41; selector at 60; `OnPush` at 62; imports list at 73; `host`
  class metadata at 74; inline template at 75-685 (611 lines); inline styles at 687-1420 (733
  lines, 87 BEM selectors); class at 1423-2261 implementing `OnInit, OnDestroy`; the `clone`
  helper after it. No `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`.
- Public contract: selector `ngx-decaf-harness-workflow-canvas`; no inputs and no outputs; 20
  public signals; 12 computeds (`mix`, `selectedNode`, `stage`, `meta`, `liveRun`, `blocks`,
  `logEntries`, `status`, `isActive`, `canCancel`, `elapsedMs`); the public methods `ngOnInit`,
  `ngOnDestroy`, `select`, `reloadRuns`, `openRun`, `formatTime`, `formatDuration`, `durationOf`,
  `blockTokens`, `blockCost`, `newWorkflow`, `addBlock`, `addSelectedBlock`, `selectNodeById`,
  `patchBlock`, `removeBlock`, `addEdge`, `removeEdge`, `save`, `validate`, `publish`,
  `runWorkflow`, `cancelRun`, `resume`; the private helpers `loadWorkflows`, `loadAgents`,
  `readLastWorkflowId`, `rememberWorkflow`, `loadRuns`, `loadRunEvents`, `beginLive`, `onRunEvent`,
  `reconcileRun`, `startTicking`, `stopTicking`, `stopStream` and `capValue`.
- Hook surface: 30 static data-testids and 7 dynamic testid expressions already in the template;
  the spec selects `.harness-workflow__node` (3x), `.harness-workflow__input` (3x),
  `.harness-workflow__validation` (2x), `.harness-workflow__status` (2x),
  `.harness-workflow__node-selected` (2x), `.harness-workflow__mix` (2x), `.harness-workflow__chip`
  (2x), `.harness-workflow__stagescroll`, `.harness-workflow__link`, `.harness-workflow__gate`,
  `.harness-workflow__edges`, `.harness-workflow__edge`, `.harness-workflow__alert` and the
  `.harness-workflow` root; the app page spec selects `.harness-workflow__node` (3x),
  `.harness-workflow__stagescroll` and `.harness-palette__item`; the canvas story plays select
  `.harness-workflow__node` (4x), `.harness-workflow__stagescroll` (2x),
  `.harness-workflow__validation` (2x), `.harness-workflow__status` (2x),
  `.harness-workflow__input` and `.harness-palette__item`.
- Styling: 87 BEM selectors; off-palette hex `#06b6d4`, `#15803d`, `#166534`, `#16a34a`,
  `#2563eb`, `#6b7280`, `#b91c1c`, `#1d4ed8`, `#92400e`, `#f59e0b`, `#fef3c7`, `#dbeafe`,
  `#dcfce7`, `#fee2e2`, `#991b1b`, `#8b5cf6`, `#f3f4f6`, `#4b5563`, `#22c55e`, `#fff`;
  `--dcf-alias-*` + `color-mix`/Canvas/Highlight fallbacks; the `harness-workflow-pulse`
  `@keyframes`, its reduced-motion query and the 768 px body media query.
- i18n: 62 rendered `harness.workflow.*` keys, all already present in
  `src/lib/i18n/data/{en,pt}.json`; no key is added.
- Specs to migrate: canvas spec (992 lines, 33 tests; barrel import at 6; testing helpers at 7-25;
  `WORKFLOW_SOURCE` at 26; style/template assertions at 366-402; inspector queries at 285, 323,
  344; `.harness-workflow__*` queries at 86, 98, 108, 118, 133, 150, 206, 260, 268, 283, 318, 320,
  342, 353, 371, 422, 425, 452, 460, 720, 949, 968); app page spec (4 tests; `.harness-workflow__*`
  queries at 54, 88, 94, 97, 109, 122, 134, 140, 153, 155, plus `.harness-palette__item` at 89 and
  `.harness-inspector__kind` at 96, 104); `workflow/i18n.spec.ts:5,59,91` (barrel-only, unchanged).
- Story: `src/stories/harness-ui/harness-workflow-canvas.stories.ts` (236 lines; module JSDoc
  12-19; meta 23; 15 exports 39-235; closing `Dark mode` 219-235 via `darkModeTemplate`; plays
  with the canvas selectors at 44, 45, 57, 58, 61, 69, 70, 87, 100, 112, 153, 172); story spec
  2 tests.
- Consumers owned by rows 78-79: the inspector import (`:41`) and the `.harness-inspector__*`
  queries in the canvas spec (285, 323, 344), the canvas story (49, 62) and the app page spec
  (96, 104) are preserved exactly as the tree carries them.
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/` (component,
  theme, template, README, spec; `@Dynamic()` at 49, `templateUrl`/`styleUrl` at 55-56,
  `IDecafComponent` at 58, the shared inputs at 65-73, `elementClass` at 93, dark effect at 95-100)
  and the `[class]="theme.slot"` convention at
  `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:2-105`.

## Data shape

One presentation screen. The canvas reads workflow summaries, agent profiles, workflow documents,
runs, run events and streams through `HarnessUiApi`, derives the header mix/meta/cap, the stage
layout and the live run projections, and writes documents through the same create/update/publish
calls. The port changes neither the requests nor the rendered state shapes nor the types in
`src/harness-ui/api/types.ts`; only the storage location (folder), the styling source (theme slots)
and the hook surface (stable testids) change. The `decaf.harness.workflow.last` localStorage key
keeps its read/write guards.

## Throughput

- One component, one implementer, two sequential slices: S1 canvas contract (the bulk), S2
  stories/entry README/evidence/roadmap/gates.
- Parallel safety: this spec touches `src/harness-ui/public-api.ts` (one export line) and
  `src/harness-ui/README.md` (one additive prose statement), the two files every in-flight sibling
  slice also touches; every edit is additive on this spec's own lines. S1 owns the canvas spec,
  the canvas story plays, the app page import and the app page spec re-points; the inspector
  import/selector lines stay as rows 78-79 leave them. The product folder
  (`workflow/harness-workflow-canvas/`) is disjoint from every sibling folder; the palette stays
  untouched (row 80).
- The scoped unit command runs once (3 files, 39 baseline tests) plus the app run (75 files, 439
  tests); the app run is needed because the workflow-canvas page spec asserts the canvas and the
  palette.

## Decision

One shape is settled by the owner decision and the repository contract: move the flat component
into its own folder, move markup and styles out, express the look through a component `theme.ts`
(82 scalar slots plus 8 keyed records) with palette-only Tailwind classes, add
`IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep every behavior, i18n key
and API call, write the README, migrate the spec and keep the stories. No subagent proposals were
needed: only one valid shape exists under the contract.

DECISION FLAGGED FOR REVIEW: one component in this spec (row 81 only) vs both next pending rows
(80 palette + 81 canvas) — the canvas is 2261 lines, twice the program's largest delivered
component (1144 lines) and the roadmap rule gives a very large component a spec of its own; the
palette is 142 lines and riding along would not reduce the canvas load, so it stays `pending` and
gets its own small spec next. The task allows one component when one is very large.

DECISION FLAGGED FOR REVIEW: move the flat files into a per-component folder vs keeping them flat
with `theme.ts` beside them — the component skill scopes `theme.ts` to one component, every
delivered harness-ui slice used a folder, and the sibling inspector slice moves the neighbouring
`workflow/` file the same way.

DECISION FLAGGED FOR REVIEW: 82 scalar slots plus 8 keyed records (34 entries) vs a smaller
hand-grouped theme — the theme is derived selector by selector from the current 87-selector
stylesheet; modifier and state slots repeat their base classes, which keeps every current visual
state expressible and every slot DOM-provable; a collapsed theme would silently drop states like
`state[data-status]`, `node[data-tone]`, the mix badge variants and the log-entry event borders.

DECISION FLAGGED FOR REVIEW: 9 additive static testids and 3 dynamic expressions vs keeping the
old BEM class names as theme hooks — the styling contract prefixes project-authored hooks with
`dcf-`, and the canvas spec, the canvas story plays and the app page spec select the old names
today; stable testids keep every gesture proven without tying it to a style string. Precedent: the
stable hooks added by the rows 11-12 and 76-79 slices.

DECISION FLAGGED FOR REVIEW: keep the native `input`/`select`/`button`/`table`/`ol` markup vs
replacing it with library primitives — the native controls carry the proven interaction, disabled
and accessibility contract and the story surface; every converted harness-ui sibling kept its
native controls.

DECISION FLAGGED FOR REVIEW: the pulse uses `animate-pulse`, the 768 px body rule becomes `md:`
grid utilities and disabled cursors move into the slots vs keeping a local `@keyframes`, media
query and rules in the `.scss` — the styling skill requires palette utilities, a global
reduced-motion guard and no component-owned media/keyframes blocks; the `.scss` is left with the
`:host` layout block only.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Workflow Canvas` in light and dark: the API-loaded workflow with its palette,
stage canvas and block inspector; selecting a node from the stage and from the toolbar; adding a
block from the palette and from the toolbar; the scrollable stage region; save, publish and
validation results; a recorded run and a started run with their statuses, costs, logs and the
human gate; the loading, error and empty states; the closing `Dark mode` story enters dark with
the in-canvas toggle. It passes when the scoped specs and the contract gate are green; the visual
check is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially — the component, its spec, its story and its consumers exist and behave as specified;
the contract artifacts (`theme.ts`, `.html`, `.scss`, README, `@Dynamic()`, `IDecafComponent`,
dark toggle, palette-only styling) and the stable canvas testid hook surface are missing.

## Baseline gates

At the planning tree (`96a264b8` plus row 13's in-flight workspace-picker changes and the sibling
spec folders):

- Scoped lib unit: 3 files, 39 tests passed (9.25 s) — canvas component spec (33), canvas story
  spec (2), `workflow/i18n.spec.ts` (4).
- App unit (`npm run test:app`): 75 files, 439 tests passed (26.70 s).
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  exit 0, no output.
- Parent roadmap gate after the row 81 assignment:
  `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode (`row 81 assigned to this spec`), red in `--contract`
  mode before implementation by design (2 errors: the flat file is still present and the folder is
  missing; the remaining contract items are audited once the folder exists). Commands and outputs:
  `evidence/index.md`.
- Spec validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors / 0
  warnings.

## Complexity

**8/10** — a 2261-line screen (611 template lines, 733 style lines, 838 class lines) moves into a
folder and is rebuilt on 82 theme slots plus 8 keyed records (34 entries) with palette-only
Tailwind classes, gains `IDecafComponent`/`@Dynamic()`/dark-mode wiring, a 62-key i18n surface, a
39-static/10-dynamic testid contract and a README; its 992-line, 33-test spec is migrated
(source-file style assertions included) and the canvas story plays plus the app page spec are
re-pointed, while the inspector lines stay owned by an in-flight sibling; the full public contract
and every behavior stay intact; no route, persistence or public symbol change.

## Tokens

- planner: not available
- implementer: not available
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the one-component scope, the folder move, the theme/testid contract, the native
controls, the animation/responsive mapping and the inspector/palette sequencing are flagged above
for the owner and do not stop the deliverable.

## Implementation (S1 + S2)

Implementer run 2026-12-16 on branch `newForAngularMigrations`. S1 is commit `dd687fad`; S2 is the
docs/evidence commit that carries this REPORT, the entry README line and `evidence/index.md`. Both
follow the plan; the flags below are the only places where a call had to be made.

### What was built

- `src/harness-ui/workflow/harness-workflow-canvas/` now holds the six contract artifacts:
  `harness-workflow-canvas.component.ts` (logic-only, 972 lines), `.component.html` (611 lines of
  template moved out and re-bound to theme slots), `.component.scss` (`:host` layout block only),
  `theme.ts` (`IHarnessWorkflowCanvasTheme` + `harnessWorkflowCanvasTheme` with the 82 scalar slots
  and 8 keyed records / 34 entries), `README.md` (API, auto-selection, run lifecycle, API calls,
  i18n, testids, gotchas, spec command) and the migrated 35-test spec. The flat `.ts`/`.spec.ts`
  are deleted.
- The class keeps its selector, no-input/no-output surface, 20 signals, 12 computeds, 24 public
  methods, private helpers, `OnPush` and the `clone` helper; it adds `@Dynamic()`,
  `IDecafComponent` (`className`, generated `uid`, `locale`, `refreshing`, `enableDarkMode`,
  `elementClass`) and the media-service dark toggle inside `untracked`.
- Styling is palette-only: every colour is a Tailwind palette utility with its `dark:`
  counterpart, the muted pairing is `text-gray-500 dark:text-gray-400`, white text is
  `text-white`, the pulse is `animate-pulse`, the 768 px body rule became `md:grid-cols-*`, the
  disabled cursors live in the slots and the text-like fields carry the shared focus pattern. No
  hex, `color-mix`, Canvas/Highlight keyword or `--dcf-alias-*` remains in the four own files.
- Hook surface: the 30 existing static testids and 7 dynamic expressions are kept; the 9 static
  hooks (`workflow-mix`, `workflow-name-input`, `workflow-alert`, `workflow-status`,
  `workflow-validation`, `workflow-stage-scroll`, `workflow-edges`, `workflow-remove-edge`,
  `workflow-node-selected`) and the 3 dynamic ones (`workflow-node-<id>`, `workflow-chip-<id>`,
  `workflow-edge-<index>`) are added. Roles, aria attributes, translated `aria-label`s and all 62
  `harness.workflow.*` keys are unchanged.
- Consumers: `public-api.ts` exports from the folder, `WorkflowCanvasPage` imports from the folder,
  the canvas imports the moved palette (`../harness-block-palette/harness-block-palette.component`)
  and the moved inspector (`../harness-block-inspector/harness-block-inspector.component`); the
  canvas spec, the story plays and the app page spec select the new testids. The entry README names
  the canvas additively.
- The spec keeps its 33 behavior tests and adds two: every theme slot and record entry walked
  through the DOM from the theme constant (`expectSlotRendered`, analog pattern) and the dark
  palette reaction with an `NgxMediaService` stub (toggling `mediaDark` and `enableDarkMode`).

### Deviations from the plan

- The plan/prompt said the canvas imports the api from `'../api'`; with the folder move the correct
  relative path is `'../../api'` (the sibling palette/inspector slices use the same shape). The
  implementation uses `'../../api/...'` and the gate was corrected accordingly (flagged below).
- The inspector and the palette already live in their own folders in this checkout (rows 78-80
  landed before this slice), so no flat-path fallbacks were needed; the moved component imports the
  folder paths the gate and the task prompt name.
- The node tone map was rebuilt on the library palette (cyan/violet/blue/amber/green hexes are
  gone): `control` → `border-l-gray-400`, `agent` → `border-l-secondary-light-500`, `llm` →
  `border-l-primary-500`, `human` → `border-l-warning-500`, `deterministic`/`branch` →
  `border-l-success-500`. The node kind text no longer tints per tone (it is the muted pairing) and
  the selected/held state is a soft tint plus ring instead of an all-side border colour, because
  Tailwind utilities cannot override the tone's `border-l-*` deterministically and the left tone
  bar must survive selection.
- The ports lose their `node--active` border tint: a parent-state descendant rule cannot be
  expressed through the slot set without adding a slot the plan did not list.

### Difficulties

- The theme-contract test needed a state matrix: badge variants, the 7 run statuses on stage nodes
  and cost rows, both log-entry events, validation valid/invalid and the empty run list were driven
  through the public signals and the fake API, and three slot assertions had to move to the phase
  that renders them (run list with runs, alert after `validate()` clears the error, badge per document
  composition).

### Flagged decisions

DECISION FLAGGED FOR REVIEW: corrected the api-import check in
`check-harness-workflow-canvas-contract.mjs` (`from '../api/'` required → `from '../../api/'`
required, `from '../api/'` marked stale) vs leaving the gate untouched — a folder-based component
cannot import `'../api'` (it resolves to the non-existent `workflow/api`), so the gate as planned was
unsatisfiable by any correct implementation; the fix mirrors the palette and inspector gate
contracts exactly. The gate now goes red on the flat file and green at this HEAD.

DECISION FLAGGED FOR REVIEW: consumers query node cards as `li[data-testid^="workflow-node-"]` vs
the bare `[data-testid^="workflow-node-"]` the criterion names — the selected badge carries
`data-testid="workflow-node-selected"`, which the bare prefix also matches, so the `li` scope keeps
element counts honest (5 cards, not 6). The criterion's substring is still the selector's core and
the contract gate matches it.

DECISION FLAGGED FOR REVIEW: palette tone remap (control → gray, agent → secondary-light, llm →
primary, human → warning, deterministic/branch → success) vs keeping the old cyan/violet/amber hexes
— palette-only styling forbids the hexes and the library has no cyan/violet scale; the remap keeps
five distinguishable tones inside the shipped palette.

DECISION FLAGGED FOR REVIEW: selected/held node state as soft background + ring (tone bar kept) vs
an all-side border colour as before — the previous cascade relied on CSS specificity; with one class
binding per element the modifier cannot reliably outrank the tone's `border-l-*`, and losing the
tone bar would drop the tone code from the stage.

### Reference map (frontend prompt)

- Target: `src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.html:1`
  (`[class]="elementClass()"` root) and `theme.ts:1` (slots).
- Analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()`), `:55-56` (`templateUrl`/`styleUrl`), `:58` (`implements IDecafComponent`),
  `:65-73` (contract inputs), `:93` (`elementClass`), `:95-100` (dark effect with `untracked`);
  `theme.ts:35/57` (interface + const shape); `providers/harness-provider-manager/harness-provider-manager.component.html:2`
  (`[class]="elementClass()"`) and `:69/:105` (conditional slot selection).
- Kit primitives: none substituted — the canvas keeps its native `input`/`select`/`button`/`table`/
  `ol` markup and hosts `ngx-decaf-harness-block-palette` and `ngx-decaf-harness-block-inspector` by
  tag.
- Tokens inherited: `tailwind.theme.css` scales (`primary-*`, `secondary-light-*`, `success-*`,
  `warning-*`, `error-*`, `gray-*`), `bg-white dark:bg-white/[0.03]`, `border-gray-200
  dark:border-gray-700`, `text-gray-500 dark:text-gray-400`; text-field focus pattern from
  `decaf-angular-styling`.
- Rules applied: `decaf-angular-component` (theme.ts, README, `@Dynamic`, `IDecafComponent`),
  `decaf-angular-styling` (palette only, `dcf-` hooks, global reduced motion), `decaf-angular-storybook`
  (closing `Dark mode`), `decaf-angular-testing` (theme proof through the DOM, no tautologies).
- Gaps: the tone remap and the port tint noted above.

### Quality checklist

- Decoration: verified — no new chrome, the stage and run detail remain the identity, every class
  comes from `theme.ts`.
- States: verified — loading, error, empty, idle, starting, live, awaiting gate, terminal statuses,
  validation valid/invalid, mix badge variants, selected/held nodes are all rendered and proven by
  the spec or the contract gate.
- Accessibility: verified — stage `role="region"`/`tabindex`, node `aria-pressed` + Enter/Space,
  live `role="status"`, gate `role="group"`, error `role="alert"`, page `aria-busy`, translated
  `aria-label`s; both axe runs in the spec pass.
- Visual check: checked in the Storybook dev server already up on port 6006 (reused, never
  restarted): Default renders the API workflow with the palette, 5 node cards, the `Mixed 4 / 1 / 5`
  badge and the stage region (`overflow: auto`, `max-height: 480px`, `scrollbar-gutter: stable`);
  clicking `summarize-digest` sets `aria-pressed="true"`, shows the `workflow-node-selected` badge and
  loads the inspector (`llm`); `Select node` and `Canvas scroll` plays pass with no component console
  errors; the `Dark mode` story enters with `dcf-palette-dark` on `<html>` and on the canvas host
  (white title) and the in-canvas toggle flips to light and back. No screenshots (POLICY 2026-12-16).

### Proofs at the implementation HEAD

- Scoped lib unit: `npm run test:fast -- --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'`
  -> `Test Files  3 passed (3)` / `Tests  41 passed (41)` (6.45 s).
- App unit: `npm run test:app` -> `Test Files  75 passed (75)` / `Tests  439 passed (439)`
  (20.64 s).
- Lint: `rtk proxy npm run lint` -> `All files pass linting.`
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` -> exit 0.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> exit 0.
- Contract gate: default `check-harness-workflow-canvas-contract: row 81 assigned to this spec`
  exit 0; `--contract` `check-harness-workflow-canvas-contract: row 81 assigned to this spec,
  contract green` exit 0. Before the implementation it was red with the 2 by-design errors (flat
  file present, folder missing).
- Theme contract walk: 82/82 scalar slots and 8/8 keyed records (34 entries) asserted through the
  rendered DOM from `harnessWorkflowCanvasTheme`; the `nodeGate` slot is proven on the held human
  node of the live-run phase (fix round 1, review finding BF1).
- Parent roadmap gate: `check-roadmap: 173 rows, 48 ported, 65 pending, 3 done, 20 in spec, 37
  excluded`, exit 0 (the counts moved from the planning baseline because sibling slices advanced
  their own rows in the same checkout).

### Changed files

```text
src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.ts   (new, moved + contract)
src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.html (new, moved template)
src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.scss (new, :host only)
src/harness-ui/workflow/harness-workflow-canvas/theme.ts                              (new)
src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.spec.ts (new, moved + 2 tests)
src/harness-ui/workflow/harness-workflow-canvas/README.md                            (new)
src/harness-ui/workflow/harness-workflow-canvas.component.ts                         (deleted)
src/harness-ui/workflow/harness-workflow-canvas.component.spec.ts                    (deleted)
src/harness-ui/public-api.ts                                                         (one export line)
src/harness-ui/README.md                                                             (one additive line)
src/app/pages/harness/workflow-canvas/workflow-canvas.page.ts                        (one import line)
src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts                   (import + six selector re-points)
src/stories/harness-ui/harness-workflow-canvas.stories.ts                            (play selectors)
workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs (api import check fix)
workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/evidence/index.md
workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/REPORT.md
```
