# Entry component contract port — agent slice: chat skill row + chat message

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes two roadmap rows of the shared `entry-component-contract-port` inventory in Lane 2
(the `agent` entry), both assigned here by the orchestrator:

- row 94, `DcfChatSkillRowComponent` (`ngx-decaf-chat-skill-row`, added 2026-12-07 in `d87bfc0a`),
  audited gap `no spec; off-palette hex #2f9e9e,#3c9a5f,#d9534f`;
- row 105, `DcfChatMessageComponent` (`ngx-decaf-chat-message`, added 2026-11-20 in `24097fad`),
  audited gap `off-palette hex #0f172a,#92400e,#e2e8f0`.

Both components already live in their own folders and declare `@Dynamic()`, `OnPush`,
`templateUrl`/`styleUrl`, `implements IDecafComponent` and `elementClass`. The audit gaps are real
but understate each folder:

- The skill row's `theme.ts` declares only the `root` slot, with no JSDoc, and its whole
  presentation sits in a 108-line stylesheet on the graph editor's `--gx-*` variables with three
  off-palette hex fallbacks (`#2f9e9e` twice, `#3c9a5f`, `#d9534f` twice) and an `rgba(0, 0, 0, 0.02)`
  fallback. Its template binds every class as a literal `dcf-chat-skill-row__*` string. It has no
  component spec and no README, so the row's view model (`resolveSkillRowView`,
  `resolveSkillName`, `resolveSkillInstructions`, `resolveSkillState`, `firstLine`) and its
  rendering have no behaviour proof at all.
- The message's theme holds 23 slots and a 6-key `state` map but carries no JSDoc, and its
  attachment and action chips are built on `amber-*` classes — a family the documented palette does
  not define; several of those utilities (`bg-amber-50`, `border-amber-300`, `dark:bg-amber-950`,
  `dark:text-amber-100`, `dark:border-amber-800`) are not even present in the shipped
  `src/assets/core.css`, so in consumers the chips render without their tinted surface and border.
  Its 247-line stylesheet carries the whole layout on `--gx-*` hooks with the three audited hexes
  (`#0f172a`, `#e2e8f0`, `#92400e`) and a keyframes caret animation; its template binds 27 literal
  `dcf-chat-message__*` class strings; its README has Usage/Inputs/Structured parts but none of the
  contract sections; and its spec's theme proof asserts only the first class of each slot and
  `Object.values(state)` truthiness instead of proving each slot and each union key through the
  rendered DOM.

The cost is an agent surface that reads as delivered but depends on graph-editor colour tokens,
chips that lose their warning treatment in the shipped stylesheet, theme modules whose slots are not
individually proven, one component with no behaviour proof at all and READMEs without the consumer
contract. When this ships, both themes are documented under the component skill's `theme.ts` contract
with palette utilities only, every declared slot and every union-keyed map is proven through the
rendered DOM in a state that renders it, both stylesheets are `:host`-only, the skill row gains its
spec and README, the message README gains the contract sections, and no component behaviour changes:
every public member, input, output, selector, class hook, i18n key and the skill-row view model stay
byte-identical.

## Shape

This reuses the contract folder and proof pattern already delivered in this entry by rows
46/47/51/53/62/93: theme.ts slots with palette utilities plus `dark:` pairs, `:host`-only
stylesheets, README five sections, the named `expectSlotRendered` DOM walk, and `IDecafComponent`.
No new abstraction is introduced; each component keeps its folder, and the only rules that change an
outcome run in the existing templates and their specs, which the repository's Vitest suite reaches.

1. `DcfChatSkillRowComponent` (exists) reads its class map from
   `src/agent/components/chat-skill-row/theme.ts` (exists, extended) and renders the row through its
   existing template (exists), unchanged in behaviour.
2. `DcfChatMessageComponent` (exists) reads its class map from
   `src/agent/components/chat-message/theme.ts` (exists, extended) and renders each part through its
   existing template (exists), delegating skill calls to `ngx-decaf-chat-skill-row` (exists) and
   references/GenUI to their components (exists).
