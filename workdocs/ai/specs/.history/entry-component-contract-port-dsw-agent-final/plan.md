# Entry component contract port — agent final lane: DSW shells + agent chat

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This is the last spec of the shared `entry-component-contract-port` program (0 pending rows
remain after it). It takes the four rows the orchestrator assigned to Lane 2 (the `agent` entry):

- row 106, `DcfDswComposerShellComponent` (`ngx-decaf-dsw-composer-shell`), audited gap `no README`;
- row 107, `DcfDswSessionHeaderComponent` (`ngx-decaf-dsw-session-header`), audited gap `no README`;
- row 108, `DcfDswSettingsDrawerComponent` (`ngx-decaf-dsw-settings-drawer`), audited gap `no README`;
- row 133, `DcfAgentChatComponent` (`ngx-decaf-agent-chat`), audited gap `no IDecafComponent/base`.

What is true today:

- The three DSW layout shells have no folder `README.md`. Their only documentation is one sentence
  in `src/agent/README.md` ("layout shells for the DSW harness; their stylesheets read
  `--dsw-alias-*` tokens supplied by the host application"), which never names their inputs,
  outputs, projection slots or the marker-directive import the composer shell requires. Their
  themes declare only the `root` slot and their component specs never touch the theme, so the
  per-component theme contract (owner decision 2026-09-24: every slot proven through the
  component) has no proof.
- The `agent-chat` composition root already declares `implements OnInit, IDecafComponent` and the
  five base members, but the mechanical contract string `implements IDecafComponent` (the audit's
  substring test, same as every ported row) does not match that ordering, so the audit records the
  row as having no `IDecafComponent/base`. Its `theme.ts` has no JSDoc at all, and its README has
  Usage/API but none of the contract sections (What it is, Consumer API, behavior contracts,
  Gotchas, Testing). Its 43-test component spec and 10+5 story spec already prove the 17 theme
  slots, the `elementClass` join and the dark palette; those proofs are kept unweakened.

The cost is the last four rows of the program reading as undelivered: an agent surface whose
layout shells cannot be consumed from documentation alone (the marker directive, the host-token
requirement and the `ngx-decaf-renderer` model contract are all implicit), a theme contract with no
DOM proof, and one component whose mechanical contract literal and documentation are out of step
with its code. When this ships, all four rows close with their six contract artifacts, every theme
slot is proven through the rendered DOM, the host-token contract of the DSW shells is documented
where a consumer looks, and no component behaviour, selector, input, output, i18n key, story or
rendered class changes.

## Shape

This reuses the contract folder and proof pattern already delivered in this entry by rows
46/47/51/53/62/93/94/105: theme.ts slots with palette utilities, `:host` rules in the stylesheet,
README with the contract sections, the theme-slot DOM walk, and `IDecafComponent`. It does not
duplicate that work: the DSW shells keep their delivered presentation shape — a component
stylesheet on host-supplied `--dsw-*` design tokens (the entry's documented theming API, and the
shape the audit already accepted for the `ported` sibling `dsw-sidebar`) — and this spec adds the
README plus the missing theme proof instead of rewriting their rules into utility strings. The
only rule that changes an outcome is the mechanical contract literal on `agent-chat`; everything
else is documentation or test-only proof, reached by the repository's Vitest suite.

1. `DcfDswComposerShellComponent` (exists) reads its class map from
   `src/agent/components/dsw-composer-shell/theme.ts` (exists, unchanged) and renders through
   `dsw-composer-shell.component.html` (exists), unchanged.
2. `DcfDswSessionHeaderComponent` (exists) and `DcfDswSettingsDrawerComponent` (exists) follow the
   same shape, each with its own folder (exists).
3. `DcfAgentChatComponent` (exists) reads `agentChatTheme` (exists, documented) and renders the
   composed suite through `agent-chat.component.html` (exists); the only code change is the
   `implements` clause order, so the mechanical contract literal matches.
4. out: the four folder READMEs (3 new, 1 completed) document the consumer API, and the four
   component specs prove their theme slots; neither the barrel `src/agent/index.ts` (exists, no
   change) nor the stories (exist, no change) move.

```mermaid
flowchart LR
    A["DcfDswComposerShellComponent exists"] --> AT["theme.ts root slot exists unchanged"]
    AT --> AC["component html and scss on host tokens exists unchanged"]
    AR["README.md new per shell"] --> A
    AS["component spec exists theme proof added"] --> AT
    B["DcfDswSessionHeaderComponent exists"] --> BT["theme.ts root slot exists unchanged"]
    BR["README.md new per shell"] --> B
    BS["component spec exists theme proof added"] --> BT
    C["DcfDswSettingsDrawerComponent exists"] --> CT["theme.ts root slot exists unchanged"]
    CR["README.md new per shell"] --> C
    CS["component spec exists theme proof added"] --> CT
    F["DcfAgentChatComponent exists"] --> G["theme.ts exists JSDoc added"]
    G --> H["agent-chat.component.html exists unchanged"]
    I["agent-chat README exists contract sections added"] --> F
    J["agent-chat.component.spec.ts exists 43 tests kept"] --> G
    K["src/agent/index.ts exists untouched"] --> A
    K --> B
    K --> C
    K --> F
    L["src/stories/agent stories exists untouched"] --> A
    L --> B
    L --> C
    L --> F
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - every public member, input, output, signal, computed value, method, selector and translated key keeps its name, type and default; the twin consumers `src/app/pages/harness/dsw-workspace/dsw-workspace.page.ts` and `src/app/pages/chat/chat.page.ts` are not edited |
| stored data | nothing to migrate - no persisted shape is touched; the READMEs and JSDoc carry prose only |
| readers | the four component specs import `./theme` (unchanged module paths; three gain the import); the `agent-chat` spec keeps its 43 tests; the story specs keep their assertions (they import only the story modules, untouched); `src/agent/index.ts` exports are unchanged |

Data: none - the change moves no data; it documents the components and proves the delivered theme
contract.

## Surface

None - nothing is consumed outside: the four selectors, every input, model and output, the
`DswComposerSlotDirective` marker attributes (`dswComposerAccessory`, `dswComposerDock`,
`dswComposerTools`, `dswComposerFooter`), the `agentChatTrailing` projection, the
`agent.dsw.*`/`agent.chat.*` keys with their inline fallbacks and the `dcf-*` class hooks keep
their names, types and defaults.

## Landing

None - no persisted schema, no new dependency, no public export removed or added; the READMEs are
prose and the `implements` clause order is a compile-time-only change.

## Criteria

### S1: DSW composer shell contract (P1)

The composer shell gains its consumer README and its theme contract proof, without changing
behaviour.

**Acceptance Criteria**

1. The system SHALL add `src/agent/components/dsw-composer-shell/README.md` with What it is,
   Consumer API, behavior contracts, Gotchas and Testing sections; Consumer API SHALL name every
   public member (the `IDecafComponent` members `className`, `uid`, `locale`, `refreshing`,
   `enableDarkMode`, `elementClass`; the inputs `value`, `running`, `disabled`, `placeholder`,
   `minRows`, `maxRows`, `notice`, `noticeKey`, `showPermissions`, `permissionsActive`,
   `permissionsLabelKey`, `permissionsLabelFallback`; the outputs `send`, `stop`, `valueChange`,
   `slashQuery`, `permissionsOpen`; the computed `accessory`, `dock`, `tools`, `footer`,
   `hasAccessory`, `hasDock`, `hasTools`, `hasFooter`, `hasNotice`, `showsToolsRow`; the four
   projection markers and the required `DswComposerSlotDirective` import); Gotchas SHALL state that
   the stylesheet reads host-supplied `--dsw-*`/`--ds-*` tokens (no definitions ship in this
   repository) and that the inner `ngx-decaf-chat-composer` is remapped through the card's local
   `--gx-*` aliases; and Testing SHALL name
   `npm run test:fast -- --include='**/dsw-composer-shell.component.spec.ts'`.
2. The system SHALL extend `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.spec.ts`
   with a theme proof that imports `dswComposerShellTheme` from `./theme` and asserts, through the
   rendered DOM: the `root` slot class on the element, `elementClass` joining the caller
   `className`, and the dark palette class following `NgxMediaService` while `enableDarkMode: false`
   ignores it; the spec SHALL keep its 11 existing tests.
3. The system SHALL keep the component selector `ngx-decaf-dsw-composer-shell`,
   `templateUrl`/`styleUrl`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`,
   `implements IDecafComponent`, the 15 inputs, the 5 outputs and the four marker slots, and the
   story at `src/stories/agent/dsw-composer-shell.stories.ts` and its story spec SHALL stay
   untouched with their 10 stories and the `Dark mode` entry.

### S2: DSW session header contract (P1)

The session header gains its consumer README and its theme contract proof, without changing
behaviour.

**Acceptance Criteria**

4. The system SHALL add `src/agent/components/dsw-session-header/README.md` with What it is,
   Consumer API, behavior contracts, Gotchas and Testing sections; Consumer API SHALL name every
   public member (the `IDecafComponent` members; the inputs `title`, `titleKey`, `titleFallback`,
   `subtitle`, `status` (`DswSessionStatus` = `idle`/`running`/`done`/`error`), `showStatus`,
   `showMenu`, `menuLabelKey`, `menuLabelFallback`; the output `menu`; the computed
   `statusLabelKey`, `statusLabelFallback`; the two projection markers
   `dswSessionHeaderLeading`/`dswSessionHeaderActions`); Gotchas SHALL state that the status
   chip/label resolve through the key+fallback pair and that the stylesheet reads host-supplied
   `--dsw-*` tokens; and Testing SHALL name
   `npm run test:fast -- --include='**/dsw-session-header.component.spec.ts'`.
5. The system SHALL extend `src/agent/components/dsw-session-header/dsw-session-header.component.spec.ts`
   with a theme proof that imports `dswSessionHeaderTheme` from `./theme` and asserts, through the
   rendered DOM: the `root` slot class on the header element, `elementClass` joining the caller
   `className`, and the dark palette class following `NgxMediaService` while `enableDarkMode: false`
   ignores it; the spec SHALL keep its existing tests.
6. The system SHALL keep the component selector `ngx-decaf-dsw-session-header`,
   `templateUrl`/`styleUrl`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`,
   `implements IDecafComponent`, the 9 inputs, the `menu` output and the two projection markers,
   and the story at `src/stories/agent/dsw-session-header.stories.ts` and its story spec SHALL stay
   untouched with their 9 stories and the `Dark mode` entry.

### S3: DSW settings drawer contract (P1)

The settings drawer gains its consumer README and its theme contract proof, without changing
behaviour.

**Acceptance Criteria**

7. The system SHALL add `src/agent/components/dsw-settings-drawer/README.md` with What it is,
   Consumer API, behavior contracts, Gotchas and Testing sections; Consumer API SHALL name every
   public member (the `IDecafComponent` members; the inputs `open`, `models` (`DswSettingsModel` =
   `string | Model | Type<Model>`), `variant` (`drawer`/`panel`), `titleKey`, `titleFallback`,
   `emptyKey`, `emptyFallback`, `closeLabelKey`, `closeLabelFallback`; the outputs `openChange`,
   `dismiss`; the methods `closeDrawer`, `onDocumentKeydown`; the computed `renderables`,
   `hasModels`; the `<ng-content />` body projection); Gotchas SHALL state that the `document`
   keydown listener only acts while `open` is true, that a model class is instantiated with `{}` and
   falls back to the class name when that throws, and that the stylesheet reads host-supplied
   `--dsw-*` tokens; and Testing SHALL name
   `npm run test:fast -- --include='**/dsw-settings-drawer.component.spec.ts'`.
8. The system SHALL extend `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.spec.ts`
   with a theme proof that imports `dswSettingsDrawerTheme` from `./theme` and asserts, through the
   rendered DOM in the open state: the `root` slot class on the `aside` dialog, `elementClass`
   joining the caller `className`, the panel variant class, and the dark palette class following
   `NgxMediaService` while `enableDarkMode: false` ignores it; the spec SHALL keep its 9 existing
   tests.
9. The system SHALL keep the component selector `ngx-decaf-dsw-settings-drawer`,
   `templateUrl`/`styleUrl`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`,
   `implements IDecafComponent`, the 9 inputs, the `openChange`/`dismiss` outputs and the
   `role="dialog"`/`aria-modal`/focus-on-open contract, and the story at
   `src/stories/agent/dsw-settings-drawer.stories.ts` and its story spec SHALL stay untouched with
   their 8 stories and the `Dark mode` entry.

### S4: agent chat contract (P1)

The composition root matches the mechanical component contract literal, documents its theme, and
completes its README, keeping its 43-test spec green and behaviour byte-identical.

**Acceptance Criteria**

10. The system SHALL change the `DcfAgentChatComponent` declaration to
    `implements IDecafComponent, OnInit` so the mechanical contract literal `implements
    IDecafComponent` matches, keeping `OnInit` and every member unchanged.
11. The system SHALL document `src/agent/components/agent-chat/theme.ts` with module JSDoc
    (`@module agent/components/agent-chat/theme`), an `@interface IAgentChatTheme` doc block with
    every one of its 17 properties and an `@const agentChatTheme` / `@type {IAgentChatTheme}` /
    `@memberOf module:agent/components/agent-chat/theme` doc block, in the delivered
    `src/agent/components/chat-code-block/theme.ts` style, without changing any class string.
12. The system SHALL complete `src/agent/components/agent-chat/README.md` with What it is,
    Consumer API, behavior contracts, Gotchas and Testing sections, keeping the existing
    Usage/API content; Consumer API SHALL stay accurate to the delivered members (the 5 base
    inputs `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` and the `elementClass`
    computed; the 14 surface inputs `workflow`, `workflowId`, `sessionId`,
    `headerTitleKey`, `headerTitleFallback`, `knowledgeSources`, `suggestions`, `slashCommands`,
    `models`, `defaultModelId`, `visibility`, `showHistory`, `showKnowledgeBase`, `messageActions`;
    the outputs `download`, `historySelected`, `messageAction`; the injected `AgentChatService` and
    the `AGENT_CHAT_HISTORY_SOURCE`/`AGENT_CHAT_KNOWLEDGE_BASE_SOURCE` tokens); Gotchas SHALL
    state that conversation state lives in `AgentChatService` over the
    injected `AGENT_CHAT_TRANSPORT`, that attachments are metadata only, and that the `uid` input
    defaults to the empty string (`''`) unlike the DSW shells; Testing SHALL name
    `npm run test:fast -- --include='**/agent-chat.component.spec.ts'`.
13. The system SHALL keep the `agent-chat.component.spec.ts` 43 tests and its theme walk over
    `Object.entries(agentChatTheme)` (17 slots), its `elementClass` join proof and its dark-palette
    proof unweakened; the stories at `src/stories/agent/agent-chat.stories.ts` (10 stories) and
    `src/stories/agent/agent-chat-fake.stories.ts` (2 stories) and their specs SHALL stay
    untouched.

### S5: shared proof and gates (P1)

The mechanical contract gate and the shared roadmap gate are green at the reviewed HEAD.

**Acceptance Criteria**

14. The system SHALL leave
    `workdocs/ai/specs/features/entry-component-contract-port-dsw-agent-final/check-dsw-agent-final-contract.mjs`
    exiting 0 in default mode and in `--contract` mode, and
    `workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` exiting 0
    with rows 106, 107, 108 and 133 reading
    `in spec entry-component-contract-port-dsw-agent-final` in both `roadmap.md` and
    `evidence/inventory.tsv`, while rows 105 and 109 stay outside this spec. Neither shared file is
    edited by this delivery: every status and gap change is reported in `REPORT.md` for the
    orchestrator to fold at close.
15. The scoped unit run SHALL pass the three DSW component specs, the `agent-chat` component spec
    and the five story specs in ONE call
    (`npm run test:fast -- --include='**/dsw-composer-shell.component.spec.ts' --include='**/dsw-session-header.component.spec.ts' --include='**/dsw-settings-drawer.component.spec.ts' --include='**/agent-chat.component.spec.ts' --include='**/dsw-composer-shell.stories.spec.ts' --include='**/dsw-session-header.stories.spec.ts' --include='**/dsw-settings-drawer.stories.spec.ts' --include='**/agent-chat.stories.spec.ts' --include='**/agent-chat-fake.stories.spec.ts'`),
    and `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit` and
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass.
16. The system SHALL keep the `agent.dsw.*` and `agent.chat.*` keys resolved through
    `AgentTranslateFallbackPipe` with their inline English fallbacks unchanged, add no key to
    `src/lib/i18n/data/en.json`/`pt.json` and remove none.
17. The system SHALL carry zero off-palette hex, zero functional colour literal and zero
    `color-mix` literal in the four component folders, SHALL keep every stylesheet's `:host` rule,
    and SHALL store no screenshot or image in the spec folder (POLICY 2026-12-16).

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other roadmap row and the `charts`/`primitives`/`storyboard` entries | Other lanes own their entries; Lane 2 owns only rows 106, 107, 108 and 133 |
| Converting the DSW stylesheets into palette utility strings in `theme.ts` | Their `--dsw-*` tokens are the entry's documented host-supplied theming API; `dsw-sidebar` is `ported` in exactly this shape, and a conversion would remove the consumer theming surface and change rendering |
| Adding `ChangeDetectionStrategy.OnPush` anywhere or removing it | POLICY 2026-12-16: an existing `OnPush` is kept, a missing one is not added; all four already declare it |
| Changing `uid` defaults, i18n defaults or any input/output behaviour | The lane closes contract artifacts; a behaviour change would widen blast radius without a recorded gap |
| Renaming or moving any component folder | The artifacts already live together; no program gap names a move |
| Editing the stories or their story specs | No input, output or variant changes, so the storybook skill's trigger does not fire; their contract specs already pass at the baseline |
| Running the full suite, `npm run test:app`, `storybook:build`, `build:lib` or Playwright | No demo-app, story or packaging change; the scoped run, lint and the two typechecks settle this change |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the gate fails if one appears in the spec folder |
| `BUG-*.md` / `TICKET-*.md` artifacts | Owner directive, 2026-12-17: none, the single exception being a dependency that must become a peer dependency (none found) |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Rows 106, 107 and 108 first (the documented gap is identical and they share the token contract), then 133 `agent-chat` last (widest blast radius, 43-test consumer spec) | The orchestrator assigned the four rows to this spec and fixed that order: `agent-chat` consumes nothing from the shells but carries the largest spec surface | y |
| DSW presentation shape | Keep the stylesheet/token-driven presentation; add README and theme proof only | `src/agent/README.md` documents `--dsw-alias-*` as host-supplied; the audit already accepts `dsw-sidebar` (`ported`) in this exact shape; moving rules into `theme.ts` would delete the consumer theming API and change rendered output | n |
| DSW theme JSDoc | Keep the delivered interface/const doc comments; do not add the `@module`/`@interface`/`@const`/`@memberOf` furniture to the three DSW themes | The delivered sibling `dsw-sidebar` is `ported` with the same comment shape, and the three themes hold one slot whose contract the new spec proof covers; `agent-chat` gets the tag furniture because its theme carries 17 slots and no docs at all | n |
| `agent-chat` mechanical literal | Reorder to `implements IDecafComponent, OnInit` | The audit and every port gate test the literal substring; reordering keeps `OnInit` and changes no behaviour, while editing the shared audit is outside this delivery's write scope | y |
| Theme slot proof for `agent-chat` | Keep the delivered dynamic walk (`Object.entries(agentChatTheme)` over all 17 slots in three rendered states) and name the slots in the `checks.md` coverage join | The walk fails when a slot is removed or its classes stop rendering, which is the contract's goal; naming each slot again in a second walk would duplicate an existing proof | y |
| README home | One `README.md` per component folder | The program audit accepts a folder README and every delivered sibling of this entry carries one; the entry README stays a map, not a manual | y |
| Host-token fallbacks | Document the requirement; do not add literal fallbacks to the stylesheets | The tokens are the host's contract; adding literals would introduce off-palette colours and change rendering | n |
| Composer shell local `--gx-*` aliases | Keep and document them; do not touch | They remap graph-editor variables for descendants inside the card; removing them is a behaviour change outside the gap | n |
| Story state | Untouched; `storybook:build` not run | No input, output, variant or story change; the five story specs already pass at the baseline | y |
| i18n catalogs | No catalog change | The DSW and chat strings resolve through `AgentTranslateFallbackPipe` with inline fallbacks (the audit never required catalog entries) | y |
| Generated stylesheet | `check:lib-css` not required | No theme class string changes (JSDoc only), so no new Tailwind utility enters the shipped sheet | y |
| Shared roadmap state | Rows are assigned to this spec by the orchestrator's uncommitted edit in the main checkout; the delivery never edits `roadmap.md` or `evidence/inventory.tsv` | Same boundary as the wave-6 delivery: the assignment is orchestrator-owned, and the gate's default mode is run where the assignment exists | y |
| Demo-app specs | Not required | No app file changes; the two pages import the components but their behaviour and public API are unchanged | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the contract is defined by the program policy,
the component skill and the roadmap rows, and the saaskit reference carries the same code and the
same gaps.

## Sources

- Owner decision, 2026-12-17 (verbatim): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".
- Orchestrator assignment, 2026-12-17: rows 106, 107, 108 and 133 are assigned to
  `entry-component-contract-port-dsw-agent-final`; the three DSW shells are the first slices and
  `agent-chat` is the last.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/`
  (`roadmap.md` rows 106-108 and 133, `evidence/inventory.tsv` rows 106-108 and 133; neighbours 105
  `done` and 109 `ported`).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` -
  no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and
  the recorded gate commands; `OnPush` is not added to an existing component; the graph editor is
  excluded.
- Delivered sibling of the same shape:
  `workdocs/ai/specs/.history/entry-component-contract-port-chat-skill-row-message/`
  (plan, checks, contract gate, evidence index) and its code
  `src/agent/components/chat-code-block/theme.ts` (JSDoc style),
  `src/agent/components/dsw-sidebar/` (the `ported` DSW shape: root-only theme, token stylesheet,
  no folder README - the gap this lane closes for its three siblings).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`,
  `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, README contract),
  `decaf-angular-styling` (host tokens and dark rules), `decaf-angular-testing` (theme slot proof
  through the DOM), `decaf-angular-storybook` (story location and dark entry).
