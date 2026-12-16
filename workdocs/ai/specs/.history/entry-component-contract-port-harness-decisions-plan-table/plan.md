# Entry component contract port — harness-ui slice: decisions and plan table

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 9 and 10 of the shared `entry-component-contract-port` inventory, the
next two `pending` rows in newest-to-oldest order (rows 4-8 are already `in spec` under three
sibling specs):

- `HarnessDecisionsComponent` (`ngx-decaf-harness-decisions`, added 2026-12-13 in `a9bcbf5d`): 340
  lines; inline template at line 42 (79 lines), inline styles at line 121 (203 lines), class at
  line 325; one input (`decisions`) and two outputs (`choose`, `discuss`); seven data-testid ids
  and two per-id families; `data-status` on each card; 7 component tests and a 3-test story spec.
  Its styles hard-code three off-palette hex values inside `var(--dcf-alias-*, <hex>)` fallbacks:
  `#1a7f37` at lines 162, 196 and 258, `#cf222e` at lines 166 and 199, and `#dafbe1` at line 259,
  plus two `color-mix(in srgb, Highlight 16%, transparent)` fallbacks.
- `HarnessPlanTableComponent` (`ngx-decaf-harness-plan-table`, added 2026-12-13 in `a9bcbf5d`): 191
  lines; inline template at line 42 (39 lines), inline styles at line 81 (100 lines), class at
  line 182; one input (`steps`), no outputs; four data-testid ids; `data-status` on each row; 3
  component tests and a 3-test story spec. Its styles hard-code one off-palette hex fallback:
  `#15803d` at line 167.

Neither component meets the repository component contract: no external template, no external
stylesheet, no `theme.ts`, no component `README.md`, no `@Dynamic()` and no `IDecafComponent`. They
cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant component.
Both stories already exist with a closing `Dark mode` story and an in-canvas toggle and are kept
current; per the program evidence policy no screenshot is required.

When this ships, both chat surfaces live in their own folders with the six contract artifacts, their
look comes from `theme.ts` slots with palette-only Tailwind classes in light and dark, they register
and react to the dark palette like the rest of the library, their READMEs document the API and the
data-testid contract, and their stories keep proving every state in light and dark.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
five harness-ui slices delivered before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/`, `providers/harness-provider-manager/`
and `memory/harness-memory-skills/` + `recovery/harness-recoverable-group/`): external template and
styles, `theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README and the canonical story with
the closing `Dark mode` story. No new abstraction is introduced. The rules that change an outcome
stay in the component classes: the count, status tone, recommendation/chosen rendering and A/B/C
badges in decisions; the step numbering, status pill tone and the honest empty state in the plan
table.

1. `HarnessDecisionsComponent` (exists) renders its input through
   `harness-decisions.component.html` (new), which binds the class slots of `theme.ts` (new), and
   keeps emitting `choose` and `discuss`.
2. `HarnessPlanTableComponent` (exists) renders through `harness-plan-table.component.html` (new)
   and its own `theme.ts` (new); it stays output-free and presentational.
3. `src/harness-ui/public-api.ts` (exists) re-exports both classes — and the `HarnessDecision`,
   `HarnessPlanStep` and `HarnessPlanStepStatus` types — from the new folder paths.
4. out: the two Storybook stories and any host rendering the two tags keep the same behavior with
   the contract artifacts in place; nothing is persisted or fetched.

```mermaid
flowchart LR
    A["HarnessDecisionsComponent (exists)"] --> B["harness-decisions.component.html (new)"]
    B --> C["chat/harness-decisions/theme.ts (new)"]
    D["HarnessPlanTableComponent (exists)"] --> E["harness-plan-table.component.html (new)"]
    E --> F["chat/harness-plan-table/theme.ts (new)"]
    G["src/harness-ui/public-api.ts (exists)"] --> A
    G --> D
    H["NgxMediaService (exists)"] --> A
    H --> D
    I["HarnessDecisionsComponent spec (exists)"] --> A
    J["HarnessPlanTableComponent spec (exists)"] --> D
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — both selectors, every input/output with its defaults, the protected helpers and the generated DOM stay identical; only the file locations and the styling source change |
| stored data | nothing to migrate — both components are presentation-only: they render host-supplied data and emit intent |
| readers | `src/harness-ui/public-api.ts` re-exports the same classes and types from their folder paths; the component specs, the two story specs and the stories keep their assertions and stay green |

Data: none — both components read their inputs, derive view values from them and (decisions only)
emit outputs; nothing is persisted, fetched or seeded by this slice.

## Surface

None consumed outside — no route, service, fetch or persisted shape is added; the two selectors,
every input/output, the exported types and the entry's helper exports keep their names and types.
The only public-contract detail that moves is the module path of the two classes and three types,
which the entry re-exports unchanged.

## Landing

None — no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent` and the secondary entry already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately.

