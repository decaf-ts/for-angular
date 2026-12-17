# Entry component contract port — harness-ui slice: workspace picker checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-workspace-picker*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-projects-page*.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/plan.md`

14 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessWorkspacePickerComponent

**C1** - The picker folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 1)
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green
Proof: run contract-state | check-workspace-picker-contract: row 13 assigned to this spec

**C2** - The picker class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` class metadata, and its `.scss` holds only the host display rule (AC 2)
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green

**C3** - The selector, the three inputs with their defaults, no outputs, the kept `OnPush`, the `value`/`disabled`/`search` signals, the `options`/`isUnknown` computeds and every CVA member are unchanged, and the spec drives them through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessWorkspacePickerTheme` and `harnessWorkspacePickerTheme` with the seven slots `root`, `search`, `searchLabel`, `input`, `select`, `hint` and `hintWarn`, and the spec asserts every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green

**C5** - The picker `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals, zero functional colour literals and zero relative `src/lib` imports, and the alias-variable fallbacks plus the local `.sr-only` rule are gone (AC 5)
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green

**C6** - The four data-testid hooks (root `testIdPrefix()`, `-search`, `-select`, `-invalid`) render, `aria-label`, `aria-invalid` and `aria-describedby` stay wired, `role="status"` marks the invalid and no-registered hints, and the spec queries testids and the theme constant only (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green

**C7** - The empty option, one option per workspace rendered as `title — path`, the search filter keeping the current selection, the unknown-id invalid option and hint, the no-registered hint, `writeValue` without `onChange`, the select emit plus touch, the blank unassign, the disabled state and the parent `controlId`/`testIdPrefix` are preserved, and the 10 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts

**C8** - The picker implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green

### S2 - README, story, entry README, evidence, roadmap and gates

**C9** - The picker README documents what it is, the consumer API, the control-value-accessor behavior, the search and unknown-id rules, the i18n keys, the data-testid contract, the gotchas and the spec command (AC 9)
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/projects/harness-workspace-picker/README.md` and read each named section

**C10** - All three importers point at the new folder, no file imports the flat path, the story keeps its seven exports with the in-canvas toggle and the closing `Dark mode` entry, its module JSDoc keeps the characteristics enumeration, and the story spec passes unchanged (AC 10)
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-workspace-picker.stories.spec.ts

**C11** - The entry README names `HarnessWorkspacePickerComponent` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 11)
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C12** - Shared roadmap row 13 is `in spec entry-component-contract-port-workspace-picker` in `roadmap.md` and `evidence/inventory.tsv`, row 14 stays outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 12)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-workspace-picker-contract: row 13 assigned to this spec, contract green
Proof: run contract-state | check-workspace-picker-contract: row 13 assigned to this spec

**C13** - The scoped lib run passes the picker component spec (10 behavior tests plus the theme and dark-mode tests), the picker story spec (3 tests), `harness-project-settings.component.spec.ts` and `harness-projects-page.component.spec.ts`, and the app run passes every `src/app` spec including the demo projects page (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-workspace-picker.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-project-settings.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-projects-page.component.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/projects/projects.page.spec.ts

**C14** - Lint passes and both TypeScript gates pass (AC 14)
Proof: run lint | All files pass linting.
Proof: run spec-types | exit 0, no diagnostics printed
Proof: run lib-types | exit 0, no diagnostics printed

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| picker contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C4 · README C9 · spec C1 | - |
| theme slots (7) | root C4 · search C4 · searchLabel C4 · input C4 · select C4 · hint C4 · hintWarn C4 | - |
| data-testids (4) | root `testIdPrefix()` C6 · `-search` C6 · `-select` C6 · `-invalid` C6 | - |
| aria contract (4) | `aria-label` C6 · `aria-invalid` C6 · `aria-describedby` C6 · `role="status"` C6 | - |
| public API (4) | selector C3 · workspaces C3 · controlId C3 · testIdPrefix C3 | - |
| signals and computeds (6) | value C3 · disabled C3 · search C3 · options C3 · isUnknown C3 · onTouchedFn C3 | - |
| CVA members (6) | writeValue C3 · registerOnChange C3 · registerOnTouched C3 · setDisabledState C3 · onSearch C3 · onSelect C3 | - |
| contract members (7) | `@Dynamic` C8 · className C8 · uid C8 · locale C8 · refreshing C8 · enableDarkMode C8 · elementClass C8 | - |
| importers (3) | public-api C1 · project-settings C10 · projects-page C10 | - |
| stories (7) | Default C10 · Empty C10 · Selected C10 · Unknown C10 · Disabled C10 · Long content C10 · Dark mode C10 | - |
| entry README (1) | picker C11 | - |
| shared roadmap state (3) | `roadmap.md` row 13 C12 · `inventory.tsv` row 13 C12 · row 14 out of scope C12 | - |
| gates (7) | unit-lib C13 · unit-app C13 · lint C14 · spec typecheck C14 · lib typecheck C14 · contract C12 · roadmap C12 | - |

- Claims naming a selector, a testid or an importer path: C1, C3, C6, C10 - each has a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: n/a - the picker validates nothing itself; the parent form owns validation and the picker surfaces an unknown stored id as invalid
- failure modes: C7 - an unknown stored id renders an explicit invalid option plus the status hint and aria wiring instead of dropping the value; an empty registry explains itself
- idempotency: n/a - the picker only emits CVA changes; it issues no write
- authorization: n/a - no route or API call; the component renders the input it is given
- concurrency: n/a - no async work; `options` is a pure computed over the inputs
- data lifecycle: C7 - `writeValue` keeps the form value, the blank option unassigns to null and `''`, and a search term never drops the current selection
- dependency failure: n/a - no external dependency or fetch; the component renders from the `workspaces` input
- state transitions: C7 - value set, cleared and unknown; disabled toggled by the form; search filtering
- observability: C6 - `aria-invalid`, `aria-describedby`, `aria-label` and `role="status"` remain the observable structure

## Handoff

- **Base commit:** `b85fa7b57c28e1bb43b7294f4d349c6ca8af39c3` (branch `newForAngularMigrations`, 2026-12-16; the sibling rows 9-10 slice was mid-move in the same working tree during this planning run and its changes are preserved unchanged)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (6 files, 54 tests); app run green (75 files, 439 tests); lint green; both typechecks green after the sibling move settled (a first measurement caught the sibling mid-move); roadmap gate green (173 rows); the new contract gate is green in default mode after the row 13 assignment and red in `--contract` mode before implementation by design
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the picker story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
