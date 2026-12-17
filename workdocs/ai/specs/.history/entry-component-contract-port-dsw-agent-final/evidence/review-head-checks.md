# Review walk — every checks.md proof at the reviewed HEAD (3c74566)

Reviewed HEAD: `3c74566` (`spec/wave7`), base `89c017af`, lane 2 commits `c480da6`, `9a0240b`,
`a631651`, `1d88a35`, `3c74566`. Gate transcript: `review-head-gates.log`.

## S1 — DSW composer shell

**C1 (README walk) — PASS.** `src/agent/components/dsw-composer-shell/README.md` (new) carries
What it is / Consumer API / Behavior contracts / Gotchas / Testing. Consumer API names, verified
against `dsw-composer-shell.component.ts`:

- the six `IDecafComponent` members: `className` (37), `uid` (39), `locale` (41), `refreshing` (43),
  `enableDarkMode` (45), `elementClass` (47);
- the 12 surface inputs with the real defaults: `value` `''`, `running` `false`, `disabled`
  `false`, `placeholder` `null`, `minRows` `1`, `maxRows` `6`, `notice` `''`, `noticeKey` `''`,
  `showPermissions` `false`, `permissionsActive` `false`, `permissionsLabelKey`
  `'agent.dsw.composer.permissions'`, `permissionsLabelFallback` `'Permissions'` (56-69);
- the 5 outputs `send`, `stop`, `valueChange`, `slashQuery`, `permissionsOpen` (71-75);
- the 10 computed members `accessory`, `dock`, `tools`, `footer`, `hasAccessory`, `hasDock`,
  `hasTools`, `hasFooter`, `hasNotice`, `showsToolsRow` (90-103);
- the four markers `dswComposerAccessory`/`DswComposerDock`/`dswComposerTools`/`dswComposerFooter`
  and the `DswComposerSlotDirective` import requirement (`src/agent/index.ts:128`, reachable
  through `src/agent/public-api.ts` → `./index`, alias `@decaf-ts/for-angular/agent`).

Gotchas state the host-supplied `--dsw-*`/`--ds-*` tokens and the card-local `--gx-*` remap;
Testing names `npm run test:fast -- --include='**/dsw-composer-shell.component.spec.ts'`.

**C2 (theme proof) — PASS.** `dsw-composer-shell.component.spec.ts` imports `dswComposerShellTheme`
from `./theme`; the new test (spec tail) queries the `root` slot class in the rendered DOM, asserts
`caller-class` on the same element and `elementClass()` containing the root, then flips the mocked
`NgxMediaService.isDarkModeSignal`, asserts `AngularEngineKeys.DARK_PALETTE_CLASS` on the host, sets
`enableDarkMode=false` and asserts the class is gone. 11 existing tests + 1 = 12 (run output).

**C3 (surface kept, untouched artifacts) — PASS.** Contract gate green; `git diff 89c017af..HEAD`
over the story, its story spec, `dsw-composer-slot.directive.ts` and `src/agent/index.ts` is empty;
story spec runs (3 tests).

## S2 — DSW session header

**C4 — PASS.** New README names the six base members, the 9 inputs with the real defaults
(`title` `''`, `titleKey` `''`, `titleFallback` `'Session'`, `subtitle` `''`, `status` `'idle'`,
`showStatus` `true`, `showMenu` `false`, `menuLabelKey` `'agent.dsw.session.menu'`,
`menuLabelFallback` `'Session actions'` — component 55-63), the `DswSessionStatus` union, the
`menu` output, `statusLabelKey`/`statusLabelFallback` and the two markers. Gotchas state the
key+fallback resolution and the host tokens. Testing command names the scoped include.

**C5 — PASS.** Theme proof: `dswSessionHeaderTheme` imported from `./theme`; rendered `<header>`
carries the `root` slot and the caller `className`; dark palette follows the mocked media signal and
`enableDarkMode=false` removes it. 9 existing tests + 1 = 10 (run output).

**C6 — PASS.** Contract gate green; story, story spec and `src/agent/index.ts` diff empty; story
spec runs (3 tests).

## S3 — DSW settings drawer

**C7 — PASS.** New README names the six base members, the 9 inputs with the real defaults (`open`
`false`, `models` `[]`, `variant` `'drawer'`, `titleKey` `'agent.dsw.settings.title'`,
`titleFallback` `'Settings'`, `emptyKey` `'agent.dsw.settings.empty'`, `emptyFallback`
`'No settings available'`, `closeLabelKey` `'agent.dsw.settings.close'`, `closeLabelFallback`
`'Close settings'` — component 55-63), the `DswSettingsModel` union, the two outputs, the two
methods, `renderables`/`hasModels` and the body projection. Gotchas state the `open`-gated document
keydown (`onDocumentKeydown` returns while closed, component 91), the `{}`-instantiation fallback to
the class name (component 96-104) and the host tokens. Testing command names the scoped include.

**C8 — PASS.** Theme proof in the open state: `dswSettingsDrawerTheme` imported from `./theme`;
the rendered `aside` carries the `root` slot and the caller `className`; the `panel` variant adds
its modifier; dark palette follows the mocked media signal and `enableDarkMode=false` removes it.
9 existing tests + 1 = 10 (run output).

