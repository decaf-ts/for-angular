# Entry component contract port — harness-ui slice: workspace picker

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 13 of the shared `entry-component-contract-port` inventory,
`HarnessWorkspacePickerComponent` (`ngx-decaf-harness-workspace-picker`, added 2026-12-13 in
`1745882c`). It is the last `pending` in-scope row before the big harness-ui block (rows 76-92):
rows 4-12 are already `in spec` under five sibling specs, row 14 is `DcfBarcodeComponent` (a
`barcode` entry, already `ported` and outside the harness-ui/gen-ui program scope), and the next
in-scope pending row after this one is row 76 (`HarnessAgentEditor`, the start of the big block).

Current state: `src/harness-ui/projects/harness-workspace-picker.component.ts` (213 lines) with an
inline template at line 30 (55 lines), inline styles at line 85 (48 lines), class at line 134, a
`host` class metadata at line 29, no `theme.ts`, no component `README.md`, no `@Dynamic()` and no
`IDecafComponent`. `OnPush` is already declared (line 20) and is kept. The styles use
`--dcf-alias-*` custom properties with `color-mix` fallbacks (lines 101, 103, 109, 115, 118) and a
local `.sr-only` rule (lines 120-130). The component is a `ControlValueAccessor` that replaces the
free-text workspace input with a searchable, validated `<select>`; it renders an empty "no
workspace" option, one option per registered workspace, an explicit invalid option plus a
`role="status"` hint for an unknown stored id, and a hint when no workspace is registered. Its 10
tests and its story (7 exports including the closing `Dark mode` with the in-canvas toggle, plus a
3-test story spec) already exist and are kept; per the program evidence policy no screenshot is
required.

It cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant
component twice removed from the class.

