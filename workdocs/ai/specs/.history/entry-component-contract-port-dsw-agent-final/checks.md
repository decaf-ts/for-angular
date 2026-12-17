# Entry component contract port — agent final lane: DSW shells + agent chat checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/dsw-composer-shell.component.spec.ts' --include='**/dsw-session-header.component.spec.ts' --include='**/dsw-settings-drawer.component.spec.ts' --include='**/agent-chat.component.spec.ts' --include='**/dsw-composer-shell.stories.spec.ts' --include='**/dsw-session-header.stories.spec.ts' --include='**/dsw-settings-drawer.stories.spec.ts' --include='**/agent-chat.stories.spec.ts' --include='**/agent-chat-fake.stories.spec.ts'`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-dsw-agent-final/check-dsw-agent-final-contract.mjs`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-dsw-agent-final/check-dsw-agent-final-contract.mjs --contract`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-dsw-agent-final/plan.md`

17 checks in 5 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - DSW composer shell contract

**C1** - `src/agent/components/dsw-composer-shell/README.md` carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections; Consumer API names the 6 `IDecafComponent` members (`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), the 12 inputs (`value`, `running`, `disabled`, `placeholder`, `minRows`, `maxRows`, `notice`, `noticeKey`, `showPermissions`, `permissionsActive`, `permissionsLabelKey`, `permissionsLabelFallback`), the 5 outputs (`send`, `stop`, `valueChange`, `slashQuery`, `permissionsOpen`), the 10 computed members (`accessory`, `dock`, `tools`, `footer`, `hasAccessory`, `hasDock`, `hasTools`, `hasFooter`, `hasNotice`, `showsToolsRow`) and the four marker slots with the required `DswComposerSlotDirective` import; Gotchas states the host-supplied `--dsw-*`/`--ds-*` token contract and the card's local `--gx-*` remap; Testing names the scoped Vitest include (AC 1)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - open `src/agent/components/dsw-composer-shell/README.md` and read each named section, every member named in Consumer API and the Testing command

**C2** - The composer shell spec imports `dswComposerShellTheme` from `./theme` and proves, through the rendered DOM, the `root` slot class, the `elementClass` join with the caller `className`, and the dark palette class following `NgxMediaService` while `enableDarkMode: false` ignores it; the 11 existing tests stay (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/dsw-composer-shell/dsw-composer-shell.component.spec.ts
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green

**C3** - The composer shell keeps its selector `ngx-decaf-dsw-composer-shell`, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `implements IDecafComponent`, the 15 inputs, the 5 outputs and the four marker slots; `src/stories/agent/dsw-composer-shell.stories.ts` and its story spec stay untouched with their 10 stories and `Dark mode` (AC 3)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - `git diff 89c017af -- src/stories/agent/dsw-composer-shell.stories.ts src/stories/agent/dsw-composer-shell.stories.spec.ts src/agent/components/dsw-composer-shell/dsw-composer-slot.directive.ts src/agent/index.ts` prints no diff
Proof: run unit-lib | ✓ for-angular-app src/stories/agent/dsw-composer-shell.stories.spec.ts

### S2 - DSW session header contract

**C4** - `src/agent/components/dsw-session-header/README.md` carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections; Consumer API names the 6 `IDecafComponent` members, the 9 inputs (`title`, `titleKey`, `titleFallback`, `subtitle`, `status`, `showStatus`, `showMenu`, `menuLabelKey`, `menuLabelFallback`) with the `DswSessionStatus` union, the `menu` output, the `statusLabelKey`/`statusLabelFallback` computed members and the two projection markers; Gotchas states the key+fallback status resolution and the host-supplied `--dsw-*` tokens; Testing names the scoped Vitest include (AC 4)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - open `src/agent/components/dsw-session-header/README.md` and read each named section, every member named in Consumer API and the Testing command

**C5** - The session header spec imports `dswSessionHeaderTheme` from `./theme` and proves, through the rendered DOM, the `root` slot class, the `elementClass` join with the caller `className`, and the dark palette class following `NgxMediaService` while `enableDarkMode: false` ignores it; the existing tests stay (AC 5)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/dsw-session-header/dsw-session-header.component.spec.ts
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green

**C6** - The session header keeps its selector `ngx-decaf-dsw-session-header`, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `implements IDecafComponent`, the 9 inputs, the `menu` output and the two projection markers; `src/stories/agent/dsw-session-header.stories.ts` and its story spec stay untouched with their 9 stories and `Dark mode` (AC 6)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - `git diff 89c017af -- src/stories/agent/dsw-session-header.stories.ts src/stories/agent/dsw-session-header.stories.spec.ts src/agent/index.ts` prints no diff
Proof: run unit-lib | ✓ for-angular-app src/stories/agent/dsw-session-header.stories.spec.ts

### S3 - DSW settings drawer contract

**C7** - `src/agent/components/dsw-settings-drawer/README.md` carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections; Consumer API names the 6 `IDecafComponent` members, the 9 inputs (`open`, `models`, `variant`, `titleKey`, `titleFallback`, `emptyKey`, `emptyFallback`, `closeLabelKey`, `closeLabelFallback`) with the `DswSettingsModel` union, the `openChange`/`dismiss` outputs, the `closeDrawer`/`onDocumentKeydown` methods, the `renderables`/`hasModels` computed members and the body projection; Gotchas states the `open`-gated document keydown, the model-class instantiation fallback and the host-supplied `--dsw-*` tokens; Testing names the scoped Vitest include (AC 7)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - open `src/agent/components/dsw-settings-drawer/README.md` and read each named section, every member named in Consumer API and the Testing command

**C8** - The settings drawer spec imports `dswSettingsDrawerTheme` from `./theme` and proves, through the rendered DOM in the open state, the `root` slot class on the `aside` dialog, the `elementClass` join with the caller `className`, the panel variant class, and the dark palette class following `NgxMediaService` while `enableDarkMode: false` ignores it; the 9 existing tests stay (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.spec.ts
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green

**C9** - The settings drawer keeps its selector `ngx-decaf-dsw-settings-drawer`, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `implements IDecafComponent`, the 9 inputs, the two outputs and the `role="dialog"`/`aria-modal`/focus-on-open contract; `src/stories/agent/dsw-settings-drawer.stories.ts` and its story spec stay untouched with their 8 stories and `Dark mode` (AC 9)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - `git diff 89c017af -- src/stories/agent/dsw-settings-drawer.stories.ts src/stories/agent/dsw-settings-drawer.stories.spec.ts src/agent/index.ts` prints no diff
Proof: run unit-lib | ✓ for-angular-app src/stories/agent/dsw-settings-drawer.stories.spec.ts

### S4 - agent chat contract

**C10** - `DcfAgentChatComponent` declares `implements IDecafComponent, OnInit`, so the mechanical contract literal `implements IDecafComponent` matches, with every member unchanged (AC 10)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: run lib-types | exit 0, no diagnostics printed

**C11** - `src/agent/components/agent-chat/theme.ts` carries `@module agent/components/agent-chat/theme`, an `@interface IAgentChatTheme` doc block with all 17 properties and an `@const agentChatTheme` / `@type {IAgentChatTheme}` / `@memberOf module:agent/components/agent-chat/theme` doc block, in the delivered chat-code-block style, with every class string unchanged (AC 11)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - open `src/agent/components/agent-chat/theme.ts` and compare its doc blocks with `src/agent/components/chat-code-block/theme.ts`; `git diff 89c017af -- src/agent/components/agent-chat/theme.ts` shows only comment lines added

**C12** - `src/agent/components/agent-chat/README.md` carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections, keeps the existing Usage/API content, names the delivered public members (the 5 base inputs and `elementClass`, the 14 surface inputs, the 3 outputs, `AgentChatService` and the two source tokens), states the transport/state ownership and the metadata-only attachments and the `uid` empty-string default, and names the scoped Vitest include (AC 12)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - open `src/agent/components/agent-chat/README.md` and read each named section, every member named in Consumer API, the Gotchas and the Testing command

**C13** - The `agent-chat` component spec keeps its 43 tests, its `Object.entries(agentChatTheme)` walk over the 17 slots, its `elementClass` join proof and its dark-palette proof unweakened; the two stories and their specs stay untouched (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/agent-chat/agent-chat.component.spec.ts (43 tests)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - `git diff 89c017af -- src/stories/agent/agent-chat.stories.ts src/stories/agent/agent-chat.stories.spec.ts src/stories/agent/agent-chat-fake.stories.ts src/stories/agent/agent-chat-fake.stories.spec.ts src/agent/index.ts` prints no diff
Proof: run unit-lib | ✓ for-angular-app src/stories/agent/agent-chat.stories.spec.ts

### S5 - shared proof and gates

**C14** - The contract gate exits 0 in default and `--contract` modes, the shared roadmap gate exits 0, rows 106, 107, 108 and 133 read `in spec entry-component-contract-port-dsw-agent-final` in `roadmap.md` and `evidence/inventory.tsv`, rows 105 and 109 stay outside this spec, and this delivery edits neither shared file (AC 14)
Proof: run contract-state | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: run roadmap | check-roadmap: 173 rows
Proof: walk - `git diff 89c017af -- workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md workdocs/ai/specs/features/entry-component-contract-port-program/evidence/inventory.tsv` prints no diff from the delivery

**C15** - The scoped unit run passes the three DSW component specs, the `agent-chat` component spec and the five story specs in one call, and lint, both TypeScript gates and the contract gate pass (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/agent-chat/agent-chat.component.spec.ts (43 tests)
Proof: run unit-lib | Test Files 9 passed (9)
Proof: run lint | All files pass linting.
Proof: run spec-types | exit 0, no diagnostics printed
Proof: run lib-types | exit 0, no diagnostics printed

**C16** - The `agent.dsw.*` and `agent.chat.*` keys and inline fallbacks are unchanged, and no i18n catalog key is added, renamed or removed (AC 16)
Proof: walk - `git diff 89c017af -- src/lib/i18n/data/en.json src/lib/i18n/data/pt.json` prints no diff; open each component template and confirm the key+fallback pairs are unchanged
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green

**C17** - The four component folders carry zero off-palette hex, zero functional colour literal and zero `color-mix` literal, every stylesheet keeps its `:host` rule, and the spec folder stores no image (AC 17)
Proof: run contract | check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green
Proof: walk - `git diff 89c017af -- src/agent/components/dsw-composer-shell/dsw-composer-shell.component.scss src/agent/components/dsw-session-header/dsw-session-header.component.scss src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.scss src/agent/components/agent-chat/agent-chat.component.scss` prints no diff

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| roadmap rows (4) | 106 C14 · 107 C14 · 108 C14 · 133 C14 | - |
| shared neighbours (2) | 105 outside C14 · 109 outside C14 | - |
| DSW theme slots (3) | composer `root` C2 · session `root` C5 · settings `root` C8 | - |
| agent-chat theme slots (17) | root C13 · banner C13 · body C13 · history C13 · main C13 · empty C13 · message C13 · userMessage C13 · assistantMessage C13 · errorMessage C13 · systemMessage C13 · messageContent C13 · typing C13 · telemetry C13 · structured C13 · composer C13 · composerSelectors C13 | - |
| composer shell public API (33) | className C1 · uid C1 · locale C1 · refreshing C1 · enableDarkMode C1 · elementClass C1 · value C1 · running C1 · disabled C1 · placeholder C1 · minRows C1 · maxRows C1 · notice C1 · noticeKey C1 · showPermissions C1 · permissionsActive C1 · permissionsLabelKey C1 · permissionsLabelFallback C1 · send C1 · stop C1 · valueChange C1 · slashQuery C1 · permissionsOpen C1 · accessory C1 · dock C1 · tools C1 · footer C1 · hasAccessory C1 · hasDock C1 · hasTools C1 · hasFooter C1 · hasNotice C1 · showsToolsRow C1 | - |
| session header public API (18) | className C4 · uid C4 · locale C4 · refreshing C4 · enableDarkMode C4 · elementClass C4 · title C4 · titleKey C4 · titleFallback C4 · subtitle C4 · status C4 · showStatus C4 · showMenu C4 · menuLabelKey C4 · menuLabelFallback C4 · menu C4 · statusLabelKey C4 · statusLabelFallback C4 | - |
| settings drawer public API (21) | className C7 · uid C7 · locale C7 · refreshing C7 · enableDarkMode C7 · elementClass C7 · open C7 · models C7 · variant C7 · titleKey C7 · titleFallback C7 · emptyKey C7 · emptyFallback C7 · closeLabelKey C7 · closeLabelFallback C7 · openChange C7 · dismiss C7 · closeDrawer C7 · onDocumentKeydown C7 · renderables C7 · hasModels C7 | - |
| agent-chat public API (26) | className C12 · uid C12 · locale C12 · refreshing C12 · enableDarkMode C12 · elementClass C12 · workflow C12 · workflowId C12 · sessionId C12 · headerTitleKey C12 · headerTitleFallback C12 · knowledgeSources C12 · suggestions C12 · slashCommands C12 · models C12 · defaultModelId C12 · visibility C12 · showHistory C12 · showKnowledgeBase C12 · messageActions C12 · download C12 · historySelected C12 · messageAction C12 · service C12 · AGENT_CHAT_HISTORY_SOURCE C12 · AGENT_CHAT_KNOWLEDGE_BASE_SOURCE C12 | - |
| READMEs (4) | composer C1 · session C4 · settings C7 · agent-chat C12 | - |
| stories (5) | composer story C3 · session story C6 · settings story C9 · agent-chat story C13 · agent-chat fake story C13 | - |
| untouched artifacts (3) | `src/agent/index.ts` C3/C6/C9 · `dsw-composer-slot.directive.ts` C3 · i18n catalogs C16 | - |
| gates (7) | unit-lib C15 · lint C15 · spec-types C15 · lib-types C15 · contract-state C14 · contract C14 · roadmap C14 | - |

- Claims naming a slot, a public member or a path: C1, C2, C4, C5, C7, C8, C10, C11, C12, C13 -
  each has a contract-gate or unit proof that fails if the name or path is lost.

## Swept

- validation: n/a - no component validates user input in this change; the drawer's model instantiation already falls back (C7 documents it, C9 keeps the behaviour)
- failure modes: n/a - no fallible path is touched; the drawer's class-instantiation catch stays as delivered
- idempotency: n/a - the change issues no write; the READMEs and JSDoc are static
- authorization: n/a - no route or API call in this change
- concurrency: n/a - no async path is touched; the dark-mode effects stay as delivered (C2, C5, C8, C13)
- data lifecycle: n/a - no stored data in this change
- dependency failure: n/a - no external call; the host supplies the `--dsw-*` tokens (documented in C1/C4/C7)
- state transitions: C8 - the drawer open state is entered before asserting its theme slots; C2/C5/C8/C13 - the dark palette state is toggled before asserting the class
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `89c017af` (branch `spec/wave6`; the main checkout carries the orchestrator's uncommitted edits to `roadmap.md` and `evidence/inventory.tsv`, which assign rows 106/107/108/133, plus sibling lanes' untracked spec folders, which this delivery does not touch)
- **Settled mid-build:** none - the owner directive was to run to completion without questions and without `BUG-*.md`/`TICKET-*.md` (peer-dependency exception only)
- **Dispatched:** planner run 2026-12-17 (this artifact set)
- **Boundary:** baselines at the planning tree: scoped lib run green (9 files, 96 tests: 43 agent-chat + 29 DSW component + 9 DSW story + 15 agent-chat story), lint green, both typechecks green, roadmap gate green (173 rows, 0 pending, 10 in spec), the new contract gate green in default mode after the row assignment and red in `--contract` mode before implementation by design (14 errors: 3 missing READMEs, the agent-chat literal, 4 theme JSDoc tags, 6 README section/command findings); the records are `evidence/baseline-*.log`
- **Abandoned:** none
- **Walked:** not walked - POLICY 2026-12-16 forbids before/after screenshots and no dev server was started by this delivery

## Status

Open - implementation complete (slices 1-5, contract gate green, 9 files / 99 tests); review pending
at the reviewed HEAD.