3. out: `src/agent/index.ts` (exists) keeps exporting both components and both themes unchanged,
   and the delivered stories/story specs (exist) keep rendering both components with their
   `Dark mode` entries.

```mermaid
flowchart LR
    A["DcfChatSkillRowComponent (exists)"] --> B["src/agent/components/chat-skill-row/theme.ts (exists, extended)"]
    B --> C["chat-skill-row.component.html (exists)"]
    A --> C
    D["chat-skill-row.component.spec.ts (new)"] --> B
    E["chat-skill-row.component.scss (exists)"] --> B
    F["chat-skill-row/README.md (new)"] --> B
    G["DcfChatMessageComponent (exists)"] --> H["src/agent/components/chat-message/theme.ts (exists, extended)"]
    H --> I["chat-message.component.html (exists)"]
    G --> I
    J["chat-message.component.spec.ts (exists, strengthened)"] --> H
    K["chat-message.component.scss (exists)"] --> H
    L["chat-message/README.md (exists, completed)"] --> H
    G --> A
    M["src/agent/index.ts (exists, untouched)"] --> A
    M --> G
    N["src/assets/core.css (exists, regenerated when a new utility is introduced)"] --> H
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both components keep their public members, inputs, outputs, signals, computed values, methods and selectors; the skill-row view model (`skill-row.model.ts`) is untouched byte for byte |
| stored data | nothing to migrate - no persisted shape is touched; themes carry class strings only |
| readers | both component specs import `./theme` (unchanged module paths); the skill-row spec is new; the message spec keeps its 25 tests and gains the named walk; `src/agent/components/agent-chat/agent-chat.component.spec.ts` keeps selecting `.dcf-chat-message__text`, `.dcf-chat-message__action-chip` and `.dcf-chat-message__attachment` (every hook stays in the theme strings); no barrel changes |

Data: none - the change moves and documents class strings; it reads and writes no stored data.

## Surface

None - nothing is consumed outside: both selectors, every input, model and output, the skill-row
`view`/`expanded`/`running`/`statusIcon`/`contentId` members and `setExpanded`/`onTrigger` methods,
the message computed values and helper methods, the `dcf-chat-message__*` and
`dcf-chat-skill-row__*` class hooks and the `component.agent.message.*` i18n keys keep their names,
types and defaults; the themes stay internal to their folders (exported by `src/agent/index.ts` for
path consistency, with no importer of the new slots outside).

## Landing

None - no persisted schema, no new dependency, no public export removed or added; the theme shape
and the generated stylesheet are internal to the package.

## Criteria

### S1: chat skill row contract (P1)

The skill row's presentation is palette-only and documented, its stylesheet is `:host`-only, every
slot and state key is proven through the rendered DOM, and it gains its behaviour spec and README,
without changing behaviour.

**Acceptance Criteria**

1. The system SHALL express the skill row's whole presentation in `chatSkillRowTheme` with the slots
   `root`, `trigger`, `label`, `separator`, `name`, `nameRunning`, `status`, `chevron`, `error`,
   `instructions`, `instructionsError`, `body` and a `state` map with the keys `running`, `ok`,
   `error`, `stopped`, every class a documented palette utility with its `dark:` counterpart in the
   same string - border `border-neutral-200 dark:border-neutral-700`, surface
   `bg-neutral-50 dark:bg-neutral-900` (root) and `bg-white dark:bg-neutral-900` (instructions),
   strong text `text-neutral-900 dark:text-neutral-100`, secondary text
   `text-neutral-600 dark:text-neutral-300`, muted text `text-neutral-500 dark:text-neutral-400`,
   state accents `border-l-primary-500`, `border-l-success-500`, `border-l-error-500` and
   `border-l-neutral-400`, monospace through `font-mono`, truncation through
   `overflow-hidden text-ellipsis whitespace-nowrap max-w-80` - and the component `.ts`, `.html`,
   `.scss` and `theme.ts` SHALL carry zero off-palette hex, zero functional colour literal, zero
   `color-mix` literal and no `--gx-*` hook; the stylesheet SHALL keep only its `:host` box rule.
2. The template SHALL bind every presentation class through `theme` (`[class]` or `[ngClass]`,
   merging the conditional state accent), keeping the `data-state` attributes, the native
   `aria-expanded`/`aria-controls`/disabled trigger contract, the `contentId` region and every
   `dcf-chat-skill-row__*` class hook.
3. The system SHALL document `src/agent/components/chat-skill-row/theme.ts` with module JSDoc
   (`@module agent/components/chat-skill-row/theme`), an `@interface IChatSkillRowTheme` doc block
   with every `@property`, and a `@const chatSkillRowTheme` / `@type {IChatSkillRowTheme}` /
   `@memberOf module:agent/components/chat-skill-row/theme` doc block, in the style of the delivered
   `src/agent/components/chat-code-block/theme.ts`.
4. The system SHALL add `src/agent/components/chat-skill-row/chat-skill-row.component.spec.ts`
   proving, for real and through the DOM: the view model (`resolveSkillName` from a `{ name }`
   object, a JSON string, a truncated JSON string and the raw-name fallback; `firstLine`;
   `resolveSkillInstructions` for a string, an empty string, `null` and an object;
   `resolveSkillState` for `queued`, `running`, `succeeded` and `failed`; `resolveSkillRowView`
   error summary only in the error state and `expandable` only when instructions are non-empty),
   the rendering (title, state text, status icon per state, disabled non-expandable trigger with no
   chevron and no region, expanded instructions region with the generated `contentId`, `role="alert"`
   error, `toggle` output on trigger activation, `open` initial state, running class, `elementClass`
   joining the caller `className`), the dark palette following `NgxMediaService` and
   `enableDarkMode: false` ignoring it, the `IDecafComponent` members as signals, and an
   `expectSlotRendered` walk over all 12 slots and all 4 state keys in a state that renders them.
5. The system SHALL add `src/agent/components/chat-skill-row/README.md` with What it is, Consumer
   API, behavior contracts, Gotchas and Testing sections, its Testing section naming
   `npm run test:fast -- --include='**/chat-skill-row.component.spec.ts'`, and the component SHALL
   keep its selector `ngx-decaf-chat-skill-row`, `templateUrl`/`styleUrl`, `@Dynamic()`,
   `ChangeDetectionStrategy.OnPush`, `implements IDecafComponent`, `elementClass`, every public
   input (`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `name`, `status`,
   `toolInput`, `toolOutput`, `error`, `open`), the `toggle` output, the `view`/`expanded`/`running`/
   `statusIcon` members, `contentId`, `setExpanded`/`onTrigger`,
   `src/agent/components/chat-skill-row/skill-row.model.ts` byte-identical, `src/agent/index.ts`
   exports unchanged, and the story at `src/stories/agent/chat-skill-row.stories.ts` and its story
   spec untouched with their seven stories and the `Dark mode` entry.

