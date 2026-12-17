# Entry component contract port — harness-ui slice: agent studio (editor and library)

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 76 and 77 of the shared `entry-component-contract-port` inventory, the
first two `pending` rows of the big harness-ui block (rows 4-13 are already `in spec` under six
sibling specs):

- `HarnessAgentEditor` (`ngx-decaf-harness-agent-editor`, added 2026-12-09 in `f5e824eb`): 556
  lines at `src/harness-ui/studio/harness-agent-editor.component.ts`; inline template at line 18
  (233 lines), inline styles at line 251 (230 lines), class at line 483; input `agent`
  (`AgentProfileView | undefined`, line 484), outputs `save` (`AgentProfileRequest`, line 485) and
  `publish` (line 486); ten field signals (488-497), the `initials` and `toolList` computeds
  (499-514), the `setting(key)` helper (516-521), the constructor effect that repopulates the
  signals from `agent` (523-537) and `onSubmit()` (539-555); 13 data-testid hooks; four component
  tests and a three-test story spec. It renders the agent-profile form: identity, persona, model
  and budget, tools, memory scope and handoff, and emits a normalized `AgentProfileRequest` or a
  publish request.
- `HarnessAgentLibrary` (`ngx-decaf-harness-agent-library`, added 2026-12-09 in `f5e824eb`): 521
  lines at `src/harness-ui/studio/harness-agent-library.component.ts`; `host` class metadata at
  line 23, inline template at line 24 (129 lines), inline styles at line 153 (235 lines), class at
  line 390; injects `HarnessUiApi` and `DestroyRef` (391-392); seven signals (394-400), the
  `selectedId` and `filteredAgents` computeds (402-413), `onSearch` (415-417), `initials`
  (419-427), `ngOnInit`/`load` (429-451), `select` (453-458), `createNew` (460-465),
  `loadVersions` (467-475), `save` (477-495) and `publish` (497-520); no product inputs or
  outputs; nine component tests and a two-test story spec. It loads agent profiles, lists them
  with a search filter, hosts the editor and the test bench for the selected profile, lists the
  published versions and forwards save/publish requests to the API.

Neither component meets the repository component contract: no external template, no external
stylesheet, no `theme.ts`, no component `README.md`, no `@Dynamic()` and no `IDecafComponent`; the
library also carries `host` class metadata. Their styles use `--dcf-alias-*` custom properties with
off-palette hex fallbacks (`#2563eb`, `#15803d`, `#6b7280`, `#9ca3af`) and `color-mix` literals
(editor lines 274, 309, 322, 350, 364, 406, 460; library lines 195, 219, 236, 277, 286, 350) plus a
whitelisted `#fff` on both. They cannot be themed through the shared class-slot contract, registered
through the decaf dynamic registry, or follow the media service's dark palette like every other
contract-compliant component. Both stories already exist with a closing `Dark mode` story and an
in-canvas toggle and are kept current; per the program evidence policy no screenshot is required.

When this ships, both studio screens live in their own folders with the six contract artifacts,
their look comes from component `theme.ts` slots with palette-only Tailwind classes in light and
dark, they register and react to the dark palette like the rest of the library, their READMEs
document the API, the state rules and the data-testid contract, and their stories keep proving
every state in light and dark.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
nine harness-ui slices delivered or in flight before this one
(`workspaces/harness-file-preview/`, `chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/harness-memory-skills/` +
`recovery/harness-recoverable-group/`, `recovery/harness-recovery-card/` +
`gen-ui/components/genui-visual/`, `chat/harness-decisions/` + `chat/harness-plan-table/`,
`projects/harness-scoped-credentials/` + `projects/harness-scoped-integrations/`, and
`projects/harness-workspace-picker/`): external template and styles, `theme.ts` class slots,
`IDecafComponent`, `@Dynamic()`, README and the canonical story with the closing `Dark mode` story.
No new abstraction is introduced. The rules that change an outcome stay in the component classes:
the agent-to-signal projection and the request normalization in the editor; the API loading,
version loading, save/publish forwarding, search filter and selection rules in the library.

