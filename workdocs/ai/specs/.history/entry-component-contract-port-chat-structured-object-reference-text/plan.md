# Entry component contract port — agent slice: chat structured object + chat reference text

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes"

## Problem

This spec takes two roadmap rows of the shared `entry-component-contract-port` inventory in Lane 3
(the `agent` entry), both assigned here by the orchestrator:

- row 62, `DcfChatStructuredObjectComponent` (`ngx-decaf-chat-structured-object`, added 2026-12-10
  in `ae2bd906`), audited gap `off-palette hex #0f766e`;
- row 93, `DcfChatReferenceTextComponent` (`ngx-decaf-chat-reference-text`, added 2026-12-07 in
  `d87bfc0a`), audited gap `no spec; off-palette hex #2f9e9e,#6b5bd2`.

Both components already live in their own folders and declare `@Dynamic()`, `OnPush`,
`templateUrl`/`styleUrl`, `implements IDecafComponent`, `elementClass` and a story with a closing
`Dark mode` entry. The audit gaps are real but understate each folder:

- The structured object's presentation lives in a 220-line stylesheet that depends on the graph
  editor's `--gx-*` variables, with two off-palette fallbacks: `--gx-teal-fg, #0f766e` (the audited
  hex) and `--gx-surface-hover, rgba(148, 163, 184, 0.08)` (a functional colour literal the audit
  did not name). Its `theme.ts` carries no JSDoc (no `@module`, `@interface`, `@const`,
  `@memberOf`), and its spec walks only 10 of the 23 top-level slots by their first class and
  asserts the `state` values are truthy instead of proving them through the rendered DOM — the
  program's theme decision requires every slot and every union key proven through the component.
  Its README carries Usage / Inputs / Accessibility sections but not the contract sections
  (What it is, Consumer API, behavior contracts, Gotchas, Testing).
- The reference text has no component spec and no README at all. Its `theme.ts` declares only the
  `root` slot and no JSDoc; the template carries hardcoded literal class strings for the text run,
  the chip and its file/folder/skill variants and the label. Its stylesheet holds the whole chip
  presentation on `--gx-*` hooks with two off-palette fallbacks (`#2f9e9e`, `#6b5bd2`), so the
  audited gap names the surface of a folder that never went through the contract.

The cost is a contract that reads as delivered but is not: graph-editor colour tokens and
off-palette literals in an agent surface, theme modules whose slots are not individually proven, one
component with no behaviour proof at all, and READMEs without the consumer contract. When this
ships, both themes are documented under the component skill's `theme.ts` contract with palette
utilities only, every declared slot and every union key is proven through the rendered DOM in a
state that renders it, both stylesheets are `:host`-only, the reference text gains its spec and
README, and no component behavior changes: every public member, input, output, selector, i18n key
and the parser helper stay byte-identical.

## Shape

This reuses the contract folder and proof pattern already delivered in this entry by rows 46/47
(`src/agent/components/chat-code-block/`, `src/agent/components/chat-conversation/`): theme.ts slots
with palette utilities plus `dark:` pairs, `:host`-only stylesheets, README five sections, the named
`expectSlotRendered` DOM walk, and `IDecafComponent`. No new abstraction is introduced; each
component keeps its folder, and the reference parser (`src/agent/components/chat-reference-text/reference-tokens.ts`)
and both stories stay untouched.

1. `src/agent/components/chat-structured-object/theme.ts` (exists) keeps `IChatStructuredObjectTheme`
   + `chatStructuredObjectTheme` (`as const satisfies`) with the same 23 top-level slots and the same
   five `state` keys, documents them, and absorbs every visual rule the stylesheet carried as
   documented palette utilities with `dark:` pairs.
2. `src/agent/components/chat-structured-object/chat-structured-object.component.html` (exists)
   keeps every binding and adds only the conditional spin utilities that replace the stylesheet
   keyframes rule.
3. `src/agent/components/chat-structured-object/chat-structured-object.component.scss` (exists) is
   reduced to the `:host` box rule.
4. `src/agent/components/chat-structured-object/chat-structured-object.component.spec.ts` (exists)
   keeps its 21 tests without weakening any assertion and proves all 23 slots and all 5 state keys
   through the rendered DOM with an `expectSlotRendered` helper.