### S2: chat message contract (P1)

The message's presentation is palette-only and documented, off-palette chips and code-surface
literals move to the documented palette, its stylesheet is `:host`-only, every slot and every
union-keyed map is proven through the rendered DOM, and its README carries the contract sections,
without changing behaviour.

**Acceptance Criteria**

6. The system SHALL express the message's whole presentation in `chatMessageTheme` with the slots
   `root`, `avatar`, `body`, `meta`, `role`, `time`, `streaming`, `content`, `text`, `textStreaming`,
   `caret`, `part`, `toolHeader`, `toolName`, `toolStatus`, `toolError`, `toolDetails`, `toolSummary`,
   `toolJson`, `attachment`, `attachmentMeta`, `attachments`, `actions`, `actionChip`, `rolePending`,
   `metaUser`, `listsUser` and the maps `state` (`user`, `assistant`, `system`, `error`, `pending`,
   `active`), `bodyState` (`user`, `system`, `error`, `pending`) and `toolState` (`succeeded`,
   `failed`, `running`), every class a documented palette utility with its `dark:` counterpart -
   surfaces `bg-white dark:bg-neutral-900` and `bg-neutral-100 dark:bg-neutral-800`, borders
   `border-neutral-200 dark:border-neutral-700`, text `text-neutral-800 dark:text-neutral-100`,
   muted `text-neutral-500 dark:text-neutral-400`, user wash on the `primary` scale (replacing the
   graph teal `--gx-teal-*` hooks), error surface on the `error` scale, warning chips on the
   `warning` scale (`border-warning-300 bg-warning-50 text-warning-900 dark:border-warning-800
   dark:bg-warning-950 dark:text-warning-100`, replacing the `amber-*` classes), code surface
   `bg-neutral-950 text-neutral-100` (replacing `#0f172a`/`#e2e8f0`), monospace through `font-mono`
   - and the component `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex, zero
   functional colour literal, zero `color-mix` literal and no `--gx-*` hook; the stylesheet SHALL
   keep only its `:host` box rule.
7. The template SHALL bind every presentation class through `theme`, including the conditional
   `state`, `bodyState` and `toolState` maps, keeping the `data-role` and `aria-busy` attributes,
   the avatar/content projections, the part switch and GenUI seam, and every consumer class hook
   (`dcf-chat-message__text`, `dcf-chat-message__action-chip`, `dcf-chat-message__attachment`).
8. The system SHALL document `src/agent/components/chat-message/theme.ts` with module JSDoc
   (`@module agent/components/chat-message/theme`), an `@interface IChatMessageTheme` doc block with
   every `@property` and every map key, and a `@const chatMessageTheme` /
   `@type {IChatMessageTheme}` / `@memberOf module:agent/components/chat-message/theme` doc block,
   with the three maps typed so a new role, body state or tool status fails the compile until styled.
9. The component spec SHALL keep its existing 25 tests without weakening any assertion and SHALL
   replace the partial slot walk with an `expectSlotRendered` helper that asserts, reading each
   class string from `chatMessageTheme`, all 27 slots and all keys of `state` (6), `bodyState` (4)
   and `toolState` (3) through the rendered DOM in a state that renders them - `user`/`metaUser`/
   `listsUser`/`bodyState.user` with `role: 'user'`, `system` and `bodyState.system` with
   `role: 'system'`, `error`/`bodyState.error`/`toolState.failed` in the error/failed render,
   `pending`/`bodyState.pending`/`rolePending` with `pending: true`, `active` with
   `streaming: true`, `textStreaming` with a streaming text part, `toolState.succeeded` and
   `toolState.running` with their tool statuses, `toolJson` with tool input/output, `attachment` and
   `attachmentMeta` with an attachment, `attachments`/`actions`/`actionChip` with the lists.
10. The system SHALL complete `src/agent/components/chat-message/README.md` with What it is,
    Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section naming
    `npm run test:fast -- --include='**/chat-message.component.spec.ts'`, keeping the existing
    Usage/Inputs/Structured-parts content; the component SHALL keep its selector
    `ngx-decaf-chat-message`, `templateUrl`/`styleUrl`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`,
    `implements IDecafComponent`, `elementClass`, every public input (`role`, `content`, `createdAt`,
    `attachments`, `parts`, `actions`, `streaming`, `pending`, `avatar`, `avatarIcon`, `roleLabel`,
    `sessionId`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`), the computed values
    (`hasParts`, `showsAttachmentList`, `avatarName`) and the helper methods (`asText`, `hasGenui`,
    `asAttachment`, `asTool`, `asReasoning`, `asCode`, `hasReferences`, `isSkill`, `genuiContext`,
    `presentationSpec`, `trackPart`, `stringify`); the story at
    `src/stories/agent/chat-message.stories.ts` and its story spec SHALL stay untouched with their
    ten stories and the `Dark mode` entry; and
    `src/agent/components/agent-chat/agent-chat.component.spec.ts` SHALL stay green against the kept
    class hooks.
11. WHEN the theme strings introduce a utility missing from the shipped sheet THEN the system SHALL
    regenerate `src/assets/core.css` with `npm run build:lib-css` so `npm run check:lib-css` exits 0
    at the reviewed HEAD; the caret SHALL use `animate-pulse`/`motion-reduce:animate-none`
    utilities, replacing the stylesheet `@keyframes` rule and its reduced-motion media query.

### S3: shared proof and gates (P1)

The mechanical contract gate and the shared roadmap gate are green at the reviewed HEAD.

**Acceptance Criteria**

12. The system SHALL leave
    `workdocs/ai/specs/features/entry-component-contract-port-chat-skill-row-message/check-chat-skill-row-message-contract.mjs`
    exiting 0 in default mode and in `--contract` mode, and
    `workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` exiting 0
    with rows 94 and 105 reading
    `in spec entry-component-contract-port-chat-skill-row-message` in both `roadmap.md` and
    `evidence/inventory.tsv`, while rows 93 and 106 stay outside this spec. Neither shared file is
    edited by this delivery: every status and gap change is reported in `REPORT.md` for the
    orchestrator to fold at close.
13. The scoped unit run SHALL pass the new skill-row spec, the message spec, both story specs and
    the agent-chat consumer spec in ONE call
    (`npm run test:fast -- --include='**/chat-skill-row.component.spec.ts' --include='**/chat-message.component.spec.ts' --include='**/chat-skill-row.stories.spec.ts' --include='**/chat-message.stories.spec.ts' --include='**/agent-chat.component.spec.ts'`),
    and `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit`,
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` and `npm run check:lib-css` SHALL pass.
14. The system SHALL keep the `component.agent.message.*` i18n keys in both catalogs (no key added,
    renamed or removed) and the skill row's `agent.chat.skill.*` `translateFallback` keys and
    fallback strings unchanged.

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other roadmap row (rows 93, 106, the other `agent` rows and the other entries) | Other lanes own their entries; Lane 2 owns only rows 94 and 105 |
| The skill-row view model (`resolveSkillRowView`, `resolveSkillName`, `resolveSkillInstructions`, `resolveSkillState`, `firstLine`) | Untouched byte for byte; the new spec proves it as delivered |
| Editing either story or its story spec | Both stories already satisfy the storybook contract (title, location, dark entry); no input, output or variant changes |
| i18n catalogs (`src/lib/i18n/data/en.json` / `pt.json`) | Every key both templates use already exists in both catalogs; no key is added, renamed or removed |
| Adding `ChangeDetectionStrategy.OnPush` anywhere or removing it | POLICY 2026-12-16: an existing `OnPush` is kept, a missing one is not added; both components already declare it |
| Moving either component into a different folder or renaming files | The artifacts already live together in each folder; no program gap names a move |
| Running the full suite, `npm run test:app`, `storybook:build`, `build:lib` or Playwright | No demo-app or packaging change; the scoped run, lint, the two typechecks and `check:lib-css` settle this change |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the gate fails if one appears in the spec folder |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Rows 94 and 105 together, as two sequential slices of one spec, the row with no spec and no README (94) first | The orchestrator assigned both to this spec; the components share one consumer edge (the message renders the skill row), but no product file between them, so the order only keeps the lower-coverage row first | y |
| Presentation home | Move every stylesheet rule into the theme slot strings and leave `:host`-only stylesheets | The delivered reference shape of this entry (rows 46/47/51/53/62/93) is theme-only presentation; the styling skill forbids porting upstream `--gx-*` colour tokens, and the graph-editor variables are not a documented palette for agent surfaces | n |
| Skill-row accents | Map `#2f9e9e` (teal focus/accent) to the `primary` scale, `#3c9a5f` to `success-500` and `#d9534f` to `error-500` | The palette has no teal family; `success` and `error` are the exact semantic families the replaced hexes encoded, and `primary` is the surface accent used by the delivered siblings | n |
| Message code surface | Map `#0f172a`/`#e2e8f0` to `bg-neutral-950 text-neutral-100` | The delivered chat-code-block uses that exact pair for the permanent code surface; the palette defines no slate family, and the audited hexes are the slate scale | n |
| Warning chips | Map the `amber-*` chip classes to the `warning` scale (`border-warning-300 bg-warning-50 text-warning-900 dark:border-warning-800 dark:bg-warning-950 dark:text-warning-100`) and regenerate the shipped sheet | Amber is not a palette family; warning is the documented semantic equivalent. Several amber utilities are absent from `src/assets/core.css`, so the chips are currently unstyled in consumers - the regeneration fixes a real defect | n |
| Arbitrary font sizes | Keep the existing `text-[0.68rem]`-style sizes in the theme strings; regenerate the sheet if they are missing | Type sizes are not colour literals and the palette rule does not govern them; keeping them preserves the rendered typography byte for byte, and the regeneration is already required for the warning scale | n |
| `stopped` state key | Keep four state keys in the skill-row map (`running`, `ok`, `error`, `stopped`) with `border-l-neutral-400` for `stopped` | The view's state union declares `stopped` even though `resolveSkillState` never returns it today; keying the union keeps a future status compile-checked, and the key is proven through a direct theme render in the spec | n |
| Off-palette detection | The contract gate rejects any non-white/black `rgb()`/`hsl()` literal, not only the audited hexes | The program's palette rule forbids functional colour literals; the audited rows named the hexes but the same rule catches the `rgba(0, 0, 0, 0.02)` fallback | n |
| Theme JSDoc | Required on both theme modules in the delivered chat-code-block style | The component skill mandates theme.ts JSDoc (`@module`, `@interface`, `@const`, `@memberOf`); the delivered theme of row 46 is the reference style | y |
| README sections | Five contract sections on both READMEs (new file for the skill row, completed file for the message) | The program contract and the component skill require the LLM-facing README with Consumer API, Gotchas and the scoped test command | y |
| Generated stylesheet | `src/assets/core.css` is regenerated and committed when the final theme strings introduce utilities it lacks; `check:lib-css` is the gate | `bin/check-lib-css.mjs` fails a commit whose theme changes ship a stale sheet; the regenerated asset is a normal delivery artifact (`6944c07e` is the precedent) | n |
| Demo-app run (`npm run test:app`) | Not required | A grep over `src/app` finds no direct import of either component; the library typecheck covers the entry, and the agent-chat consumer spec covers the rendered edge | y |
| `@decaf-ts/for-angular` counterpart | Inspected by the program audit; neither row has a partially migrated version beyond this checkout | The audit named the same gaps; the port is contract alignment here | y |
| Story state | Untouched: both stories already declare title, location and a closing `Dark mode` entry | No input, output or variant changes, so the storybook skill's trigger does not fire | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the contract is defined by the program policy,
the component skill and the roadmap rows, and the saaskit reference carries the same code and the
same gaps.

## Sources

- Owner decision, 2026-12-17 (verbatim): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".
- Orchestrator assignment, 2026-12-17: rows 94 and 105 are assigned to
  `entry-component-contract-port-chat-skill-row-message`; row 94 (no spec, no README) is the
  first slice.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/`
  (`roadmap.md` rows 94 and 105, `evidence/inventory.tsv` rows 94 and 105; neighbours 93 `done` and
  106 `pending`).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` -
  no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and
  the recorded gate commands; `OnPush` is not added to an existing component; the graph editor is
  excluded.
- Delivered sibling of the same shape:
  `workdocs/ai/specs/.history/entry-component-contract-port-chat-structured-object-reference-text/`
  (plan, checks, contract gate, evidence index) and its code
  `src/agent/components/chat-code-block/theme.ts` (JSDoc style),
  `src/agent/components/chat-reference-text/` (theme-only presentation, named walk).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`,
  `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, palette-only rule,
  README contract), `decaf-angular-styling` (palette and dark rules), `decaf-angular-testing` (theme
  slot proof through the DOM), `decaf-angular-storybook` (story location and dark entry).
