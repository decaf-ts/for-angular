# Entry component contract port — harness-ui slice: scoped credentials and integrations

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 11 and 12 of the shared `entry-component-contract-port` inventory, the
next two `pending` rows in newest-to-oldest order (rows 4-10 are already `in spec` under four
sibling specs):

- `HarnessScopedCredentialsComponent` (`ngx-decaf-harness-scoped-credentials`, added 2026-12-13 in
  `1745882c`): 801 lines; inline template at line 52 (230 lines), inline styles at line 282 (209
  lines), class at line 492; three inputs (`scopeKind` default `'project'`, `scopeId`, `workspaceId`
  default null), no outputs; ten signals; 19 data-testid hooks and two per-key families; the styles
  use `--dcf-alias-*` custom properties with `color-mix` fallbacks (line 293 onward) and one
  whitelisted `#ffffff` at line 320; 17 component tests and a 3-test story spec. It lists direct,
  inherited and effective credential bindings and creates, overrides and removes them through the
  P9-N scoping API.
- `HarnessScopedIntegrationsComponent` (`ngx-decaf-harness-scoped-integrations`, added 2026-12-13 in
  `1745882c`): 856 lines; inline template at line 60 (232 lines), inline styles at line 293 (216
  lines), class at line 521 (with a duplicated JSDoc block at 43-53 and 511-520); three inputs with
  the same names and defaults; no outputs; twelve signals plus the `providerListId` computed;
  18 data-testid hooks and two per-key families; its styles use the same alias custom properties.
  It lists direct, inherited and effective integration bindings with the credential each uses, and
  creates, overrides and removes them.

Neither component meets the repository component contract: no external template, no external
stylesheet, no `theme.ts`, no component `README.md`, no `@Dynamic()` and no `IDecafComponent`. They
cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant component.
Both stories already exist with a closing `Dark mode` story and an in-canvas toggle and are kept
current; per the program evidence policy no screenshot is required.

When this ships, both scoping panels live in their own folders with the six contract artifacts,
their look comes from component `theme.ts` slots with palette-only Tailwind classes in light and
dark, they register and react to the dark palette like the rest of the library, their READMEs
document the API, the source-resolution rules and the data-testid contract, and their stories keep
proving every state in light and dark.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
seven harness-ui slices delivered before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/`, `providers/harness-provider-manager/`,
`memory/harness-memory-skills/` + `recovery/harness-recoverable-group/`, and
`recovery/harness-recovery-card/` + `gen-ui/components/genui-visual/`): external template and
styles, `theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README and the canonical story with
the closing `Dark mode` story. No new abstraction is introduced. The rules that change an outcome
stay in the component classes: the scope-kind resolution, the direct/inherited/effective merge and
per-key sort, the form validation, the inline remove confirmation and the source labels in
credentials; the same merge plus the provider `datalist` hints, the credential-option projection and
the `credentialLabel` resolution in integrations. The shared `scoping-validation.ts` helper stays
where it is and keeps its spec.

1. `HarnessScopedCredentialsComponent` (exists) renders through `harness-scoped-credentials.component.html` (new),
   which binds the class slots of `harness-scoped-credentials/theme.ts` (new), and keeps issuing the
   same `HarnessUiApi` reads and writes.
2. `HarnessScopedIntegrationsComponent` (exists) renders through `harness-scoped-integrations.component.html` (new)
   and its own `harness-scoped-integrations/theme.ts` (new), keeping the provider `datalist`, the
   credential `<select>` and the same `HarnessUiApi` calls.
3. `src/harness-ui/public-api.ts` (exists) re-exports both classes from the new folder paths;
   `HarnessProjectSettings` (exists), `HarnessIntegrationsPage` (exists), `HarnessWorkspacesPage` (exists) and the
   `ProjectsPage` demo (exists) update their imports and keep rendering the same tags.
4. out: the same selectors, inputs, signals, helper methods, testids and `HarnessUiApi` payloads; the
   existing regression spec `harness-scoped-panel-contrast.spec.ts` (exists) is re-pointed at the two
   `theme.ts` files.

