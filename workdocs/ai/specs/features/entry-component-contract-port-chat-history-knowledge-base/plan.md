# Entry component contract port — agent slice: chat history + knowledge base selector

**Approved**: 2026-12-16 - user: "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez"

## Problem

This spec takes two roadmap rows of the shared `entry-component-contract-port` inventory in Lane G
(the `agent` entry), both assigned here by the orchestrator:

- row 51, `DcfChatHistoryComponent` (`ngx-decaf-chat-history`, added 2026-12-10 in `ae2bd906`),
  audited gap `no IDecafComponent/base`;
- row 53, `DcfChatKnowledgeBaseSelectorComponent` (`ngx-decaf-chat-knowledge-base-selector`, added
  2026-12-10 in `ae2bd906`), audited gap `no IDecafComponent/base`.

Both components already live in their own folders with the six contract artifacts, `@Dynamic()`,
`OnPush`, `templateUrl`/`styleUrl`, palette-only class strings and a story with a closing
`Dark mode` entry, and both specs already run green (34 and 42 tests). The audit gap is real but
understates the state of each folder, because the mechanical contract string is not the only thing
missing:

- Both classes declare `implements OnInit, IDecafComponent`; the literal string
  `implements IDecafComponent` the contract gate audits is absent only because `OnInit` comes
  first. The contract is semantically met; the mechanical reader is not.
- Neither theme module carries a JSDoc block: no `@module`, no `@interface` doc, no `@const` doc,
  no `@memberOf`. The component skill mandates the documented `theme.ts` (delivered style:
  `src/builders/dashboard/theme.ts`).
- The chat-history spec proves its theme with a generic `Object.entries` scan and has no
  `expectSlotRendered` helper; the knowledge-base spec has the helper but iterates
  `Object.keys(theme)` generically, so 19 of its 42 slots are never named and no reviewer can read
  which slot a failure belongs to.
- Neither README carries the contract sections (`Consumer API`, `Gotchas`) nor the scoped
  `npm run test:fast` command; both document behavior in other words.

The cost is a contract that reads as delivered but cannot be audited: an interface literal no
mechanical gate can see, undocumented theme modules, and theme slots proven by iteration instead of
by name. When this ships, both classes carry the mechanical contract literal, both themes are
documented under the component skill's `theme.ts` contract, every declared slot and every union key
is named and proven through the rendered DOM in a state that renders it, and both READMEs carry the
contract sections with the scoped test command. No component behavior changes: every class string
stays byte for byte, and no input, output, signal, selector or i18n key moves.

## Shape

This reuses the contract folder and proof pattern already delivered in
`src/builders/dashboard/` (theme.ts JSDoc + `expectSlotRendered` every-slot DOM walk) and
`src/harness-ui/chat/harness-rewind-confirm/` (same walk). No new abstraction is introduced; each
component keeps its folder and its six artifacts, and the two stories stay untouched.

1. `src/agent/components/chat-history/chat-history.component.ts` (exists) normalizes the class
   declaration to the literal `implements IDecafComponent, OnInit` and changes nothing else.
2. `src/agent/components/chat-history/theme.ts` (exists) keeps `IChatHistoryTheme` +
   `chatHistoryTheme` class strings byte for byte and gains module/interface/const JSDoc.
3. `src/agent/components/chat-history/chat-history.component.spec.ts` (exists) replaces the
   generic `Object.entries` theme walk with an `expectSlotRendered` walk that names all 21 slots
   and the 2 `variant` union keys across panel, drawer open, drawer closed, loading and empty
   states, keeping the `variant: 'invalid'` fallback assertion and the other 33 tests unweakened.
4. `src/agent/components/chat-history/README.md` (exists) gains What it is, Consumer API,
   behavior contracts, Gotchas and Testing sections, Testing naming the scoped command.
