# Entry component contract port — harness-ui slice: provider manager

**Approved**: 2026-12-16 - user: "harness ui foi deixada de fora de proposito, mas agora ela entra e a regra muda, ela segue os componentes com a skill determina, mas pra fazemos uma spec indidivual, entregar essa vc manda escrever a dela" (team mode: plan review waived; verification is the team reviewer's)

## Problem

`HarnessProviderManagerComponent` (roadmap row 4 of the shared
`entry-component-contract-port` inventory, added 2026-12-13) is the custom-provider management
surface and the largest pending harness-ui component: a 1308-line class with ten inputs, seven
outputs, nine exported symbols (the component, its alias, six draft helpers and the
`ProviderDraftValidationOptions` interface) and 31 tests, plus the host-page integration tests that
live in the same spec file and a story file with twelve state exports. It still does not meet the
repository component contract: the template is inline at line 283, the styles are inline at line
692, it carries no `theme.ts`, no component `README.md`, no `@Dynamic()` and no `IDecafComponent`;
its styles hard-code two off-palette hex fallbacks inside `var(--dcf-alias-*, <hex>)` — `#b91c1c`
at lines 776, 781, 813, 915 and 922, `#15803d` at lines 793 and 912. The screen therefore cannot
be themed by the shared class-slot contract, cannot be registered through the decaf dynamic
registry, and does not follow the media service's dark palette the way every other
contract-compliant component does.

When this ships, the component lives in its own folder with the six contract artifacts, its look
comes from `theme.ts` slots with palette-only Tailwind classes in light and dark, it registers and
reacts to the dark palette like the rest of the library, its README documents the API, the
validation rules, the redaction contract and the data-testid contract, and its story keeps proving
every state in light and dark.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
two in-flight harness-ui slices (`src/harness-ui/chat/harness-rewind-confirm/` and
`src/harness-ui/chat/session-activities/`): external template and styles, `theme.ts` class slots,
`IDecafComponent`, `@Dynamic()`, README and the canonical story with the closing `Dark mode` story.
No new abstraction is introduced. The rules that change an outcome stay in the component class: the
draft validation, the credential redaction, the create/update payload assembly, the form lifecycle
and the removal confirmation stay where they are and keep their tests.

The flat file moves into a per-component folder (the shape rows 1-2 of the parent slice adopted and
the shape the component skill prescribes for `theme.ts` ownership):

1. `HarnessProviderManagerComponent` (exists) feeds its ten inputs and seven outputs through
   `harness-provider-manager.component.html` (new), which binds class slots from `theme.ts` (new)
2. `harness-provider-manager.component.html` (new) keeps every data-testid and adds two stable
   hooks (`provider-form-<field>-error`, `provider-default-model-<id>`) so no spec queries a
   styling class
3. `harness-provider-manager.component.ts` (exists) injects `NgxMediaService` and toggles
   `AngularEngineKeys.DARK_PALETTE_CLASS`; the `dark:` counterparts live in the theme strings
4. `src/harness-ui/public-api.ts` (exists) keeps exporting the class, the alias and every helper,
   from the folder path; `harness-providers.page.ts` (exists) updates its one relative import
5. out: the Storybook story and the providers page render the same behavior with the contract
   artifacts

```mermaid
flowchart LR
    A["HarnessProviderManagerComponent (exists)"] --> B["harness-provider-manager.component.html (new)"]
    B --> C["theme.ts (new)"]
    A --> D["draft helpers + validateProviderDraft (exists)"]
    A --> E["NgxMediaService (exists)"]
    F["public-api.ts (exists)"] --> A
    G["harness-provider-manager.component.scss (new)"] --> A
    H["harness-providers.page.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — the selector, the ten inputs, the seven outputs, the public signals/methods, the generated DOM ids and every helper signature stay identical; only the file location and the styling source change |
| stored data | nothing to migrate — the component is presentation-only: it validates drafts in memory and emits intent; the host performs the `/providers` writes |
| readers | `HarnessProvidersPage` updates its one relative import; `public-api.ts` exports the same symbols from the folder path; the component spec (31 tests, including the host-page integration describe), the page spec (18 tests) and the story spec (3 tests) stay green |

Data: none — the component reads its inputs, keeps its form signals in memory and emits outputs;
nothing is persisted, fetched or seeded by this slice.

## Surface

None consumed outside — the selector, the ten inputs, the seven outputs and every exported helper
keep their names and types; no route or service is added; `src/harness-ui/public-api.ts` keeps the
same public symbols.

## Landing

None — no persisted schema, no new dependency and no public package contract change; the
`theme.ts` pattern, `@Dynamic()` and `IDecafComponent` already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately:

1. **S1 — folder, theme and markup.** Move the component into
   `src/harness-ui/providers/harness-provider-manager/`, create the external template, the host
   `.scss` and `theme.ts`, wire every slot, add the two stable test hooks, update the export path
   and the host-page import, remove every off-palette hex. Verification: the scoped unit run stays
   green (validation, redaction, payload, lifecycle, removal, test-state and host-page tests).
2. **S2 — decoration, README and theme contract.** Add `@Dynamic()`, the `IDecafComponent` members
   and the dark-palette effect, write the component README, and extend the component spec with the
   theme-contract assertions (every slot and every keyed state through the DOM). Verification: the
   scoped unit run plus the contract gate in both modes.
3. **S3 — story, evidence, shared roadmap and gates.** Keep the story set and the closing
   `Dark mode` story, keep its module JSDoc characteristics current, fill the evidence index with
   the gate commands and their output, update the entry README additively and run every gate.
   Verification: all `checks.md` proofs green at the reviewed HEAD.

## Criteria

### S1: Folder, theme and markup (P1)

The component reaches the contract layout and styling source without changing its behavior.

**Acceptance Criteria**

1. The component SHALL live at `src/harness-ui/providers/harness-provider-manager/` with
   `harness-provider-manager.component.ts`, `harness-provider-manager.component.html`,
   `harness-provider-manager.component.scss`, `theme.ts`,
   `harness-provider-manager.component.spec.ts` and `README.md`;
   `src/harness-ui/public-api.ts` SHALL export the class, the alias and every helper symbol from
   `./providers/harness-provider-manager/harness-provider-manager.component`, and
   `src/harness-ui/providers/harness-providers.page.ts` SHALL import the class from that folder.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property; the `.scss` SHALL hold only the host display rule.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-provider-manager`, the
   inputs `records`, `defaultSelection`, `testResults`, `busyId`, `removal`, `submitError`,
   `requireCredential`, `successMessage`, `autoOpen` and `initialDraft` with their current
   defaults, the outputs `create`, `update`, `removeRequest`, `removeConfirm`, `removeCancel`,
   `test` and `defaultSet` with their payload types, the component's current change detection
   strategy (`OnPush` is already declared and is kept; this existing-component port never adds one),
   the `ngOnInit` auto-open behavior,
   and the public signals and methods the template and consumers use; the generated per-instance
   DOM ids (`headingId`, `removalTitleId`, `fieldId`, `fieldHintId`, `defaultModelId`) SHALL stay
   unique.
4. The module SHALL keep exporting `HarnessProviderManagerComponent`, the alias
   `HarnessProviderManager`, `PROVIDER_ID_PATTERN`, `RESERVED_PROVIDER_IDS`,
   `slugifyProviderId`, `parseProviderModels`, `normalizeCredentialReference`,
   `isValidCredentialReference`, `validateProviderDraft` and `ProviderDraftValidationOptions` with
   identical behavior and signatures; the validation helpers SHALL stay in the component module
   (they are logic, not visual slots).
5. The `theme.ts` module SHALL expose `IHarnessProviderManagerTheme` and `harnessProviderManagerTheme`
   (`as const satisfies`) with the slots root, header, heading, title, hint, formTitle, form,
   field, label, labelInline, input, inputInvalid, inputInline, textarea, fieldHint, fieldError,
   error, success, button, buttonPrimary, buttonDanger, buttonDisabled, toggle, actions, empty,
   list, row, rowHeader, rowTitle, badges, badge, rowMeta, code, rowActions, defaultGroup, test,
   confirm and pinned; `badge` SHALL be keyed by all five states default, enabled, disabled, ok and
   missing; `test` SHALL be keyed by ok and error; the component SHALL expose
   `protected readonly theme: IHarnessProviderManagerTheme = harnessProviderManagerTheme`.
6. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
   and zero relative `src/lib` imports; every color SHALL be a Tailwind palette utility with its
   `dark:` counterpart in the same class string, and the seven hex fallbacks (`#b91c1c` ×4,
   `#15803d` ×2, `#b91c1c` on the confirmation border) SHALL be gone.
7. The template SHALL keep every current data-testid — `provider-manager`, `provider-add-custom`,
   `provider-submit-error`, `provider-submit-success`, `provider-form`, `provider-form-id`,
   `provider-form-label`, `provider-form-base-url`, `provider-form-models`,
   `provider-form-default-model`, `provider-form-api-key`, `provider-form-credential`,
   `provider-form-enabled`, `provider-form-save`, `provider-form-cancel`, `provider-empty`,
   `provider-empty-hint`, `provider-records`, `provider-record-<id>`, `provider-test-<id>`,
   `provider-edit-<id>`, `provider-remove-<id>`, `provider-set-default-<id>`,
   `provider-test-result-<id>`, `provider-remove-confirm`, `provider-remove-confirm-button` and
   `provider-remove-cancel` — and SHALL add `provider-form-<field>-error` on each inline field
   error and `provider-default-model-<id>` on each row default-model select; the component spec
   SHALL query only testids and roles, never an `.hpm__*` class.
8. The component SHALL preserve every behavior: draft validation tokens and their `harness.ai.providers.*`
   keys, credential redaction (an existing reference or key is never rendered; the credential
   input starts blank; only `Configured · not shown` or the missing badge marks the state), the
   create/update payload shape (an edit does not resend a stored credential), the keep-open-on-
   failure and clear-on-`successMessage` form lifecycle, the `autoOpen`/`initialDraft` preset, the
   removal confirmation with pinned sessions, the busy/test-result/timeout states, and the default
   model fallback; the existing component tests SHALL pass with testid/role assertions only.

### S2: Decoration, README and theme contract (P1)

The component joins the library registration and theming contracts and documents them.

**Acceptance Criteria**

9. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input, a
   `locale` model, a `refreshing` model and an `elementClass` computed joining the root slot with
   caller classes; the `uid` input SHALL default to the generated per-instance id so
   `headingId`/`removalTitleId`/`fieldId`/`fieldHintId`/`defaultModelId` keep working; the
   component SHALL carry `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked`.
10. The component spec SHALL assert every theme slot through the rendered DOM, including every
    `badge` state key (default, enabled, disabled, ok, missing) and every `test` result key (ok,
    error), reading each class string from `harnessProviderManagerTheme` and never hardcoding it.
11. The component README SHALL document what it is, the consumer API (selector, inputs, outputs,
    alias, exported helpers), the draft validation rules, the credential redaction contract, the
    form lifecycle, the removal confirmation, the i18n keys with their fallbacks, the data-testid
    contract, the gotchas and the scoped spec command.

### S3: Story, evidence, shared roadmap and gates (P1)

The component is proven by the contract gate, the deterministic specs and the recorded gate
commands, with the series guide kept current.

**Acceptance Criteria**

12. The story `src/stories/harness-ui/harness-provider-manager.stories.ts` SHALL keep Default, HR
    scenario, Add form, Credential optional, Validation errors, Edit form, Busy test, Removal
    confirm, Removal without pinned sessions, Submit error, Success message and Empty records and
    SHALL close with a `Dark mode` story that enters dark and carries the in-canvas theme toggle;
    its module JSDoc SHALL keep enumerating the story characteristics; the story spec SHALL appear
    unchanged and pass in the scoped run.
14. The evidence index SHALL record the scoped unit run, lint, spec typecheck and lib typecheck
    commands with their exit status at the reviewed HEAD, plus both contract-gate modes.
15. The shared roadmap row 4 SHALL read
    `in spec entry-component-contract-port-harness-provider-manager` in `roadmap.md` and
    `evidence/inventory.tsv`; row 5 SHALL stay outside this spec;
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` SHALL exit 0;
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode at the reviewed HEAD.
16. The entry `src/harness-ui/README.md` SHALL name the provider manager among the components
    converted to the `theme.ts` contract while keeping the remaining-inline parity statement true;
    the edit SHALL be additive and SHALL NOT reword another slice's statement.
17. The scoped unit run SHALL pass: the component spec (31 tests), the host page spec (18 tests)
    and the story spec (3 tests).
18. The lint gate SHALL pass.
19. The two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessProvidersPage` (`src/harness-ui/providers/harness-providers.page.ts`, 1522 lines) | Row 4 is the manager only; the page keeps its own contract slice and only its one relative import changes here |
| The REST client, routes, pages, seeds and the `harness-ui` API types | The component is presentation-only; nothing is fetched, persisted or seeded |
| Changing validation behavior, payload shape or redaction rules | These are proven contracts; the slice only moves the styling source and the markup location |
| Replacing the native form controls with library primitives | The native `input`/`select`/`textarea`/`button`/`label` carry the proven interaction, labels, `aria-invalid`, `aria-describedby` and the story play functions; a primitive swap would change behavior without a contract need |
| Splitting the validation helpers into their own module | They are logic, keep their exact export path from the component module and are proven by the existing tests; a move would churn the public surface for no contract gain |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped `test:fast` run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Adding seed data or fixtures | The component persists nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| The component gets its own spec | Row 4 only, three slices | The roadmap labels it very large (1308 lines; 39 `it(` occurrences, 31 tests, twelve state stories); the owner rule gives a very large component a spec of its own | y |
| Folder move | `src/harness-ui/providers/harness-provider-manager/` | The component skill places `theme.ts` per component; rows 1-2 of the parent slice already moved their flat files into folders; the export path changes in one line of `public-api.ts` and one relative import in the host page | n |
| Theme slot names | The 38 names of criterion 5, plus the five `badge` and two `test` keys | Derived from the current `.hpm__*` selectors; the implementer may add a slot but never rename or drop one | n |
| Structure preservation | Keep the DOM structure, every data-testid and every behavior; only the class source and the markup location move | The contract is alignment, not a redesign; no design source binds this change | n |
| Two additive test hooks | `provider-form-<field>-error` and `provider-default-model-<id>` | The spec queries `.hpm__field-error` and `.hpm__default select` today (lines 394 and 460); class selectors break with the theme conversion, testids do not | n |
| Native controls | Keep the native `input`, `select`, `textarea`, `button` and `label` elements | The proven accessibility contract (`label for`, `aria-invalid`, `aria-describedby`, password inputs) and the story play functions depend on them | n |
| Helpers stay in the component module | `slugifyProviderId`, `parseProviderModels`, the credential normalizers, `validateProviderDraft`, the patterns and the options interface | They are logic and the published surface re-exports them from this module; `theme.ts` holds visual class slots only | n |
| Palette mapping | Tailwind palette utilities with `dark:` counterparts; success uses `success-*`, danger uses `error-*`, surfaces use `gray-*`/`white`, brand uses `primary-*`; no new color | `decaf-angular-styling` requires palette-only Tailwind class strings; the converted harness-ui siblings are the fresh analog | n |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for the class name, tag and feature strings (0 matches) | The owner asked to check before porting; the roadmap records `saaskit: none` | y |

**Parallel safety.** The slice runs alone in its own checkout/worktree. Its product edits are
confined to `src/harness-ui/providers/harness-provider-manager/`, two import/export lines
(`src/harness-ui/public-api.ts`, `src/harness-ui/providers/harness-providers.page.ts`), the story
file and the evidence folder; the other in-flight slices own the file-preview/rewind and
session-activities folders and touch different lines of `public-api.ts`. The one shared prose file,
`src/harness-ui/README.md`, is edited additively: name this screen among the converted ones, never
reword another slice's statement.

**Open questions:** none — the folder move and the two additive test hooks are flagged above for
the owner's review and do not block.

## Differences from the source

None — no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (authoritative task text): "harness ui foi deixada de fora de proposito, mas agora ela entra e a regra muda, ela segue os componentes com a skill determina, mas pra fazemos uma spec indidivual, entregar essa vc manda escrever a dela"
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - from this row onward no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 4, `evidence/inventory.tsv`); the delivered component contract rules archive under `workdocs/ai/specs/.history/entry-component-contract-port/`.
- Previous slice (schema and rules template): `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `check-harness-contract.mjs`).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract at line 64, secondary entry points at line 87), `decaf-angular-storybook`, `decaf-angular-testing` (theme slot proof at line 62), `decaf-angular-styling` (palette and dark rules at lines 63-77).
- Current state: `src/harness-ui/providers/harness-provider-manager.component.ts` (inline template at line 283, inline styles at line 692, helpers at lines 31-217, class at line 934, alias export at line 1308), `harness-provider-manager.component.spec.ts` (class queries at lines 394 and 460), `src/stories/harness-ui/harness-provider-manager.stories.ts` (`DarkMode` at line 134), `src/harness-ui/public-api.ts:120-133`, `src/harness-ui/providers/harness-providers.page.ts:26` and `:629`.
- Contract analog: `src/agent/components/chat-greeting/chat-greeting.component.ts:41-98` (component), `theme.ts:20` (interface) and `:35` (const). Fresh same-entry analogs: `src/harness-ui/chat/harness-rewind-confirm/theme.ts:29` and `:52`; `src/harness-ui/chat/session-activities/theme.ts:35` and `:57`, `harness-session-activities.component.html:4`.
- Story analogs: `src/stories/button.stories.ts:1` (module JSDoc characteristics) and the shared `src/stories/utils/dark-mode.ts:1` / `src/stories/utils/story-meta.ts:1`.
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `HarnessProviderManager`, `harness-provider-manager`, `ProviderManagerComponent` and `provider-manager`; 0 matches).
