# Entry component contract port — agent slice: chat skill row + chat message checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`; `npm run check:lib-css`
Run unit-lib: `npm run test:fast -- --include='**/chat-skill-row.component.spec.ts' --include='**/chat-message.component.spec.ts' --include='**/chat-skill-row.stories.spec.ts' --include='**/chat-message.stories.spec.ts' --include='**/agent-chat.component.spec.ts'`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-chat-skill-row-message/check-chat-skill-row-message-contract.mjs`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-chat-skill-row-message/check-chat-skill-row-message-contract.mjs --contract`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lib-css: `npm run check:lib-css`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-chat-skill-row-message/plan.md`

14 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - chat skill row contract

**C1** - `chatSkillRowTheme` carries every former stylesheet rule as palette utilities with `dark:` pairs (borders, surfaces, strong/secondary/muted text, the four `state` accents, `font-mono`, truncation), the component `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no `--gx-*` hook, and the stylesheet keeps only its `:host` box rule (AC 1)
Proof: run contract | check-chat-skill-row-message-contract: contract green
Proof: walk - `git diff c7868d45 -- src/agent/components/chat-skill-row/chat-skill-row.component.scss` shows only the `:host` rule left; open `theme.ts` and match each old rule to a palette utility with a `dark:` pair

**C2** - The theme keeps the 12 slots (`root`, `trigger`, `label`, `separator`, `name`, `nameRunning`, `status`, `chevron`, `error`, `instructions`, `instructionsError`, `body`) and the `state` map with `running`/`ok`/`error`/`stopped`, every slot and key is rendered by a template or class reference, and the template binds every presentation class through `theme` while keeping the `data-state` attributes, the `aria-expanded`/`aria-controls`/disabled trigger contract and every `dcf-chat-skill-row__*` hook (AC 2)
Proof: run contract | check-chat-skill-row-message-contract: contract green, no slot or variant-map finding
Proof: walk - open `src/agent/components/chat-skill-row/chat-skill-row.component.html` and confirm every `class` binding reads `theme.*`, `theme.state[...]` reaches the root and the four `data-state` attributes remain

**C3** - `chat-skill-row/theme.ts` carries `@module`, `@interface IChatSkillRowTheme` with `@property` lines, `@const`, `@type` and `@memberOf module:` JSDoc in the delivered chat-code-block style (AC 3)
Proof: run contract | check-chat-skill-row-message-contract: contract green
Proof: walk - open `src/agent/components/chat-skill-row/theme.ts` and compare its doc blocks with `src/agent/components/chat-code-block/theme.ts`