1. **S1 — decisions contract.** Move the flat component and its spec into
   `src/harness-ui/chat/harness-decisions/`, create the external template, the host `.scss` and
   `theme.ts`, wire every slot and the three keyed maps, add `@Dynamic()`, `IDecafComponent` and the
   dark-palette effect, write the component README, add the two stable testid hooks and replace the
   class queries, extend the component spec with the theme-contract and dark-mode assertions, and
   update the export path. Verification: the scoped lib unit run (component spec and story spec).
2. **S2 — plan table contract.** Move the flat component and its spec into
   `src/harness-ui/chat/harness-plan-table/`, create the external template, the host `.scss` and
   `theme.ts`, add `@Dynamic()`, `IDecafComponent` and the dark-palette effect, write the component
   README, add the stable hook and replace the class query, add the theme-contract and dark-mode
   assertions, and update the export path. Verification: the scoped lib unit run (component spec and
   story spec).
3. **S3 — stories, entry README, evidence, roadmap and gates.** Confirm both story sets and their
   module JSDoc characteristics, update the entry README once for both screens, fill the evidence
   index with the real gate output, keep the shared roadmap rows current, and run every gate.
   Verification: all `checks.md` proofs green at the reviewed HEAD.

**Sequence at the shared files.** S1 and S2 are sequential because both edit
`src/harness-ui/public-api.ts` (one export line/block each). The one shared prose file,
`src/harness-ui/README.md`, is edited once in S3. Both files are also touched by the sibling
slices: rows 5-6 (in flight at planning time, committed `7c37a225` during the run) and rows 7-8
(about to implement). Every edit here is additive on the file's own lines — replace only the
decisions and plan-table export lines in `public-api.ts`, and add only the decisions and plan-table
names in the README — never reword, reorder or revert another slice's line. If a sibling's change is
present, it stays.

## Criteria

### S1: HarnessDecisionsComponent (P1)

The decision-card surface reaches the contract layout, styling source and registration contract
without changing its behavior.

**Acceptance Criteria**

1. The system SHALL place `HarnessDecisionsComponent` in
   `src/harness-ui/chat/harness-decisions/` with `harness-decisions.component.ts`,
   `harness-decisions.component.html`, `harness-decisions.component.scss`, `theme.ts`,
   `harness-decisions.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/chat/harness-decisions.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts` SHALL export `HarnessDecisionsComponent` and the
   `HarnessDecision` type from `./chat/harness-decisions/harness-decisions.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property; the `.scss` SHALL hold only the host display rule.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-decisions`; the
   `decisions` input of type `readonly HarnessDecision[]` defaulting to `[]`; the `choose` output
   emitting `{ id: string; option: string }`; the `discuss` output emitting `string`; the kept
   `OnPush` strategy (already declared, never added or removed by this port); the protected helpers
   `statusClass` and `optionIndex`; and the exported `HarnessDecision` interface unchanged (id,
   kind, question, header, options with label/consequence/estimate, recommendation, chosen, status,
   decidedBy, createdAt).
4. The component spec SHALL import the `decision` fixture from `../../evals/eval-fixtures` after
   the move and SHALL keep its 7 tests; `src/harness-ui/evals/eval-fixtures.ts` SHALL stay
   unchanged.
