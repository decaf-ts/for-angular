# Entry component contract port — harness-ui slice: agent test bench and block inspector

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 78 and 79 of the shared `entry-component-contract-port` inventory, the
next two `pending` rows in newest-to-oldest order (rows 4-13 are already `in spec` under six sibling
specs; rows 76-77 are `in spec` under the agent-studio slice):

- `HarnessAgentTestBench` (`ngx-decaf-harness-agent-test-bench`, added 2026-12-09 in `f5e824eb`):
  203 lines at `src/harness-ui/studio/harness-agent-test-bench.component.ts`; inline template at
  line 21 (53 lines), inline styles at line 75 (96 lines), class at line 174; input `agent`
  (`AgentProfileView | undefined`, line 178), signals `input`, `busy`, `error` and `result`
  (179-182) and `run()` (184-202); five data-testid hooks (`agent-test-result`, `agent-test-output`,
  `agent-test-meta`, `agent-test-input`, `agent-test-run`); three component tests and a three-test
  story spec; six story exports whose Error play queries `.harness-test-bench__error` (line 110).
  It renders the dry-run chat: the system sample bubble, the typed user bubble, the agent output
  bubble with its provider/model/token/cost meta line, the error alert, the prompt input and the
  run button disabled without an agent, and posts through `HarnessUiApi.testAgent`.
- `HarnessBlockInspector` (`ngx-decaf-harness-block-inspector`, added 2026-12-09 in `f5e824eb`):
  401 lines at `src/harness-ui/workflow/harness-block-inspector.component.ts`; inline template at
  line 18 (209 lines), inline styles at line 227 (102 lines), class at line 331; inputs `block`
  (`WorkflowBlock | undefined`) and `agents` (`AgentProfileView[]`) at 332-333, outputs `change`
  (`{ id, patch }`) and `remove` (`string`) at 335-336, comptueds `routing` (338-350) and `exec`
  (352-365), methods `patch`, `patchConfig`, `patchTools` and `patchOptions` (367-400); it carries
  NO data-testid hook at all, so its BEM classes are the only hook its three component tests, its
  consumers and the reviews can name. It renders the kind-specific block editors (prompt and model
  plus the routing summary and the execution/governance fieldset for `llm`/`agent`, the agent
  picker for `agent`, command, condition, human options and notify message) and emits patch and
  remove events.

Neither component meets the repository component contract: no external template, no external
stylesheet, no `theme.ts`, no component `README.md`, no `@Dynamic()` and no `IDecafComponent`. Their
styles use `--dcf-alias-*` custom properties with `color-mix` fallbacks and off-palette hex
(`#2563eb`, `#6b7280`, `#b91c1c` and `#fff` in the bench, lines 101, 102, 116, 122, 123, 127, 130,
139, 149, 155-158, 162, 168; `#6b7280` and `#b91c1c` in the inspector, lines 245, 258, 262, 268,
289, 298, 307, 316, 323, 325). They cannot be themed through the shared class-slot contract,
registered through the decaf dynamic registry, or follow the media service's dark palette like
every other contract-compliant component. Both stories already exist with a closing `Dark mode`
story and an in-canvas toggle and are kept current; per the program evidence policy no screenshot
is required.

The inspector's class-only hook surface leaks outside its own folder: `harness-workflow-canvas`
(lib) imports the class at line 39 and hosts it at lines 678-683; its component spec queries
`.harness-inspector__remove` (285) and `.harness-inspector__id` (323, 344); the workflow-canvas
stories query `.harness-inspector__kind` (49, 62); and the app `workflow-canvas.page.spec.ts` queries
`.harness-inspector__kind` twice (96, 104). The bench's classes are queried by its own spec (42, 71,
75, 84) and its Error story play (110); the library hosts it (`harness-agent-library.component.ts`
line 9 imports it, line 148 renders it).