5. `src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.ts` (exists) normalizes the class declaration the same way and changes nothing else.
6. `src/agent/components/chat-knowledge-base-selector/theme.ts` (exists) keeps
   `IChatKnowledgeBaseSelectorTheme` + `chatKnowledgeBaseSelectorTheme` class strings byte for byte
   and gains the same JSDoc shape.
7. `src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.spec.ts` (exists) replaces the generic key iteration with an `expectSlotRendered` walk that names all 42
   slots, entering the loading, empty, populated-with-selection and upload-queue states, keeping
   the other 41 tests unweakened.
8. `src/agent/components/chat-knowledge-base-selector/README.md` (exists) gains the same five
   sections and the scoped command.

```mermaid
flowchart LR
    A["DcfChatHistoryComponent (exists)"] --> B["chat-history/theme.ts (exists)"]
    B --> C["chat-history.component.html (exists)"]
    A --> C
    D["chat-history.component.spec.ts (exists)"] --> B
    E["DcfChatKnowledgeBaseSelectorComponent (exists)"] --> F["chat-knowledge-base-selector/theme.ts (exists)"]
    F --> G["chat-knowledge-base-selector.component.html (exists)"]
    E --> G
    H["chat-knowledge-base-selector.component.spec.ts (exists)"] --> F
    I["src/stories/agent/chat-history.stories.ts (exists)"] --> A
    J["src/stories/agent/chat-knowledge-base-selector.stories.ts (exists)"] --> E
    K["chat-history/README.md (exists)"] --> B
    L["chat-knowledge-base-selector/README.md (exists)"] --> F
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both components keep their public members, inputs, outputs, models, signals and behavior; each class only reorders the interfaces it implements |
| stored data | nothing to migrate - no persisted shape is touched; themes carry class strings only and they stay byte for byte |
| readers | both component specs import `./theme` (unchanged module paths) and gain the named walk; no barrel changes (`src/agent/public-api.ts` exports components, not themes; no consumer imports either theme constant) |

Data: none - the change reorders an interface list, documents class strings and rewrites test
proofs; it reads and writes no stored data.

## Surface

None - nothing is consumed outside: both selectors, every input and model, every output and every
public handler keep their names, types and defaults; the themes stay internal (not exported by
`src/agent/public-api.ts`, no importer outside their own folders).

## Landing

None - no persisted schema, no new dependency, no public export and no external consumer binds to
the internal theme modules; reversing the change is a refactor.

## Criteria

### S1: chat history contract (P1)

The history class carries the mechanical contract literal, its theme is documented and every slot
and union key is proven by name through the rendered DOM, without changing behavior.

**Acceptance Criteria**

1. The chat history class declaration SHALL read
   `implements IDecafComponent, OnInit` (the literal `implements IDecafComponent` present), with no
   other change to the class, and the component SHALL keep `@Dynamic()`, `OnPush`, its selector
   `ngx-decaf-chat-history`, `templateUrl`/`styleUrl`, `elementClass`, every public input and the
   five outputs.
2. The system SHALL keep every class string of
   `src/agent/components/chat-history/theme.ts` byte for byte and SHALL document that module with
   JSDoc (`@module agent/components/chat-history/theme`), an `@interface IChatHistoryTheme` doc
   block and a `@const chatHistoryTheme` / `@type {IChatHistoryTheme}` /
   `@memberOf module:agent/components/chat-history/theme` doc block, in the style of
   `src/builders/dashboard/theme.ts`.
3. The component spec SHALL keep its existing 34 tests without weakening any assertion and SHALL
   add an `expectSlotRendered` helper that asserts, reading each class string from
   `chatHistoryTheme`, all 21 slots by name through the rendered DOM - `root`, `header`, `title`,
   `headerActions`, `newChat`, `list`, `entry`, `more`, `loadMore`, `empty`, `emptyComponent`,
   `status`, `skeletonRow`, `skeletonAvatar`, `skeletonLines`, `skeletonLine`, `skeletonShort` in
   their gating states, `drawerOpen` and `close` and `backdrop` in the open drawer, `drawerClosed`
   in the closed drawer - plus the 2 `variant` union keys (`panel`, `drawer`), and SHALL keep the
   `variant: 'invalid'` panel fallback assertion.
4. The system SHALL add What it is, Consumer API, behavior contracts, Gotchas and Testing sections
   to `src/agent/components/chat-history/README.md`, its Testing section naming
   `npm run test:fast -- --include='**/chat-history.component.spec.ts'`, and the story at
   `src/stories/agent/chat-history.stories.ts` SHALL stay untouched with its `Dark mode` entry.

### S2: knowledge base selector contract (P1)

The knowledge base selector class carries the mechanical contract literal, its theme is documented
and every one of its 42 slots is proven by name through the rendered DOM, without changing
behavior.

**Acceptance Criteria**

5. The knowledge base selector class declaration SHALL read
   `implements IDecafComponent, OnInit` (the literal `implements IDecafComponent`
   present), with no other change to the class, and the component SHALL keep `@Dynamic()`,
   `OnPush`, its selector `ngx-decaf-chat-knowledge-base-selector`, `templateUrl`/`styleUrl`,
   `elementClass`, every public input and the six outputs.
6. The system SHALL keep every class string of
   `src/agent/components/chat-knowledge-base-selector/theme.ts` byte for byte and SHALL document
   that module with JSDoc (`@module agent/components/chat-knowledge-base-selector/theme`), an
   `@interface IChatKnowledgeBaseSelectorTheme` doc block and a
   `@const chatKnowledgeBaseSelectorTheme` / `@type {IChatKnowledgeBaseSelectorTheme}` /
   `@memberOf module:agent/components/chat-knowledge-base-selector/theme` doc block, in the style of
   `src/builders/dashboard/theme.ts`.
7. The component spec SHALL keep its existing 42 tests without weakening any assertion and SHALL
   replace the generic `Object.keys(theme)` iteration with an `expectSlotRendered` walk that names
   all 42 slots through the rendered DOM, entering each gating state: `status`, `skeletonRow`,
   `skeletonCheck`, `skeletonLines`, `skeletonLine` and `skeletonLineShort` while loading; `empty`,
   `emptyState`, `emptyText` and `uploadAction` when empty; `toolbar`, `selectAll`, `clear`, `list`,
   `row`, `entry`, `entryCheckbox`, `entryName`, `entryMeta`, `entryActions`, `iconButton`,
   `danger`, `badge`, `done`, `footer` and `footerCount` with a populated, selected list; `queue`,
   `queueTitle`, `queueList`, `queueRow`, `queueName`, `queueStatus` and `queueDismiss` with an
   upload row; `root`, `backdrop`, `panel`, `header`, `heading`, `title`, `headerActions`, `fileInput`
   and `body` in the default open dialog.
8. The system SHALL add What it is, Consumer API, behavior contracts, Gotchas and Testing sections
   to `src/agent/components/chat-knowledge-base-selector/README.md`, its Testing section naming
   `npm run test:fast -- --include='**/chat-knowledge-base-selector.component.spec.ts'`, and the
   story at `src/stories/agent/chat-knowledge-base-selector.stories.ts` SHALL stay untouched with
   its `Dark mode` entry.

### S3: shared proof and gates (P1)

The mechanical contract gate and the shared roadmap gate are green at the reviewed HEAD.

**Acceptance Criteria**

9. The system SHALL leave
   `workdocs/ai/specs/features/entry-component-contract-port-chat-history-knowledge-base/check-chat-history-knowledge-base-contract.mjs`
   exiting 0 in default mode and in `--contract` mode, and
   `workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` exiting 0
   with rows 51 and 53 reading
   `in spec entry-component-contract-port-chat-history-knowledge-base` in both `roadmap.md` and
   `evidence/inventory.tsv` while rows 50, 52 and 54 stay outside this spec. Neither shared file is
   edited by this delivery: every status and gap change is reported in `REPORT.md` for the
   orchestrator to fold at close.
10. IF any template i18n key resolves in one catalog only THEN the contract gate SHALL fail: both
    `src/lib/i18n/data/en.json` and `pt.json` SHALL keep every `component.agent.history` key
    (10) and every `component.agent.knowledge_base_selector` key (15) the two templates use, and
    neither component `.ts`/`.html`/`.scss` SHALL carry an off-palette hex, functional colour
    literal or `color-mix` literal in either folder.
11. The scoped unit run SHALL pass both component specs in ONE call
    (`npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'`),
    and `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit` and
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other roadmap row (the later `agent` rows 62, 93, 94, 105, 133 and the other entries) | They belong to later waves and other lanes; Lane G owns only rows 51 and 53, Lane F owns `charts` |
| Changing any theme class string (palette, spacing, dark counterparts) | The mechanical audit found no off-palette literal in either folder and both components already meet the styling rules; changing values would be an unrequested visual change (roadmap gap names only the base contract) |
| Adding `ChangeDetectionStrategy.OnPush` anywhere or removing it | POLICY 2026-12-16: an existing `OnPush` is kept, a missing one is not added; both components already declare it |
| Moving either component into a different folder or renaming files | The six artifacts already live together in each folder; no program gap names a move |
| Editing either story, its story spec, or its `Dark mode` entry | Both stories already satisfy the storybook contract (title, location, dark entry); no input, output or variant changes |
| i18n catalogs (`src/lib/i18n/data/en.json` / `pt.json`) | Every key both templates use already exists in both catalogs (verified); no key is added, renamed or removed |
| Running the full suite, `npm run test:app`, `storybook:build`, `build:lib` or Playwright | No demo-app or story file changes; the scoped run, lint and the two typechecks settle this change, and it is not packaging-visible |
| Editing `roadmap.md`, `evidence/inventory.tsv` or the shared `check-roadmap.mjs` | Program rule: the orchestrator folds status/gap changes from `REPORT.md` at close |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the gate fails if one appears in the spec folder |
| Modifying `/home/demerson/development/saaskit/angular` | Read-only reference checkout; inspected only |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Rows 51 and 53 together, as two sequential slices of one spec | The orchestrator assigned both to this spec; the components share no product file (only the roadmap files, which this delivery does not edit), and each folder is small | y |
| Palette treatment | Keep every class string byte for byte in both themes | The mechanical audit (hex/functional/`color-mix`) finds neither folder carrying an off-palette literal; the roadmap gap names only the base contract, and the styling rules are already met. Changing values would be an unrequested visual refresh | n |
| Interface order | Reorder to `implements IDecafComponent, OnInit` in both classes | The program audit reads the literal `implements IDecafComponent`; the semantic contract is already met, so a reorder settles the mechanical reader with zero behavior change (same call as row 47) | n |
| Theme proof shape | Replace the generic scans with named `expectSlotRendered` walks, 1:1, keeping the test count | The program requires every declared slot proven through the DOM; iteration over `Object.keys`/`Object.entries` cannot say which slot a failure belongs to, and the contract gate names each slot. A second weaker proof adds no obligation | n |
| Theme JSDoc | Required on both theme modules in the delivered builder-dashboard style | The component skill mandates theme.ts JSDoc (`@module`, `@interface`, `@const`, `@memberOf`); the delivered theme is the reference style | y |
| README sections | Add What it is, Consumer API, behavior contracts, Gotchas and Testing to both READMEs | The program contract and the component skill require the LLM-facing README with Consumer API, Gotchas and the scoped test command; existing content is preserved and re-sectioned | y |
| Demo-app run (`npm run test:app`) | Not required | No file under `src/app` imports either component (no app model, page or route uses them); the library typecheck covers the entry | y |
| `saaskit/angular` counterpart | Inspected; it holds the same component, theme, spec and README files with the same gaps (no theme JSDoc, same interface order, same generic theme scans, same README sections) | Owner instructed to inspect the reference for a partial migration; nothing there is migrated further than this checkout, so the port is contract alignment here | y |
| Story state | Untouched: both already declare title, location and the closing `Dark mode` entry | No input, output or variant changes, so the storybook skill's trigger does not fire | y |
| Extra behavior tests | None added beyond the theme walks | Every behavior the specs proved today stays proved; this change reorders an interface list and rewrites proofs | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the saaskit reference has the same code and the
same gaps, and the contract is defined by the program policy, the component skill and the roadmap
rows.

