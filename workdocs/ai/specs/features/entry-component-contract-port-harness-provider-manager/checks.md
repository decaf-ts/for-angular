# Entry component contract port — harness-ui slice: provider manager checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit: `npm run test:fast -- --include='**/harness-provider-manager*.spec.ts' --include='**/harness-providers.page*.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/check-harness-provider-manager-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/plan.md`

18 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands.

## Checks

### S1 - Folder, theme and markup

**C1** - The component folder carries the six contract artifacts, `public-api.ts` exports the class, the alias and every helper from the folder path, and the host page imports from that folder (AC 1)
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green

**C2** - The class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:` property and the `.scss` holds only the host display rule (AC 2)
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green

**C3** - The selector, the ten inputs with their defaults, the seven outputs, the current change detection strategy (`OnPush` already present and kept; not added by this port), `ngOnInit`, the public signals/methods and the unique per-instance DOM ids are unchanged; the spec drives each input and the DOM (AC 3)
Proof: run unit | ✓ for-angular-app src/harness-ui/providers/harness-provider-manager.component.spec.ts
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green

**C4** - `HarnessProviderManagerComponent`, the alias `HarnessProviderManager`, `PROVIDER_ID_PATTERN`, `RESERVED_PROVIDER_IDS`, `slugifyProviderId`, `parseProviderModels`, `normalizeCredentialReference`, `isValidCredentialReference`, `validateProviderDraft` and `ProviderDraftValidationOptions` keep their behavior, signatures and export path, proven by their tests (AC 4)
Proof: run unit | ✓ for-angular-app src/harness-ui/providers/harness-provider-manager.component.spec.ts
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green

**C5** - `theme.ts` exposes `IHarnessProviderManagerTheme` and `harnessProviderManagerTheme` with the 38 slots and the five `badge` and two `test` state keys (AC 5)
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green

**C6** - The `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values and zero relative `src/lib` imports (AC 6)
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green

**C7** - Every current data-testid is preserved and the two additive hooks `provider-form-<field>-error` and `provider-default-model-<id>` are rendered; the spec queries testids and roles only, never `.hpm__*` (AC 7)
Proof: run unit | ✓ for-angular-app src/harness-ui/providers/harness-provider-manager.component.spec.ts
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green

**C8** - Validation tokens and keys, credential redaction, create/update payload shape, form lifecycle, removal flow, busy/test/timeout states and the default-model fallback are preserved (AC 8)
Proof: run unit | ✓ for-angular-app src/harness-ui/providers/harness-provider-manager.component.spec.ts
Proof: run unit | ✓ for-angular-app src/harness-ui/providers/harness-providers.page.spec.ts

### S2 - Decoration, README and theme contract

**C9** - The component implements `IDecafComponent` (`className`, `uid`, `locale`, `refreshing`, `elementClass`), carries `@Dynamic()` and toggles the dark palette class from the media service inside `untracked`; the generated uid keeps the DOM ids working (AC 9)
Proof: run unit | ✓ for-angular-app src/harness-ui/providers/harness-provider-manager.component.spec.ts
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green

**C10** - Every theme slot renders through the DOM, including every `badge` key (default, enabled, disabled, ok, missing) and every `test` key (ok, error), read from the theme constant (AC 10)
Proof: run unit | ✓ for-angular-app src/harness-ui/providers/harness-provider-manager.component.spec.ts

**C11** - The component README documents what it is, the consumer API, the validation rules, the redaction contract, the form lifecycle, the removal confirmation, the i18n keys and fallbacks, the data-testid contract, the gotchas and the spec command (AC 11)
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/providers/harness-provider-manager/README.md` and read each named section

### S3 - Story, evidence, shared roadmap and gates

**C12** - The story keeps the twelve state stories and closes with a `Dark mode` story that enters dark and carries the in-canvas toggle; its module JSDoc keeps the characteristics enumeration (AC 12)
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-provider-manager.stories.spec.ts
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green

**C14** - The evidence index records the scoped unit run, lint, spec typecheck and lib typecheck with their exit status at the reviewed HEAD, plus both contract-gate modes (AC 14)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/evidence/index.md` and read the gate blocks

**C15** - Shared roadmap row 4 is `in spec entry-component-contract-port-harness-provider-manager` in `roadmap.md` and `evidence/inventory.tsv`, row 5 stays outside this spec, and both roadmap and contract gates exit 0 (AC 15)
Proof: run roadmap | check-roadmap: 173 rows, 48 ported, 125 pending
Proof: run contract | check-harness-provider-manager-contract: row 4 assigned to this spec, contract green
Proof: run contract-state | check-harness-provider-manager-contract: row 4 assigned to this spec

**C16** - The entry README names the provider manager among the `theme.ts`-converted screens and keeps the remaining-inline parity statement true (AC 16)
Proof: walk - open `src/harness-ui/README.md` and read the conversion statement