- Current state: `src/agent/components/chat-skill-row/chat-skill-row.component.ts`
  (`@Dynamic()` at 44, `templateUrl`/`styleUrl` at 47-48, `OnPush` at 51,
  `implements IDecafComponent` at 53, inputs `className`/`uid`/`locale`/`refreshing`/`enableDarkMode`
  at 59-67, `elementClass` at 69, `name`/`status`/`toolInput`/`toolOutput`/`error`/`open` at 79-89,
  `toggle` at 93, `contentId`/`view`/`expanded`/`running`/`statusIcon`/`setExpanded`/`onTrigger`),
  `theme.ts` (root slot only, no JSDoc, lines 1-9),
  `chat-skill-row.component.html` (literal `dcf-chat-skill-row__*` classes at 7/17/21/27/33/40/49/58/67/76),
  `chat-skill-row.component.scss` (108 lines on `--gx-*`; `#2f9e9e` at 7 and 42, `#d9534f` at 15 and
  85, `#3c9a5f` at 19, `rgba(0, 0, 0, 0.02)` at the instructions fallback), no spec and no README;
  `src/agent/components/chat-skill-row/skill-row.model.ts` (142 lines, untouched).
- `src/agent/components/chat-message/chat-message.component.ts` (`@Dynamic()` at 44,
  `templateUrl`/`styleUrl` at 47-48, `OnPush` at 61, `implements IDecafComponent` at 63,
  `elementClass` at ~103, 17 inputs, computed `hasParts`/`showsAttachmentList`/`avatarName`, helper
  methods), `theme.ts` (interface 1-33, constant 35-71, no JSDoc, `amber-*` chips at 58 and 63,
  arbitrary text sizes at 41/42/43/51/59),
  `chat-message.component.html` (27 literal `dcf-chat-message__*` classes),
  `chat-message.component.scss` (247 lines on `--gx-*`; `#0f172a` at 193, `#e2e8f0` at 194,
  `#92400e` at 222, `@keyframes` at the caret rule),
  `chat-message.component.spec.ts` (25 tests; partial slot walk at 369-405),
  `README.md` (Usage at 5, Inputs at 16, Structured parts at 33; no contract sections).