When this ships, both screens live in their own folders with the six contract artifacts, their look
comes from component `theme.ts` slots with palette-only Tailwind classes in light and dark, they
register and react to the dark palette like the rest of the library, their READMEs document the API,
the behaviors and the data-testid contract, and every consumer selects the new stable testids
instead of the old BEM classes.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
ten harness-ui slices delivered or in flight before this one
(`workspaces/harness-file-preview/`, `chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/harness-memory-skills/` +
`recovery/harness-recoverable-group/`, `recovery/harness-recovery-card/` +
`gen-ui/components/genui-visual/`, `chat/harness-decisions/` + `chat/harness-plan-table/`,
`projects/harness-scoped-credentials/` + `projects/harness-scoped-integrations/`, and
`projects/harness-workspace-picker/`), plus the editor/library slice under
`studio/harness-agent-editor/` and `studio/harness-agent-library/`: external template and styles,
`theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README and the canonical story with the
closing `Dark mode` story. No new abstraction is introduced. The rules that change an outcome stay
in the component classes: the `HarnessUiApi.testAgent` call, the busy/error/result transitions and
the input signal in the bench; the kind branches, the routing and execution projections, the
config/options/tools parsing and the emitted patch and remove events in the inspector.

1. `HarnessAgentTestBench` (exists) renders through `harness-agent-test-bench.component.html` (new),
   which binds the class slots of `harness-agent-test-bench/theme.ts` (new), and keeps the same
   `agent` input, signals, `run()` and `testAgent` call.
2. `HarnessBlockInspector` (exists) renders through `harness-block-inspector.component.html` (new)
   and its own `harness-block-inspector/theme.ts` (new), keeps the same inputs, outputs, computeds
   and methods, and exposes the new stable data-testid contract its consumers select.
3. `src/harness-ui/public-api.ts` (exists) re-exports both classes from the new folder paths; the
   library (rows 76-77, flat or moved) updates its bench import, and `harness-workflow-canvas`
   (exists) updates its inspector import.
4. out: the same selectors, the bench `agent` input and signals, the inspector `block`/`agents`
   inputs, `change`/`remove` outputs, `routing`/`exec` computeds and patch methods, every existing
   bench data-testid plus the additive `agent-test-error`, the 25 additive inspector testids that
   replace its class-only hook surface, every role, aria attribute, i18n key and API payload.

```mermaid
flowchart LR
    A["HarnessAgentTestBench (exists)"] --> B["harness-agent-test-bench.component.html (new)"]
    B --> C["harness-agent-test-bench/theme.ts (new)"]
    A --> D["HarnessUiApi.testAgent (exists)"]
    E["HarnessBlockInspector (exists)"] --> F["harness-block-inspector.component.html (new)"]
    F --> G["harness-block-inspector/theme.ts (new)"]
    H["src/harness-ui/public-api.ts (exists)"] --> A
    H --> E
    I["HarnessAgentLibrary (exists; rows 76-77 move it)"] --> A
    J["HarnessWorkflowCanvas (exists)"] --> E
    K["harness-workflow-canvas.component.spec.ts (exists)"] --> E
    L["workflow-canvas.page.spec.ts (app, exists)"] --> E
    M["harness-workflow-canvas.stories.ts (exists)"] --> E
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, the bench `agent` input, signals and `run()`, the inspector inputs, outputs, computeds and methods, the generated DOM structure, the roles and the `HarnessUiApi.testAgent` payload keep their names and types; only the file locations, the styling source and the testid hook surface change |
| stored data | nothing to migrate - the components persist nothing; the bench keeps posting `testAgent(agent.id, { input })`, and the API types in `src/harness-ui/api/types.ts` are untouched |
| readers | `src/harness-ui/public-api.ts` re-exports the same classes from the folder paths; the library (rows 76-77) follows the moved bench, `harness-workflow-canvas` follows the moved inspector, and the canvas spec, the canvas story plays and the app page spec select the new testids; the component specs and story specs keep their assertions |

Data: none - the port changes no stored or fetched shape; the bench keeps issuing the same
`testAgent` request with the same body, and the inspector keeps emitting the same patch and remove
events.

## Surface