5. The `theme.ts` module SHALL expose `IHarnessDecisionsTheme` and `harnessDecisionsTheme`
   (`as const satisfies`) with the slots root, header, title, count, card, cardHead, kind,
   kindTone, headerText, status, statusTone, accent, question, options, option, optionChosen,
   optionRecommended, optionIndex, optionIndexActive, optionContent, optionLabel, recommendation,
   consequence, estimate, actions, button, chosen, chosenBy and empty; `kindTone` SHALL be keyed by
   both rendered kinds `question` and `approval`; `statusTone` SHALL be keyed by both rendered tones
   `pass` and `fail`; `accent` SHALL be keyed by all five statuses `pending`, `answered`,
   `approved`, `rejected` and `cancelled`; the component SHALL expose
   `protected readonly theme: IHarnessDecisionsTheme = harnessDecisionsTheme`; the component spec
   SHALL assert every slot and every key of the three maps through the rendered DOM, reading each
   class string from the theme constant and never hardcoding it.
6. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
   zero `color-mix`/`Highlight` literal fallbacks and zero relative `src/lib` imports; every colour
   SHALL be a Tailwind palette utility with its `dark:` counterpart in the same class string, and
   the hex fallbacks (`#1a7f37` at current lines 162, 196 and 258; `#cf222e` at 166 and 199;
   `#dafbe1` at 259) SHALL be gone.
7. The template SHALL keep every current data-testid — `chat-decisions`, `chat-decisions-count`,
   `chat-decision-<id>` (with its `data-status`), `chat-decision-option-<id>-<index>`,
   `chat-decision-discuss-<id>`, `chat-decision-chosen-<id>` and `chat-decisions-empty` — and SHALL
   add `chat-decision-status-<id>` on the status pill and
   `chat-decision-option-index-<id>-<index>` on the A/B/C badge; the component spec SHALL replace
   its class queries (`.dc-card` at current spec line 149, `.dc-status` at 157 and 183,
   `.dc-option__index` at 103 and the `is-recommended` check at 83) with testid and theme-constant
   assertions and keep its 7 tests.
8. The component SHALL preserve every behavior: the empty state with count 0, the decision count,
   the question, kind, header and status pill, the option list with consequence and estimate text,
   the recommendation badge, the A/B/C badges in order, the `choose` intent with the option label,
   the `discuss` intent for pending cards only, the read-only settled cards with their chosen line
   and `decidedBy`, the disabled settled options, and the pass/fail tone on the status pill.
9. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to the generated per-instance id, a `locale` model, a `refreshing` model, an
   `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root slot
   with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`.
10. The component README SHALL document what it is, the consumer API (selector, input, outputs,
    exported types), the decision/option/status rules, the recommendation/chosen rules, the i18n
    keys, the data-testid contract, the gotchas and the scoped spec command.

### S2: HarnessPlanTableComponent (P1)

The plan table reaches the same contract without changing its behavior.

**Acceptance Criteria**

11. The system SHALL place `HarnessPlanTableComponent` in
    `src/harness-ui/chat/harness-plan-table/` with `harness-plan-table.component.ts`,
    `harness-plan-table.component.html`, `harness-plan-table.component.scss`, `theme.ts`,
    `harness-plan-table.component.spec.ts` and `README.md`; the flat
    `src/harness-ui/chat/harness-plan-table.component.{ts,spec.ts}` SHALL be gone and
    `src/harness-ui/public-api.ts` SHALL export `HarnessPlanTableComponent`, the
    `HarnessPlanStep` type and the `HarnessPlanStepStatus` type from
    `./chat/harness-plan-table/harness-plan-table.component`.
12. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
    `styles:` property and SHALL keep its public contract: selector
    `ngx-decaf-harness-plan-table`, the `steps` input of type `readonly HarnessPlanStep[]`
    defaulting to `[]`, no outputs, the kept `OnPush` strategy (already declared, never added or
    removed by this port), the protected `stateClass` helper, and the exported
    `HarnessPlanStepStatus`/`HarnessPlanStep` types unchanged; IF `steps` is empty THEN it SHALL
    render the explicit empty state and no `<table>`; WHILE steps are present THEN it SHALL render
    a semantic table (`thead` with `th scope="col"`, numbered rows, `data-status` per row) in input
    order.