```mermaid
flowchart LR
    A["HarnessScopedCredentialsComponent (exists)"] --> B["harness-scoped-credentials.component.html (new)"]
    B --> C["harness-scoped-credentials/theme.ts (new)"]
    A --> D["HarnessUiApi (exists)"]
    E["HarnessScopedIntegrationsComponent (exists)"] --> F["harness-scoped-integrations.component.html (new)"]
    F --> G["harness-scoped-integrations/theme.ts (new)"]
    E --> D
    H["src/harness-ui/public-api.ts (exists)"] --> A
    H --> E
    I["HarnessProjectSettings (exists)"] --> A
    I --> E
    J["HarnessIntegrationsPage (exists)"] --> A
    J --> E
    K["HarnessWorkspacesPage (exists)"] --> A
    K --> E
    L["ProjectsPage demo (exists)"] --> A
    L --> E
    M["harness-scoped-panel-contrast.spec.ts (exists)"] --> C
    M --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — both selectors, every input with its default, every signal and public helper, the generated DOM structure and the `HarnessUiApi` calls keep their names, types and payloads; only the file locations and the styling source change |
| stored data | nothing to migrate — the slices persist nothing themselves; they keep issuing the same credential and integration create/delete requests, and the API types in `src/harness-ui/api/types.ts` are untouched |
| readers | `src/harness-ui/public-api.ts` re-exports the same classes from the folder paths; the five in-repo importers (project settings, integrations page, workspaces page, demo projects page and its spec) follow the move in the same slice; the component specs, the two story specs, the panel-contrast spec and the app page spec keep their assertions and stay green |

Data: none - the port changes no stored or fetched shape; both components keep issuing the same
`HarnessUiApi` reads and writes with the same payloads, and the shared `scoping-validation.ts` helper
stays byte-identical.

## Surface

None consumed outside - no route, service, fetch or persisted shape is added; the two selectors,
every input and default, the exported classes and the `harness.credentials.*` /
`harness.intBindings.*` / `harness.common.*` translation keys keep their names and types. The only
public-contract detail that moves is the module path of the two classes, which the entry re-exports
unchanged and every in-repo importer updates in the same slice.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent` and the secondary entry already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately.

1. **S1 - credentials contract.** Move the flat component and its spec into
   `src/harness-ui/projects/harness-scoped-credentials/`, create the external template, the host
   `.scss` and `theme.ts`, wire every slot and the `sourceTone` map, add `@Dynamic()`,
   `IDecafComponent` and the dark-palette effect, write the component README, add the stable
   `credential-form` form hook, extend the component spec with the theme-contract, source-tone and
   dark-mode assertions, re-point the credentials block of the panel-contrast spec, and update every
   importer of the class. Verification: the scoped lib unit run and the app run.
2. **S2 - integrations contract.** Move the flat component and its spec into
   `src/harness-ui/projects/harness-scoped-integrations/`, create the external template, the host
   `.scss` and `theme.ts`, add `@Dynamic()`, `IDecafComponent` and the dark-palette effect, write
   the component README, add the stable `integration-binding-form` form hook, add the
   theme-contract, source-tone and dark-mode assertions, re-point the integrations block of the
   panel-contrast spec, update the integrations page spec's form submits, and update every importer
   of the class. Verification: the scoped lib unit run and the app run.
3. **S3 - stories, entry README, evidence, roadmap and gates.** Confirm both story sets and their
   module JSDoc characteristics, update the entry README once for both screens, fill the evidence
   index with the real gate output, keep the shared roadmap rows current, and run every gate.
   Verification: all `checks.md` proofs green at the reviewed HEAD.

**Sequence at the shared files.** S1 and S2 are sequential because both edit
`src/harness-ui/public-api.ts` (one export line each) and both edit
`src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts` (one component block each), and
because the demo `ProjectsPage` and its spec import both classes (one import line each slice). The
one shared prose file, `src/harness-ui/README.md`, is edited once in S3. Those three files are also
touched by the sibling slices: rows 5-8 (rows 5-6 committed before this planning run, rows 7-8
implemented during it as `d22474b6`, `ee9a48af`, with the README edit still uncommitted at planning
time) and rows 9-10 (planned and in flight). Every edit here is additive on the file's own lines - replace only the
credentials and integrations export/import lines in `public-api.ts` and the importers, and add only
the credentials and integrations names in the README - never reword, reorder or revert another
slice's line. If a sibling's change is present, it stays.

## Criteria

### S1: HarnessScopedCredentialsComponent (P1)