None consumed outside - no route, service, fetch or persisted shape is added; the two selectors,
the bench `agent` input and signals, the inspector `block`/`agents` inputs, `change`/`remove`
outputs, the exported classes and the `harness.studio.test.*` / `harness.workflow.inspector.*`
translation keys keep their names and types. The only public-contract detail that moves is the
module path of the two classes, which the entry re-exports unchanged and every in-repo importer
updates in the same slice. The inspector additionally replaces its class-only hook surface with a
stable `inspector-*` data-testid contract; the in-repo consumers that selected the old BEM classes
(canvas spec, canvas story plays, app page spec) are re-pointed in the same slice.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent` and the secondary entry already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately.

1. **S1 - test bench contract.** Move the flat component and its spec into
   `src/harness-ui/studio/harness-agent-test-bench/`, create the external template, the host `.scss`
   and `theme.ts`, wire every slot (the `bubbleSys`, `bubbleUser` and `bubbleAgent` variants
   composing the `bubble` base), delete every alias-variable fallback, `color-mix` literal and hex,
   add `agent-test-error`, add `@Dynamic()`, `IDecafComponent` and the dark-palette effect, write the
   component README, re-point the spec's four class queries at the testids, add the theme-contract
   and dark-mode assertions, update the library bench import (flat `./` before rows 76-77, moved
   `../` after), and update the `public-api.ts` bench export line. Verification: the scoped lib
   unit run.
2. **S2 - block inspector contract.** Move the flat component and its spec into
   `src/harness-ui/workflow/harness-block-inspector/`, create the external template, the host
   `.scss` and `theme.ts`, wire every slot, delete every alias-variable fallback, `color-mix`
   literal and hex, add the 25 `inspector-*` testids, add `@Dynamic()`, `IDecafComponent` and the
   dark-palette effect, write the component README, re-point the spec's class queries at the
   testids, add the theme-contract and dark-mode assertions, update the canvas import, the canvas
   spec's three queries, the canvas story's two plays and the app page spec's two queries, and
   update the `public-api.ts` inspector export line. Verification: the scoped lib unit run and the
   app unit run.
3. **S3 - stories, entry README, evidence, roadmap and gates.** Update the bench story's Error play
   to the `agent-test-error` testid, confirm both story sets and their module JSDoc characteristics,
   update the entry README once for both components, fill the evidence index with the real gate
   output, keep the shared roadmap rows current, and run every gate. Verification: all `checks.md`
   proofs green at the reviewed HEAD.

**Sequence at the shared files.** S1 and S2 are sequential because both edit
`src/harness-ui/public-api.ts` (one export line each) and because S3 edits the one shared prose file
`src/harness-ui/README.md` once. Those two files are also touched by the sibling slices in flight:
rows 11-12 landed their closing commits during this planning run (`c47e515e`, `3bc56f6c`) with
their spec folders still open for review, rows 5-10 and 13 are `in spec`, and rows 76-77 are
`in spec` under the agent-studio slice. Every edit here is additive on the file's own lines -
replace only the bench and inspector export lines in `public-api.ts`, and add only the bench and
inspector names in the README - never reword, reorder or revert another slice's line. If a
sibling's change is present, it stays.

The bench's library import is the one cross-spec file edge: the agent-studio slice deliberately
leaves `import { HarnessAgentTestBench } from '../harness-agent-test-bench.component';` untouched
and records that "the row 78 spec will later move that file and update this import line". This
spec performs exactly that update from whichever location the library sits at implementation time
(flat `./harness-agent-test-bench.component` before rows 76-77 land, moved
`../harness-agent-test-bench.component` after) to the moved folder form. The library file itself is
never otherwise edited; if rows 76-77 have not landed, only the import line changes in the flat
file, and the later move carries it.

## Criteria

### S1: HarnessAgentTestBench (P1)

The dry-run test bench reaches the contract layout, styling source and registration contract
without changing its behavior.

**Acceptance Criteria**

1. The system SHALL place `HarnessAgentTestBench` in
   `src/harness-ui/studio/harness-agent-test-bench/` with
   `harness-agent-test-bench.component.ts`, `harness-agent-test-bench.component.html`,
   `harness-agent-test-bench.component.scss`, `theme.ts`, `harness-agent-test-bench.component.spec.ts`
   and `README.md`; the flat `src/harness-ui/studio/harness-agent-test-bench.component.{ts,spec.ts}`
   SHALL be gone and `src/harness-ui/public-api.ts` SHALL export `HarnessAgentTestBench` from
   `./studio/harness-agent-test-bench/harness-agent-test-bench.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` class metadata; the `.scss` SHALL hold only the
   `:host { display: block; }` rule and no component class rule.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-agent-test-bench`;
   input `agent` of type `AgentProfileView | undefined` defaulting to `undefined`; no outputs; the
   kept `OnPush` strategy (already declared, never added or removed by this port); the `input`,
   `busy`, `error` and `result` signals; the `run()` method and its
   `HarnessUiApi.testAgent(agent.id, { input })` call; the three behavior tests SHALL stay and
   drive the bench through the rendered DOM and the fake API.