**C4** - The new skill-row spec proves the view model (`resolveSkillName`, `firstLine`, `resolveSkillInstructions`, `resolveSkillState`, `resolveSkillRowView` with its error-summary and expandable rules), the rendering (title, state text, status icon per state, non-expandable disabled trigger with no chevron/region, expanded region with `contentId`, `role="alert"` error, `toggle` output, `open` initial state, running class, `elementClass` join), the dark palette and `enableDarkMode: false`, the `IDecafComponent` signal members, and an `expectSlotRendered` walk over all 12 slots and all 4 `state` keys (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-skill-row/chat-skill-row.component.spec.ts
Proof: run contract | check-chat-skill-row-message-contract: contract green, every slot and state key named by the spec

**C5** - The skill-row README carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section names the scoped Vitest include for its component spec, the component keeps its selector, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `implements IDecafComponent`, `elementClass`, all 11 inputs, the `toggle` output, the `view`/`expanded`/`running`/`statusIcon` members, `contentId` and `setExpanded`/`onTrigger`, `skill-row.model.ts` is byte-identical, `src/agent/index.ts` exports are unchanged, and the story and its story spec stay untouched with their seven stories and `Dark mode` (AC 5)
Proof: run contract | check-chat-skill-row-message-contract: contract green
Proof: walk - open `src/agent/components/chat-skill-row/README.md` and read each named section and its Testing command; `git diff c7868d45 -- src/agent/components/chat-skill-row/skill-row.model.ts src/agent/index.ts src/stories/agent/chat-skill-row.stories.ts src/stories/agent/chat-skill-row.stories.spec.ts` prints no diff
Proof: run unit-lib | ✓ for-angular-app src/stories/agent/chat-skill-row.stories.spec.ts

### S2 - chat message contract

**C6** - `chatMessageTheme` carries every former stylesheet and template rule as palette utilities with `dark:` pairs (surfaces, borders, text, the `primary` user wash, the `error` surface, the `warning` chips, the `neutral-950`/`neutral-100` code surface, `font-mono`, the `animate-pulse`/`motion-reduce:animate-none` caret), the component `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no `--gx-*` hook, and the stylesheet keeps only its `:host` box rule (AC 6, AC 11)
Proof: run contract | check-chat-skill-row-message-contract: contract green
Proof: walk - `git diff c7868d45 -- src/agent/components/chat-message/chat-message.component.scss` shows only the `:host` rule left; open `theme.ts` and confirm the `warning` chip classes replace `amber-*`, `bg-neutral-950 text-neutral-100` replaces `#0f172a`/`#e2e8f0` and the caret carries the pulse utilities

**C7** - The theme keeps the 27 slots and the three maps - `state` (6 keys), `bodyState` (4), `toolState` (3) - every slot and key is rendered by a template or class reference, and the template binds every presentation class through `theme` while keeping `data-role`, `aria-busy`, the projections, the part switch, the GenUI seam and the consumer class hooks (AC 7)
Proof: run contract | check-chat-skill-row-message-contract: contract green, no slot or variant-map finding
Proof: walk - open `src/agent/components/chat-message/chat-message.component.html` and confirm every `class` binding reads `theme.*`, the `theme.state`/`theme.bodyState`/`theme.toolState` reads reach the article, body and tool-status elements, and `.dcf-chat-message__text`, `.dcf-chat-message__action-chip` and `.dcf-chat-message__attachment` survive

**C8** - `chat-message/theme.ts` carries `@module`, `@interface IChatMessageTheme` with `@property` lines for every slot and map, `@const`, `@type` and `@memberOf module:` JSDoc, and the three maps are typed so a new role, body state or tool status fails the compile (AC 8)
Proof: run contract | check-chat-skill-row-message-contract: contract green
Proof: run lib-types | exit 0, no diagnostics printed
Proof: walk - open `src/agent/components/chat-message/theme.ts` and compare its doc blocks with `src/agent/components/chat-code-block/theme.ts`

**C9** - The message spec keeps its 25 tests unweakened and replaces the partial walk with an `expectSlotRendered` walk over all 27 slots and every key of `state` (6), `bodyState` (4) and `toolState` (3), each in a state that renders it (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-message/chat-message.component.spec.ts
Proof: run contract | check-chat-skill-row-message-contract: contract green, every slot and map key named by the spec

**C10** - The message README carries What it is, Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section names the scoped Vitest include for its component spec, the component keeps its selector, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `implements IDecafComponent`, `elementClass`, all 17 inputs, the three computed values and the twelve helper methods, the story and its story spec stay untouched with their ten stories and `Dark mode`, and `agent-chat.component.spec.ts` stays green against the kept class hooks (AC 10)
Proof: run contract | check-chat-skill-row-message-contract: contract green
Proof: walk - open `src/agent/components/chat-message/README.md` and read each named section and its Testing command; `git diff c7868d45 -- src/stories/agent/chat-message.stories.ts src/stories/agent/chat-message.stories.spec.ts src/agent/index.ts` prints no diff
Proof: run unit-lib | ✓ for-angular-app src/agent/components/agent-chat/agent-chat.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/agent/chat-message.stories.spec.ts

**C11** - WHEN the theme strings introduce a utility missing from the shipped sheet THEN `src/assets/core.css` is regenerated with `npm run build:lib-css` and `npm run check:lib-css` exits 0 at the reviewed HEAD (AC 11)
Proof: run lib-css | ok   src/assets/core.css
Proof: walk - the diff of `src/assets/core.css` carries the new utilities and no unrelated churn beyond the two themes' classes

### S3 - shared proof and gates

**C12** - The contract gate exits 0 in default and `--contract` modes, the shared roadmap gate exits 0, rows 94 and 105 read `in spec entry-component-contract-port-chat-skill-row-message` in `roadmap.md` and `evidence/inventory.tsv`, rows 93 and 106 stay outside this spec, and this delivery edits neither shared file (AC 12)
Proof: run contract-state | check-chat-skill-row-message-contract: rows 94,105 assigned to this spec
Proof: run contract | check-chat-skill-row-message-contract: rows 94,105 assigned to this spec, contract green
Proof: run roadmap | check-roadmap: 173 rows
Proof: walk - `git diff c7868d45 -- workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md workdocs/ai/specs/features/entry-component-contract-port-program/evidence/inventory.tsv` prints no diff from the delivery

**C13** - The scoped unit run passes the skill-row spec, the message spec, both story specs and the agent-chat consumer spec in one call, lint passes, both TypeScript gates pass and `check:lib-css` passes (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-skill-row/chat-skill-row.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/agent/components/chat-message/chat-message.component.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | exit 0, no diagnostics printed
Proof: run lib-types | exit 0, no diagnostics printed
Proof: run lib-css | All committed generated CSS matches its sources.

**C14** - Both i18n catalogs keep the `component.agent.message.*` keys (role user/assistant/system/error, streaming, toolDetails, actions, tool.status.failed) and the skill row keeps its `agent.chat.skill.*` keys and fallback strings, with no catalog key added, renamed or removed (AC 14)
Proof: run contract | check-chat-skill-row-message-contract: contract green
Proof: walk - `git diff c7868d45 -- src/lib/i18n/data/en.json src/lib/i18n/data/pt.json` prints no diff; open `src/agent/components/chat-skill-row/chat-skill-row.component.html` and confirm the `agent.chat.skill.*` keys and English fallbacks are unchanged

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| skill-row theme slots (12) | root C4 · trigger C4 · label C4 · separator C4 · name C4 · nameRunning C4 · status C4 · chevron C4 · error C4 · instructions C4 · instructionsError C4 · body C4 | - |
| skill-row state keys (4) | running C4 · ok C4 · error C4 · stopped C4 | - |
| message theme slots (27) | root C9 · avatar C9 · body C9 · meta C9 · role C9 · time C9 · streaming C9 · content C9 · text C9 · textStreaming C9 · caret C9 · part C9 · toolHeader C9 · toolName C9 · toolStatus C9 · toolError C9 · toolDetails C9 · toolSummary C9 · toolJson C9 · attachment C9 · attachmentMeta C9 · attachments C9 · actions C9 · actionChip C9 · rolePending C9 · metaUser C9 · listsUser C9 | - |
| message state keys (6) | user C9 · assistant C9 · system C9 · error C9 · pending C9 · active C9 | - |
| message bodyState keys (4) | user C9 · system C9 · error C9 · pending C9 | - |
| message toolState keys (3) | succeeded C9 · failed C9 · running C9 | - |
| skill-row view model functions (5) | resolveSkillRowView C4 · resolveSkillName C4 · resolveSkillInstructions C4 · resolveSkillState C4 · firstLine C4 | - |
| skill-row public API (19) | className C5 · uid C5 · locale C5 · refreshing C5 · enableDarkMode C5 · name C5 · status C5 · toolInput C5 · toolOutput C5 · error C5 · open C5 · toggle C5 · view C5 · expanded C5 · running C5 · statusIcon C5 · contentId C5 · setExpanded C5 · onTrigger C5 | - |
| message public API (32) | role C10 · content C10 · createdAt C10 · attachments C10 · parts C10 · actions C10 · streaming C10 · pending C10 · avatar C10 · avatarIcon C10 · roleLabel C10 · sessionId C10 · className C10 · uid C10 · locale C10 · refreshing C10 · enableDarkMode C10 · hasParts C10 · showsAttachmentList C10 · avatarName C10 · asText C10 · hasGenui C10 · asAttachment C10 · asTool C10 · asReasoning C10 · asCode C10 · hasReferences C10 · isSkill C10 · genuiContext C10 · presentationSpec C10 · trackPart C10 · stringify C10 | - |
| consumer class hooks (3) | `dcf-chat-message__text` C10 · `dcf-chat-message__action-chip` C10 · `dcf-chat-message__attachment` C10 | - |
| contract artifacts (14) | skill `.ts` C5 · `.html` C2 · `.scss` C1 · `theme.ts` C3 · `README` C5 · `spec` C4 · story C5 · message `.ts` C10 · `.html` C7 · `.scss` C6 · `theme.ts` C8 · `README` C10 · `spec` C9 · story C10 | - |
| untouched artifacts (6) | skill-row.model.ts C5 · src/agent/index.ts C5 · skill-row story C5 · skill-row story spec C5 · message story C10 · message story spec C10 | - |
| shared roadmap state (4) | row 94 assignment C12 · row 105 assignment C12 · row 93 outside C12 · row 106 outside C12 | - |
| i18n keys (8) | message.actions C14 · message.streaming C14 · message.toolDetails C14 · message.role.user C14 · message.role.assistant C14 · message.role.system C14 · message.role.error C14 · message.tool.status.failed C14 | - |
| gates (8) | unit-lib C13 · lint C13 · spec-types C13 · lib-types C13 · lib-css C11, C13 · contract-state C12 · contract C12 · roadmap C12 | - |

- Claims naming a slot, a map key, a public member or a path: C1, C2, C4, C6, C7, C9, C13 -
  each has a contract-gate or unit proof that fails if the name or path is lost.

## Swept

- validation: n/a - neither component validates user input; the message renders caller parts and the skill row renders caller tool slices
- failure modes: n/a - neither component has a fallible path; the skill row's error summary renders a caller error (C4), the message's tool error renders `role="alert"` (C9)
- idempotency: n/a - the change issues no write; both components are pure renderers of their inputs
- authorization: n/a - no route or API call in this change; both components render what the caller passes
- concurrency: n/a - no async path is touched; both dark-mode effects stay as delivered (C4, C9)
- data lifecycle: n/a - no stored data, no TTL and no backfill in this change
- dependency failure: n/a - no external call; icons, GenUI and reference rendering stay inputs of the render (C9)
- state transitions: C4 - the running/ok/error states and the expandable/expanded transitions are entered before asserting their slots; C9 - each `state`/`bodyState`/`toolState` key is entered before asserting its slot
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `c7868d45` (branch `spec/wave5`; the tree carries the orchestrator's edits to `roadmap.md` and `evidence/inventory.tsv`, which assign rows 94/105, plus sibling lanes' untracked spec folders, which this delivery does not touch)
- **Settled mid-build:** none - the owner directive was to run to completion without questions and without `BUG-*.md`/`TICKET-*.md` (peer-dependency exception only)
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer run 2026-12-17 in the session worktree `.claude/worktrees/wave6`, branch `spec/wave6` (`0aa6601` pin, `09433ff` S1, `569488b` S2); reviewer not yet dispatched
- **Boundary:** baselines at the planning tree: scoped lib run green (4 files, 74 tests: 3 skill-row story + 3 message story + 25 message component + 43 agent-chat); lint green; both typechecks green; `check:lib-css` green; roadmap gate green (173 rows, 8 in spec); the new contract gate green in default mode after the row 94/105 assignment and red in `--contract` mode before implementation by design (58 errors)
- **Abandoned:** none
- **Walked:** not walked - POLICY 2026-12-16 forbids before/after screenshots and no dev server was started by this delivery

## Status

All 14 checks are complete at the implementation head (`569488b` plus the collision fix commit
and the spec-folder commit).

- S1: C1, C2, C3, C4, C5 green (contract `--contract` mode reports zero contract findings; the
  skill-row spec passes 17 tests; the README sections and the untouched `skill-row.model.ts`,
  `src/agent/index.ts` and story/story spec re-checked).
- S2: C6, C7, C8, C9, C10, C11 green (contract findings zero; message spec passes 28 tests; the
  scoped run passes 94 tests across the 5 files; `check:lib-css` green with the regenerated
  `src/assets/core.css`; the i18n catalogs and `src/agent/index.ts` print no diff).
- S3: C12 green except the shared-state half: this worktree's `roadmap.md`/`evidence/inventory.tsv`
  read `pending` for rows 94/105 because the orchestrator's assignment is uncommitted in the main
  checkout and never entered branch `spec/wave6`; the gate's default mode run against the main
  checkout prints `rows 94,105 assigned to this spec` (exit 0). The delivery edits neither shared
  file (`git diff c7868d45 --` both prints no diff). C13, C14 green (scoped run, lint, both
  typechecks, `check:lib-css`, i18n walk).
- Gate outputs and the deviation record: `REPORT.md` `## Implementation (implementer)`.