5. `src/agent/components/chat-structured-object/README.md` (exists) gains the five contract sections
   and the scoped test command.
6. `src/agent/components/chat-reference-text/theme.ts` (exists) gains the `run`, `chip` and `label`
   slots plus a `chips` map keyed by `ReferenceTokenKind`, documented, palette-only.
7. `src/agent/components/chat-reference-text/chat-reference-text.component.html` (exists) binds
   every presentation class through `theme` instead of literal class strings.
8. `src/agent/components/chat-reference-text/chat-reference-text.component.scss` (exists) is
   reduced to the `:host` box rule.
9. `src/agent/components/chat-reference-text/chat-reference-text.component.spec.ts` (new) proves
   the parser, the rendering and every theme slot and chips key.
10. `src/agent/components/chat-reference-text/README.md` (new) carries the five contract sections.

```mermaid
flowchart LR
    A["DcfChatStructuredObjectComponent (exists)"] --> B["chat-structured-object/theme.ts (exists)"]
    B --> C["chat-structured-object.component.html (exists)"]
    A --> C
    D["chat-structured-object.component.spec.ts (exists)"] --> B
    E["chat-structured-object.component.scss (exists)"] --> B
    F["chat-structured-object/README.md (exists)"] --> B
    G["DcfChatReferenceTextComponent (exists)"] --> H["chat-reference-text/theme.ts (exists)"]
    H --> I["chat-reference-text.component.html (exists)"]
    G --> I
    J["chat-reference-text.component.spec.ts (new)"] --> H
    K["chat-reference-text.component.scss (exists)"] --> H
    L["chat-reference-text/README.md (new)"] --> H
    M["src/agent/components/chat-reference-text/reference-tokens.ts (exists, untouched)"] --> G
    N["src/stories/agent/chat-structured-object.stories.ts (exists, untouched)"] --> A
    O["src/stories/agent/chat-reference-text.stories.ts (exists, untouched)"] --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both components keep their public members, inputs, outputs, signals, computed values, methods, selectors and behavior; the parser (`parseReferenceTokens`) is untouched |
| stored data | nothing to migrate - no persisted shape is touched; themes carry class strings only |
| readers | both component specs import `./theme` (unchanged module paths); the reference-text spec is new; no barrel changes (`src/agent/index.ts` already exports both components, both themes and `reference-tokens`) |

Data: none - the change moves and documents class strings; it reads and writes no stored data.

## Surface

None - nothing is consumed outside: both selectors, every input, model and output, the
`committed`/`historySelected` events, the `tokens` computed and the `asReference` method keep their
names, types and defaults; the themes stay internal to their folders (exported by
`src/agent/index.ts` for path consistency, with no importer of the new slots outside), and the only
in-repository consumers (`agent-chat`, `chat-message`) keep the same tags and class hooks.

## Landing

None - no persisted schema, no new dependency, no public export removed or added and no external
consumer binds to the internal theme shape.

## Criteria

### S1: chat structured object contract (P1)

The structured object's presentation is palette-only and documented, its stylesheet is `:host`-only,
every slot and state key is proven through the rendered DOM, and its README carries the contract
sections, without changing behavior.

**Acceptance Criteria**

1. The system SHALL express every visual rule the stylesheet carried in `chatStructuredObjectTheme` as documented
   palette utilities with their `dark:` counterpart in the same string — borders
   `border-gray-200 dark:border-gray-700`, surfaces `bg-white dark:bg-gray-900`, strong text
   `text-gray-900 dark:text-gray-100`, muted text `text-gray-500 dark:text-gray-400`, secondary text
   `text-gray-600 dark:text-gray-300`, hover surfaces `hover:bg-gray-50 dark:hover:bg-gray-800`, the
   ghost/empty accent on the `primary` scale (following the existing `emptyIcon`
   `text-primary-600 dark:text-primary-400`), monospace through `font-mono` — and the component
   `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex, zero functional colour
   literal, zero `color-mix` literal and no `--gx-*` hook; the stylesheet SHALL keep only its `:host`
   box rule.