- Consumers: `src/agent/components/agent-chat/agent-chat.component.html` renders
  `<ngx-decaf-chat-message>` at 98 and `.dcf-chat-message__text`/`--action-chip`/`--attachment` are
  selected by `agent-chat.component.spec.ts:380,382,384,398`;
  `src/agent/components/chat-message/chat-message.component.html:47` (skill row binding) and
  `:66` (reference text binding).
- Stories: `src/stories/agent/chat-skill-row.stories.ts` (`title: 'Libraries/Agent/Chat Skill Row'`,
  7 entries, `DarkMode` at the end) and `src/stories/agent/chat-message.stories.ts`
  (`title: 'Libraries/Agent/Message'`, 10 entries, `DarkMode` at the end).
- Palette source: `src/tailwind.theme.css` (`--color-primary-*`, `--color-secondary-light-*`,
  `--color-success-*`, `--color-warning-*`, `--color-error-*` scales; neutrals are Tailwind
  `neutral-*`/`gray-*`; no amber family); shipped utilities in `src/assets/core.css`
  (`npm run build:lib-css`), freshness gate `bin/check-lib-css.mjs`.
- The `--gx-*` variables: `src/diagrams/components/graph/tokens/graph-design.tokens.scss` and
  `src/diagrams/assets/theme/graph-theme.scss` (graph-editor tokens, `#92400e` defined there as
  `--gx-warning-fg-deep`); `src/theme/variables.scss` forwards the graph theme for the demo app.
- i18n: `src/lib/i18n/data/en.json` / `pt.json` `component.agent.message.*` (role, streaming, tool,
  toolDetails, actions); the skill row uses `agent.chat.skill.*` keys through
  `AgentTranslateFallbackPipe` with inline English fallbacks (no catalog entry required).