4. The `theme.ts` module SHALL expose `IHarnessAgentTestBenchTheme` and
   `harnessAgentTestBenchTheme` (`as const satisfies`) with the slots `root`, `head`, `title`,
   `pill`, `body`, `bubble`, `bubbleSys`, `bubbleUser`, `bubbleAgent`, `error`, `meta`, `foot`,
   `input` and `button`, where `bubbleSys`, `bubbleUser` and `bubbleAgent` repeat the `bubble` base
   classes plus their modifier classes; the component SHALL expose
   `protected readonly theme: IHarnessAgentTestBenchTheme = harnessAgentTestBenchTheme`; the
   component spec SHALL assert every slot through the rendered DOM, reading each class string from
   the theme constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
   zero `color-mix` literals, zero functional colour literals other than white/black alpha and zero
   relative `src/lib` imports; every colour SHALL be a Tailwind palette utility with its `dark:`
   counterpart in the same class string, the `--dcf-alias-*` fallbacks SHALL be gone, and the `#fff`
   occurrence (current line 158) SHALL be expressed as `text-white`.
6. The template SHALL keep every current data-testid - `agent-test-result`, `agent-test-output`,
   `agent-test-meta`, `agent-test-input` and `agent-test-run` - and SHALL add `agent-test-error` on
   the error paragraph; the section SHALL keep its translated `aria-label`, the error paragraph
   SHALL keep `role="alert"`, and the template SHALL keep every rendered `harness.studio.test.*`
   key (`title`, `dryRun`, `sample`, `placeholder`, `run`).
7. The component SHALL preserve every behavior: `run()` returning early without an `agent`,
   setting `busy` true and clearing `error` before the call, rendering the typed user bubble only
   for a non-blank trimmed input, rendering `output`, `provider / model`, `totalCost currency` and
   the summed `inputTokens + outputTokens` from the result, resetting `busy` and mapping the
   failure through `harnessErrorMessage` into the alert, and the run button disabled while no agent
   is bound or a call is in flight; the three behavior tests SHALL pass.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-agent-test-bench-<generated value>`, a `locale` model, a `refreshing`
   model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the
   root slot with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`.
9. The component README SHALL document what it is, the consumer API (selector, the `agent` input,
   the signals and `run()`), the result meta line and the error mapping, the no-agent disabled rule,
   the `harness.studio.test.*` i18n keys, the data-testid contract, the gotchas and the scoped spec
   command.
10. The system SHALL update every in-repo importer of `HarnessAgentTestBench` to the new folder:
    `src/harness-ui/public-api.ts`, and the library's bench import in
    `src/harness-ui/studio/harness-agent-library/harness-agent-library.component.ts` when rows 76-77
    have landed or `src/harness-ui/studio/harness-agent-library.component.ts` while it is still
    flat; no file SHALL import `harness-agent-test-bench.component` at the flat `studio/` path.

### S2: HarnessBlockInspector (P1)

The block inspector reaches the same contract without changing its behavior, and its consumers stop
selecting the old BEM classes.

**Acceptance Criteria**

11. The system SHALL place `HarnessBlockInspector` in
    `src/harness-ui/workflow/harness-block-inspector/` with
    `harness-block-inspector.component.ts`, `harness-block-inspector.component.html`,
    `harness-block-inspector.component.scss`, `theme.ts`,
    `harness-block-inspector.component.spec.ts` and `README.md`; the flat
    `src/harness-ui/workflow/harness-block-inspector.component.{ts,spec.ts}` SHALL be gone and
    `src/harness-ui/public-api.ts` SHALL export `HarnessBlockInspector` from
    `./workflow/harness-block-inspector/harness-block-inspector.component`.
12. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
    `template:` or `styles:` property and no `host` class metadata; the `.scss` SHALL hold only the
    `:host` rule (`display: block`, `min-width: 14rem`) and no component class rule.
13. The component SHALL keep its public contract: selector `ngx-decaf-harness-block-inspector`;
    inputs `block` (`WorkflowBlock | undefined`, default `undefined`) and `agents`
    (`AgentProfileView[]`, default `[]`); outputs `change` (`{ id: string; patch:
    Partial<WorkflowBlock> }`) and `remove` (`string`); the kept `OnPush` strategy (already
    declared, never added or removed by this port); the `routing` and `exec` computeds; the `patch`,
    `patchConfig`, `patchTools` and `patchOptions` methods; the seven behavior tests SHALL stay and
    drive the inspector through the rendered DOM.
