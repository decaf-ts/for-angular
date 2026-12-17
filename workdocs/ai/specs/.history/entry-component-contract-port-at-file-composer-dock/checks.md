# Entry component contract port — files slice: at-file composer and dock checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/at-file-dock.component.spec.ts' --include='**/at-file-composer.component.spec.ts' --include='**/at-file-dock.stories.spec.ts' --include='**/at-file-composer.stories.spec.ts'`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/check-at-file-composer-dock-contract.mjs`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/check-at-file-composer-dock-contract.mjs --contract`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/plan.md`

20 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - AtFileDockComponent contract

**C1** - The dock folder carries the six contract artifacts, and `src/files/index.ts` exports the class from `./components/at-file-dock/at-file-dock.component.js` (AC 1)
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green
Proof: run contract-state | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec

**C2** - The dock class renders through `templateUrl`/`styleUrl`, declares no inline `template`/`styles`/`host` metadata and no `ChangeDetectionStrategy`, and keeps the selector, the three inputs with their defaults, the two outputs and the pipe import (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-dock/at-file-dock.component.spec.ts
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green

**C3** - `theme.ts` exposes `IAtFileDockTheme` + `atFileDockTheme` (`as const satisfies`) with exactly the four slots, each keeping its hook class and carrying palette utilities with `dark:` counterparts, and the spec asserts every slot through the rendered DOM with `expectSlotRendered` reading `atFileDockTheme` (AC 3, AC 4)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-dock/at-file-dock.component.spec.ts
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green

**C4** - The dock `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no `--gx-*` hook, and the `.scss` keeps only the `:host` rule (AC 5)
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green
Proof: walk - open `src/files/components/at-file-dock/at-file-dock.component.scss` and confirm it holds only the `:host` display rule

**C5** - The dock implements `IDecafComponent` (`className`, generated `uid` prefixed `dcf-at-file-dock-`, `locale`, `refreshing`, `enableDarkMode` default `true`, `elementClass` joining the root slot with caller classes), carries `@Dynamic()`, and the rendered root binds `elementClass()` (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-dock/at-file-dock.component.spec.ts
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green

**C6** - The dock toggles `dcf-palette-dark` on its host from the media signal inside `untracked`, and `enableDarkMode: false` removes it (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-dock/at-file-dock.component.spec.ts

**C7** - The dock keeps its five behaviour tests unweakened (indexed-only filtering, no-mention and disabled hidden states, removal span read back against the draft, emitted relative path) plus `role="group"`, the translated group name, `data-at-file-dock`/`data-at-file-row` and the per-row remove label (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-dock/at-file-dock.component.spec.ts

**C8** - The dock README carries What it is, Consumer API, DOM and selector contract, behavior contracts, Gotchas and Testing sections, the last naming the repository test script with `--include='**/at-file-dock.component.spec.ts'` (AC 9)
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green
Proof: walk - open `src/files/components/at-file-dock/README.md` and read each named section and its Testing command

**C9** - The dock story keeps the `Libraries/Files/At File Dock` meta and its four exports, its `Dark mode` entry enters dark through `enterDarkMode()` with the in-canvas toggle, and the story spec passes unchanged (AC 10)
Proof: run unit-lib | ✓ for-angular-app src/stories/files/at-file-dock.stories.spec.ts
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green

### S2 - AtFileComposerComponent contract

**C10** - The composer folder carries the six contract artifacts, and `src/files/index.ts` exports the class from `./components/at-file-composer/at-file-composer.component.js` (AC 11)
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green
Proof: run contract-state | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec

**C11** - The composer class renders through `templateUrl`/`styleUrl`, declares no inline `template`/`styles`/`host` metadata and no `ChangeDetectionStrategy`, and keeps the selector, the five inputs with their defaults, the five outputs and the four-child `imports` array (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-composer/at-file-composer.component.spec.ts
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green

**C12** - `theme.ts` exposes `IAtFileComposerTheme` + `atFileComposerTheme` (`as const satisfies`) with exactly the four slots, each keeping its hook class and carrying palette utilities with `dark:` counterparts, and the spec proves root and surface on mount, the picker with an active `@` query and the error with a failing settings request, reading `atFileComposerTheme` (AC 13, AC 14)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-composer/at-file-composer.component.spec.ts
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green

**C13** - The composer `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no `--gx-*` hook; the JSDoc `@mermaid` sequence diagram stays with the `%%{init: ... themeVariables ...}%%` line removed; the `.scss` keeps only the `:host` rule (AC 15)
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green
Proof: walk - open `src/files/components/at-file-composer/at-file-composer.component.ts` and confirm the `sequenceDiagram` block remains without the colour init line

**C14** - The composer implements `IDecafComponent` (`className`, generated `uid` prefixed `dcf-at-file-composer-`, `locale`, `refreshing`, `enableDarkMode` default `true`, `elementClass`), carries `@Dynamic()`, and the root binds `elementClass()` keeping `(paste)="onPaste($event)"` (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-composer/at-file-composer.component.spec.ts
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green

**C15** - The composer toggles `dcf-palette-dark` on its host from the media signal inside `untracked`, and `enableDarkMode: false` removes it (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-composer/at-file-composer.component.spec.ts

**C16** - The composer keeps its fourteen behaviour tests unweakened (settings/index HTTP flow, `slashQuery` re-emission, `@` query opening the picker, directory/file insertion, picker navigation delegation, paste protection on and off, dock removal, three error branches, disabled-settings inert state, truncated note), keeps the `ngx-decaf-chat-composer`, `ngx-decaf-at-file-picker` and `ngx-decaf-at-file-dock` children and the `role="alert"` error (AC 18)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-composer/at-file-composer.component.spec.ts

**C17** - The composer README carries What it is, Consumer API, behavior contracts, Gotchas, DOM and selector contract and Testing sections, the last naming the repository test script with `--include='**/at-file-composer.component.spec.ts'` (AC 19)
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green
Proof: walk - open `src/files/components/at-file-composer/README.md` and read each named section and its Testing command

**C18** - The composer story keeps `Libraries/Files/At File Composer` with `Default`, `Running`, `Disabled`, `BackendUnavailable` and `Settings`, wires the five outputs with `fn()`, adds the closing `Dark mode` via `enterDarkMode()`, the new story spec asserts the meta and every story, and the Storybook build exits 0 (AC 20)
Proof: run unit-lib | ✓ for-angular-app src/stories/files/at-file-composer.stories.spec.ts
Proof: walk - run `npm run storybook:build` with the changed stories; it must exit 0

**C19** - Roadmap rows 123/124 are reserved for this spec in `roadmap.md` and `evidence/inventory.tsv` (status `pending` or `in spec entry-component-contract-port-at-file-composer-dock`), row 125 stays outside it, and the contract gate exits 0 in both modes while the program roadmap gate exits 0 (AC 21)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec
Proof: run contract | check-at-file-composer-dock-contract: rows 123,124 reserved for this spec, contract green

**C20** - The scoped lib run passes the two component specs and the two story specs, lint and both TypeScript gates pass, and `evidence/index.md` records every gate command with its real output at the reviewed HEAD (AC 22)
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-dock/at-file-dock.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/files/components/at-file-composer/at-file-composer.component.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/evidence/index.md` and read the gate blocks

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| dock theme slots (4) | root C3 · row C3 · path C3 · remove C3 | - |
| composer theme slots (4) | root C12 · surface C12 · picker C12 · error C12 | - |
| dock contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C3 · README C8 · spec C3 | - |
| composer contract artifacts (6) | `.ts` C10 · `.html` C10 · `.scss` C10 · `theme.ts` C12 · README C17 · spec C12 | - |
| dock public API (13) | selector C2 · draft C2 · indexed C2 · enabled C2 · remove C2 · open C2 · className C5 · uid C5 · locale C5 · refreshing C5 · enableDarkMode C5 · elementClass C5 · `@Dynamic` C5 | - |
| composer public API (18) | selector C11 · value C11 · sessionId C11 · disabled C11 · running C11 · placeholder C11 · valueChange C11 · send C11 · stop C11 · slashQuery C11 · openPath C11 · className C14 · uid C14 · locale C14 · refreshing C14 · enableDarkMode C14 · elementClass C14 · `@Dynamic` C14 | - |
| dock DOM and a11y hooks (4) | role=group C7 · aria-label C7 · data-at-file-dock C7 · data-at-file-row C7 | - |
| composer DOM and a11y contract (5) | role=alert C16 · ngx-decaf-chat-composer C16 · ngx-decaf-at-file-picker C16 · ngx-decaf-at-file-dock C16 · paste handler C14 | - |
| palette literal families (4) | off-palette hex C4, C13 · functional colour C4, C13 · color-mix C4, C13 · `--gx-*` hook C4, C13 | - |
| composer mermaid diagram (1) | sequenceDiagram kept without the themeVariables line C13 | - |
| dock stories (4) | Default C9 · Disabled C9 · NoMentions C9 · Dark mode C9 | - |
| composer stories (6) | Default C18 · Running C18 · Disabled C18 · BackendUnavailable C18 · Settings C18 · Dark mode C18 | - |
| existing behaviour tests (19) | table-driven over all 19: 5 dock tests C7 · 14 composer tests C16 | - |
| README sections (12) | dock What it is C8 · dock Consumer API C8 · dock DOM contract C8 · dock behavior contracts C8 · dock Gotchas C8 · dock Testing C8 · composer What it is C17 · composer Consumer API C17 · composer behavior contracts C17 · composer Gotchas C17 · composer DOM contract C17 · composer Testing C17 | - |
| shared roadmap state (3) | row 123 reserved C19 · row 124 reserved C19 · row 125 outside C19 | - |
| gates (8) | unit-lib C20 · lint C20 · spec-types C20 · lib-types C20 · contract-state C19 · contract C19 · roadmap C19 · storybook build C18 | - |

- Claims naming a slot, a public member, a path or a colour family: C2, C3, C5, C11, C12, C14 —
  each has a contract-gate or unit proof that fails if the name or path is lost.

## Swept

- validation: n/a - neither component validates user input; the composer forwards pasted text through the existing `protectPastedMentions` path (C16) and renders caller entries (C7)
- failure modes: existing - the composer's settings/index error branches and the plain-object error mapping stay covered by the unchanged tests (C16)
- idempotency: n/a - the change issues no write and the dock's outputs are pure emissions (C7, C16)
- authorization: n/a - no route or API is added; the components keep calling `AtFileService` as today
- concurrency: n/a - no async path changes; the settings/index subscriptions are untouched (C16)
- data lifecycle: n/a - nothing is persisted or stored; the index cache lives in `AtFileService`, untouched
- dependency failure: existing - a failing `GET /files/settings` and a truncated index remain covered (C16)
- state transitions: C3, C12 - gated slots are asserted only after entering their state (picker open, error, mentions present/absent); C6, C15 - dark on/off through `enableDarkMode`
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `dee91418f5c6e20bacaaaa587503e409ababd522` (branch `newForAngularMigrations`, 2026-12-16; the checkout carries sibling lanes' `roadmap.md`/`evidence/inventory.tsv` edits, which this delivery never touches - the gate accepts rows 123/124 `pending` or already assigned to this spec)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped files run green (8 spec files, 78 tests, 4.03s, includes picker/settings siblings beyond this spec's 4); lint green; both typechecks green; roadmap gate green (173 rows, 8 in spec); the new contract gate is green in default mode (rows reserved, checked for both `pending` and the assignment) and red in `--contract` mode before implementation by design
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both stories in the Storybook dev server in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