The credential-scoping panel reaches the contract layout, styling source and registration contract
without changing its behavior.

**Acceptance Criteria**

1. The system SHALL place `HarnessScopedCredentialsComponent` in
   `src/harness-ui/projects/harness-scoped-credentials/` with
   `harness-scoped-credentials.component.ts`, `harness-scoped-credentials.component.html`,
   `harness-scoped-credentials.component.scss`, `theme.ts`,
   `harness-scoped-credentials.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/projects/harness-scoped-credentials.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts` SHALL export `HarnessScopedCredentialsComponent` from
   `./projects/harness-scoped-credentials/harness-scoped-credentials.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` class metadata; the `.scss` SHALL hold only the
   host display rule.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-scoped-credentials`;
   inputs `scopeKind` of type `'project' | 'workspace'` defaulting to `'project'`, `scopeId` and
   `workspaceId` defaulting to `null`; no outputs; the kept `OnPush` strategy (already declared,
   never added or removed by this port); the `loading`, `saving`, `error`, `formError`, `adding`,
   `prefillKey`, `pendingRemoveKey`, `draft`, `rows`, `maxKeyLength` and `maxProviderLength`
   members; the public helpers `load`, `startAdd`, `startOverride`, `cancelAdd`, `patchDraft`,
   `save`, `requestRemove`, `confirmRemove`, `cancelRemove`, `remove`, `sourceOf` and
   `sourceLabelKey`; the `scoping-validation` import SHALL point at `../scoping-validation`.
4. The `theme.ts` module SHALL expose `IHarnessScopedCredentialsTheme` and
   `harnessScopedCredentialsTheme` (`as const satisfies`) with the slots root, head, title,
   subtitle, button, link, form, field, input, formActions, state, error, list, row, rowMain, key,
   provider, source, sourceTone, rowMeta, inherited, label, rowActions, confirm, confirmText and
   mono, plus `sourceTone` keyed by all four rendered sources `project`, `workspace`,
   `organization` and `unresolved`; the component SHALL expose
   `protected readonly theme: IHarnessScopedCredentialsTheme = harnessScopedCredentialsTheme`; the
   component spec SHALL assert every slot and every `sourceTone` key through the rendered DOM,
   reading each class string from the theme constant and never hardcoding it, including an
   unresolved-tone row where the effective lookup yields null.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
   zero `color-mix` literals and zero relative `src/lib` imports; every colour SHALL be a Tailwind
   palette utility with its `dark:` counterpart in the same class string, and the alias-variable
   fallbacks (from current line 293 onward) SHALL be gone; the whitelisted `#ffffff` at current line
   320 SHALL be expressed as a palette utility.
6. The template SHALL keep every current data-testid - `credentials-section` (with
   `data-scope-kind` and `aria-busy`), `credential-add`, `credential-key-input`,
   `credential-secretref-input`, `credential-provider-input`, `credential-description-input`,
   `credential-form-error`, `credential-save`, `credential-cancel`, `credentials-empty`,
   `credential-row-<key>`, `credential-effective-<key>` (with `data-source`),
   `credential-runtime-<key>`, `credential-remove-confirm-<key>`,
   `credential-remove-confirm-button-<key>`, `credential-remove-cancel-<key>`,
   `credential-remove-<key>`, `credential-override-<key>` and `credential-bind-<key>` - and SHALL
   add `credential-form` on the add/override `<form>`; `data-source` SHALL render each of the four
   values `project`, `workspace`, `organization` and `unresolved`; `role="alert"` on the error
   banner and the inline confirm, `role="status"` on the loading and empty states and `role="list"`
   on the row and inherited lists SHALL stay.
7. The component SHALL preserve every behavior: the empty state, direct/inherited/effective loading
   for project and workspace scopes (workspace and organization lookups tolerated with an empty
   list, effective lookups tolerated with null), key-sorted rows, the inherited list with its
   per-level labels, `startAdd`/`startOverride` prefill (read-only key on override), `cancelAdd`,
   `save` validation order (empty key, key format, `secretRef` reference, provider format) and its
   create request, inline remove confirmation and `deleteCredential(id, organizationId)`, the
   loading and error-with-retry states, the trimmed optional provider/description, and the rule
   that a raw secret value is never rendered; the component spec SHALL keep its 17 behavior tests.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-scoped-credentials-<generated value>`, a `locale` model, a
   `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass`
   computed joining the root slot with caller classes; the component SHALL carry `@Dynamic()` and
   SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()`
   inside `untracked`.