14. The `theme.ts` module SHALL expose `IHarnessBlockInspectorTheme` and
    `harnessBlockInspectorTheme` (`as const satisfies`) with the slots `root`, `title`, `empty`,
    `field`, `kind`, `id`, `input`, `label`, `routes`, `route`, `routeLabel`, `routeValue`,
    `routeCode`, `exec`, `execLegend`, `execInput` and `remove`; the component SHALL expose
    `protected readonly theme: IHarnessBlockInspectorTheme = harnessBlockInspectorTheme`; the
    component spec SHALL assert every slot through the rendered DOM, reading each class string from
    the theme constant and never hardcoding it.
15. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
    zero `color-mix` literals, zero functional colour literals other than white/black alpha and zero
    relative `src/lib` imports; every colour SHALL be a Tailwind palette utility with its `dark:`
    counterpart in the same class string, and the `--dcf-alias-*` fallbacks SHALL be gone.
16. The template SHALL expose the stable data-testid contract - `inspector-title`,
    `inspector-empty`, `inspector-kind`, `inspector-id`, `inspector-label-input`,
    `inspector-prompt-input`, `inspector-model-input`, `inspector-routes`, `inspector-route-block`,
    `inspector-route-cheap`, `inspector-route-fallback`, `inspector-route-agent`,
    `inspector-exec`, `inspector-exec-max-out`, `inspector-exec-exit`, `inspector-exec-cap`,
    `inspector-exec-tools`, `inspector-exec-runner`, `inspector-exec-persona`,
    `inspector-agent-select`, `inspector-command-input`, `inspector-condition-input`,
    `inspector-options-input`, `inspector-message-input` and `inspector-remove`; the section SHALL
    keep its translated `aria-label`, the empty state SHALL keep `role="status"`, the execution
    block SHALL keep its `<fieldset>` with a `<legend>`, and the template SHALL keep every rendered
    `harness.workflow.inspector.*` key (title, empty, label, prompt, model, routing label/block/
    cheap/fallback/agent, exec label/maxOut/exit/cap/tools/runner/persona, agent, pickAgent,
    command, condition, options, message, remove).
17. The component SHALL preserve every behavior: the empty state and the absent remove button, the
    label patch for every block kind, the prompt and model fields for `llm`/`agent`, the routing
    summary resolving the agent name from `agents` (falling back to the raw id) and rendering only
    non-empty routes, the execution fieldset values from `config` (array tools joined with `, `),
    `patchConfig` merging into the current config and dropping empty keys, `patchTools` splitting,
    trimming and filtering the comma list, the agent `<select>` options from `agents`, the
    kind-specific command/condition/notify fields, `patchOptions` parsing the human options, and
    `remove.emit(block.id)`; the seven behavior tests SHALL pass.
18. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-harness-block-inspector-<generated value>`, a `locale` model, a `refreshing`
    model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
    the root slot with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
    `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
    `untracked`.
19. The component README SHALL document what it is, the consumer API (selector, the `block` and
    `agents` inputs, the `change` and `remove` outputs, the `routing` and `exec` computeds and the
    patch methods), the kind branches, the config merge and empty-key drop rule, the comma parsing
    rules, the `harness.workflow.inspector.*` i18n keys, the data-testid contract, the gotchas and
    the scoped spec command.
20. The system SHALL update every in-repo importer of `HarnessBlockInspector` to the new folder:
    `src/harness-ui/public-api.ts` and
    `src/harness-ui/workflow/harness-workflow-canvas.component.ts`; no file SHALL import
    `harness-block-inspector.component` at the flat `workflow/` path;
    `src/harness-ui/workflow/harness-workflow-canvas.component.spec.ts` SHALL select
    `inspector-remove` and `inspector-id` instead of the old BEM classes,
    `src/stories/harness-ui/harness-workflow-canvas.stories.ts` SHALL select `inspector-kind`, and
    `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts` SHALL select
    `inspector-kind`; no file SHALL query `.harness-inspector__*` after this slice.

### S3: Stories, entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared prose files and the series guide kept current.