**C17** - The scoped unit run passes: the component spec (31 tests), the host page spec (18 tests) and the story spec (3 tests) (AC 17)
Proof: run unit | ✓ for-angular-app src/harness-ui/providers/harness-provider-manager.component.spec.ts
Proof: run unit | ✓ for-angular-app src/harness-ui/providers/harness-providers.page.spec.ts
Proof: run unit | ✓ for-angular-app src/stories/harness-ui/harness-provider-manager.stories.spec.ts

**C18** - Lint passes (AC 18)
Proof: run lint | All files pass linting.

**C19** - Both TypeScript gates pass (AC 19)
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C5 · README C11 · spec C1 | - |
| theme slots (37) | root C10 · header C10 · heading C10 · title C10 · hint C10 · formTitle C10 · form C10 · field C10 · label C10 · labelInline C10 · input C10 · inputInvalid C10 · inputInline C10 · textarea C10 · fieldHint C10 · fieldError C10 · error C10 · success C10 · button C10 · buttonPrimary C10 · buttonDanger C10 · buttonDisabled C10 · toggle C10 · actions C10 · empty C10 · list C10 · row C10 · rowHeader C10 · rowTitle C10 · badges C10 · badge C10 · rowMeta C10 · code C10 · rowActions C10 · defaultGroup C10 · test C10 · confirm C10 · pinned C10 | - |
| badge state keys (5) | default C10 · enabled C10 · disabled C10 · ok C10 · missing C10 | - |
| test result keys (2) | ok C10 · error C10 | - |
| inputs (10) | records C3 · defaultSelection C3 · testResults C3 · busyId C3 · removal C3 · submitError C3 · requireCredential C3 · successMessage C3 · autoOpen C3 · initialDraft C3 | - |
| outputs (7) | create C3 · update C3 · removeRequest C3 · removeConfirm C3 · removeCancel C3 · test C3 · defaultSet C3 | - |
| helper exports (9) | component C4 · alias C4 · `PROVIDER_ID_PATTERN` C4 · `RESERVED_PROVIDER_IDS` C4 · `slugifyProviderId` C4 · `parseProviderModels` C4 · `normalizeCredentialReference` C4 · `isValidCredentialReference` C4 · `validateProviderDraft` and options C4 | - |
| data-testids (29) | manager C7 · add C7 · submit error C7 · submit success C7 · form C7 · id C7 · label C7 · base URL C7 · models C7 · default model C7 · api key C7 · credential C7 · enabled C7 · save C7 · cancel C7 · empty C7 · empty hint C7 · records C7 · record C7 · test C7 · edit C7 · remove C7 · set default C7 · test result C7 · remove confirm C7 · remove confirm button C7 · remove cancel C7 · field error C7 · row default model C7 | - |
| stories (13) | Default C12 · HR scenario C12 · Add form C12 · Credential optional C12 · Validation errors C12 · Edit form C12 · Busy test C12 · Removal confirm C12 · Removal without pinned C12 · Submit error C12 · Success message C12 · Empty records C12 · Dark mode C12 | - |
| gates (4) | unit C17 · lint C18 · spec typecheck C19 · lib typecheck C19 | - |
| shared roadmap state (3) | `roadmap.md` row 4 C15 · `inventory.tsv` row 4 C15 · row 5 out of scope C15 | - |

## Swept

- validation: existing - `validateProviderDraft` covers id pattern/reserved/duplicate, label, https URL without credentials, model list, default model membership and credential rules; its tests stay unchanged and prove C4/C8
- failure modes: C8 - invalid submit shows inline errors and emits nothing; failed save keeps the form open; test failure and timeout render distinct secret-safe lines
- idempotency: n/a - presentation-only; no writes or retries in the component
- authorization: n/a - no data access, route or host API
- concurrency: n/a - one local form state; the host owns the writes and the busy flag arrives as an input
- data lifecycle: n/a - nothing is persisted; the form resets on `successMessage`
- dependency failure: C8 - the connection-test result arrives as an input and renders ok, failure and timeout states
- state transitions: C8, C10 - add/edit/cancel, submit-keep-open, success reset, removal confirm/cancel, busy test, badge states
- observability: C7, C8 - `role="alert"` submit and field errors, `role="status"` success and test results, `aria-invalid`, `aria-describedby`, `aria-live="polite"`, `role="alertdialog"` removal confirmation

## Handoff

- **Base commit:** `7c7645858a8e964ff8f70be46c5d14ed6c1f16a0` (branch `newForAngularMigrations`, 2026-12-16)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baseline scoped unit run green at `7c764585` (3 files, 52 tests); lint green; both typechecks green; parent roadmap gate green after the row 4 assignment; the new contract gate is red in `--contract` mode before implementation by design
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the existing Storybook story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