2. The system SHALL keep the 23 top-level slots in `IChatStructuredObjectTheme` (`root`, `header`, `title`,
   `stateLabel`, `empty`, `emptyIcon`, `emptyTitle`, `emptyMessage`, `emptyLine`, `raw`, `rows`,
   `row`, `key`, `value`, `waiting`, `history`, `historyTitle`, `historyList`, `historyItem`,
   `historyButton`, `historyRun`, `historySummary`, `historyTime`) and the five `state` keys
   (`ghost`, `stateLabelGhost`, `rowsGhost`, `committed`, `container`), every slot and key SHALL be
   rendered by a template or class reference, and `rowsGhost` and `container` SHALL carry their
   visual effect in their own class strings so the template needs no new state key.
3. The system SHALL document `src/agent/components/chat-structured-object/theme.ts` with module JSDoc
   (`@module agent/components/chat-structured-object/theme`), an
   `@interface IChatStructuredObjectTheme` doc block with every `@property`, and a
   `@const chatStructuredObjectTheme` / `@type {IChatStructuredObjectTheme}` /
   `@memberOf module:agent/components/chat-structured-object/theme` doc block, in the style of the
   delivered `src/agent/components/chat-code-block/theme.ts`.
4. The component spec SHALL keep its existing 21 tests without weakening any assertion and SHALL add
   an `expectSlotRendered` helper that asserts, reading each class string from
   `chatStructuredObjectTheme`, all 23 top-level slots and all five state keys through the rendered
   DOM in a state that renders them — `ghost`, `stateLabelGhost` and `rowsGhost` with
   `streaming: true`, `container` with a nested value, `raw` with `rawMode: true`, `emptyLine` with
   `emptyVariant: false`, `history*` with a supplied entry — replacing the partial 10-slot walk and
   the `Object.values(state)` truthiness check with the named walk.