When this ships, the picker lives in its own folder with the six contract artifacts, its look comes
from component `theme.ts` slots with palette-only Tailwind classes in light and dark, it registers
and reacts to the dark palette like the rest of the library, its README documents the CVA API, the
search and unknown-id rules and the data-testid contract, its story keeps proving every state in
light and dark, and the entry README and shared roadmap stay current.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
eight harness-ui slices delivered or in flight before this one
(`workspaces/harness-file-preview/`, `chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/harness-memory-skills/` +
`recovery/harness-recoverable-group/`, `recovery/harness-recovery-card/` +
`gen-ui/components/genui-visual/`, `chat/harness-decisions/` + `chat/harness-plan-table/`, and
`projects/harness-scoped-credentials/` + `projects/harness-scoped-integrations/`): external template
and styles, `theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README and the canonical story
with the closing `Dark mode` story. No new abstraction is introduced. The rules that change an
outcome stay in the component class: the option projection (search filter plus the current-selection
and unknown-id rules) and the CVA handler pair.

1. `HarnessWorkspacePickerComponent` (exists) renders through
   `harness-workspace-picker.component.html` (new), which binds the class slots of
   `harness-workspace-picker/theme.ts` (new), and keeps issuing the same CVA values through the
   same handlers.
2. `src/harness-ui/public-api.ts` (exists) re-exports the class from the new folder path;
   `HarnessProjectSettings` (exists) and `HarnessProjectsPage` (exists) update their import lines
   and keep rendering the same tag.
3. out: the same selector, inputs with their defaults, no outputs, the `value`, `disabled` and
   `search` signals, the `options` and `isUnknown` computeds, every CVA member, the `workspace-picker`
   testid family and the aria wiring; no i18n key and no visual state is added or removed.

```mermaid
flowchart LR
    A["HarnessWorkspacePickerComponent (exists)"] --> B["harness-workspace-picker.component.html (new)"]
    B --> C["harness-workspace-picker/theme.ts (new)"]
    A --> D["DcfTranslatePipe (exists)"]
    A --> E["WorkspaceView type (exists)"]
    F["src/harness-ui/public-api.ts (exists)"] --> A
    G["HarnessProjectSettings (exists)"] --> A
    H["HarnessProjectsPage (exists)"] --> A
    I["harness-workspace-picker.component.spec.ts (exists)"] --> C
    J["stories/harness-ui/harness-workspace-picker.stories.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selector, the three inputs with their defaults, every signal, computed and CVA member, the generated DOM structure and the emitted form values keep their names, types and behavior; only the file locations and the styling source change |
| stored data | nothing to migrate - the picker persists nothing and issues no API call; it renders the `workspaces` input and emits through the `ControlValueAccessor` pair |
| readers | `src/harness-ui/public-api.ts` re-exports the same class from the folder path; the two in-repo importers (project settings and projects page) follow the move in the same slice; the component spec, the story spec and the two consumer specs keep their assertions and stay green |

Data: none - the picker renders an input list, emits form-control values and persists nothing.

## Surface

None - nothing is consumed outside: no route, service, fetch or persisted shape is added; the
selector `ngx-decaf-harness-workspace-picker`, the inputs `workspaces` (`WorkspaceView[]`, default
`[]`), `controlId` (default `'workspace-picker'`) and `testIdPrefix` (default `'workspace-picker'`),
the absence of outputs, the exported class and the `harness.projects.workspace.*` /
`harness.projects.field.workspace` translation keys keep their names and types. The only
public-contract detail that moves is the module path of the class, which the entry re-exports
unchanged and every in-repo importer updates in the same slice.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent` and the secondary entry already exist in the repository.

## Slices

Two slices, each independently verifiable and committed separately.

1. **S1 - picker contract.** Move the flat component and its spec into
   `src/harness-ui/projects/harness-workspace-picker/`, create the external template, the host
   `.scss` and `theme.ts`, wire every slot, add `@Dynamic()`, `IDecafComponent` and the dark-palette
   effect, update the spec's relative imports, extend the component spec with the theme-contract
   and dark-mode assertions, and update every importer of the class. Verification: the scoped lib
   unit run.
2. **S2 - README, story, entry README, evidence, roadmap and gates.** Write the component README,
   confirm the story set and its module JSDoc characteristics, update the entry README once,
   fill the evidence index with the real gate output, keep the shared roadmap row current, and
   run every gate. Verification: all `checks.md` proofs green at the reviewed HEAD.

**Sequence at the shared files.** This spec edits `src/harness-ui/public-api.ts` (one export
line, line 257) and `src/harness-ui/README.md` (one additive statement) - the two files every
sibling slice of the series also touches (rows 4-12 are `in spec` and in flight in this checkout).
Each edit here is additive on the file's own lines: replace only the picker export/import lines in
`public-api.ts`, the two importer lines, and add only the picker name in the README - never reword,
reorder or revert another slice's line. If a sibling's change is present, it stays.
`src/harness-ui/projects/harness-project-settings.component.ts` is also edited by the
scoped-credentials slice, but on its lines 18-19 (credentials/integrations imports); this spec
touches only line 17 (the picker import). `harness-projects-page.component.ts`, the picker spec,
the story and the story spec are this spec's own files.

## Criteria

### S1: HarnessWorkspacePickerComponent (P1)

The workspace picker reaches the contract layout, styling source and registration contract
without changing its behavior.

**Acceptance Criteria**

1. The system SHALL place `HarnessWorkspacePickerComponent` in
   `src/harness-ui/projects/harness-workspace-picker/` with
   `harness-workspace-picker.component.ts`, `harness-workspace-picker.component.html`,
   `harness-workspace-picker.component.scss`, `theme.ts`,
   `harness-workspace-picker.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/projects/harness-workspace-picker.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts` SHALL export `HarnessWorkspacePickerComponent` from
   `./projects/harness-workspace-picker/harness-workspace-picker.component`.
2. The component SHALL render through `templateUrl` and `styleUrl`, SHALL carry no inline
   `template:` or `styles:` property and no `host` class metadata, and its `.scss` SHALL hold only
   the host display rule.
3. The component SHALL keep its public contract: selector
   `ngx-decaf-harness-workspace-picker`; inputs `workspaces` of type `WorkspaceView[]` defaulting
   to `[]`, `controlId` defaulting to `'workspace-picker'` and `testIdPrefix` defaulting to
   `'workspace-picker'`; no outputs; the kept `OnPush` strategy (already declared, never added or
   removed by this port); the `value`, `disabled` and `search` signals; the `options` and
   `isUnknown` computeds; the `onTouchedFn` member; and the `writeValue`, `registerOnChange`,
   `registerOnTouched`, `setDisabledState`, `onSearch` and `onSelect` methods, with the spec
   driving them through the rendered DOM.
4. The `theme.ts` module SHALL expose `IHarnessWorkspacePickerTheme` and
   `harnessWorkspacePickerTheme` (`as const satisfies`) with the slots `root`, `search`,
   `searchLabel`, `input`, `select`, `hint` and `hintWarn`; the component SHALL expose
   `protected readonly theme: IHarnessWorkspacePickerTheme = harnessWorkspacePickerTheme`; the
   component spec SHALL assert every slot through the rendered DOM, reading each class string from
   the theme constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
   zero `color-mix` literals, zero functional colour literals and zero relative `src/lib` imports;
   every colour SHALL be a Tailwind palette utility with its `dark:` counterpart in the same class
   string, the alias-variable fallbacks (current lines 101, 103, 109, 115 and 118) SHALL be gone,
   and the local `.sr-only` rule (current lines 120-130) SHALL be expressed as the Tailwind
   `sr-only` utility.
6. The template SHALL keep the four data-testid hooks - the root `testIdPrefix()`, the search
   input `testIdPrefix() + '-search'`, the select `testIdPrefix() + '-select'` and the invalid hint
   `testIdPrefix() + '-invalid'` - plus the `aria-label` on the select, the `aria-invalid` and
   `aria-describedby` wiring of an unknown stored id, and `role="status"` on the invalid and
   no-registered hints; the spec SHALL query testids and the theme constant only.
7. The component SHALL preserve every behavior: the empty option plus one option per registered
   workspace rendered as `title — path`, the `title`/`path`/`workspaceId` case-insensitive search
   filter that keeps the current selection visible, the explicit invalid option and status hint for
   an unknown stored id, the no-registered hint, `writeValue` reflecting the form value without
   emitting `onChange`, `onSelect` emitting the selected id and marking the control touched, the
   blank option emitting `''` and clearing the signal, `setDisabledState` disabling both controls,
   the parent-supplied `controlId` and `testIdPrefix`, and the 10 behavior tests.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-workspace-picker-<generated value>`, a `locale` model, a `refreshing`
   model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
   the root slot with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`.

### S2: README, story, entry README, evidence, roadmap and gates (P1)

The picker is proven by the contract gate, the deterministic specs and the recorded gate commands,
with the shared prose files and the series guide kept current.

9. The component README SHALL document what it is, the consumer API (selector, three inputs, the
   signals, computeds and CVA members), the control-value-accessor behavior, the search and
   unknown-id rules, the `harness.projects.workspace.*` / `harness.projects.field.workspace` i18n
   keys, the data-testid contract, the gotchas and the scoped spec command.
10. The system SHALL update every in-repo importer of `HarnessWorkspacePickerComponent` to the new
    folder - `src/harness-ui/public-api.ts`, `src/harness-ui/projects/harness-project-settings.component.ts`
    and `src/harness-ui/projects/harness-projects-page.component.ts` - and no file SHALL import
    `harness-workspace-picker.component` at the flat path; the story SHALL keep all seven exports
    (`Default`, `Empty`, `Selected`, `Unknown`, `Disabled`, `Long content`, `Dark mode`) with the
    in-canvas toggle and the closing `Dark mode` entry, its module JSDoc SHALL keep enumerating the
    story characteristics, and its 3-test story spec SHALL pass unchanged.
11. The entry `src/harness-ui/README.md` SHALL name `HarnessWorkspacePickerComponent` among the
    components converted to the `theme.ts` contract while keeping the remaining-inline parity
    statement true; the edit SHALL be additive on this slice's lines and SHALL NOT reword or
    revert another slice's statement.
12. The shared roadmap row 13 SHALL read
    `in spec entry-component-contract-port-workspace-picker` in `roadmap.md` and
    `evidence/inventory.tsv`, row 14 SHALL stay outside this spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
13. The scoped lib unit run SHALL pass the picker component spec (the 10 behavior tests plus the
    new theme-contract and dark-mode tests), the picker story spec (3 tests),
    `harness-project-settings.component.spec.ts` and `harness-projects-page.component.spec.ts`;
    the app run SHALL pass, including the demo projects page that hosts both consumers and renders
    the `settings-workspace-picker-search` hook.
14. The lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other harness-ui or gen-ui row (`HarnessAgentEditor` row 76 onward, the gen-ui rows 102-121) | Each takes its own spec from the roadmap rows; this spec closes the last pre-block row |
| `DcfBarcodeComponent` (row 14) and every other entry row | Program scope is harness-ui and gen-ui only; barcode is `ported` and outside the program |
| Changing inputs, outputs, signals, computeds or CVA behavior; adding a form hook or testid | The contract is alignment, not a redesign; the picker renders its own controls and the testid family is the proven contract |
| Replacing the native `input` and `select` with library primitives | The native controls carry the proven CVA, disabled and accessibility contract and the story surface |
| Changing the i18n catalogs or any rendered copy | The `harness.projects.workspace.*` and `harness.projects.field.workspace` keys are the proven contract; no key is added or renamed |
| Adding `ChangeDetectionStrategy.OnPush` | The component already declares it; POLICY 2026-12-16 makes it optional on existing components and this port keeps it |
| Rewiring the consumer forms or their `formControlName` bindings | The consumers keep rendering the same tag with the same inputs |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; evidence is the gates and the deterministic specs |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| One component in this spec | Only row 13 (`HarnessWorkspacePickerComponent`, 213 lines) | Rows 13 and 14 are not both harness-ui: row 14 is barcode and out of scope, and row 13 is the last pending in-scope row before the big harness-ui block; the natural pair (rows 11-12) already has its own spec | n |
| Folder move | `src/harness-ui/projects/harness-workspace-picker/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders (`chat/session-activities/`, `providers/harness-provider-manager/`, `projects/harness-scoped-credentials/`) | n |
| Theme slot names | Seven slots - `root`, `search`, `searchLabel`, `input`, `select`, `hint`, `hintWarn` | Derived from the current markup classes and their CSS rules; the implementer may add a slot but never rename or drop one | n |
| Structure preservation | Keep the DOM structure, the four testid hooks, the aria wiring and every behavior; only the class source and the markup location move | The contract is alignment, not a redesign; no design source binds this change | n |
| `sr-only` treatment | The local `.sr-only` rule is replaced by the Tailwind `sr-only` utility inside the `searchLabel` slot | The rule is a stock accessibility utility, not a colour or component style; the styling skill prefers native/utility classes | n |
| Palette mapping | Muted hint uses `text-gray-500 dark:text-gray-400`; the warning hint uses the `warning-*` family with a `dark:` counterpart; input and select use `gray-*` borders and surfaces with `primary-*` focus rings and `dark:` pairs | `decaf-angular-styling` requires palette-only Tailwind class strings with dark counterparts; the converted harness-ui siblings are the fresh analog | n |
| `uid` input | A public `uid` input defaulting to `dcf-harness-workspace-picker-<generated value>` | The `IDecafComponent` member; there is no existing id to collapse, so a generated default adds an opt-in override without changing behavior | n |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for the class and tag (0 matches) | The owner asked to check before porting; the roadmap records `saaskit: none` for this row | y |

**Parallel safety.** The slice runs in this checkout, where the sibling slices of the series are in
flight (rows 9-10 were mid-move during this planning run and their working-tree changes are
preserved unchanged; rows 11-12 are planned and in flight). All of them touch
`src/harness-ui/public-api.ts`; this spec edits it once (one export line). S2 edits
`src/harness-ui/README.md` once, additively. The picker spec, story and story spec are this spec's
own files, and the product folder `projects/harness-workspace-picker/` is disjoint from every
sibling folder.

**Open questions:** none - the one-row scope, the folder move and the palette mapping are flagged
above for the owner's review and do not block.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 13, `evidence/inventory.tsv` row 13); the delivered slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slices (same shape): `workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/`, `entry-component-contract-port-harness-decisions-plan-table/`, `entry-component-contract-port-harness-memory-recovery/` and `entry-component-contract-port-recovery-card-genui-visual/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, their contract gates).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-styling` (palette and dark rules), `decaf-angular-storybook`, `decaf-angular-testing` (theme slot proof).
- Current state: `src/harness-ui/projects/harness-workspace-picker.component.ts` (213 lines; selector at line 18, `OnPush` at 20, host metadata at 29, inline template 30-84, inline styles 85-132, class 134, inputs 136-140, signals 142-144, `onTouchedFn` 147, `options` 149-178, `isUnknown` 180-184, `writeValue` 186, `registerOnChange` 190, `registerOnTouched` 194, `setDisabledState` 198, `onSearch` 202, `onSelect` 206); `src/harness-ui/projects/harness-workspace-picker.component.spec.ts` (10 tests; barrel import at line 5, relative imports at 6-12); `src/harness-ui/public-api.ts:257`; `src/harness-ui/projects/harness-project-settings.component.ts:17` and `:148-153` (consumer with `controlId="settings-workspace"` and `testIdPrefix="settings-workspace-picker"`); `src/harness-ui/projects/harness-projects-page.component.ts:19` and `:507-512` (consumer with `testIdPrefix="project-workspace-picker"`); `src/stories/harness-ui/harness-workspace-picker.stories.ts` (meta at 35, seven exports, `Dark mode` at 90-108, module JSDoc at 9-14); `src/stories/harness-ui/harness-workspace-picker.stories.spec.ts` (3 tests); `src/harness-ui/projects/harness-project-settings.component.spec.ts:302` (`settings-workspace-picker-search` query); `src/harness-ui/README.md:11-18`.
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49` (`@Dynamic()`), `:55`/`:56` (`templateUrl`/`styleUrl`), `:58` (`implements IDecafComponent`), `:65`-`:73` (the shared inputs and models), `:93` (`elementClass`), `:95-100` (dark effect inside `untracked`); `theme.ts:35`/`:57` (interface/const); `harness-session-activities.component.html:4` (`[class]="elementClass()"`); `harness-session-activities.component.scss` (host rule only); `README.md` (section shape); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); the theme-slot proof helper `expectSlotRendered` at `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64`; `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`).
- i18n catalogs: `src/lib/i18n/data/en.json` holds `harness.projects.workspace.search` (`Search workspaces`), `.none` (`No workspace`), `.unknown` (`Unknown workspace "{id}" (not registered)`) and `.noneRegistered` (`No workspaces are registered yet.`), and `harness.projects.field.workspace`; no key is added by this slice.
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `HarnessWorkspacePicker` and `harness-workspace-picker`; 0 matches).
