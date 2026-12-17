# Entry component contract port — agent slice: chat code block + chat conversation checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-chat-code-block-conversation/check-chat-code-block-conversation-contract.mjs`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-chat-code-block-conversation/check-chat-code-block-conversation-contract.mjs --contract`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-chat-code-block-conversation/plan.md`

11 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - chat code block theme contract

**C1** - `chatCodeBlockTheme.tokens` expresses all seven token types with palette utilities only, and the component `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no `--gx-code-*` hook (AC 1)
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green

**C2** - The code block theme declares no `state` record, no template or class references `theme.state`, and every remaining slot is rendered by a template or class reference (AC 2)
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-code-block/chat-code-block.component.spec.ts

**C3** - `chat-code-block/theme.ts` carries `@module`, `@interface IChatCodeBlockTheme`, `@const`, `@type` and `@memberOf module:` JSDoc in the delivered builder-dashboard style (AC 3)
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green
Proof: walk - open `src/agent/components/chat-code-block/theme.ts` and compare its doc blocks with `src/builders/dashboard/theme.ts`

**C4** - The spec keeps its 16 tests unweakened and adds an `expectSlotRendered` walk over all seven top-level slots and all seven token types, reading class strings from `chatCodeBlockTheme`, each token type reached through the rendered DOM by its own code sample (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-code-block/chat-code-block.component.spec.ts
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green

**C5** - The code block README carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections, and its Testing section names the scoped Vitest include for this component spec (AC 5)
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green
Proof: walk - open `src/agent/components/chat-code-block/README.md` and read each named section and its Testing command

**C6** - The code block keeps its selector, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `implements IDecafComponent`, `elementClass`, every input and the `copy` output, the story stays untouched with its `Dark mode` entry, and both i18n catalogs keep the `component.agent.codeBlock` keys (AC 6)
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green
Proof: walk - open `src/stories/agent/chat-code-block.stories.ts` and confirm the `Dark mode` export is unchanged; open `src/lib/i18n/data/en.json:257` and `pt.json` and confirm `component.agent.codeBlock.{label,copy,copied}`

### S2 - chat conversation contract

**C7** - The class reads `implements IDecafComponent, AfterViewChecked`, nothing else in the class changes, the theme classes stay byte for byte, and `chat-conversation/theme.ts` carries the `@module`, `@interface IChatConversationTheme`, `@const`, `@type` and `@memberOf module:` JSDoc (AC 7, AC 8)
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green
Proof: walk - diff `chat-conversation/theme.ts` class strings against the base commit and read its JSDoc blocks against `src/builders/dashboard/theme.ts`

**C8** - The spec keeps its 19 tests unweakened and adds an `expectSlotRendered` named walk over all seven slots — `root`, `transcript`, `empty`, `emptyMessage`, `toolbar`, `download` in the default state and `scroll` after `scrolledUp.set(true)` — replacing the generic `Object.values` walk (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-conversation/chat-conversation.component.spec.ts
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green

**C9** - The conversation README carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section names the scoped Vitest include for this component spec, the story stays untouched with its `Dark mode` entry, and both i18n catalogs keep the `component.agent.conversation` keys (AC 10)
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green
Proof: walk - open `src/agent/components/chat-conversation/README.md` and `src/stories/agent/chat-conversation.stories.ts`, and `src/lib/i18n/data/{en,pt}.json` for `component.agent.conversation`

### S3 - shared proof and gates

**C10** - The contract gate exits 0 in default and `--contract` modes, the shared roadmap gate exits 0, rows 46 and 47 read `in spec entry-component-contract-port-chat-code-block-conversation` in `roadmap.md` and `evidence/inventory.tsv`, and rows 45 and 48 stay outside this spec (AC 11)
Proof: run contract-state | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec
Proof: run contract | check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green
Proof: run roadmap | check-roadmap: 173 rows

**C11** - The scoped unit run passes both component specs in one call, lint passes and both TypeScript gates pass (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-code-block/chat-code-block.component.spec.ts and src/agent/components/chat-conversation/chat-conversation.component.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | exit 0, no diagnostics printed
Proof: run lib-types | exit 0, no diagnostics printed

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| code block theme top-level slots (7) | root C2 · header C2 · title C2 · copy C2 · pre C2 · code C2 · token C2 | - |
| code block token types (7) | plain C4 · comment C4 · string C4 · number C4 · keyword C4 · literal C4 · punctuation C4 | - |
| code block removed state slots (3) | copied C2 · copyable C2 · plain C2 | - |
| conversation theme slots (7) | root C8 · transcript C8 · empty C8 · emptyMessage C8 · scroll C8 · toolbar C8 · download C8 | - |
| contract artifacts (12) | code-block `.ts` C6 · `.html` C1 · `.scss` C1 · `theme.ts` C3 · README C5 · spec C4 · conversation `.ts` C7 · `.html` C1 · `.scss` C1 · `theme.ts` C7 · README C9 · spec C8 | - |
| code block public API (13) | code C6 · language C6 · filename C6 · title C6 · copyable C6 · highlight C6 · showHeader C6 · className C6 · uid C6 · locale C6 · refreshing C6 · enableDarkMode C6 · copy C6 | - |
| conversation public API (16) | messages C7 · running C7 · autoscroll C7 · downloadFilename C7 · downloadTitle C7 · downloadText C7 · downloadEnabled C7 · emptyMessage C7 · showEmptyMessage C7 · scrollThreshold C7 · className C7 · uid C7 · locale C7 · refreshing C7 · enableDarkMode C7 · download C7 | - |
| code block behaviour tests (16) | 16 tests, table-driven over all 16, C4 | - |
| conversation behaviour tests (19) | 19 tests, table-driven over all 19, C8 | - |
| stories (4) | code block location C6 · code block Dark mode C6 · conversation location C9 · conversation Dark mode C9 | - |
| README sections (10) | code block What it is C5 · Consumer API C5 · behavior contracts C5 · Gotchas C5 · Testing C5 · conversation What it is C9 · Consumer API C9 · behavior contracts C9 · Gotchas C9 · Testing C9 | - |
| i18n keys (7) | codeBlock.label C6 · codeBlock.copy C6 · codeBlock.copied C6 · conversation.aria C9 · conversation.empty C9 · conversation.scroll_to_bottom C9 · conversation.download C9 | - |
| palette literals (4) | off-palette hex C1 · functional colour C1 · color-mix C1 · `--gx-code-*` hook C1 | - |
| shared roadmap state (3) | row 46 assignment C10 · row 47 assignment C10 · rows 45/48 outside C10 | - |
| gates (7) | unit-lib C11 · lint C11 · spec-types C11 · lib-types C11 · contract-state C10 · contract C10 · roadmap C10 | - |

- Claims naming a slot, a token type, a constant or a path: C1, C2, C4, C7, C8 — each has a
  contract-gate or unit proof that fails if the name or path is lost

## Swept

- validation: n/a - neither component validates user input; the code block renders caller text and the transcript renders caller messages
- failure modes: existing - the clipboard rejection path (copy still emits) and the missing `URL.createObjectURL` path stay covered by the unchanged tests (C4, C8)
- idempotency: n/a - the change issues no write; the copy and download actions are unchanged
- authorization: n/a - no route or API call in this change; both components render what the caller passes
- concurrency: n/a - no async path is touched; the copy timer and the autoscroll flag stay as delivered
- data lifecycle: existing - the transcript markdown generation, the `downloadText` override and the object-URL revocation stay covered by the unchanged tests (C8)
- dependency failure: existing - clipboard and object-URL absence are tolerated by the unchanged tests (C4, C8)
- state transitions: C4 - the copied state and each token type are entered before asserting; C8 - the empty, scroll and download-toolbar states are entered before asserting their slots
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `dee91418` (branch `spec/entry-component-contract-port-builder-dashboard`, 2026-12-16; the tree carries sibling lanes' `roadmap.md`/`evidence/inventory.tsv` edits, which this delivery does not touch)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (2 files, 35 tests); lint green; both typechecks green; roadmap gate green (173 rows, 8 in spec); the new contract gate is green in default mode after the row 46/47 assignment and red in `--contract` mode before implementation by design (21 errors)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both stories in the Storybook dev server in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