9. The component README SHALL document what it is, the consumer API (selector, three inputs, the
   signals and public helpers), the scope resolution rules (direct, inherited workspace,
   inherited organization, effective source), the validation rules and limits, the inline remove
   confirmation, the `harness.credentials.*` / `harness.common.*` i18n keys, the data-testid
   contract, the gotchas and the scoped spec command.
10. The system SHALL update every in-repo importer of `HarnessScopedCredentialsComponent` to the
    new folder: `src/harness-ui/public-api.ts`, `src/harness-ui/projects/harness-project-settings.component.ts`,
    `src/harness-ui/integrations/harness-integrations.page.ts`,
    `src/harness-ui/workspaces/harness-workspaces-page.component.ts`,
    `src/app/pages/harness/projects/projects.page.ts` and
    `src/app/pages/harness/projects/projects.page.spec.ts`; no file SHALL import
    `harness-scoped-credentials.component` at the flat path, and
    `src/harness-ui/projects/scoping-validation.ts` SHALL stay unchanged.

### S2: HarnessScopedIntegrationsComponent (P1)

The integration-scoping panel reaches the same contract without changing its behavior.

**Acceptance Criteria**

11. The system SHALL place `HarnessScopedIntegrationsComponent` in
    `src/harness-ui/projects/harness-scoped-integrations/` with
    `harness-scoped-integrations.component.ts`, `harness-scoped-integrations.component.html`,
    `harness-scoped-integrations.component.scss`, `theme.ts`,
    `harness-scoped-integrations.component.spec.ts` and `README.md`; the flat
    `src/harness-ui/projects/harness-scoped-integrations.component.{ts,spec.ts}` SHALL be gone and
    `src/harness-ui/public-api.ts` SHALL export `HarnessScopedIntegrationsComponent` from
    `./projects/harness-scoped-integrations/harness-scoped-integrations.component`.
12. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
    `styles:` property and no `host` class metadata; the `.scss` SHALL hold only the host display
    rule; the component SHALL keep its public contract: selector
    `ngx-decaf-harness-scoped-integrations`, inputs `scopeKind` defaulting to `'project'`,
    `scopeId` and `workspaceId` defaulting to `null`, no outputs, the kept `OnPush` strategy, the
    `PROVIDER_HINTS` list, the `providerHints`, `providerListId`, `loading`, `saving`, `error`,
    `formError`, `adding`, `pendingRemoveProvider`, `draft`, `rows`, `credentialOptions` and
    `maxProviderLength` members, and the public helpers `load`, `startAdd`, `startOverride`,
    `cancelAdd`, `patchDraft`, `patchEnabled`, `save`, `requestRemove`, `confirmRemove`,
    `cancelRemove`, `remove`, `sourceOf`, `sourceLabelKey` and `credentialLabel`; IF `scopeId` is
    null THEN the component SHALL render rows and credential options as empty.
13. The `theme.ts` module SHALL expose `IHarnessScopedIntegrationsTheme` and
    `harnessScopedIntegrationsTheme` (`as const satisfies`) with the slots root, head, title,
    subtitle, button, link, form, field, input, toggle, formActions, state, error, list, row,
    rowMain, provider, desc, source, sourceTone, rowMeta, inherited, label, rowActions, confirm,
    confirmText and mono, plus `sourceTone` keyed by all four rendered sources `project`,
    `workspace`, `organization` and `unresolved`; the component SHALL expose
    `protected readonly theme: IHarnessScopedIntegrationsTheme = harnessScopedIntegrationsTheme`;
    the component spec SHALL assert every slot and every `sourceTone` key through the rendered DOM
    from the theme constant, including an unresolved-tone row where the effective lookup yields
    null; the component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
    values, zero `color-mix` literals and zero relative `src/lib` imports.