**C9 — PASS.** Contract gate green; story, story spec and `src/agent/index.ts` diff empty; story
spec runs (3 tests). `role="dialog"`/`aria-modal`/focus-on-open present in the unchanged template.

## S4 — agent chat

**C10 — PASS.** `agent-chat.component.ts` diff is exactly `implements OnInit, IDecafComponent` →
`implements IDecafComponent, OnInit`; lib typecheck exit 0; contract gate matches the literal.

**C11 — PASS.** `agent-chat/theme.ts` diff is 41 added comment lines, zero removed lines: module
JSDoc, `@interface IAgentChatTheme` with all 17 `@property` entries, and the `@const agentChatTheme`
/ `@type {IAgentChatTheme}` / `@memberOf module:` block, in the delivered `chat-code-block/theme.ts`
shape. No class string changed (`git diff` shows no changed value line).

**C12 — PASS.** README keeps the Usage/API paragraphs and adds What it is / Consumer API /
Behavior contracts / Gotchas / Testing. Consumer API verified against the component: 5 base inputs
+ `elementClass`, the 14 surface inputs with the real defaults (133-159), the 3 outputs (161-165),
`AgentChatService` (providers, component 117) and the `AGENT_CHAT_HISTORY_SOURCE` /
`AGENT_CHAT_KNOWLEDGE_BASE_SOURCE` tokens. Gotchas state the `''` `uid` default, the service-owned
state over the injected `AGENT_CHAT_TRANSPORT` (`AgentChatService.ts:84`) and the metadata-only
attachments (component 489-491 strips the `file` before the run body). Testing names the scoped
include. One stale test-count sentence was corrected (see note N5).

**C13 — PASS.** `agent-chat.component.spec.ts` has no diff; the run reports 43 tests. The two
stories and their specs and `src/agent/index.ts` diff empty; story specs run (10 + 5 tests).

## S5 — shared proof and gates

**C14 — PASS.** Contract gate exit 0 in both modes; roadmap gate exit 0 with 173 rows, 0 pending,
10 in spec; rows 105/109 stay outside the spec (gate asserts it); the delivery commits do not touch
`roadmap.md` or `evidence/inventory.tsv` (lane commit file lists) — the worktree edits to those
files predate the lane and belong to the orchestrator / sibling lanes.

**C15 — PASS.** One call: 9 files / 99 tests; lint green; both typechecks exit 0 (transcript in
`review-head-gates.log`).

**C16 — PASS.** `src/lib/i18n/data/en.json` and `pt.json` diff empty; the component templates have
no diff, so every `agent.dsw.*`/`agent.chat.*` key+fallback pair is unchanged.

**C17 — PASS.** Contract gate green (off-palette scan over component/html/scss/theme of the four
folders); the four stylesheets diff empty, so every `:host` rule is kept; an independent grep over
the four folders prints no off-palette hex, functional colour or `color-mix`; no image in the spec
folder.

## Baseline comparison (evidence/index.md)

| Baseline (planning tree) | Reviewed HEAD |
| --- | --- |
| 9 files / 96 tests | 9 files / 99 tests (three theme proofs added) |
| `--contract` exit 1, 14 findings | exit 0, zero findings |
| roadmap 173/48/0/78/10/37 | identical |
| tsc spec/lib exit 0; lint green | identical |
| validate_plan / validate_checks 0/0 | identical |

## Notes (non-blocking)

- N1. `plan.md` AC3 and `checks.md` C3 say the composer shell keeps "the 15 inputs"; the component
  declares 17 signal inputs/models (5 base + the 12 surface ones named in C1). The gate, the README
  and the delivered component agree on the real set; the artifact figure is a planner miscount.
- N2. Composer README Behavior-contracts bullet 3 says the accessory/dock/tools/footer regions
  render only when a marker element is projected; the tools row also renders when
  `showPermissions()` is true even without a tools slot (template `showsToolsRow`). Bullet 5 states
  the rule correctly, so the contract is documented; the earlier sentence is imprecise.
- N3. agent-chat README Behavior-contracts bullet 5 ("the public inputs above only set their
  initial values") holds for `visibility` (initialized once at component 257) and for the local
  drawer signals, but `showHistory`/`showKnowledgeBase` gate the rail/drawer live in the template
  (`@if (showHistory() && historyOpen())`, `@if (showKnowledgeBase())`).
- N4. The worktree carries uncommitted pre-lane state (the orchestrator's `roadmap.md` /
  `inventory.tsv` edits and sibling lanes' artifacts). No lane 2 commit contains them.
- N5. The implementer replaced the agent-chat README's stale "28 upstream tests plus eight contract
  proofs" sentence with the delivered 43-test description (documented as deviation 3); accepted as
  a documentation-accuracy correction.
- No `review-head-*` screenshot exists by design: POLICY 2026-12-16 forbids before/after
  screenshots and this spec has no UI change; the checks.md proofs above are the live scenario.