21. Both stories SHALL keep every current export - bench: Default, Run result, No agent, Busy,
    Error, Dark mode; inspector: Default, Empty, Agent block, Command block, Branch block, Human
    block, Notify block, Block kinds, Dark mode - each SHALL keep the in-canvas toggle and the
    closing `Dark mode` entry, both module JSDoc blocks SHALL keep enumerating the story
    characteristics, both story specs SHALL pass unchanged, and the bench story's Error play SHALL
    select `agent-test-error` instead of the old `.harness-test-bench__error` class.
22. The entry `src/harness-ui/README.md` SHALL name `HarnessAgentTestBench` and
    `HarnessBlockInspector` among the components converted to the `theme.ts` contract while keeping
    the remaining-inline parity statement true; the edit SHALL be additive on this slice's lines and
    SHALL NOT reword or revert another slice's statement.
23. The evidence index SHALL record the scoped lib unit run, the app unit run, lint, the spec
    typecheck and the lib typecheck commands with their exit status at the reviewed HEAD, plus both
    contract-gate modes and the parent roadmap gate.
24. The shared roadmap rows 78 and 79 SHALL read
    `in spec entry-component-contract-port-harness-test-bench-inspector` in `roadmap.md` and
    `evidence/inventory.tsv`, row 80 SHALL stay outside this spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-test-bench-inspector/check-harness-test-bench-inspector-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
25. The scoped lib unit run SHALL pass the bench component spec (3 behavior tests plus the
    theme-contract and dark-mode tests), the bench story spec (3 tests), the inspector component
    spec (7 behavior tests plus the theme-contract and dark-mode tests), the inspector story spec
    (3 tests), the workflow canvas component spec (33 tests, re-pointed), the workflow canvas story
    spec (2 tests) and `src/harness-ui/workflow/i18n.spec.ts` (4 tests, which mount the canvas and
    assert no raw `harness.workflow.*` key renders); the app run SHALL pass with the re-pointed
    `workflow-canvas.page.spec.ts`.