- Current state: `src/agent/components/dsw-composer-shell/` (component `.ts` 104 lines with
  `@Dynamic()` at 22, `OnPush` at 29, `implements IDecafComponent` at 31, 15 inputs at 37-69, 5
  outputs at 71-75, slot directive at 78, computed members at 90-103; theme root-only with two doc
  comments; 171-line token stylesheet; 11-test spec with no theme import; no README),
  `src/agent/components/dsw-session-header/` (component `.ts` 80 lines, 9 inputs, `menu` output,
  two computed labels; 131-line token stylesheet; spec; no README),
  `src/agent/components/dsw-settings-drawer/` (component `.ts` 105 lines, 9 inputs, 2 outputs,
  document keydown, focus-on-open; 126-line token stylesheet; 9-test spec; no README).
- `src/agent/components/agent-chat/agent-chat.component.ts`
  (`@Dynamic()` at 91, `templateUrl`/`styleUrl` at 94-95, `OnPush` at 120,
  `implements OnInit, IDecafComponent` at 122 - the literal the audit misses at zero occurrences of
  `implements IDecafComponent`; 18 inputs, 3 outputs, 28 computed/helper members),
  `theme.ts` (17 slots, no JSDoc), `agent-chat.component.scss` (`:host`-only, 6 lines),
  `agent-chat.component.spec.ts` (43 tests; theme walk at 1107-1113; dark palette at 1124-1137),
  `README.md` (Usage at 5, API at 9; no contract sections).
- Consumers and stories: `src/app/pages/harness/dsw-workspace/dsw-workspace.page.ts` and
  `src/app/pages/chat/chat.page.ts` (not edited); `src/stories/agent/dsw-composer-shell.stories.ts`
  (`Libraries/Agent/DSW Composer Shell`, 10 stories, `Dark mode` last),
  `dsw-session-header.stories.ts` (`Libraries/Agent/DSW Session Header`, 9 stories, `Dark mode`),
  `dsw-settings-drawer.stories.ts` (`Libraries/Agent/DSW Settings Drawer`, 8 stories, `Dark mode`),
  `agent-chat.stories.ts` (`Libraries/Agent/Agent Chat`, 10 stories, `Dark mode`) and
  `agent-chat-fake.stories.ts` (`Libraries/Agent/Agent Chat (fake transport)`, 2 stories).
- Host-token contract: `src/agent/README.md` ("their stylesheets read `--dsw-alias-*` tokens
  supplied by the host application"); `--dsw-*` definitions exist nowhere in this repository.
- i18n: no `agent.dsw.*` or `agent.chat.*` entries in `src/lib/i18n/data/*.json`; every label
  resolves through `AgentTranslateFallbackPipe` with an inline fallback.
