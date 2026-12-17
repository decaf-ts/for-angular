# Entry component contract port — agent slice: chat structured object + chat reference text checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/chat-structured-object.component.spec.ts' --include='**/chat-reference-text.component.spec.ts' --include='**/chat-structured-object.stories.spec.ts' --include='**/chat-reference-text.stories.spec.ts'`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/check-chat-structured-object-reference-text-contract.mjs`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/check-chat-structured-object-reference-text-contract.mjs --contract`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/plan.md`

12 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - chat structured object contract

**C1** - `chatStructuredObjectTheme` carries every former stylesheet rule as palette utilities with `dark:` pairs, the component `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no `--gx-*` hook, and the stylesheet keeps only its `:host` box rule (AC 1)
Proof: run contract | check-chat-structured-object-reference-text-contract: rows 62,93 assigned to this spec, contract green
Proof: walk - `git diff abba34bc -- src/agent/components/chat-structured-object/chat-structured-object.component.scss` shows only the `:host` rule left; open `theme.ts` and match each old rule to a palette utility with a `dark:` pair

**C2** - The theme keeps the 23 top-level slots and the five `state` keys, every slot and key is rendered by a template or class reference, and `rowsGhost`/`container` carry their visual effect in their own class strings (AC 2)
Proof: run contract | check-chat-structured-object-reference-text-contract: contract green, no slot or variant-map finding
Proof: walk - open `src/agent/components/chat-structured-object/chat-structured-object.component.html` and confirm `theme.state.ghost` (through `elementClass`), `theme.state.stateLabelGhost`, `theme.state.rowsGhost`, `theme.state.committed` and `theme.state.container` each reach the template

**C3** - `chat-structured-object/theme.ts` carries `@module`, `@interface IChatStructuredObjectTheme` with `@property` lines, `@const`, `@type` and `@memberOf module:` JSDoc in the delivered chat-code-block style (AC 3)
Proof: run contract | check-chat-structured-object-reference-text-contract: contract green
Proof: walk - open `src/agent/components/chat-structured-object/theme.ts` and compare its doc blocks with `src/agent/components/chat-code-block/theme.ts`

**C4** - The spec keeps its 21 tests unweakened and adds an `expectSlotRendered` walk over all 23 top-level slots and all five state keys, reading class strings from `chatStructuredObjectTheme`, each in a state that renders it (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-structured-object/chat-structured-object.component.spec.ts
Proof: run contract | check-chat-structured-object-reference-text-contract: contract green, every slot and state key named by the spec

**C5** - The structured-object README carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section names the scoped Vitest include for its component spec, the component keeps its selector, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `implements IDecafComponent`, `elementClass`, every input and computed value and the two outputs, the story stays untouched with its `Dark mode` entry, and both i18n catalogs keep the `component.agent.structuredObject` keys (AC 5)
Proof: run contract | check-chat-structured-object-reference-text-contract: contract green
Proof: walk - open `src/agent/components/chat-structured-object/README.md` and read each named section and its Testing command; confirm `src/stories/agent/chat-structured-object.stories.ts` is unchanged in the diff; open `src/lib/i18n/data/en.json` and `pt.json` at `component.agent.structuredObject`
Proof: run unit-lib | ✓ for-angular-app src/stories/agent/chat-structured-object.stories.spec.ts

### S2 - chat reference text contract

**C6** - The reference-text theme declares `root`, `run`, `chip`, `label` and the `chips` map with palette utilities and `dark:` pairs, the template binds every presentation class through `theme` with no literal presentation class inline, the four contract files carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no `--gx-*` hook, and the stylesheet keeps only its `:host` box rule (AC 6)
Proof: run contract | check-chat-structured-object-reference-text-contract: contract green
Proof: walk - open `src/agent/components/chat-reference-text/chat-reference-text.component.html` and confirm every class binding reads `theme.*`; `git diff abba34bc -- src/agent/components/chat-reference-text/chat-reference-text.component.scss` shows only the `:host` rule left

**C7** - `chat-reference-text/theme.ts` carries `@module`, `@interface IChatReferenceTextTheme` with `@property` lines, `@const`, `@type` and `@memberOf module:` JSDoc, and the `chips` map is keyed by `ReferenceTokenKind` (AC 7)
Proof: run contract | check-chat-structured-object-reference-text-contract: contract green
Proof: run lib-types | exit 0, no diagnostics printed
Proof: walk - open `src/agent/components/chat-reference-text/theme.ts` and compare its doc blocks with `src/agent/components/chat-code-block/theme.ts`

**C8** - The new reference-text spec proves the parser (text runs, file, folder and skill chips, word-boundary rules, trailing punctuation, empty text, `hasReferenceTokens`, `referenceBasename`), the rendering (one chip per reference with `data-reference-kind`, `title`/`aria-label` raw spelling, kind icon, plain run, empty text), the `elementClass` join, the dark palette and `enableDarkMode: false`, the `IDecafComponent` signal members, and an `expectSlotRendered` walk over the four slots and the three `chips` keys (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-reference-text/chat-reference-text.component.spec.ts
Proof: run contract | check-chat-structured-object-reference-text-contract: contract green, every slot and chips key named by the spec

**C9** - The new reference-text README carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section names the scoped Vitest include for its component spec (AC 9)
Proof: run contract | check-chat-structured-object-reference-text-contract: contract green
Proof: walk - open `src/agent/components/chat-reference-text/README.md` and read each named section and its Testing command

**C10** - The reference-text public surface is unchanged (selector, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `implements IDecafComponent`, `elementClass`, the six inputs, the `tokens` computed and `asReference`), `reference-tokens.ts` is byte-identical, `src/agent/index.ts` exports are unchanged, the story and its story spec stay untouched with their six stories and `Dark mode`, and the `chat-message` consumer keeps binding `[text]` (AC 10)
Proof: run spec-types | exit 0, no diagnostics printed
Proof: walk - `git diff abba34bc -- src/agent/components/chat-reference-text/reference-tokens.ts src/agent/index.ts src/stories/agent/chat-reference-text.stories.ts src/stories/agent/chat-reference-text.stories.spec.ts src/agent/components/chat-message` prints no diff
Proof: run unit-lib | ✓ for-angular-app src/stories/agent/chat-reference-text.stories.spec.ts

### S3 - shared proof and gates

**C11** - The contract gate exits 0 in default and `--contract` modes, the shared roadmap gate exits 0, rows 62 and 93 read `in spec entry-component-contract-port-chat-structured-object-reference-text` in `roadmap.md` and `evidence/inventory.tsv`, rows 61 and 94 stay outside this spec, and this delivery edits neither shared file (AC 11)
Proof: run contract-state | check-chat-structured-object-reference-text-contract: rows 62,93 assigned to this spec
Proof: run contract | check-chat-structured-object-reference-text-contract: rows 62,93 assigned to this spec, contract green
Proof: run roadmap | check-roadmap: 173 rows
Proof: walk - `git diff abba34bc -- workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md workdocs/ai/specs/features/entry-component-contract-port-program/evidence/inventory.tsv` prints no diff from the delivery

**C12** - The scoped unit run passes both component specs and both story specs in one call, lint passes and both TypeScript gates pass (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-structured-object/chat-structured-object.component.spec.ts and src/agent/components/chat-reference-text/chat-reference-text.component.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | exit 0, no diagnostics printed
Proof: run lib-types | exit 0, no diagnostics printed

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| structured-object theme slots (23) | root C4 · header C4 · title C4 · stateLabel C4 · empty C4 · emptyIcon C4 · emptyTitle C4 · emptyMessage C4 · emptyLine C4 · raw C4 · rows C4 · row C4 · key C4 · value C4 · waiting C4 · history C4 · historyTitle C4 · historyList C4 · historyItem C4 · historyButton C4 · historyRun C4 · historySummary C4 · historyTime C4 | - |
| structured-object state keys (5) | ghost C4 · stateLabelGhost C4 · rowsGhost C4 · committed C4 · container C4 | - |
| reference-text theme slots (4) | root C8 · run C8 · chip C8 · label C8 | - |
| reference-text chips keys (3) | file C8 · folder C8 · skill C8 | - |
| contract artifacts (12) | structured `.ts` C5 · `.html` C1 · `.scss` C1 · `theme.ts` C3 · README C5 · spec C4 · reference `.ts` C10 · `.html` C6 · `.scss` C6 · `theme.ts` C7 · README C9 · spec C8 | - |
| structured-object public API (16) | value C5 · partial C5 · streaming C5 · runId C5 · history C5 · rawMode C5 · title C5 · showHistory C5 · emptyVariant C5 · className C5 · uid C5 · locale C5 · refreshing C5 · enableDarkMode C5 · committed C5 · historySelected C5 | - |
| reference-text public API (9) | text C10 · className C10 · uid C10 · locale C10 · refreshing C10 · enableDarkMode C10 · tokens C10 · elementClass C10 · asReference C10 | - |
| structured-object behaviour tests (21) | 21 tests, table-driven over all 21, C4 | - |
| reference-text parser functions (3) | parseReferenceTokens C8 · hasReferenceTokens C8 · referenceBasename C8 | - |
| reference-text render behaviours (5) | file chip C8 · folder chip C8 · skill chip C8 · plain run C8 · empty text C8 | - |
| stories (4) | structured location C5 · structured Dark mode C5 · reference location C10 · reference Dark mode C10 | - |
| README sections (10) | structured What it is C5 · Consumer API C5 · behavior contracts C5 · Gotchas C5 · Testing C5 · reference What it is C9 · Consumer API C9 · behavior contracts C9 · Gotchas C9 · Testing C9 | - |
| i18n keys (8) | structuredObject.title C5 · ghost C5 · committed C5 · fields C5 · waiting C5 · history C5 · historyUntitled C5 · raw C5 | - |
| palette literals (4) | off-palette hex C1 · functional colour C1 · color-mix C1 · `--gx-*` hook C1 | - |
| `:host`-only stylesheets (2) | structured scss C1 · reference scss C6 | - |
| theme JSDoc (2) | structured C3 · reference C7 | - |
| untouched artifacts (5) | reference-tokens.ts C10 · src/agent/index.ts C10 · reference story C10 · reference story spec C10 · chat-message consumer C10 | - |
| shared roadmap state (4) | row 62 assignment C11 · row 93 assignment C11 · row 61 outside C11 · row 94 outside C11 | - |
| gates (7) | unit-lib C12 · lint C12 · spec-types C12 · lib-types C12 · contract-state C11 · contract C11 · roadmap C11 | - |

- Claims naming a slot, a chips key, a constant or a path: C1, C2, C4, C6, C7, C8 — each has a
  contract-gate or unit proof that fails if the name or path is lost

## Swept

- validation: n/a - neither component validates user input; the structured object renders caller values and the reference text renders caller text
- failure modes: n/a - neither component has a fallible path; the structured object's flattening tolerates `null`/`undefined` (C4), the parser tolerates empty text and unsupported syntax as plain runs (C8)
- idempotency: n/a - the change issues no write; both components are pure renderers of their inputs
- authorization: n/a - no route or API call in this change; both components render what the caller passes
- concurrency: n/a - no async path is touched; the structured object's commit effect stays as delivered (C4)
- data lifecycle: existing - the committed-entry prepend, the initial-render skip and the history merge stay covered by the unchanged structured-object tests (C4)
- dependency failure: n/a - no external call; icons and the raw-mode graph viewer are inputs of the render (C4)
- state transitions: C4 - the streaming/ghost, committed, container, raw and empty-line states are entered before asserting their slots; C8 - each chips kind is entered before asserting its slot
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `abba34bc` (branch `newForAngularMigrations`; the tree carries sibling lanes' edits to `roadmap.md`/`evidence/inventory.tsv` and other lanes' untracked spec folders, which this delivery does not touch)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (3 files, 27 tests: 21 structured-object component + 3 + 3 story specs); lint green; both typechecks green; roadmap gate green (173 rows, 8 in spec); the new contract gate is green in default mode after the row 62/93 assignment and red in `--contract` mode before implementation by design (24 errors)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both stories in the Storybook dev server in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