14. The template SHALL keep every current data-testid - `integrations-bindings-section` (with
    `data-scope-kind` and `aria-busy`), `integration-binding-add`,
    `integration-binding-provider`, `integration-binding-credential`,
    `integration-binding-description`, `integration-binding-enabled`,
    `integration-binding-error`, `integration-binding-save`, `integration-binding-cancel`,
    `integrations-bindings-empty`, `integration-binding-row-<provider>`,
    `integration-binding-effective-<provider>` (with `data-source`),
    `integration-binding-credential-<provider>`, `integration-binding-remove-confirm-<provider>`,
    `integration-binding-remove-confirm-button-<provider>`,
    `integration-binding-remove-cancel-<provider>`, `integration-binding-remove-<provider>` and
    `integration-binding-override-<provider>` - and SHALL add `integration-binding-form` on the
    add/override `<form>`; the provider `<datalist>` bound to `providerListId()` SHALL stay;
    `data-source` SHALL render each of the four values `project`, `workspace`, `organization` and
    `unresolved`; `role="alert"` on the error banner and the inline confirm, `role="status"` on the
    loading and empty states and `role="list"` on the row and inherited lists SHALL stay.
15. The component SHALL preserve every behavior: direct/inherited/effective loading for project and
    workspace scopes with tolerated secondary lookups, provider-sorted rows, the credential-option
    projection (direct, workspace when a project has one, organization; deduplicated by id), the
    inherited list, `startAdd` and `startOverride` prefill from the effective record,
    `patchDraft`/`patchEnabled`, `save` lowercasing the provider and its validation order (empty,
    format), the create request with the optional credential, description and enabled flag, inline
    remove confirmation and `deleteIntegration(id, organizationId)`, the `credentialLabel`
    resolution (`key (secretRef)`, then the direct option key, then the raw id), the loading and
    error-with-retry states, and the rule that a raw secret value is never rendered; the component
    spec SHALL keep its 14 behavior tests.
16. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-harness-scoped-integrations-<generated value>`, a `locale` model, a
    `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass`
    computed joining the root slot with caller classes; the component SHALL carry `@Dynamic()` and
    SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()`
    inside `untracked`.
17. The component README SHALL document what it is, the consumer API, the scope resolution and
    provider/credential resolution rules, the validation rules and limits, the `datalist` hints and
    the custom-provider rule, the inline remove confirmation, the `harness.intBindings.*` /
    `harness.credentials.level.*` / `harness.common.*` i18n keys, the data-testid contract, the
    gotchas and the scoped spec command.
18. The system SHALL update every in-repo importer of `HarnessScopedIntegrationsComponent` to the
    new folder: `src/harness-ui/public-api.ts`, `src/harness-ui/projects/harness-project-settings.component.ts`,
    `src/harness-ui/integrations/harness-integrations.page.ts`,
    `src/harness-ui/workspaces/harness-workspaces-page.component.ts`,
    `src/app/pages/harness/projects/projects.page.ts` and
    `src/app/pages/harness/projects/projects.page.spec.ts`; no file SHALL import
    `harness-scoped-integrations.component` at the flat path, and
    `src/app/pages/harness/integrations/integrations.page.spec.ts` SHALL submit through the
    `credential-form` and `integration-binding-form` hooks instead of the old panel classes.

### S3: Stories, shared regression proof, entry README, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared regression proof re-pointed and the series guide kept current.

19. The `harness-scoped-panel-contrast.spec.ts` SHALL keep its token-alias and integrations-page
    subtitle blocks unchanged and SHALL re-point its two component blocks at the new
    `theme.ts` files: the muted-text slots (`subtitle`, `label`) SHALL carry the AA-safe
    `text-gray-500 dark:text-gray-400` pairing (never the inverted pairing and never a `tertiary`
    alias), the `error` slots SHALL carry a `text-error-*` utility with its `dark:` counterpart,
    each `sourceTone` key SHALL carry a palette family (`primary`, `success`, `gray`, `warning`)
    with its `dark:` counterpart, and the test SHALL still reject the pre-fix mapping it rejects
    today.
20. The app `projects.page.spec.ts` SHALL pass unchanged except for its two import paths; the
    `ProjectsPage` demo SHALL keep rendering both tags and both panels SHALL keep their
    `data-scope-kind` values and API calls.
21. Both stories SHALL keep every current export - credentials: Default, Workspace scope, No scope,
    Add form, Validation error, Loading, Error, Empty, Dark mode; integrations: the same nine - each
    SHALL keep the in-canvas toggle and the closing `Dark mode` entry, both module JSDoc blocks
    SHALL keep enumerating the story characteristics, and both story specs SHALL pass unchanged.
