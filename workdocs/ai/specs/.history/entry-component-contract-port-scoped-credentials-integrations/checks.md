# Entry component contract port — harness-ui slice: scoped credentials and integrations checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-scoped-*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-integrations*.spec.ts' --include='**/harness-workspaces-page*.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/plan.md`

26 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessScopedCredentialsComponent

**C1** - The credentials folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 1)
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green
Proof: run contract-state | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec

**C2** - The credentials class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` class metadata, and the `.scss` holds only the host display rule (AC 2)
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C3** - The selector, the three inputs with their defaults, no outputs, the kept `OnPush`, the published signal/helper members and the `../scoping-validation` import are unchanged, and the spec drives them through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component.spec.ts
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessScopedCredentialsTheme` and `harnessScopedCredentialsTheme` with the 26 slots and `sourceTone` keyed by all four sources, and the spec asserts every slot and key through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component.spec.ts
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C5** - The credentials `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals and zero relative `src/lib` imports, and the alias-variable fallbacks plus the `#ffffff` fallback are gone (AC 5)
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C6** - Every credentials data-testid is preserved (20 hooks, the 19 current plus `credential-form`), `data-scope-kind`, `aria-busy`, `data-source` with all four values, `role="alert"`, `role="status"` and `role="list"` render, and the spec queries testids and the theme constant only (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component.spec.ts
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C7** - The empty, direct/inherited/effective load, key-sorted rows, inherited levels, add/override prefill (read-only key), validation order, create and delete requests, inline confirm, loading/error retry, trimmed optionals and the never-rendered raw secret are preserved, and the 17 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component.spec.ts

**C8** - The credentials component implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component.spec.ts
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C9** - The credentials README documents what it is, the consumer API, the scope-resolution and validation rules, the remove confirmation, the i18n keys, the data-testid contract, the gotchas and the spec command (AC 9)
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/projects/harness-scoped-credentials/README.md` and read each named section

**C10** - All six credentials importers point at the new folder, no file imports the flat path, and `scoping-validation.ts` is unchanged (AC 10)
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

### S2 - HarnessScopedIntegrationsComponent

**C11** - The integrations folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 11)
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green
Proof: run contract-state | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec

**C12** - The integrations class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` class metadata, keeps its selector, three inputs with defaults, no outputs, the kept `OnPush` and the published members, and treats a null `scopeId` as empty rows and options (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component.spec.ts
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IHarnessScopedIntegrationsTheme` and `harnessScopedIntegrationsTheme` with the 27 slots and `sourceTone` keyed by all four sources, the spec asserts every slot and key through the DOM from the theme constant, and the own files carry zero off-palette hex values, zero `color-mix` literals and zero relative `src/lib` imports (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component.spec.ts
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C14** - Every integrations data-testid is preserved (19 hooks, the 18 current plus `integration-binding-form`), the provider `datalist` stays, and `data-scope-kind`, `aria-busy`, `data-source` with all four values, `role="alert"`, `role="status"` and `role="list"` render (AC 14)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component.spec.ts
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C15** - The integrations load/merge, provider sort, credential-option projection, prefill, provider lowercasing and validation, create and delete requests, inline confirm, `credentialLabel` resolution, loading/error retry and the never-rendered raw secret are preserved, and the 14 behavior tests pass (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component.spec.ts

**C16** - The integrations component implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component.spec.ts
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C17** - The integrations README documents what it is, the consumer API, the scope/provider/credential resolution rules, the validation rules, the datalist hints, the remove confirmation, the i18n keys, the data-testid contract, the gotchas and the spec command (AC 17)
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/projects/harness-scoped-integrations/README.md` and read each named section

**C18** - All six integrations importers point at the new folder, no file imports the flat path, and the app integrations page spec submits through the two form hooks (AC 18)
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/integrations/integrations.page.spec.ts

### S3 - Stories, shared regression proof, entry README, roadmap and gates

**C19** - The panel-contrast spec keeps its token-alias and integrations-page subtitle blocks unchanged and re-points its component blocks at both `theme.ts` files with the AA muted pairing, the `text-error-*` error slots and the four-keyed `sourceTone` families, each with a `dark:` counterpart, and it still rejects the pre-fix mapping (AC 19)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts
Proof: walk - open `src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts` and read the two re-pointed blocks

**C20** - The app projects page spec keeps its assertions with the two updated imports, the demo page renders both tags, and both panels keep their `data-scope-kind` values and API calls (AC 20)
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/projects/projects.page.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page.component.spec.ts

**C21** - Both stories keep all 18 exports (nine each) with the in-canvas toggle and the closing `Dark mode` entry, both module JSDoc blocks keep the characteristics enumeration, and both story specs pass unchanged (AC 21)
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-scoped-credentials.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-scoped-integrations.stories.spec.ts
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

**C22** - The entry README names the scoped credentials and integrations surfaces among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 22)
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C23** - The evidence index records the scoped lib unit run, the app run, lint, the spec typecheck and the lib typecheck with their exit status at the reviewed HEAD, plus both contract-gate modes and the roadmap gate (AC 23)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/evidence/index.md` and read the gate blocks

**C24** - Shared roadmap rows 11 and 12 are `in spec entry-component-contract-port-scoped-credentials-integrations` in `roadmap.md` and `evidence/inventory.tsv`, row 13 stays outside this spec, and the roadmap and contract gates exit 0 at HEAD (AC 24)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green
Proof: run contract-state | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec

**C25** - The scoped lib run passes the two component specs (17 and 14 behavior tests plus the new theme/source-tone/dark tests), both story specs (3 tests each), the panel-contrast spec, `harness-project-settings.component.spec.ts`, `harness-integrations.page.spec.ts` and `harness-workspaces-page.component.spec.ts`, and the app run passes every `src/app` spec (AC 25)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-scoped-credentials.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-scoped-integrations.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-project-settings.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/integrations/harness-integrations.page.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page.component.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/projects/projects.page.spec.ts

**C26** - Lint passes and both TypeScript gates pass (AC 26)
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| credentials contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C4 · README C9 · spec C1 | - |
| credentials theme slots (26) | root C4 · head C4 · title C4 · subtitle C4 · button C4 · link C4 · form C4 · field C4 · input C4 · formActions C4 · state C4 · error C4 · list C4 · row C4 · rowMain C4 · key C4 · provider C4 · source C4 · sourceTone C4 · rowMeta C4 · inherited C4 · label C4 · rowActions C4 · confirm C4 · confirmText C4 · mono C4 | - |
| credentials sourceTone keys (4) | project C4 · workspace C4 · organization C4 · unresolved C4 | - |
| credentials data-source values (4) | project C6 · workspace C6 · organization C6 · unresolved C6 | - |
| credentials public API (4) | selector C3 · scopeKind C3 · scopeId C3 · workspaceId C3 | - |
| credentials data-testids (20) | credentials-section C6 · credential-add C6 · credential-key-input C6 · credential-secretref-input C6 · credential-provider-input C6 · credential-description-input C6 · credential-form-error C6 · credential-save C6 · credential-cancel C6 · credentials-empty C6 · credential-row-`<key>` C6 · credential-effective-`<key>` C6 · credential-runtime-`<key>` C6 · credential-remove-confirm-`<key>` C6 · credential-remove-confirm-button-`<key>` C6 · credential-remove-cancel-`<key>` C6 · credential-remove-`<key>` C6 · credential-override-`<key>` C6 · credential-bind-`<key>` C6 · credential-form C6 | - |
| credentials contract members (7) | `@Dynamic` C8 · className C8 · uid C8 · locale C8 · refreshing C8 · enableDarkMode C8 · elementClass C8 | - |
| credentials importers (6) | public-api C1 · project-settings C10 · integrations page C10 · workspaces page C10 · demo page C10 · demo spec C10 | - |
| integrations contract artifacts (6) | `.ts` C11 · `.html` C11 · `.scss` C12 · `theme.ts` C13 · README C17 · spec C11 | - |
| integrations theme slots (27) | root C13 · head C13 · title C13 · subtitle C13 · button C13 · link C13 · form C13 · field C13 · input C13 · toggle C13 · formActions C13 · state C13 · error C13 · list C13 · row C13 · rowMain C13 · provider C13 · desc C13 · source C13 · sourceTone C13 · rowMeta C13 · inherited C13 · label C13 · rowActions C13 · confirm C13 · confirmText C13 · mono C13 | - |
| integrations sourceTone keys (4) | project C13 · workspace C13 · organization C13 · unresolved C13 | - |
| integrations data-source values (4) | project C14 · workspace C14 · organization C14 · unresolved C14 | - |
| integrations public API (4) | selector C12 · scopeKind C12 · scopeId C12 · workspaceId C12 | - |
| integrations data-testids (19) | integrations-bindings-section C14 · integration-binding-add C14 · integration-binding-provider C14 · integration-binding-credential C14 · integration-binding-description C14 · integration-binding-enabled C14 · integration-binding-error C14 · integration-binding-save C14 · integration-binding-cancel C14 · integrations-bindings-empty C14 · integration-binding-row-`<provider>` C14 · integration-binding-effective-`<provider>` C14 · integration-binding-credential-`<provider>` C14 · integration-binding-remove-confirm-`<provider>` C14 · integration-binding-remove-confirm-button-`<provider>` C14 · integration-binding-remove-cancel-`<provider>` C14 · integration-binding-remove-`<provider>` C14 · integration-binding-override-`<provider>` C14 · integration-binding-form C14 | - |
| integrations contract members (7) | `@Dynamic` C16 · className C16 · uid C16 · locale C16 · refreshing C16 · enableDarkMode C16 · elementClass C16 | - |
| integrations importers (6) | public-api C11 · project-settings C18 · integrations page C18 · workspaces page C18 · demo page C18 · demo spec C18 | - |
| i18n key trees (2) | `harness.credentials.*` C7 · `harness.intBindings.*` C15 | - |
| contrast spec blocks (6) | token aliases C19 · credentials muted/error C19 · credentials sourceTone C19 · integrations muted/error C19 · integrations sourceTone C19 · integrations page subtitle C19 | - |
| app form submits (2) | credential-form C18 · integration-binding-form C18 | - |
| stories (18) | credentials Default C21 · Workspace scope C21 · No scope C21 · Add form C21 · Validation error C21 · Loading C21 · Error C21 · Empty C21 · Dark mode C21 · integrations Default C21 · Workspace scope C21 · No scope C21 · Add form C21 · Validation error C21 · Loading C21 · Error C21 · Empty C21 · Dark mode C21 | - |
| entry README (2) | credentials C22 · integrations C22 | - |
| shared roadmap state (3) | `roadmap.md` rows 11-12 C24 · `inventory.tsv` rows 11-12 C24 · row 13 out of scope C24 | - |
| gates (7) | unit-lib C25 · unit-app C25 · lint C26 · spec typecheck C26 · lib typecheck C26 · contract C24 · roadmap C24 | - |
| evidence index (1) | gate and command blocks C23 | - |

- Claims naming a selector, a testid or an importer path: C1, C3, C6, C10, C11, C12, C14, C18 - each has a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: C7, C15 - key format and 120-character bound, `secretRef` reference shape with raw-secret rejection, provider format and bounds, description trimmed
- failure modes: C7, C15 - load failure shows the error banner with retry; submit and delete failures surface without losing the entered values
- idempotency: existing - the `saving()` guard blocks a second in-flight create or delete; the API contract is unchanged
- authorization: n/a - the panels render what `HarnessUiApi` returns; no route or access rule changes
- concurrency: existing - the load effect re-runs on scope changes and the `saving()` guard prevents concurrent submits; no new race is introduced
- data lifecycle: C7, C15 - entered values are trimmed on submit, the form resets after a successful save, and the panel reloads after every write
- dependency failure: C7, C15 - secondary scope lookups are tolerated (`catchError` to empty or null) while the direct lookup surfaces the error banner
- state transitions: C7, C15 - loading to list/empty/error, form open/close, inline confirm open/cancel/confirm, override opening prefilled
- observability: C6, C14 - `aria-busy`, `role="status"`, `role="alert"` and the `data-source` attribute remain the observable structure

## Handoff

- **Base commit:** `ee9a48af3f6d5b1aaec65d3677381ed1ce6836f1` (branch `newForAngularMigrations`, 2026-12-16; the rows 7-8 sibling slice committed `d22474b6` and `ee9a48af` during this planning run, with its entry-README edit still uncommitted in the working tree)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (11 files, 112 tests); app run green (75 files, 439 tests); lint green; both typechecks green; roadmap gate green (173 rows); the new contract gate is green in default mode after the rows 11-12 assignment and red in `--contract` mode before implementation by design
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both Storybook stories in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