13. The `theme.ts` module SHALL expose `IHarnessPlanTableTheme` and `harnessPlanTableTheme`
    (`as const satisfies`) with the slots root, header, icon, title, count, table, columnHeader,
    columnNumber, columnState, number, label, state and empty, plus `stateTone` keyed by all three
    statuses `pending`, `in_progress` and `completed`; the component SHALL expose
    `protected readonly theme: IHarnessPlanTableTheme = harnessPlanTableTheme`; the component spec
    SHALL assert every slot and every `stateTone` key through the rendered DOM from the theme
    constant; every colour SHALL be a Tailwind palette utility with its `dark:` counterpart in the
    same class string, the hex fallback (`#15803d` at current line 167) SHALL be gone, and the
    component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values and
    zero relative `src/lib` imports.
14. The template SHALL keep `chat-plan-table`, `chat-plan-count`, `chat-plan-step-<index>` (with
    its `data-status`) and `chat-plan-empty`, and SHALL add `chat-plan-state-<index>` on the
    per-step status pill; the component spec SHALL replace its `.plan-state` class query (current
    spec line 85) with testid/theme-constant assertions and keep its 3 tests.
15. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input with a
    generated default, a `locale` model, a `refreshing` model, an `enableDarkMode` input defaulting
    to `true`, and an `elementClass` computed joining the root slot with caller classes; the
    component SHALL carry `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked`; the component README SHALL document
    what it is, the consumer API, the empty/numbering/status rules, the i18n keys (including the
    dynamic `harness.chat.plan.state.<status>` prefix), the data-testid contract, the gotchas and
    the scoped spec command.

### S3: Stories, entry README, evidence, shared roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the series guide kept current.

16. The system SHALL keep every current story export in
    `src/stories/harness-ui/harness-decisions.stories.ts` (Default, Approval, States, Empty, Long
    content) and `src/stories/harness-ui/harness-plan-table.stories.ts` (Default, Empty, Long
    content) and SHALL close both with a `Dark mode` story that enters dark and carries the
    in-canvas theme toggle; both module JSDoc blocks SHALL keep enumerating the story
    characteristics, and both story specs SHALL pass unchanged unless a gate proves an update is
    required.
17. The entry `src/harness-ui/README.md` SHALL name the decisions surface and the plan table among
    the components converted to the `theme.ts` contract while keeping the remaining-inline parity
    statement true; the edit SHALL be additive on this slice's lines and SHALL NOT reword or revert
    another slice's statement (rows 5-8 included).
18. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck and the lib
    typecheck commands with their exit status at the reviewed HEAD, plus both contract-gate modes
    and the parent roadmap gate.
19. The shared roadmap rows 9 and 10 SHALL read
    `in spec entry-component-contract-port-harness-decisions-plan-table` in `roadmap.md` and
    `evidence/inventory.tsv`; row 11 SHALL stay outside this spec; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/check-harness-decisions-plan-table-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
20. The scoped lib unit run SHALL pass the decisions component spec (7 tests), the decisions story
    spec (3 tests), the plan-table component spec (3 tests) and the plan-table story spec (3
    tests): 4 files, 16 tests.