5. The system SHALL complete `src/agent/components/chat-structured-object/README.md` with What it
   is, Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section naming
   `npm run test:fast -- --include='**/chat-structured-object.component.spec.ts'`, and the
   component SHALL keep its selector `ngx-decaf-chat-structured-object`, `templateUrl`/`styleUrl`,
   `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, `implements IDecafComponent`, `elementClass`,
   every public input and computed value, the `committed`/`historySelected` outputs, the
   `flattenAgentChatStructuredObject`/`summarizeAgentChatStructuredValue` exports, both i18n catalogs
   keeping `component.agent.structuredObject.*`, and the story at
   `src/stories/agent/chat-structured-object.stories.ts` staying untouched with its `Dark mode` entry.

### S2: chat reference text contract (P1)

The reference text gains its theme slots, its behaviour spec and its README, palette-only and
`:host`-only, without changing behavior or the parser.

**Acceptance Criteria**

6. The system SHALL declare `root`, `run`, `chip`, `label` and a
   `chips: Readonly<Record<ReferenceTokenKind, string>>` map, `chatReferenceTextTheme` SHALL express
   them with documented palette utilities with `dark:` counterparts (chip surface
   `bg-gray-100 dark:bg-gray-800`, chip border `border-gray-200 dark:border-gray-700`, chip text
   `text-gray-900 dark:text-gray-100`, `file` `border-success-600 dark:border-success-400`,
   `folder` `border-dashed border-gray-300 dark:border-gray-600`, `skill`
   `border-primary-600 text-primary-700 dark:border-primary-400 dark:text-primary-300`, label
   truncation through `overflow-hidden text-ellipsis whitespace-nowrap`, monospace through
   `font-mono`), the template SHALL bind every presentation class through `theme` with no literal
   presentation class string left inline, and the component `.ts`, `.html`, `.scss` and `theme.ts`
   SHALL carry zero off-palette hex, zero functional colour literal, zero `color-mix` literal and no
   `--gx-*` hook; the stylesheet SHALL keep only its `:host` box rule.
7. The system SHALL document `src/agent/components/chat-reference-text/theme.ts` with module JSDoc
   (`@module agent/components/chat-reference-text/theme`), an
   `@interface IChatReferenceTextTheme` doc block with every `@property`, and a
   `@const chatReferenceTextTheme` / `@type {IChatReferenceTextTheme}` /
   `@memberOf module:agent/components/chat-reference-text/theme` doc block, and the `chips` map SHALL
   be keyed by `ReferenceTokenKind` so a new reference kind fails the compile until it is styled.
8. The system SHALL add `src/agent/components/chat-reference-text/chat-reference-text.component.spec.ts`
   proving, for real and through the DOM: the parser (`parseReferenceTokens` text runs, file, folder
   and skill chips, word-boundary rules including `a@b.com` and a mid-path slash, trailing
   punctuation, empty text; `hasReferenceTokens`; `referenceBasename`), the rendering (one chip per
   reference with `data-reference-kind`, `title` and `aria-label` carrying the raw spelling, the
   kind icon through `DcfChatIconComponent`, the plain text run, empty text rendering no chip),
   `elementClass` joining the caller `className`, the dark palette class following `NgxMediaService`
   and `enableDarkMode: false` ignoring it, the `IDecafComponent` members as signals, and every
   `expectSlotRendered` walk over the four slots and the three `chips` keys in a state that renders
   them.
9. The system SHALL add `src/agent/components/chat-reference-text/README.md` with What it is,
   Consumer API, behavior contracts, Gotchas and Testing sections, its Testing section naming
   `npm run test:fast -- --include='**/chat-reference-text.component.spec.ts'`.
10. The component SHALL keep its selector `ngx-decaf-chat-reference-text`, `templateUrl`/`styleUrl`,
    `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, `implements IDecafComponent`, `elementClass`,
    every public input (`text`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`), the
    `tokens` computed and the `asReference` method; `src/agent/components/chat-reference-text/reference-tokens.ts`
    SHALL stay byte-identical; `src/agent/index.ts` exports SHALL stay unchanged; the story at
    `src/stories/agent/chat-reference-text.stories.ts` and its story spec SHALL stay untouched with
    their six stories and the `Dark mode` entry; and the `chat-message` consumer SHALL keep binding
    `[text]` unchanged.

### S3: shared proof and gates (P1)

The mechanical contract gate and the shared roadmap gate are green at the reviewed HEAD.

**Acceptance Criteria**

11. The system SHALL leave
    `workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/check-chat-structured-object-reference-text-contract.mjs`
    exiting 0 in default mode and in `--contract` mode, and
    `workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` exiting 0
    with rows 62 and 93 reading
    `in spec entry-component-contract-port-chat-structured-object-reference-text` in both
    `roadmap.md` and `evidence/inventory.tsv` while rows 61 and 94 stay outside this spec. Neither
    shared file is edited by this delivery: every status and gap change is reported in `REPORT.md`
    for the orchestrator to fold at close.
12. The scoped unit run SHALL pass both component specs and both story specs in ONE call
    (`npm run test:fast -- --include='**/chat-structured-object.component.spec.ts' --include='**/chat-reference-text.component.spec.ts' --include='**/chat-structured-object.stories.spec.ts' --include='**/chat-reference-text.stories.spec.ts'`),
    and `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit` and
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other roadmap row (rows 61, 94, the other `agent` rows and the other entries) | Other lanes own their entries; Lane 3 owns only rows 62 and 93 |
| The parser (`parseReferenceTokens`, `hasReferenceTokens`, `referenceBasename`) behavior | Untouched byte for byte; the new spec proves it as delivered |
| Editing either story or its story spec | Both stories already satisfy the storybook contract (title, location, dark entry); no input, output or variant changes |
| i18n catalogs (`src/lib/i18n/data/en.json` / `pt.json`) | Every key the structured-object template uses already exists in both catalogs; the reference text uses no translation key; no key is added, renamed or removed |
| Adding `ChangeDetectionStrategy.OnPush` anywhere or removing it | POLICY 2026-12-16: an existing `OnPush` is kept, a missing one is not added; both components already declare it |
| The inline depth indentation binding `[style.padding-inline-start.px]` | Delivered behavior of the structured object (row indentation); changing it is not a gap and would alter rendering |
| Moving either component into a different folder or renaming files | The artifacts already live together in each folder; no program gap names a move |
| Running the full suite, `npm run test:app`, `storybook:build`, `build:lib`, `build:lib-css` or Playwright | No demo-app or packaging change; every utility class the target shape uses already exists in `src/assets/core.css`; the scoped run, lint and the two typechecks settle this change |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the gate fails if one appears in the spec folder |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Rows 62 and 93 together, as two sequential slices of one spec, the lower-risk row (62, existing theme and spec) first | The orchestrator assigned both to this spec; the components share no product file (only the roadmap files, which this delivery does not edit) | y |
| Presentation home | Move every stylesheet rule into the theme slot strings and leave `:host`-only stylesheets | The delivered reference shape of this entry (rows 46/47/51/53) is theme-only presentation; the styling skill forbids porting upstream `--gx-*` colour tokens, and the graph-editor variables are not a documented palette for agent surfaces | n |
| Teal accents | Map the graph teal accents to the `primary` scale for the structured object and to `success`/`primary` for the reference chips (file `success`, skill `primary`) | The palette has no teal family (`src/tailwind.theme.css`: `primary-*`, `secondary-light-*`, `success-*`, `warning-*`, `error-*`, neutrals `gray-*`); `primary` is the surface accent already used by the structured object's `emptyIcon`, and `success` (#00bfa5) keeps the file chip in the teal-adjacent hue the replaced hex had, distinct from the skill chip | n |
| `rgba(148, 163, 184, 0.08)` fallback | Dropped with the rest of the `--gx-*` hooks; the hover surface is the theme's existing `hover:bg-neutral-50 dark:hover:bg-neutral-800` class | The variable is defined nowhere; the theme already carried the same hover through utilities, so removing the dead stylesheet rule changes nothing visible | n |
| Ghost spin animation | Replace the stylesheet `@keyframes` rule with the `animate-spin` / `motion-reduce:animate-none` utilities on the state icon | The stylesheet must stay `:host`-only; both utilities already ship in `src/assets/core.css`, and reduced motion stays respected | n |
| Chip font size | Use `text-xs` where the stylesheet used `font-size: 0.82em` | The type scale is documented (`text-theme-xs`/`text-xs`); `text-[0.82em]` is an arbitrary value absent from the shipped CSS and would need a regenerated asset for one chip | n |
| Off-palette detection | The contract gate rejects any non-white/black `rgb()`/`hsl()` literal, not only the audited hexes | The program's palette rule forbids functional colour literals; the audited row named the hexes but the same rule catches the rgba fallback | n |
| New `chips` map vs named slots | A `chips: Record<ReferenceTokenKind, string>` map, like the delivered code block `tokens` map | The program decision requires every key of a union-keyed map proven; the template already discriminates by `ReferenceTokenKind`, so the map mirrors the data | n |
| Theme JSDoc | Required on both theme modules in the delivered chat-code-block style | The component skill mandates theme.ts JSDoc (`@module`, `@interface`, `@const`, `@memberOf`); the delivered theme of row 46 is the reference style | y |
| README sections | Five contract sections on both READMEs (new file for the reference text) | The program contract and the component skill require the LLM-facing README with Consumer API, Gotchas and the scoped test command | y |
| Demo-app run (`npm run test:app`) | Not required | Grep over `src/app` finds no import of either component; the library typecheck covers the entry | y |
| `@decaf-ts/for-angular` counterpart | Inspected by the program audit; neither row has a partially migrated version beyond this checkout | The audit named the same gaps; the port is contract alignment here | y |
| Story state | Untouched: both already declare title, location and the closing `Dark mode` entry | No input, output or variant changes, so the storybook skill's trigger does not fire | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the contract is defined by the program policy,
the component skill and the roadmap rows, and the saaskit reference carries the same code and the
same gaps.

## Sources

- Owner decision, 2026-12-17 (verbatim): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".
- Orchestrator assignment, 2026-12-17: rows 62 and 93 are assigned to
  `entry-component-contract-port-chat-structured-object-reference-text`; row 62 (existing theme,
  spec and README) is the lower-risk slice and goes first.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/`
  (`roadmap.md` rows 62 and 93, `evidence/inventory.tsv` rows 62 and 93; neighbours 61 `ported` and
  94 `pending`).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` -
  no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and
  the recorded gate commands; `OnPush` is not added to an existing component; the graph editor is
  excluded.
- Delivered sibling of the same shape:
  `workdocs/ai/specs/.history/entry-component-contract-port-chat-code-block-conversation/` (plan,
  checks, contract gate, evidence index) and its code `src/agent/components/chat-code-block/theme.ts`
  (JSDoc style), `src/agent/components/chat-conversation/` (theme-only presentation, named walk).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`,
  `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, palette-only rule,
  README contract), `decaf-angular-styling` (palette and dark rules), `decaf-angular-testing` (theme
  slot proof through the DOM), `decaf-angular-storybook` (story location and dark entry).
- Current state: `src/agent/components/chat-structured-object/chat-structured-object.component.ts`
  (`@Dynamic()` at 159, `templateUrl`/`styleUrl` at 162-163, `OnPush` at 166, `implements
  IDecafComponent` at 168, 14 inputs, 2 outputs, 7 computed/signals, `flattenAgentChatStructuredObject`
  at 139, `summarizeAgentChatStructuredValue` at 153), `theme.ts` (interface at 1-32, constant at
  34-72, no JSDoc), `chat-structured-object.component.html` (all 23 slots rendered, `theme.state.*`
  at 11/51/57/72), `chat-structured-object.component.scss` (220 lines, `--gx-*` hooks,
  `#0f766e` at 45, `rgba(148, 163, 184, 0.08)` at 188, `@keyframes` at 217-221),
  `chat-structured-object.component.spec.ts` (21 tests; partial 10-slot walk at 287-304),
  `README.md` (no What it is/Consumer API/Gotchas/Testing sections);
  `src/agent/components/chat-reference-text/chat-reference-text.component.ts` (`@Dynamic()` at 33,
  `templateUrl`/`styleUrl` at 35-36, `OnPush` at 40, `implements IDecafComponent` at 42, inputs
  `text`/`className`/`uid`/`locale`/`refreshing`/`enableDarkMode`, computed `tokens`/`elementClass`,
  `asReference` at 74), `theme.ts` (root slot only, no JSDoc), `chat-reference-text.component.html`
  (hardcoded `dcf-chat-reference-text__*` class strings at 4/7/27),
  `chat-reference-text.component.scss` (whole chip presentation on `--gx-*`, `#2f9e9e` at 33,
  `#6b5bd2` at 41-42), no spec and no README; `reference-tokens.ts` (152 lines, untouched).
- Stories: `src/stories/agent/chat-structured-object.stories.ts` (`title: 'Libraries/Agent/Structured
  Object'`, 8 entries, `DarkMode` at the end) and
  `src/stories/agent/chat-reference-text.stories.ts` (`title: 'Libraries/Agent/Chat Reference Text'`,
  6 entries, `DarkMode` at the end).
- Palette source: `src/tailwind.theme.css` (`--color-primary-*`, `--color-secondary-light-*`,
  `--color-success-*`, `--color-warning-*`, `--color-error-*` scales; neutrals are Tailwind
  `gray-*`/`neutral-*`); shipped utilities in `src/assets/core.css` (`npm run build:lib-css`).
- The `--gx-*` variables: `src/diagrams/components/graph/tokens/graph-design.tokens.scss` and
  `src/diagrams/assets/theme/graph-theme.scss` (graph-editor tokens, `--gx-surface-hover` defined
  nowhere); `src/theme/variables.scss` forwards the graph theme for the demo app.
- Consumers: `src/agent/components/agent-chat/agent-chat.component.ts` (registers
  `DcfChatStructuredObjectComponent`; its spec selects `.dcf-chat-structured-object__row` at 602)
  and `src/agent/components/chat-message/chat-message.component.html:47`
  (`<ngx-decaf-chat-reference-text [text]="text.text" />`).
- i18n: `src/lib/i18n/data/en.json` / `pt.json` `component.agent.structuredObject.*` (title, ghost,
  committed, fields, waiting, history, historyUntitled, raw; no key changes); the reference text uses
  no translation key.