1. `HarnessAgentEditor` (exists) renders through `harness-agent-editor.component.html` (new),
   which binds the class slots of `harness-agent-editor/theme.ts` (new), and keeps emitting the
   same `save` and `publish` outputs through the same handlers.
2. `HarnessAgentLibrary` (exists) renders through `harness-agent-library.component.html` (new)
   and its own `harness-agent-library/theme.ts` (new), keeps hosting the editor and the test
   bench with the same bindings, and keeps issuing the same `HarnessUiApi` calls.
3. `src/harness-ui/public-api.ts` (exists) re-exports both classes from the new folder paths; the
   moved library imports the moved editor from its folder path and keeps importing
   `./harness-agent-test-bench.component` (row 78's file, unmoved by this spec).
4. out: the same selectors, the editor's `agent` input and `save`/`publish` outputs, every signal,
   computed, helper and private method, every data-testid plus three additive stable hooks
   (editor `agent-title`; library `studio-agent-search`, `studio-agent-row` and
   `studio-agent-status`), the additive `aria-pressed` selected state on the library card, and
   the same `HarnessUiApi` payloads.

```mermaid
flowchart LR
    A["HarnessAgentEditor (exists)"] --> B["harness-agent-editor.component.html (new)"]
    B --> C["harness-agent-editor/theme.ts (new)"]
    D["HarnessAgentLibrary (exists)"] --> E["harness-agent-library.component.html (new)"]
    E --> F["harness-agent-library/theme.ts (new)"]
    D --> A
    D --> G["HarnessAgentTestBench (exists, row 78)"]
    D --> H["HarnessUiApi (exists)"]
    I["src/harness-ui/public-api.ts (exists)"] --> A
    I --> D
    J["harness-agent-editor.component.spec.ts (exists)"] --> C
    K["harness-agent-library.component.spec.ts (exists)"] --> F
    L["stories/harness-ui/harness-agent-editor.stories.ts (exists)"] --> A
    M["stories/harness-ui/harness-agent-library.stories.ts (exists)"] --> D
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, the editor input and outputs, every signal, computed, public helper and private method, the generated DOM structure and the `HarnessUiApi` calls keep their names, types and payloads; only the file locations, the styling source and three additive testids plus one additive `aria-pressed` state change |
| stored data | nothing to migrate - the editor persists nothing; the library keeps issuing the same `agents`/`agentVersions`/`createAgent`/`updateAgent`/`publishAgent` requests with the same payloads, and the API types in `src/harness-ui/api/types.ts` are untouched |
| readers | `src/harness-ui/public-api.ts` re-exports the same classes from the folder paths; the moved library follows the moved editor path; the component specs, the two story specs and `src/harness-ui/workflow/i18n.spec.ts` (barrel import) keep their assertions and stay green |

Data: none - the port changes no stored or fetched shape; the library keeps issuing the same
`HarnessUiApi` reads and writes, and the editor still emits the same `AgentProfileRequest`.

## Surface

None consumed outside - no route, service, fetch or persisted shape is added; the two selectors,
the editor's `agent` input and `save`/`publish` outputs, the exported classes and the
`harness.studio.*` translation keys keep their names and types. The only public-contract detail that
moves is the module path of the two classes, which the entry re-exports unchanged and the moved
library updates in the same slice. No app route or demo page hosts either component, so no
consumer outside `src/harness-ui` is affected.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent` and the secondary entry already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately.

1. **S1 - editor contract.** Move the flat component and its spec into
   `src/harness-ui/studio/harness-agent-editor/`, create the external template, the host `.scss`
   and `theme.ts`, wire every slot (including the `pill`/`pillSuccess`,
   `scopeItem`/`scopeItemActive` and `button`/`buttonPrimary` variant pairs), add `@Dynamic()`,
   `IDecafComponent` and the dark-palette effect, write the component README, add the
   `agent-title` testid, extend the component spec with the theme-contract and dark-mode
   assertions, update its relative imports, and update the `public-api.ts` export line.
   Verification: the scoped lib unit run.
2. **S2 - library contract.** Move the flat component and its spec into
   `src/harness-ui/studio/harness-agent-library/`, create the external template, the host `.scss`
   and `theme.ts`, wire every slot (including the `card`/`cardActive` and
   `cardPublish`/`cardPublishDraft` variant pairs), add `@Dynamic()`, `IDecafComponent` and the
   dark-palette effect, write the component README, add the `studio-agent-search`,
   `studio-agent-row` and `studio-agent-status` testids and the `aria-pressed` selected state,
   point the editor import at the moved folder, extend the component spec with the theme-contract
   and dark-mode assertions, update its relative imports, and update the `public-api.ts` export
   line. Verification: the scoped lib unit run.
3. **S3 - stories, entry README, evidence, roadmap and gates.** Confirm both story sets and their
   module JSDoc characteristics, update the library story's play functions that query the old
   component classes to the new stable hooks, re-check the editor story, update the entry README
   once for both screens, fill the evidence index with the real gate output, keep the shared
   roadmap rows current, and run every gate. Verification: all `checks.md` proofs green at the
   reviewed HEAD.

**Sequence at the shared files.** S1 and S2 are sequential because both edit
`src/harness-ui/public-api.ts` (one export line each) and because S2's component imports the editor
path S1 creates. The one shared prose file, `src/harness-ui/README.md`, is edited once in S3. Those
two files are also touched by the sibling slices in flight (rows 4-13): every edit here is additive
on the file's own lines - replace only the editor and library export/import lines in
`public-api.ts`, and add only the editor and library names in the README - never reword, reorder or
revert another slice's line. If a sibling's change is present, it stays. The moved library keeps
`import { HarnessAgentTestBench } from '../harness-agent-test-bench.component';` untouched; the
row 78 spec will later move that file and update this import line - this spec leaves it exactly as
it is.

## Criteria

### S1: HarnessAgentEditor (P1)

The agent-profile form reaches the contract layout, styling source and registration contract
without changing its behavior.

**Acceptance Criteria**

1. The system SHALL place `HarnessAgentEditor` in `src/harness-ui/studio/harness-agent-editor/`
   with `harness-agent-editor.component.ts`, `harness-agent-editor.component.html`,
   `harness-agent-editor.component.scss`, `theme.ts`, `harness-agent-editor.component.spec.ts`
   and `README.md`; the flat `src/harness-ui/studio/harness-agent-editor.component.{ts,spec.ts}`
   SHALL be gone and `src/harness-ui/public-api.ts` SHALL export `HarnessAgentEditor` from
   `./studio/harness-agent-editor/harness-agent-editor.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` class metadata; the `.scss` SHALL hold only the
   `:host { display: block; }` rule and no component class rule.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-agent-editor`; input
   `agent` of type `AgentProfileView | undefined` defaulting to `undefined`; outputs `save`
   (`AgentProfileRequest`) and `publish` (`void`); the kept `OnPush` strategy (already declared,
   never added or removed by this port); the `name`, `description`, `persona`, `provider`, `model`,
   `cheapModel`, `fallbackModel`, `tools`, `memory` and `handoff` signals; the `initials` and
   `toolList` computeds; the `setting(key)` helper and `onSubmit()`; the four behavior tests SHALL
   stay and drive the form through the rendered DOM.
4. The `theme.ts` module SHALL expose `IHarnessAgentEditorTheme` and `harnessAgentEditorTheme`
   (`as const satisfies`) with the slots `root`, `header`, `avatar`, `heading`, `title`,
   `revision`, `spacer`, `pill`, `pillSuccess`, `grid`, `panel`, `panelSpan`, `plabel`, `row`,
   `field`, `input`, `vars`, `var`, `kv`, `kvValue`, `mono`, `toolList`, `toolRow`, `toolDot`,
   `toggle`, `muted`, `scope`, `scopeItem`, `scopeItemActive`, `actions`, `button` and
   `buttonPrimary`, where `pillSuccess` and `scopeItemActive` repeat their base slot classes plus
   the modifier classes; the component SHALL expose
   `protected readonly theme: IHarnessAgentEditorTheme = harnessAgentEditorTheme`; the component
   spec SHALL assert every slot through the rendered DOM, reading each class string from the
   theme constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
   zero `color-mix` literals, zero functional colour literals other than white/black alpha and
   zero relative `src/lib` imports; every colour SHALL be a Tailwind palette utility with its
   `dark:` counterpart in the same class string, the alias-variable fallbacks SHALL be gone, and
   the `#fff` occurrences (current lines 275, 426 and 468) SHALL be expressed as `text-white`.
6. The template SHALL keep every current data-testid - `agent-revision`, `agent-name-input`,
   `agent-description-input`, `agent-persona-input`, `agent-provider-input`, `agent-model-input`,
   `agent-cheap-model-input`, `agent-fallback-model-input`, `agent-tools-input`,
   `agent-memory-input`, `agent-handoff-input`, `agent-save` and `agent-publish` - and SHALL add
   `agent-title` on the form title; the tool list SHALL keep `role="list"`, the memory scope
   SHALL keep `role="group"` with its translated `aria-label`, the decorative avatar, tool dot
   and toggle SHALL keep `aria-hidden`, and the template SHALL keep every rendered
   `harness.studio.*` key (editor titles, published/draft, panels, fields, tools empty, memory
   scopes, handoff reviews and the save/publish actions); the memory-scope mark SHALL render
   through the `scopeItemActive` slot instead of a literal `is-active` class.
7. The component SHALL preserve every behavior: the effect repopulating all ten signals from the
   `agent` input (blank when absent), `initials` (`AI` fallback, two uppercase letters for one
   word, first letters of the first two words) and `toolList` (comma split, trim, filter empty)
   computeds, `setting(key)` returning `—` for an absent/blank value and `String(value)` otherwise,
   the `(submit)` handler calling `preventDefault()` then `onSubmit()`, `onSubmit` emitting a
   request with trimmed non-empty tools and `undefined` for every blank optional field, the publish
   button disabled without an agent and emitting `publish` only when one is selected, and the
   form's responsive stacking below 640px expressed as Tailwind responsive classes instead of the
   media query.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-agent-editor-<generated value>`, a `locale` model, a `refreshing`
   model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
   the root slot with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`.
9. The component README SHALL document what it is, the consumer API (selector, `agent` input,
   `save` and `publish` outputs, the signals, computeds and the `setting` helper), the request
   normalization rules, the publish-disabled rule, the `harness.studio.*` i18n keys, the
   data-testid contract, the gotchas and the scoped spec command.

### S2: HarnessAgentLibrary (P1)

The agent studio screen reaches the same contract without changing its behavior.

**Acceptance Criteria**

10. The system SHALL place `HarnessAgentLibrary` in `src/harness-ui/studio/harness-agent-library/`
    with `harness-agent-library.component.ts`, `harness-agent-library.component.html`,
    `harness-agent-library.component.scss`, `theme.ts`, `harness-agent-library.component.spec.ts`
    and `README.md`; the flat `src/harness-ui/studio/harness-agent-library.component.{ts,spec.ts}`
    SHALL be gone and `src/harness-ui/public-api.ts` SHALL export `HarnessAgentLibrary` from
    `./studio/harness-agent-library/harness-agent-library.component`.
11. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
    `template:` or `styles:` property and no `host` class metadata; the `.scss` SHALL hold only
    the `:host` layout rule (`display: block`, full height, `min-height: 0`, vertical scroll) and
    no component class rule.
12. The component SHALL keep its public contract: selector `ngx-decaf-harness-agent-library`; no
    product inputs or outputs beyond the `IDecafComponent` surface of criterion 17; the kept
    `OnPush` strategy (already declared, never added or removed by this port); the `loading`,
    `error`, `message`, `agents`, `selected`, `versions` and `search` signals; the `selectedId`
    and `filteredAgents` computeds; the `onSearch`, `initials`, `ngOnInit`, `select`, `createNew`,
    `save` and `publish` methods; the private `load` and `loadVersions` SHALL stay private; the
    nine behavior tests SHALL stay and drive the screen through the rendered DOM and the fake
    API.
13. The `theme.ts` module SHALL expose `IHarnessAgentLibraryTheme` and
    `harnessAgentLibraryTheme` (`as const satisfies`) with the slots `root`, `header`,
    `headerActions`, `title`, `link`, `button`, `alert`, `status`, `studio`, `list`, `listHead`,
    `listTitle`, `search`, `group`, `card`, `cardActive`, `avatar`, `cardBody`, `cardName`,
    `cardRole`, `cardMeta`, `cardPublish`, `cardPublishDraft`, `empty`, `listFoot`, `editor`,
    `bench`, `subtitle`, `versions` and `version`, where `cardActive` and `cardPublishDraft`
    repeat their base slot classes plus the modifier classes; the component SHALL expose
    `protected readonly theme: IHarnessAgentLibraryTheme = harnessAgentLibraryTheme`; the
    component spec SHALL assert every slot through the rendered DOM, reading each class string
    from the theme constant and never hardcoding it.
14. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
    values, zero `color-mix` literals, zero functional colour literals other than white/black
    alpha and zero relative `src/lib` imports; every colour SHALL be a Tailwind palette utility
    with its `dark:` counterpart in the same class string, the alias-variable fallbacks SHALL be
    gone, and the `#fff` occurrence (current line 287) SHALL be expressed as `text-white`.
15. The template SHALL keep every current data-testid - `studio-agents-page` (with `aria-busy`),
    `studio-hierarchy-link`, `studio-team-run-link`, `studio-agent-new`, `studio-agent-versions`,
    the `studio-agent-<id>` card family, the `studio-agent-publish-state-<id>` family and the
    `studio-agent-version-<revision>` family - and SHALL add `studio-agent-search` on the filter
    input, `studio-agent-row` on each list row and `studio-agent-status` on the message paragraph;
    the error paragraph SHALL keep `role="alert"`, the message and empty paragraphs SHALL keep
    `role="status"`, both lists SHALL keep `role="list"`, the list aside SHALL keep its translated
    `aria-label`, and every rendered `harness.studio.*` key SHALL stay (title, hierarchy/team-run
    links, new action, list label/filter/agents/empty/note, draft and versions title); the
    selected card SHALL expose `[attr.aria-pressed]="agent.id === selected()?.id"`; the template
    SHALL keep hosting `<ngx-decaf-harness-agent-editor [agent]="selected()" (save)="save($event)"
    (publish)="publish()" />` and `<ngx-decaf-harness-agent-test-bench [agent]="selected()" />`.
16. The component SHALL preserve every behavior: `ngOnInit` loading with `aria-busy` and the
    loading signal, the error state through `harnessErrorMessage` with `role="alert"`, the empty
    state, the first-row auto-selection, `select` clearing error/message and loading versions,
    `createNew` clearing selection, versions and messages, `save` choosing create versus update
    from the current selection, setting `Saved`, reloading the list and selecting the saved
    profile, `publish` guarding on a selection, setting `Published v<revision>`, updating the
    selected revision/published revision/published timestamp, reloading versions and the list, a
    versions failure resetting to an empty list, `filteredAgents` filtering case-insensitively on
    name, description and model, `onSearch` reading the input value, `initials` (`–` fallback,
    two uppercase letters for one word, first letters of the first two words), and the
    three-column layout stacking to two columns and then one column at narrower widths expressed
    as Tailwind responsive classes instead of the media queries; the hardcoded `Saved` and
    `Published v<revision>` messages SHALL stay exactly as they are (no new i18n key).
17. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-harness-agent-library-<generated value>`, a `locale` model, a `refreshing`
    model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
    the root slot with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
    `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
    `untracked`.
18. The component README SHALL document what it is, the consumer API (selector, the
    `IDecafComponent` surface and the absence of product inputs/outputs), the states (loading,
    error, empty, selected, versions), the `HarnessUiApi` calls it issues, the hardcoded `Saved` /
    `Published v<revision>` messages as a known gotcha with no i18n key, the `harness.studio.*`
    i18n keys, the data-testid contract, the gotchas and the scoped spec command.
19. The system SHALL update every in-repo importer of the two classes to the new folders -
    `src/harness-ui/public-api.ts` (both export lines) and the moved library's editor import
    (`../harness-agent-editor/harness-agent-editor.component`) - and no file SHALL import
    `harness-agent-editor.component` or `harness-agent-library.component` at the flat
    `src/harness-ui/studio/` path; `src/harness-ui/workflow/i18n.spec.ts` SHALL stay unchanged
    (it imports through the entry barrel).

### S3: Stories, entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared prose files and the series guide kept current.

20. Both stories SHALL keep every current export - editor: Default, Draft, New profile,
    Validation, Save, Publish, Dark mode; library: Default, Selection, Filter agents, New profile,
    Save, Publish, Loading, Error, Empty, Dark mode - each SHALL keep the in-canvas toggle and the
    closing `Dark mode` entry, both module JSDoc blocks SHALL keep enumerating the story
    characteristics, and both story specs SHALL pass unchanged; the library story's play functions
    SHALL stop querying the old `.harness-studio-agents__*` classes and use the stable hooks
    instead (Selection asserts `aria-pressed`; Filter types into `studio-agent-search` and counts
    `studio-agent-row`; Save and Publish assert `studio-agent-status`), and the editor story keeps
    its testid-based plays.
21. The entry `src/harness-ui/README.md` SHALL name `HarnessAgentEditor` and
    `HarnessAgentLibrary` among the components converted to the `theme.ts` contract while keeping
    the remaining-inline parity statement true; the edit SHALL be additive on this slice's lines
    and SHALL NOT reword or revert another slice's statement.
22. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck and the lib
    typecheck commands with their exit status at the reviewed HEAD, plus both contract-gate modes
    and the parent roadmap gate.
23. The shared roadmap rows 76 and 77 SHALL read
    `in spec entry-component-contract-port-harness-agent-studio` in `roadmap.md` and
    `evidence/inventory.tsv`, row 78 SHALL stay outside this spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/check-harness-agent-studio-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
24. The scoped lib unit run SHALL pass the editor component spec (4 behavior tests plus the
    theme-contract and dark-mode tests), the editor story spec (3 tests), the library component
    spec (9 behavior tests plus the theme-contract and dark-mode tests), the library story spec
    (2 tests) and `src/harness-ui/workflow/i18n.spec.ts` (4 tests, which mount the library and
    assert no raw `harness.studio.*` key renders); the app run is NOT part of this slice because
    no app page or demo route hosts either component.
25. The lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessAgentTestBench` (roadmap row 78) and every other harness-ui or gen-ui row | Each takes its own spec from the roadmap rows; this spec stops at row 77 and leaves the bench flat and its import line untouched |
| Every other entry row (agent, barcode, charts, gen-ui 102-121, ...) | Program scope is the harness-ui and gen-ui entries only, and this spec closes two harness-ui studio rows |
| Changing inputs, outputs, signals, computeds, helpers, API calls or payloads; adding i18n keys | The contract is alignment, not a redesign; the hardcoded `Saved` / `Published v<revision>` messages stay as recorded gotchas |
| Replacing native `input`/`textarea`/`button`/`select`-like controls or the router links with library primitives | The native controls and links carry the proven interaction, disabled and accessibility contract and the story surface |
| Adding `ChangeDetectionStrategy.OnPush` | Both components already declare it; POLICY 2026-12-16 makes it optional on existing components and this port keeps it |
| Routing the components into new pages or the demo app | No route or page hosts them today; the stories and specs are their surface |
| Running the full suite, `storybook:build`, `build:lib`, the app suite or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this slice; a page-free slice does not need the app suite, and the reviewer may run a wider gate |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; evidence is the gates and the deterministic specs |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 76 (`HarnessAgentEditor`, 556 lines) and 77 (`HarnessAgentLibrary`, 521 lines), sequential in three slices | The dispatch names rows 76-77; neither is "very large" (both are below the 1144-line component delivered in the rows 5-6 slice, and below the 801/856-line pair of the previous slice), the two are tightly coupled (the library hosts the editor) and their product folders are disjoint | n |
| Folder moves | `src/harness-ui/studio/harness-agent-editor/` and `src/harness-ui/studio/harness-agent-library/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders (`chat/session-activities/`, `providers/harness-provider-manager/`, `projects/harness-workspace-picker/`) | n |
| Theme slot names | The 32 editor slots and the 30 library slots listed in criteria 4 and 13 | Derived from the current `.harness-agent-editor__*` / `.harness-studio-agents__*` selectors and their modifier rules; the implementer may add a slot but never rename or drop one | n |
| Structure preservation | Keep the DOM structure, every existing data-testid, the aria contract and every behavior; only the class source and the markup location move | The contract is alignment, not a redesign; no design source binds this change | n |
| Additive stable hooks | Editor `agent-title`; library `studio-agent-search`, `studio-agent-row`, `studio-agent-status`; `aria-pressed` on the selected library card | The specs and the library story's play functions currently query the old BEM classes (editor spec `.harness-agent-editor__title`/`__revision`, lines 34/41/75/77; library spec and story `.harness-studio-agents__card/__empty/__alert/__status/__version/__search/__card--active`); the `dcf-`-prefixed theme hooks replace those class names, so stable testids keep the gestures proven, and `aria-pressed` exposes the selected state per the accessibility contract | n |
| Hardcoded library messages | `Saved` (current line 487) and `Published v<revision>` (current line 505) stay verbatim, with no new i18n key | They are current, user-visible behavior the port does not redesign; introducing a key would change the catalog contract and the i18n proofs in one slice, so it is flagged to the owner and recorded as a README gotcha | n |
| Responsive layout | The three editor/library media queries become Tailwind responsive variants (`sm:`/`md:`/`lg:`) that keep the documented intent: editor rows and grid stack below 640px; library is three columns wide, two columns with a full-width bench at medium widths and one column at narrow widths | The component contract forbids inline styles and rules in the `.scss` beyond `:host`; the styling skill prefers utility classes, and the exact breakpoint utility is the implementer's choice inside that intent | n |
| Palette mapping | Brand uses `primary-*`, success uses `success-*`, danger uses `error-*`, warning uses `warning-*`, muted text and surfaces use `gray-*`/`white`, all with `dark:` counterparts; no new colour | `decaf-angular-styling` requires palette-only Tailwind class strings; the converted harness-ui siblings are the fresh analog | n |
| `uid` input | A public `uid` input defaulting to a generated per-component id in both components | The `IDecafComponent` member; there is no existing id to collapse, so a generated default adds an opt-in override without changing behavior | n |
| `@decaf-ts/for-angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both class names and both tags (0 matches) | The owner asked to check before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** The slice runs in this checkout, where the sibling rows 4-13 are in flight
(their `public-api.ts` export lines, roadmap/inventory rows and entry-README statements are present
in the working tree) and rows 1-3 are archived. All of them touch `src/harness-ui/public-api.ts`;
this spec edits it once per component (one export line each). S3 edits
`src/harness-ui/README.md` once, additively. The two product folders are disjoint from every
sibling folder (`chat/`, `memory/`, `recovery/`, `providers/`, `projects/`, `src/gen-ui`), and the
only cross-spec file is `studio/harness-agent-test-bench.component.ts`, which this spec leaves
untouched.

**Open questions:** none blocking - the two-row scope, the folder moves, the additive hooks and the
hardcoded-library-message decision are flagged above for the owner's review and do not stop the
deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 76-77, `evidence/inventory.tsv` rows 76-77); the delivered slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slices (same shape): `workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/`, `entry-component-contract-port-workspace-picker/`, `entry-component-contract-port-harness-decisions-plan-table/`, `entry-component-contract-port-harness-memory-recovery/` and `entry-component-contract-port-recovery-card-genui-visual/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, their contract gates).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-styling` (palette and dark rules), `decaf-angular-storybook`, `decaf-angular-testing` (theme slot proof).
- Current state - editor: `src/harness-ui/studio/harness-agent-editor.component.ts` (selector 14, `OnPush` 16, imports 17, inline template 18-250, inline styles 251-480, class 483, input 484, outputs 485-486, signals 488-497, `initials` 499-507, `toolList` 509-514, `setting` 516-521, effect 523-537, `onSubmit` 539-555; off-palette `#2563eb`/`#15803d`/`#6b7280`/`#9ca3af` with `color-mix` at 274, 309, 322, 350, 364, 406, 460 and `#fff` at 275, 426, 468); spec `harness-agent-editor.component.spec.ts` (4 tests; barrel import at line 2; testing helpers at 3-10; class queries at 34, 41, 75, 77); story `src/stories/harness-ui/harness-agent-editor.stories.ts` (module JSDoc 9-15, meta 23-36, exports 41-103, `Dark mode` 85-103, testid-based plays) and its 3-test spec.
- Current state - library: `src/harness-ui/studio/harness-agent-library.component.ts` (selector 19, `OnPush` 21, imports 22, `host` metadata 23, inline template 24-152, inline styles 153-387, class 390, injects 391-392, signals 394-400, `selectedId` 402, `filteredAgents` 404-413, `onSearch` 415-417, `initials` 419-427, `ngOnInit`/`load` 429-451, `select` 453-458, `createNew` 460-465, `loadVersions` 467-475, `save` 477-495 with `Saved` at 487, `publish` 497-520 with `Published v` at 505; off-palette hex and `color-mix` at 195, 219, 236, 277, 286, 350, `#fff` at 287); spec `harness-agent-library.component.spec.ts` (9 tests; barrel import 4; testing helpers 5-16; `provideRouter` 3/25; class queries at 42, 51, 71, 90, 109, 114, 140, 153, 173, 176, 183); story `src/stories/harness-ui/harness-agent-library.stories.ts` (module JSDoc 11-18, meta 20-31 with `getStoryMeta(..., 'page')`, exports 36-170, `Dark mode` 153-170, class-based plays at 48, 59, 65, 102, 117) and its 2-test spec (asserts `stories.args` equals `{}`).
- Entry surface: `src/harness-ui/public-api.ts:309-310`; the barrel-only importer `src/harness-ui/workflow/i18n.spec.ts:5` (mounts `HarnessAgentLibrary`, asserts no raw `harness.studio.*` key and the translated title/empty/test-bench titles at 96-104).
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-100` (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`, dark effect inside `untracked`); `theme.ts:35`/`:57` (interface/const); `harness-session-activities.component.html:4` (`[class]="elementClass()"`); `harness-session-activities.component.scss` (host rule only); `README.md` (section shape); `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html` (the `[class]="theme.slot"` binding convention); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`); the theme-slot proof helper `expectSlotRendered` and the media-service stub at `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64` and `:75-91`; the type fixture `agentProfileView`/`agentProfileVersion` and `createFakeHarnessApi` in `src/harness-ui/testing/harness-ui-testing.ts`.
- i18n catalogs: `src/lib/i18n/data/en.json` and `pt.json` hold every rendered key - editor: `harness.studio.editor.{newTitle,editTitle,published,draft}`, `harness.studio.panel.{identity,persona,model,tools,memory,handoff}`, `harness.studio.field.{name,description,persona,provider,model,cheapModel,fallbackModel,tools,memory,handoff,temperature,maxTokens,costCap}`, `harness.studio.tools.empty`, `harness.studio.memory.{none,session,project,cross}`, `harness.studio.handoff.reviews`, `harness.studio.action.{save,publish}`; library: `harness.studio.title`, `harness.studio.hierarchy.list.title`, `harness.studio.agentic.title`, `harness.studio.action.new`, `harness.studio.list.{label,filter,agents,empty,note}`, `harness.studio.editor.draft`, `harness.studio.versions.title`; en and pt share the key set; no key is added by this slice.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessAgentEditor`, `HarnessAgentLibrary`, `harness-agent-editor` and `harness-agent-library`; 0 matches, so there is no partially migrated counterpart.