26. The lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessBlockPalette` (roadmap row 80) and every other harness-ui or gen-ui row | Each takes its own spec from the roadmap rows; this spec stops at row 79 |
| `HarnessAgentEditor` and `HarnessAgentLibrary` (rows 76-77) | In spec under `entry-component-contract-port-harness-agent-studio`; this spec only updates the library's bench import line, as that spec records |
| Porting `HarnessWorkflowCanvas` (row 81) or the workflow pages, or changing their behavior | The canvas keeps its own row; this slice only updates its inspector import and its spec/story selectors |
| Every other entry row (agent, barcode, charts, gen-ui 102-121, ...) | Program scope is the harness-ui and gen-ui entries only, and this spec closes two harness-ui rows |
| Changing inputs, outputs, signals, computeds, helpers, API calls or payloads; adding i18n keys | The contract is alignment, not a redesign; every `harness.studio.test.*` and `harness.workflow.inspector.*` key already exists in `en.json` and `pt.json` |
| Replacing the native `input`/`textarea`/`select`/`button`/`fieldset`/`dl` markup with library primitives | The native controls carry the proven interaction, disabled and accessibility contract and the story surface; flagged in Assumptions |
| Adding `ChangeDetectionStrategy.OnPush` | Both components already declare it; POLICY 2026-12-16 makes it optional on existing components and this port keeps it |
| Routing the components into new pages or the demo app | No route hosts the bench; the inspector is hosted by the existing workflow canvas page that its spec covers |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; evidence is the gates and the deterministic specs |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 78 (`HarnessAgentTestBench`, 203 lines) and 79 (`HarnessBlockInspector`, 401 lines), sequential in three slices | They are the next two `pending` rows in roadmap order; neither is "very large" (both far below the 1144-line component delivered in the rows 5-6 slice and the 801/856-line pair of the rows 11-12 slice); the product folders (`studio/` vs `workflow/`) are disjoint and the shared files are edited in sequence | n |
| Folder moves | `src/harness-ui/studio/harness-agent-test-bench/` and `src/harness-ui/workflow/harness-block-inspector/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders (`chat/session-activities/`, `providers/harness-provider-manager/`, `projects/harness-workspace-picker/`), and the sibling agent-studio slice moves the two `studio/` files the same way | n |
| Theme slot names | The 14 bench slots and the 17 inspector slots listed in criteria 4 and 14 | Derived from the current `.harness-test-bench__*` / `.harness-inspector__*` selectors and their rules; the implementer may add a slot but never rename or drop one | n |
| Inspector testid contract | The 25 `inspector-*` testids of criterion 16, replacing the class-only hook surface | The inspector has no data-testid today; its own spec, the canvas spec (3 queries), the canvas story plays (2) and the app page spec (2) select BEM classes that the `dcf-`-prefixed theme hooks replace, so stable testids keep every gesture proven without tying it to a style string. Precedent: the stable hooks added by the rows 11-12 and 76-77 slices | n |
| Bench additive hook | `agent-test-error` on the error paragraph, keeping the five existing testids | The bench spec and the Error story play select `.harness-test-bench__error`; the testid keeps the alert and the failure gesture proven | n |
| Structure preservation | Keep the DOM structure, every existing data-testid, the roles, aria attributes and every behavior; only the class source, the markup location and the inspector's hook surface change | The contract is alignment, not a redesign; no design source binds this change | n |
| Native controls kept | Both screens keep their native `input`, `textarea`, `select`, `button`, `fieldset`/`legend` and `dl`/`dt`/`dd` markup; no library primitive replaces them | The component skill's "reuse the library component, never a local copy" applies where an equivalent exists; these are native form editors whose interaction and accessibility contract is proven by the existing specs and stories, and every converted harness-ui sibling kept its native controls | n |
| Library bench import | S1 updates the library's bench import to the moved folder from whichever location the library occupies at implementation time (flat `./` before rows 76-77 land, moved `../` after) | The agent-studio slice records that "the row 78 spec will later move that file and update this import line"; the checkout is shared and the two slices may land in either order | n |
| Responsive layout | The current fixed `max-height`/`min-width` values and `flex` layouts move into slots as Tailwind utilities; no new breakpoint behavior is introduced | The current components have no media queries; the port preserves the existing layout | n |
| Palette mapping | Brand uses `primary-*`, danger uses `error-*`, muted text and surfaces use `gray-*`/`white`, all with `dark:` counterparts; no new colour | `decaf-angular-styling` requires palette-only Tailwind class strings; the converted harness-ui siblings are the fresh analog | n |
| `uid` input | A public `uid` input defaulting to a generated per-component id in both components | The `IDecafComponent` member; there is no existing id to collapse, so a generated default adds an opt-in override without changing behavior | n |
| App run scope | `npm run test:app` (the whole app suite) proves the re-pointed `workflow-canvas.page.spec.ts` | The page spec is the app surface that asserts the inspector; the owner rule names `npm run test:app` as the app command, and the suite is green at the planning tree | n |
| `@decaf-ts/for-angular` counterpart | None with source; the reference checkout names both classes only in its README/how-to catalog tables with the same tags and the same API | The owner asked to check before porting; the checkout was searched on 2026-12-16 and holds no source file for either component, so there is no partially migrated implementation to compare | y |

**Parallel safety.** The slice runs in this checkout, where rows 11-12 closed during this planning
run (`c47e515e`, `3bc56f6c`) with their spec folders still open, rows 5-10 and 13 are planned, and
rows 76-77 are planned under the agent-studio slice. All of them touch
`src/harness-ui/public-api.ts`; this spec edits it once per component (one export line each). S3
edits `src/harness-ui/README.md` once, additively. The two product folders are disjoint from every
sibling folder (`chat/`, `memory/`, `recovery/`, `providers/`, `projects/`, `src/gen-ui`,
`studio/harness-agent-editor/` and `studio/harness-agent-library/`). The cross-spec edges are the
library's bench import (owned by rows 76-77, updated here as recorded) and the workflow canvas'
inspector import and selectors (owned by row 81, updated here for the moved path and testids).