21. The lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessScopedCredentialsComponent` (roadmap row 11) | The next pending row; it takes its own spec from the roadmap |
| Other harness-ui or entry components | Each takes its own spec from the roadmap rows |
| Wiring either component into a demo page or route | Neither has a consumer today; story coverage is the surface |
| Changing decision, option, recommendation, status or ordering behavior | These are proven contracts; the slices only move the styling source and the markup location |
| Replacing native `button`/`ul`/`table` controls with library primitives | The native controls carry the proven interaction, disabled and accessibility contract and the story surface; a primitive swap would change behavior without a contract need |
| Replacing `DcfTranslatePipe` or the `harness.chat.decisions.*` / `harness.chat.plan.*` keys | The keys are the proven i18n contract |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib unit run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Adding seed data or fixtures | The components persist nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 9 (`HarnessDecisionsComponent`, 340 lines) and 10 (`HarnessPlanTableComponent`, 191 lines), sequential in three slices | The task names rows 9-10; they are the next pending rows; both are small and their product files are disjoint, so one spec suffices (the roadmap allows up to two rows when they share no file) | n |
| Folder moves | `src/harness-ui/chat/harness-decisions/` and `src/harness-ui/chat/harness-plan-table/` | The component skill scopes `theme.ts` to one component and every delivered harness-ui slice moved its flat files into folders; the sibling folders (`chat/harness-rewind-confirm/`, `chat/session-activities/`) are the pattern | n |
| Theme slot names | The 29 decisions slots plus the three keyed maps (`kindTone` 2, `statusTone` 2, `accent` 5) and the 13 plan-table slots plus `stateTone` (3) | Derived from the current `.dc*`/`.plan*` selectors and modifier rules; the implementer may add a slot but never rename or drop one | n |
| Structure preservation | Keep the DOM structure, every data-testid, `data-status`, the aria contract and every behavior; only the class source and the markup location move | The contract is alignment, not a redesign; no design source binds this change | n |
| Additive test hooks | `chat-decision-status-<id>`, `chat-decision-option-index-<id>-<index>`, `chat-plan-state-<index>` | The specs query styling classes today (`.dc-status`, `.dc-option__index`, `.dc-card`, `.plan-state`); class selectors break with the theme conversion, testids do not | n |
| `uid` input | A public `uid` input defaulting to the generated per-instance id in both components | The `IDecafComponent` member and the existing generated id collapse into one value; the input default preserves current behavior and adds an opt-in override | n |
| Kind modifier | Express the kind through `kindTone` (`question`/`approval`) instead of the unstyled `is-approval` modifier class | Every visual class comes from `theme.ts`; the two keys render in the existing tests, so both are provable | n |
| Palette mapping | Tailwind palette utilities with `dark:` counterparts; danger uses `error-*`, success uses `success-*`, brand uses `primary-*`, muted text and surfaces use `gray-*`/`white`; no new colour | `decaf-angular-styling` requires palette-only Tailwind class strings; the converted harness-ui siblings are the fresh analog | n |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both class names and feature strings (0 matches) | The owner asked to check before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** The slice runs in this checkout, where two siblings also work:
rows 5-6 (spec `entry-component-contract-port-harness-memory-recovery`, in flight at planning time
and committed `7c37a225` during the run) and rows 7-8 (spec
`entry-component-contract-port-recovery-card-genui-visual`, about to implement). Both touch
`src/harness-ui/public-api.ts` and `src/harness-ui/README.md`. This spec sequences its S1 and S2 at
`public-api.ts` (one export line/block each) and edits the README once in S3; all its edits are
additive on its own lines and preserve every sibling line. Product folders are disjoint
(`chat/harness-decisions/` and `chat/harness-plan-table/` versus `memory/`, `recovery/`, `providers/`
and `src/gen-ui`).

**Open questions:** none — the two-row scope, the folder moves, the additive hooks and the `kindTone`
map are flagged above for the owner's review and do not block.

## Differences from the source

None — no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` — no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 9-10, `evidence/inventory.tsv`); the delivered slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slices (same shape): `workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/` and `workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, their contract gates).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-storybook`, `decaf-angular-testing` (theme slot proof), `decaf-angular-styling` (palette and dark rules).
- Current state: `src/harness-ui/chat/harness-decisions.component.ts` (inline template at line 42, styles at line 121, class at line 325, input at 326, outputs at 327-328, helpers at 330-339); `src/harness-ui/chat/harness-decisions.component.spec.ts` (7 tests, class queries at lines 83, 103, 149, 157-158 and 183); `src/harness-ui/chat/harness-plan-table.component.ts` (inline template at line 42, styles at line 81, class at line 182, input at 184); `src/harness-ui/chat/harness-plan-table.component.spec.ts` (3 tests, class query at line 85); `src/harness-ui/public-api.ts:120` and `:181-185`; `src/stories/harness-ui/harness-decisions.stories.ts` (meta at 92, 6 exports, `Dark mode` at 132); `src/stories/harness-ui/harness-plan-table.stories.ts` (meta at 27, 4 exports, `Dark mode` at 55); `src/harness-ui/README.md:11-18`.
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-97` (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`, injects, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`, dark effect inside `untracked`); `theme.ts:35`/`:57` (interface/const); `harness-session-activities.component.html:4` (`[class]="elementClass()"`); `harness-session-activities.component.scss` (host rule only); `README.md` (section shape); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`) and `src/stories/utils/story-meta.ts:34` (`getStoryMeta`); the theme-slot proof helper `expectSlotRendered` at `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64`.
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `HarnessDecisions`, `HarnessPlanTable`, `harness-decisions` and `harness-plan-table`; 0 matches).