22. The entry `src/harness-ui/README.md` SHALL name `HarnessScopedCredentialsComponent` and
    `HarnessScopedIntegrationsComponent` among the components converted to the `theme.ts` contract
    while keeping the remaining-inline parity statement true; the edit SHALL be additive on this
    slice's lines and SHALL NOT reword or revert another slice's statement (rows 1-8 included).
23. The evidence index SHALL record the scoped lib unit run, the app run, lint, the spec typecheck
    and the lib typecheck commands with their exit status at the reviewed HEAD, plus both
    contract-gate modes and the parent roadmap gate.
24. The shared roadmap rows 11 and 12 SHALL read
    `in spec entry-component-contract-port-scoped-credentials-integrations` in `roadmap.md` and
    `evidence/inventory.tsv`, row 13 SHALL stay outside this spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
25. The scoped lib unit run SHALL pass the two component specs (17 and 14 behavior tests plus the
    new theme-contract, source-tone and dark-mode tests), the two story specs (3 tests each), the
    panel-contrast spec, `harness-project-settings.component.spec.ts`,
    `harness-integrations.page.spec.ts` and `harness-workspaces-page.component.spec.ts`; the app
    run SHALL pass.
26. The lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessWorkspacePickerComponent` (roadmap row 13) | The next pending row; it takes its own spec from the roadmap |
| Other harness-ui or gen-ui rows | Each takes its own spec from the roadmap rows (program scope: harness-ui and gen-ui only) |
| Rewiring the panels into other pages or changing their inputs, outputs, signals or API calls | Neither the routes nor the product behavior changes; the slices only move the styling source and the markup location |
| Changing `scoping-validation.ts` or `HarnessUiApi` | Shared helper and client; the port consumes them unchanged |
| Replacing the native `button`/`input`/`select`/`ul` controls with library primitives | The native controls carry the proven interaction, disabled and accessibility contract and the story surface |
| Adding `ChangeDetectionStrategy.OnPush` anywhere | Both components already declare it; POLICY 2026-12-16 makes it optional on existing components |
| New i18n keys or copy changes | The `harness.*` keys are the proven contract |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; evidence is the gates and the deterministic specs |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 11 (`HarnessScopedCredentialsComponent`, 801 lines) and 12 (`HarnessScopedIntegrationsComponent`, 856 lines), sequential in three slices | The task names rows 11-12; they are the next pending rows; the two are structural twins with disjoint product folders, and the only shared files (`public-api.ts`, the panel-contrast spec, the entry README, the demo page pair) are edited in sequence. Both are below the 1144-line component delivered in the rows 5-6 slice | n |
| Folder moves | `src/harness-ui/projects/harness-scoped-credentials/` and `src/harness-ui/projects/harness-scoped-integrations/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders (`providers/harness-provider-manager/`, `chat/session-activities/`) | n |
| Theme slot names | The 26 credentials slots plus `sourceTone` (4 keys) and the 27 integrations slots plus `sourceTone` (4 keys) | Derived from the current `.harness-credentials*`/`.harness-int-bindings*` selectors and modifier rules; the implementer may add a slot but never rename or drop one | n |
| Structure preservation | Keep the DOM structure, every data-testid, `data-source`, `data-scope-kind`, `aria-busy`, the aria contract and every behavior; only the class source and the markup location move | The contract is alignment, not a redesign; no design source binds this change | n |
| Additive test hooks | `credential-form` and `integration-binding-form` on the two forms | The app `integrations.page.spec.ts` submits through `.harness-credentials__form` and `.harness-int-bindings__form` (lines 164, 179, 207, 221); the `dcf-`-prefixed theme hooks replace those class names, so a stable testid keeps the gesture proven | n |
| Contrast regression spec | Re-point `harness-scoped-panel-contrast.spec.ts` at the two `theme.ts` files and keep it as the AA proof | The spec pins the SAA-3707 AA-safe mapping by reading the component source; deleting it would drop the regression proof, and its token and integrations-page blocks stay valid | n |
| `uid` input | A public `uid` input defaulting to a generated per-component id in both components | The `IDecafComponent` member; there is no existing id to collapse, so a generated default adds an opt-in override without changing behavior | n |
| Palette mapping | Tailwind palette utilities with `dark:` counterparts; brand uses `primary-*`, success uses `success-*`, danger uses `error-*`, warning uses `warning-*`, muted text and surfaces use `gray-*`/`white`; no new colour | `decaf-angular-styling` requires palette-only Tailwind class strings; the converted harness-ui siblings are the fresh analog | n |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both class names and both tags (0 matches) | The owner asked to check before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** The slice runs in this checkout, where the sibling rows 7-8 were implemented
during planning (commits `d22474b6`, `ee9a48af`; their entry-README edit is still uncommitted) and
rows 9-10 are planned and in flight. All three slices touch `src/harness-ui/public-api.ts`; this
spec edits it once per component (one export line each). S3 edits `src/harness-ui/README.md` once,
additively. The panel-contrast spec and the demo projects page pair are this spec's own files (no
sibling touches them). Product folders are disjoint (`projects/harness-scoped-credentials/` and
`projects/harness-scoped-integrations/` versus `chat/`, `recovery/`, `providers/`, `memory/` and
`src/gen-ui`).