## Sources

- Owner decision, 2026-12-16 (verbatim): "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez".
- Orchestrator assignment, 2026-12-17: rows 51 and 53 are assigned to `entry-component-contract-port-chat-history-knowledge-base`; Lane G owns the `agent` entry, Lane F owns `charts`, and the wave runs two lanes.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 51 and 53, `evidence/inventory.tsv` rows 51 and 53; neighbours 50, 52 and 54 `ported`).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added to an existing component; the graph editor is excluded.
- Delivered slices of the same shape: `workdocs/ai/specs/.history/entry-component-contract-port-chat-code-block-conversation/` (plan, checks, contract gate, evidence index) and its code `src/agent/components/chat-code-block/`, `src/agent/components/chat-conversation/`; `workdocs/ai/specs/.history/entry-component-contract-port-builder-dashboard/` and its code `src/builders/dashboard/` (`theme.ts` JSDoc style, `expectSlotRendered`).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, palette-only rule, README contract), `decaf-angular-styling` (palette and dark rules), `decaf-angular-testing` (theme slot proof through the DOM), `decaf-angular-storybook` (story location and dark entry).
- Current state: `src/agent/components/chat-history/chat-history.component.ts` (`@Dynamic()` at 38, `templateUrl`/`styleUrl` at 41-42, `OnPush` at 53, `implements OnInit, IDecafComponent` at 55, `elementClass` at 121), `theme.ts` (interface at 1-24, constant at 26-59, no JSDoc), `chat-history.component.html` (`theme.*` slot bindings), `chat-history.component.spec.ts` (34 tests; generic `Object.entries` walk at 527-562, no `expectSlotRendered`), `README.md` (Usage/Inputs/Outputs/Behavior/Theme sections; no Consumer API/Gotchas/Testing); `src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.ts` (`@Dynamic()` at 48, `templateUrl`/`styleUrl` at 52-53, `OnPush` at 63, `implements OnInit, IDecafComponent` at 65, `elementClass` at 72), `theme.ts` (interface at 2-45, constant at 47-102, no JSDoc), `chat-knowledge-base-selector.component.html` (`theme.*` slot bindings), `chat-knowledge-base-selector.component.spec.ts` (42 tests; `expectSlotRendered` at 98-105, generic key iteration at 793-818), `README.md` (Import/Usage/Inputs/Outputs/Behavior/Accessibility/Testing; no Consumer API/Gotchas/test command); stories `src/stories/agent/chat-history.stories.ts` (`title: 'Libraries/Agent/Chat History'`, `DarkMode` at 97) and `src/stories/agent/chat-knowledge-base-selector.stories.ts` (`title: 'Libraries/Agent/Chat Knowledge Base Selector'`, `DarkMode` at 107).
- Palette source: `src/tailwind.theme.css` and the Tailwind utilities already used by both themes; no class string changes.
- i18n: `src/lib/i18n/data/en.json` (`component.agent.history` keys, `component.agent.knowledge_base_selector` keys) and `src/lib/i18n/data/pt.json` (same namespaces); all 25 keys verified present in both.
- `saaskit/angular` reference checkout `/home/demerson/development/saaskit/angular/src/agent/components/chat-history/` and `.../chat-knowledge-base-selector/` (read-only): same artifacts and gaps.