**Open questions:** none blocking - the two-row scope, the folder moves, the 25-testid inspector
contract and the library-import sequencing are flagged above for the owner's review and do not stop
the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 78-79, `evidence/inventory.tsv` rows 78-79); the delivered slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slices (same shape): `workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/`, `entry-component-contract-port-scoped-credentials-integrations/`, `entry-component-contract-port-workspace-picker/`, `entry-component-contract-port-harness-decisions-plan-table/`, `entry-component-contract-port-harness-memory-recovery/` and `entry-component-contract-port-recovery-card-genui-visual/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, their contract gates).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, native-control reuse), `decaf-angular-styling` (palette and dark rules), `decaf-angular-storybook`, `decaf-angular-testing` (theme slot proof).
- Current state - bench: `src/harness-ui/studio/harness-agent-test-bench.component.ts` (selector 17, `OnPush` 19, imports 20, inline template 21-74, inline styles 75-171, class 174, input 178, signals 179-182, `run()` 184-202; off-palette hex `#2563eb` at 130/156/157, `#6b7280` at 102/123/168, `#b91c1c` at 162, `#fff` at 158; `--dcf-alias-*`/`color-mix` fallbacks at 101, 116, 122, 127, 130, 138-140, 149, 155-157); spec `harness-agent-test-bench.component.spec.ts` (3 tests; barrel import at line 3; testing helpers at 4-14; class queries at 42, 71, 75, 84); story `src/stories/harness-ui/harness-agent-test-bench.stories.ts` (module JSDoc 11-17, meta 19-30, six exports 35-135, `Dark mode` 117-135, Error play class query at 110) and its 3-test story spec.
- Current state - inspector: `src/harness-ui/workflow/harness-block-inspector.component.ts` (selector 14, `OnPush` 16, imports 17, inline template 18-226, inline styles 227-328, class 331 behind the eslint-disable comment at 330, inputs 332-333, outputs 335-336, `routing` 338-350, `exec` 352-365, `patch` 367, `patchConfig` 373, `patchTools` 384, `patchOptions` 393; `#6b7280` at 245/258/262/289/316, `#b91c1c` at 323/325; `--dcf-alias-*`/`color-mix` at 245, 258, 262, 267-269, 289, 298, 307-308, 316, 322-325); spec `harness-block-inspector.component.spec.ts` (7 tests; barrel import at line 2; class queries at 39, 42, 54, 55, 57, 77-79, 101-105, 151, 168, 174, 187, 206); story `src/stories/harness-ui/harness-block-inspector.stories.ts` (module JSDoc 13-20, meta 67-82, nine exports 87-153, `Dark mode` 135-153) and its 3-test story spec.
- Consumers: `src/harness-ui/public-api.ts:311` and `:333`; `src/harness-ui/studio/harness-agent-library.component.ts:9` (bench import; rows 76-77 move this file); `src/harness-ui/workflow/harness-workflow-canvas.component.ts:39` (inspector import) and `:678-683` (host bindings); `src/harness-ui/workflow/harness-workflow-canvas.component.spec.ts:285,323,344`; `src/stories/harness-ui/harness-workflow-canvas.stories.ts:49,62`; `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts:96,104`; `src/harness-ui/workflow/i18n.spec.ts:5` (barrel-only importer, unchanged).
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-100` (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`, dark effect inside `untracked`); `theme.ts:35`/`:57` (interface/const); `harness-session-activities.component.html:4` (`[class]="elementClass()"`); `harness-session-activities.component.scss` (host rule only); `README.md` (section shape); `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:1-9` (`[class]="theme.slot"` binding convention); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`); the theme-slot proof helper `expectSlotRendered` and the media-service stub at `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64` and `:75-91`; the testing helpers `createFakeHarnessApi` (`:98`), `harnessTestProviders` (`:118`), `mountHarness` (`:151`), `harnessRoot` (`:168`), `settleFixture` (`:185`), `normalizeText` (`:199`), `buttonByText` (`:236`) and `expectNoAxeViolations` (`:256`) in `src/harness-ui/testing/harness-ui-testing.ts`; `harnessErrorMessage` at `src/harness-ui/api/errors.ts:52`; `HarnessUiApi.testAgent` at `src/harness-ui/api/harness-api.service.ts:805`; `Agents` at `src/stories/utils/harness-story-data.ts:149`.
- i18n catalogs: `src/lib/i18n/data/en.json` and `pt.json` already hold every rendered key - bench: `harness.studio.test.{title,dryRun,sample,placeholder,run}`; inspector: `harness.workflow.inspector.{title,empty,label,prompt,model,agent,pickAgent,command,condition,options,message,remove,routing.label,routing.block,routing.cheap,routing.fallback,routing.agent,exec.label,exec.maxOut,exec.exit,exec.cap,exec.tools,exec.runner,exec.persona}`; en and pt share the key set; no key is added by this slice.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessAgentTestBench`, `HarnessBlockInspector`, `harness-agent-test-bench` and `harness-block-inspector`; matches only in its `README.md:887,890` and `workdocs/5-HowToUse.md:633,636` catalog tables (same tags and API), no component source, so there is no partially migrated counterpart.