**Open questions:** none — the two-row scope, the folder moves, the additive form hooks and the
contrast-spec rewrite are flagged above for the owner's review and do not block.

## Differences from the source

None — no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` — no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 11-12, `evidence/inventory.tsv`); the delivered slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slices (same shape): `workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/`, `workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/` and `workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, their contract gates).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-styling` (palette and dark rules), `decaf-angular-storybook`, `decaf-angular-testing` (theme slot proof).
- Current state: `src/harness-ui/projects/harness-scoped-credentials.component.ts` (inline template at line 52, styles at 282, class at 492, inputs at 496-499, signals at 501-514, methods at 536-800, `#ffffff` at 320); `src/harness-ui/projects/harness-scoped-credentials.component.spec.ts` (17 tests, relative imports at lines 5-15, entry-barrel import at line 4); `src/harness-ui/projects/harness-scoped-integrations.component.ts` (inline template at line 60, styles at 293, class at 521, inputs at 527-530, signals at 532-547, methods at 571-855); `src/harness-ui/projects/harness-scoped-integrations.component.spec.ts` (14 tests, relative imports at lines 5-21); `src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts` (205 lines, source paths at 22-23, blocks at 116-180); `src/harness-ui/public-api.ts:258-259`; `src/stories/harness-ui/harness-scoped-credentials.stories.ts` (meta at 20, nine exports, `Dark mode` at 119-120); `src/stories/harness-ui/harness-scoped-integrations.stories.ts` (meta at 21, nine exports, `Dark mode` at 122-123); `src/harness-ui/README.md:11-18`; importers at `src/harness-ui/projects/harness-project-settings.component.ts:18-19`, `src/harness-ui/integrations/harness-integrations.page.ts:5-6`, `src/harness-ui/workspaces/harness-workspaces-page.component.ts:9-10`, `src/app/pages/harness/projects/projects.page.ts:14-15` and `src/app/pages/harness/projects/projects.page.spec.ts:16-17`; the app submit selectors at `src/app/pages/harness/integrations/integrations.page.spec.ts:164,179,207,221`.
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-100` (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`, dark effect inside `untracked`); `theme.ts:35`/`:57` (interface/const); `harness-session-activities.component.html:4` (`[class]="elementClass()"`); `harness-session-activities.component.scss` (host rule only); `README.md` (section shape); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`); the theme-slot proof helper `expectSlotRendered` at `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64` and the map-walking loop at `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.spec.ts:740-741`; the contrast-spec rewrite pattern reads source files as text (`harness-scoped-panel-contrast.spec.ts:26-47`).
- i18n catalogs: `src/lib/i18n/data/en.json` holds `harness.credentials.*` (title, subtitle, add, bindHere, empty, field.key/secretRef/provider/description, level.*, loading, overrideHere, removeConfirm, removeOverride, runtimeRef, source.*, unresolved, validation.*) and `harness.intBindings.*` (title, subtitle, add, credentialUsed, empty, field.*, loading, noCredential, overrideHere, removeConfirm, removeOverride, source.*, validation.*); no key is added by this slice.
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `HarnessScopedCredentials`, `HarnessScopedIntegrations`, `harness-scoped-credentials` and `harness-scoped-integrations`; 0 matches).
