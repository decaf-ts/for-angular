# Entry component contract port — files slice: at-file picker and settings checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/at-file-picker.component.spec.ts' --include='**/at-file-settings.component.spec.ts' --include='**/at-file-picker.stories.spec.ts' --include='**/at-file-settings.stories.spec.ts'`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings/check-at-file-picker-settings-contract.mjs`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings/check-at-file-picker-settings-contract.mjs --contract`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings/plan.md`

20 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - AtFilePickerComponent contract

**C1** - The picker folder carries the six contract artifacts, and `src/files/index.ts` exports the class from `./components/at-file-picker/at-file-picker.component.js` (AC 1)
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green
Proof: run contract-state | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec

**C2** - The picker class renders through `templateUrl`/`styleUrl`, declares no inline `template`/`styles`/`host` metadata and no `ChangeDetectionStrategy`, and keeps the selector, the five inputs with their defaults, the `pick` output, the pipe import and the `listId`/`activeIndex`/`candidates` members (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-picker/at-file-picker.component.spec.ts
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green

**C3** - `theme.ts` exposes `IAtFilePickerTheme` + `atFilePickerTheme` (`as const satisfies`) with exactly the ten slots, each keeping its hook class and carrying palette utilities with `dark:` counterparts, and the spec asserts every slot through the rendered DOM with `expectSlotRendered` reading `atFilePickerTheme` (the active row proving `rowActive`) (AC 3, AC 8)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-picker/at-file-picker.component.spec.ts
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green

**C4** - The picker `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no `--gx-*` hook, and the `.scss` keeps only the `:host` rule (AC 5)
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green
Proof: walk - open `src/files/components/at-file-picker/at-file-picker.component.scss` and confirm it holds only the `:host` display rule

**C5** - The picker implements `IDecafComponent` (`className`, generated `uid` prefixed `dcf-at-file-picker-`, `locale`, `refreshing`, `enableDarkMode` default `true`, `elementClass` joining the root slot with caller classes), carries `@Dynamic()`, and the rendered root binds `elementClass()` (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-picker/at-file-picker.component.spec.ts
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green

**C6** - The picker toggles `dcf-palette-dark` on its host from the media signal inside `untracked`, and `enableDarkMode: false` removes it (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-picker/at-file-picker.component.spec.ts

**C7** - The picker keeps its nine behaviour tests unweakened (browse order, query ranking, wrapped movement, active pick, disabled guard, active-row reset, loading/empty/truncated states, click and Enter selection, `tabindex`/`aria-activedescendant`), keeps `role="group"`, the translated `at.file.picker.*` labels, the listbox/option roles and the `mouseenter`/`click`/`keydown` handlers (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-picker/at-file-picker.component.spec.ts

**C8** - The picker README carries What it is, Consumer API, DOM and selector contract, behavior contracts, Gotchas and Testing sections, the last naming the repository test script with `--include='**/at-file-picker.component.spec.ts'` (AC 9)
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green
Proof: walk - open `src/files/components/at-file-picker/README.md` and read each named section and its Testing command

**C9** - The picker story keeps the `Libraries/Files/At File Picker` meta, its seven exports, the `pick` spy and its play step; its `Dark mode` entry enters dark through `enterDarkMode()` with the in-canvas toggle, and the story spec passes unchanged (AC 10)
Proof: run unit-lib | ✓ for-angular-app src/stories/files/at-file-picker.stories.spec.ts
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green

### S2 - AtFileSettingsComponent contract

**C10** - The settings folder carries the six contract artifacts, and `src/files/index.ts` exports the class from `./components/at-file-settings/at-file-settings.component.js` (AC 11)
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green
Proof: run contract-state | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec

**C11** - The settings class renders through `templateUrl`/`styleUrl`, declares no inline `template`/`styles`/`host` metadata and no `ChangeDetectionStrategy`, and keeps the selector, the `workspace` input with its default, the pipe import, the optional `TranslateService` injection and `implements OnInit` (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-settings/at-file-settings.component.spec.ts
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green

**C12** - `theme.ts` exposes `IAtFileSettingsTheme` + `atFileSettingsTheme` (`as const satisfies`) with exactly the 23 slots, each keeping its hook class and carrying palette utilities with `dark:` counterparts, and the spec proves every slot through the rendered DOM with `expectSlotRendered` reading `atFileSettingsTheme` in the states that render each one (global scope, workspace scope, active tab, error and saving states) (AC 13, AC 18)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-settings/at-file-settings.component.spec.ts
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green

**C13** - The settings `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no `--gx-*` hook; the focus-visible rule lives in the interactive slots; the `.scss` keeps only the `:host` rule (AC 15)
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green
Proof: walk - open `src/files/components/at-file-settings/at-file-settings.component.scss` and confirm it holds only the `:host` display rule

**C14** - The settings implements `IDecafComponent` (`className`, generated `uid` prefixed `dcf-at-file-settings-`, `locale`, `refreshing`, `enableDarkMode` default `true`, `elementClass`), carries `@Dynamic()`, and the rendered root binds `elementClass()` (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-settings/at-file-settings.component.spec.ts
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green

**C15** - The settings panel toggles `dcf-palette-dark` on its host from the media signal inside `untracked`, and `enableDarkMode: false` removes it (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-settings/at-file-settings.component.spec.ts

**C16** - The settings keeps its fourteen behaviour tests unweakened (global rule rendering, both toggles over `PUT /files/settings`, exact-rule append with input reset, path-separator rejection, translate-service message resolution, invalid-regex rejection, duplicate rejection, case-sensitive regex append, rule removal, defaults restore, workspace scope edit preserving other workspaces, workspace clear, disabled workspace scope, save-failure path), keeps `role="tablist"`/`role="tab"`/`role="alert"`/`role="status"`, `aria-selected`, the translated `aria-label`s, the disabled bindings and `keydown.enter` (AC 18)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-settings/at-file-settings.component.spec.ts

**C17** - The settings README carries What it is, Consumer API (input, `IDecafComponent` members, `AtFileService` endpoints), behavior contracts, DOM and selector contract, Gotchas and Testing sections, the last naming the repository test script with `--include='**/at-file-settings.component.spec.ts'` (AC 19)
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green
Proof: walk - open `src/files/components/at-file-settings/README.md` and read each named section and its Testing command

**C18** - A new settings story declares `Libraries/Files/At File Settings` with `Default`, `Workspace` and `Dark mode` (through `enterDarkMode()` + `darkModeTemplate`), provides a stubbed `AtFileService` through `getStoryMeta` providers, the new story spec asserts the meta, every story and the stub provider, and the Storybook build exits 0 (AC 20)
Proof: run unit-lib | ✓ for-angular-app src/stories/files/at-file-settings.stories.spec.ts
Proof: walk - run `npm run storybook:build` with the changed stories; it must exit 0

**C19** - Roadmap rows 125/126 are reserved for this spec in `roadmap.md` and `evidence/inventory.tsv` (status `pending` or `in spec entry-component-contract-port-at-file-picker-settings`), row 127 stays outside it, and the contract gate exits 0 in both modes while the program roadmap gate exits 0 (AC 21)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec
Proof: run contract | check-at-file-picker-settings-contract: rows 125,126 reserved for this spec, contract green

**C20** - The scoped lib run passes the two component specs and the two story specs, lint and both TypeScript gates pass, and `evidence/index.md` records every gate command with its real output at the reviewed HEAD (AC 22)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-picker/at-file-picker.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-settings/at-file-settings.component.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings/evidence/index.md` and read the gate blocks

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| picker theme slots (10) | root C3 · status C3 · list C3 · row C3 · rowActive C3 · kind C3 · text C3 · name C3 · detail C3 · empty C3 | - |
| settings theme slots (23) | root C12 · title C12 · subtitle C12 · toggle C12 · hint C12 · scope C12 · tab C12 · tabActive C12 · rules C12 · rule C12 · kind C12 · pattern C12 · case C12 · remove C12 · empty C12 · add C12 · select C12 · input C12 · caseToggle C12 · addButton C12 · actions C12 · link C12 · error C12 | - |
| picker contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C3 · README C8 · spec C3 | - |
| settings contract artifacts (6) | `.ts` C10 · `.html` C10 · `.scss` C10 · `theme.ts` C12 · README C17 · spec C12 | - |
| picker public API (13) | selector C2 · files C2 · query C2 · loading C2 · truncated C2 · disabled C2 · pick C2 · className C5 · uid C5 · locale C5 · refreshing C5 · enableDarkMode C5 · `@Dynamic` C5 | - |
| settings public API (8) | selector C11 · workspace C11 · className C14 · uid C14 · locale C14 · refreshing C14 · enableDarkMode C14 · `@Dynamic` C14 | - |
| picker DOM and a11y hooks (6) | role=group C7 · role=listbox C7 · role=option C7 · aria-activedescendant C7 · tabindex=-1 C7 · role=status C7 | - |
| settings DOM and a11y contract (5) | role=tablist C16 · role=tab C16 · role=alert C16 · role=status C16 · keydown.enter C16 | - |
| palette literal families (4) | off-palette hex C4, C13 · functional colour C4, C13 · color-mix C4, C13 · `--gx-*` hook C4, C13 | - |
| picker stories (7) | Default C9 · Query C9 · Loading C9 · Truncated C9 · Disabled C9 · Empty C9 · Dark mode C9 | - |
| settings stories (3) | Default C18 · Workspace C18 · Dark mode C18 | - |
| existing behaviour tests (23) | table-driven over all 23: 9 picker tests C7 · 14 settings tests C16 | - |
| README sections (12) | picker What it is C8 · picker Consumer API C8 · picker DOM contract C8 · picker behavior contracts C8 · picker Gotchas C8 · picker Testing C8 · settings What it is C17 · settings Consumer API C17 · settings behavior contracts C17 · settings DOM contract C17 · settings Gotchas C17 · settings Testing C17 | - |
| shared roadmap state (3) | row 125 reserved C19 · row 126 reserved C19 · row 127 outside C19 | - |
| gates (8) | unit-lib C20 · lint C20 · spec-types C20 · lib-types C20 · contract-state C19 · contract C19 · roadmap C19 · storybook build C18 | - |

- Claims naming a slot, a public member, a path or a colour family: C2, C3, C5, C11, C12, C14 —
  each has a contract-gate or unit proof that fails if the name or path is lost.

## Swept

- validation: existing - the settings panel's rule validation (empty pattern, path separator, regex compilation, duplicate) stays covered by the unchanged tests (C16); the picker validates nothing
- failure modes: existing - the settings save-failure branch and the plain `error` signal stay covered (C16); the picker's empty and truncated states stay covered (C7)
- idempotency: n/a - the picker emits and the settings issues one `PUT` per action as today (C7, C16)
- authorization: n/a - no route or API is added; the settings keeps calling `AtFileService` as today
- concurrency: n/a - no async path changes; the settings subscription handling is untouched (C16)
- data lifecycle: n/a - nothing is persisted by either component; the index cache lives in `AtFileService`, untouched
- dependency failure: existing - a failing `GET /files/settings` and a failing `PUT /files/settings` stay covered (C16)
- state transitions: C3, C12 - gated slots are asserted only after entering their state (active row, workspace scope, active tab, error, saving); C6, C15 - dark on/off through `enableDarkMode`
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `c41703696eb518517952ff403c38dc3f4d82cbcc` (branch `newForAngularMigrations`, 2026-12-17; the checkout carries sibling lanes' `roadmap.md`/`evidence/inventory.tsv` edits, which this delivery never touches - the gate accepts rows 125/126 `pending` or already assigned to this spec)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped files run green (9 spec files, 90 tests, 4.73s, includes the dock/composer siblings beyond this spec's 4); lint green; both typechecks green; roadmap gate green (173 rows, 8 in spec); the new contract gate is green in default mode (rows reserved, checked for both `pending` and the assignment) and red in `--contract` mode before implementation by design (45 errors)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both stories in the Storybook dev server in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
