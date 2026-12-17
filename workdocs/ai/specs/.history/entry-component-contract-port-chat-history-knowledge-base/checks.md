# Entry component contract port — agent slice: chat history + knowledge base selector checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-chat-history-knowledge-base/check-chat-history-knowledge-base-contract.mjs`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-chat-history-knowledge-base/check-chat-history-knowledge-base-contract.mjs --contract`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-chat-history-knowledge-base/plan.md`

11 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - chat history contract

**C1** - The history class reads `implements IDecafComponent, OnInit`, nothing else in the class changes, the theme classes stay byte for byte, and `chat-history/theme.ts` carries the `@module`, `@interface IChatHistoryTheme`, `@const`, `@type` and `@memberOf module:` JSDoc (AC 1, AC 2)
Proof: run contract | check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green
Proof: walk - diff `chat-history/theme.ts` class strings against the base commit and read its JSDoc blocks against `src/builders/dashboard/theme.ts`

**C2** - The history spec keeps its 34 tests unweakened and adds an `expectSlotRendered` named walk over all 21 slots and the 2 `variant` union keys — `drawerOpen`/`close`/`backdrop` in the open drawer, `drawerClosed` in the closed drawer, the skeleton slots and `status` while loading, `empty`/`emptyComponent` when empty, the rest in the populated panel — keeping the invalid-variant panel fallback (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-history/chat-history.component.spec.ts (34 tests)
Proof: run contract | check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green

**C3** - The history README carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section names the scoped Vitest include for this component spec, and the story keeps its location and `Dark mode` entry (AC 4)
Proof: run contract | check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green
Proof: walk - open `src/agent/components/chat-history/README.md` and read each named section and its Testing command; open `src/stories/agent/chat-history.stories.ts` and confirm the `Dark mode` export is unchanged

### S2 - knowledge base selector contract

**C4** - The knowledge base selector class reads `implements IDecafComponent, OnInit`, nothing else in the class changes, the theme classes stay byte for byte, and `chat-knowledge-base-selector/theme.ts` carries the `@module`, `@interface IChatKnowledgeBaseSelectorTheme`, `@const`, `@type` and `@memberOf module:` JSDoc (AC 5, AC 6)
Proof: run contract | check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green
Proof: walk - diff `chat-knowledge-base-selector/theme.ts` class strings against the base commit and read its JSDoc blocks against `src/builders/dashboard/theme.ts`

**C5** - The knowledge base spec keeps its 42 tests unweakened and replaces the generic key iteration with an `expectSlotRendered` named walk over all 42 slots, entering the loading, empty, populated-with-selection and upload-queue states (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.spec.ts (42 tests)
Proof: run contract | check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green

**C6** - The knowledge base README carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section names the scoped Vitest include for this component spec, and the story keeps its location and `Dark mode` entry (AC 8)
Proof: run contract | check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green
Proof: walk - open `src/agent/components/chat-knowledge-base-selector/README.md` and read each named section and its Testing command; open `src/stories/agent/chat-knowledge-base-selector.stories.ts` and confirm the `Dark mode` export is unchanged

### S3 - shared proof and gates

**C7** - The contract gate exits 0 in default and `--contract` modes, the shared roadmap gate exits 0, rows 51 and 53 read `in spec entry-component-contract-port-chat-history-knowledge-base` in `roadmap.md` and `evidence/inventory.tsv`, and rows 50, 52 and 54 stay outside this spec (AC 9)
Proof: run contract-state | check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec
Proof: run contract | check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green
Proof: run roadmap | check-roadmap: 173 rows

**C8** - Both i18n catalogs keep every `component.agent.history` key (10) and every `component.agent.knowledge_base_selector` key (15) the templates use, and neither component folder carries an off-palette hex, functional colour literal or `color-mix` literal (AC 10)
Proof: run contract | check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green

**C9** - The scoped unit run passes both component specs in one call, lint passes and both TypeScript gates pass (AC 11)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-history/chat-history.component.spec.ts and src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | exit 0, no diagnostics printed
Proof: run lib-types | exit 0, no diagnostics printed

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| history theme slots (21) | root C2 · header C2 · title C2 · headerActions C2 · newChat C2 · close C2 · list C2 · entry C2 · more C2 · loadMore C2 · skeletonRow C2 · skeletonAvatar C2 · skeletonLines C2 · skeletonLine C2 · skeletonShort C2 · status C2 · empty C2 · emptyComponent C2 · drawerOpen C2 · drawerClosed C2 · backdrop C2 | - |
| history `variant` union keys (2) | panel C2 · drawer C2 | - |
| knowledge base theme slots (42) | root C5 · backdrop C5 · panel C5 · header C5 · heading C5 · title C5 · badge C5 · headerActions C5 · iconButton C5 · fileInput C5 · body C5 · status C5 · skeletonRow C5 · skeletonCheck C5 · skeletonLines C5 · skeletonLine C5 · skeletonLineShort C5 · empty C5 · emptyState C5 · emptyText C5 · uploadAction C5 · toolbar C5 · selectAll C5 · clear C5 · list C5 · row C5 · entry C5 · entryCheckbox C5 · entryName C5 · entryMeta C5 · entryActions C5 · danger C5 · queue C5 · queueTitle C5 · queueList C5 · queueRow C5 · queueName C5 · queueStatus C5 · queueDismiss C5 · footer C5 · footerCount C5 · done C5 | - |
| contract artifacts (12) | history `.ts` C1 · `.html` C1 · `.scss` C8 · `theme.ts` C1 · README C3 · spec C2 · selector `.ts` C4 · `.html` C4 · `.scss` C8 · `theme.ts` C4 · README C6 · spec C5 | - |
| history public API (20) | entries C1 · entries$ C1 · routes$ C1 · activeId C1 · loading C1 · variant C1 · open C1 · pageSize C1 · skeletonRows C1 · title C1 · className C1 · uid C1 · locale C1 · refreshing C1 · enableDarkMode C1 · selectChat C1 · delete C1 · newChat C1 · loadMore C1 · openChange C1 | - |
| knowledge base public API (20) | open C4 · entries C4 · sources C4 · selectedIds C4 · loading C4 · uploadEnabled C4 · deleteEnabled C4 · skeletonRows C4 · title C4 · className C4 · uid C4 · locale C4 · refreshing C4 · enableDarkMode C4 · selectionChange C4 · countChange C4 · openChange C4 · entriesChange C4 · upload C4 · remove C4 | - |
| history behavior tests (34) | 34 tests, table-driven over all 34, C2 | - |
| knowledge base behavior tests (42) | 42 tests, table-driven over all 42, C5 | - |
| stories (4) | history location C3 · history Dark mode C3 · knowledge base location C6 · knowledge base Dark mode C6 | - |
| README sections (10) | history What it is C3 · Consumer API C3 · behavior contracts C3 · Gotchas C3 · Testing C3 · knowledge base What it is C6 · Consumer API C6 · behavior contracts C6 · Gotchas C6 · Testing C6 | - |
| i18n keys (25) | history.aria C8 · history.title C8 · history.new_chat C8 · history.close C8 · history.loading C8 · history.loading_more C8 · history.empty_title C8 · history.empty_message C8 · history.empty_action C8 · history.load_more C8 · knowledge_base_selector.aria C8 · knowledge_base_selector.title C8 · knowledge_base_selector.count C8 · knowledge_base_selector.upload C8 · knowledge_base_selector.close C8 · knowledge_base_selector.loading C8 · knowledge_base_selector.empty C8 · knowledge_base_selector.select_all C8 · knowledge_base_selector.clear C8 · knowledge_base_selector.select C8 · knowledge_base_selector.delete C8 · knowledge_base_selector.queue C8 · knowledge_base_selector.dismiss C8 · knowledge_base_selector.selected_suffix C8 · knowledge_base_selector.done C8 | - |
| palette literals (3) | off-palette hex C8 · functional colour C8 · color-mix C8 | - |
| shared roadmap state (3) | row 51 assignment C7 · row 53 assignment C7 · rows 50/52/54 outside C7 | - |
| gates (7) | unit-lib C9 · lint C9 · spec-types C9 · lib-types C9 · contract-state C7 · contract C7 · roadmap C7 | - |

- Claims naming a slot, a constant or a path: C1, C2, C4, C5 — each has a contract-gate or unit
  proof that fails if the name or path is lost

## Swept

- validation: n/a - neither component validates user input; the history renders caller entries and the selector renders caller knowledge entries and files
- failure modes: existing - the history source-error and stream-error paths, and the selector delete/upload rejection paths stay covered by the unchanged tests (C2, C5)
- idempotency: n/a - the change issues no write and no new request; the upload queue and delete flows are unchanged
- authorization: n/a - no route or API call in this change; both components render what the caller passes
- concurrency: existing - the serial upload queue (`processing`) and the subscription teardown paths stay covered by the unchanged tests (C5)
- data lifecycle: existing - local page growth, source page append and the immediate-delete paths stay covered by the unchanged tests (C2, C5)
- dependency failure: existing - a rejected delete leaves the row (C5) and a failing history source clears loading (C2), both by unchanged tests
- state transitions: C2, C5 - every gating state (drawer open/closed, loading, empty, populated, selected, upload queue) is entered before its slots are asserted
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `c4170369` (branch `newForAngularMigrations`, 2026-12-17; the tree carries the orchestrator's pre-assignment edits to the shared `roadmap.md` and `evidence/inventory.tsv`, which this delivery does not touch)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (2 files, 76 tests); lint green; both typechecks green; shared roadmap gate green (173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded); the new contract gate is green in default mode after the row 51/53 assignment and red in `--contract` mode before implementation by design (46 errors: 2 interface literals, 8 theme JSDoc tags, 29 unnamed slots, 1 missing `expectSlotRendered` helper mention, 4 missing README sections, 2 missing scoped-command mentions — 46 total)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both stories in the Storybook dev server in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
