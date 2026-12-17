# Entry component contract port — agent slice: chat code block + chat conversation

**Approved**: 2026-12-16 - user: "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez"

## Problem

This spec takes two roadmap rows of the shared `entry-component-contract-port` inventory in Lane B
(the `agent` entry), both assigned here by the orchestrator:

- row 46, `DcfChatCodeBlockComponent` (`ngx-decaf-chat-code-block`, added 2026-12-10 in
  `ae2bd906`), audited gap `off-palette hex #8b9cb3,#90cdf4,#9ae6b4,#cbd5e0`;
- row 47, `DcfChatConversationComponent` (`ngx-decaf-chat-conversation`, added 2026-12-10 in
  `ae2bd906`), audited gap `no IDecafComponent/base`.

Both components already live in their own folders with the six contract artifacts, `@Dynamic()`,
`OnPush`, `templateUrl`/`styleUrl` and a story with a closing `Dark mode` entry. The audit gaps are
real but understate the state of each folder:

- The code block's token map carries six off-palette hex values as CSS-variable fallbacks
  (`text-[var(--gx-code-comment,#8b9cb3)]` and siblings: `#8b9cb3`, `#9ae6b4`, `#f6ad55`,
  `#90cdf4`, `#d6bcfa`, `#cbd5e0`). The `--gx-code-*` hooks they fall back to are defined and
  consumed nowhere in the repository and documented nowhere, so the fallback is the only effect.
  Its theme also declares a `state` record (`copied`, `copyable`, `plain`) that no template or
  class reference renders — an unprovable slot, the same defect `confirmOverlay` was in the
  builder-dashboard slice. Its spec proves 7 top-level slots by `querySelector` and asserts the
  token/state values are truthy, never that each token type reaches the rendered DOM. The theme
  module carries no JSDoc. The README has no Consumer API, Gotchas or Testing section and no
  scoped test command.
- The conversation's class declares `implements AfterViewChecked, IDecafComponent`; the literal
  `implements IDecafComponent` the contract audits for is absent only because another interface
  comes first. Its theme module carries no JSDoc, its spec walks the theme generically through
  `Object.values` instead of naming and proving each slot, and its README has the same three
  missing sections.

The cost is a contract that reads as delivered but is not: an off-palette colour the styling rules
forbid, dead hooks defended by a test, and theme modules whose slots are not individually proven.
When this ships, both themes are documented under the component skill's `theme.ts` contract, every
declared slot and every token type is proven through the rendered DOM in a state that renders it,
the code block uses only the documented palette, the dead hooks are gone, and both READMEs carry the
contract sections with the scoped test command. No component behavior changes: the class strings
that stay move byte for byte, the token classes change value only (same hue families, palette
steps), and no input, output, signal, selector or i18n key moves.

## Shape

This reuses the contract folder and proof pattern already delivered in
`src/builders/dashboard/` (theme.ts + `expectSlotRendered` every-slot DOM walk) and
`src/harness-ui/projects/harness-workspace-picker/` (same walk). No new abstraction is introduced;
each component keeps its folder and its six artifacts, the tokenizer helper
(`tokenizeAgentChatCode`) and the transcript helper (`agentChatTranscriptMarkdown`) stay where they
are, and the two stories stay untouched.

1. `src/agent/components/chat-code-block/chat-code-block.component.ts` (exists) keeps every public
   member, input, output, signal, selector, `@Dynamic()`, `OnPush`, `implements IDecafComponent` and
   template/style pair.
2. `src/agent/components/chat-code-block/theme.ts` (exists) keeps `IChatCodeBlockTheme` +
   `chatCodeBlockTheme` (`as const satisfies`), documents them, drops the dead `state` record and
   expresses every token class with a documented palette utility.
3. `src/agent/components/chat-code-block/chat-code-block.component.spec.ts` (exists) proves every
   declared slot and every token type through the rendered DOM with an `expectSlotRendered` helper
   reading class strings from the theme.
4. `src/agent/components/chat-conversation/chat-conversation.component.ts` (exists) normalizes the
   class declaration to the literal `implements IDecafComponent` and changes nothing else.
5. `src/agent/components/chat-conversation/theme.ts` (exists) keeps `IChatConversationTheme` +
   `chatConversationTheme` byte for byte and documents them;
   `src/agent/components/chat-conversation/chat-conversation.component.spec.ts` (exists) proves the
   7 slots through the DOM by name, entering the states that gate them.
6. `src/agent/components/chat-code-block/README.md` (exists) and
   `src/agent/components/chat-conversation/README.md` (exists) gain the contract sections and the
   scoped `test:fast` command.

```mermaid
flowchart LR
    A["DcfChatCodeBlockComponent (exists)"] --> B["chat-code-block/theme.ts (exists)"]
    B --> C["chat-code-block.component.html (exists)"]
    A --> C
    D["chat-code-block.component.spec.ts (exists)"] --> B
    E["DcfChatConversationComponent (exists)"] --> F["chat-conversation/theme.ts (exists)"]
    F --> G["chat-conversation.component.html (exists)"]
    E --> G
    H["chat-conversation.component.spec.ts (exists)"] --> F
    I["src/stories/agent/chat-code-block.stories.ts (exists)"] --> A
    J["src/stories/agent/chat-conversation.stories.ts (exists)"] --> E
    K["src/agent/components/chat-code-block/README.md (exists)"] --> B
    L["src/agent/components/chat-conversation/README.md (exists)"] --> F
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both components keep their public members, inputs, outputs, models, signals and behavior; the conversation class only reorders the interfaces it implements |
| stored data | nothing to migrate - no persisted shape is touched; themes carry class strings only |
| readers | both component specs import `./theme` (unchanged module paths) and gain the every-slot walk; no barrel changes (`src/agent/public-api.ts` exports components, not themes; no consumer imports either theme constant) |

Data: none - the change moves and documents class strings; it reads and writes no stored data.

## Surface

None - nothing is consumed outside: both selectors, every input and model, the `copy` and
`download` outputs and every public handler keep their names, types and defaults; the themes stay
internal (not exported by `src/agent/public-api.ts`, no importer outside their own folders).

## Landing

None - no persisted schema, no new dependency, no public export and no external consumer binds to
the internal theme modules.

## Criteria

### S1: chat code block theme contract (P1)

The code block's token map is palette-only, its dead state hooks are gone, its theme is documented
and every slot is proven through the rendered DOM, without changing behavior.

**Acceptance Criteria**

1. The `chatCodeBlockTheme.tokens` map SHALL express all seven token types with documented palette
   utilities only — `plain` `text-neutral-100`, `comment` `italic text-gray-400`, `string`
   `text-success-300`, `number` `text-warning-300`, `keyword` `font-semibold text-primary-300`,
   `literal` `text-secondary-light-300`, `punctuation` `text-gray-300` — and the component `.ts`,
   `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex, zero functional colour
   literal, zero `color-mix` literal and no `--gx-code-*` hook.
2. The `IChatCodeBlockTheme` interface and `chatCodeBlockTheme` constant SHALL declare no `state`
   record, no template or class SHALL reference `theme.state`, and every remaining declared slot
   SHALL be rendered by at least one template or class reference.
3. The system SHALL document `src/agent/components/chat-code-block/theme.ts` with module JSDoc
   (`@module agent/components/chat-code-block/theme`), an `@interface IChatCodeBlockTheme` doc
   block, and a `@const chatCodeBlockTheme` / `@type {IChatCodeBlockTheme}` /
   `@memberOf module:agent/components/chat-code-block/theme` doc block, in the style of the
   delivered `src/builders/dashboard/theme.ts`.
4. The component spec SHALL keep its existing 16 tests without weakening any assertion and SHALL
   add an `expectSlotRendered` helper that asserts, reading each class string from
   `chatCodeBlockTheme`, every top-level slot (`root`, `header`, `title`, `copy`, `pre`, `code`,
   `token`) and every token type (`plain`, `comment`, `string`, `number`, `keyword`, `literal`,
   `punctuation`) through the rendered DOM in a state that renders it.
5. WHERE the old theme test asserted the dead `state` values, the spec SHALL replace it with the
   named slot walk (a stronger proof), and `README.md` SHALL gain What it is, Consumer API,
   behavior contracts, Gotchas and Testing sections, its Testing section naming
   `npm run test:fast -- --include='**/chat-code-block.component.spec.ts'`.
6. The component SHALL keep its selector `ngx-decaf-chat-code-block`, `templateUrl`/`styleUrl`,
   `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, `implements IDecafComponent`, `elementClass`,
   every public input and the `copy` output, and the story at
   `src/stories/agent/chat-code-block.stories.ts` SHALL stay untouched with its `Dark mode` entry.

### S2: chat conversation contract (P1)

The conversation class carries the mechanical contract literal, its theme is documented and every
slot is proven by name through the rendered DOM, without changing behavior.

**Acceptance Criteria**

7. The class declaration SHALL read `implements IDecafComponent, AfterViewChecked` (the literal
   `implements IDecafComponent` present), with no other change to the class, and the component
   SHALL keep `@Dynamic()`, `OnPush`, its selector, `templateUrl`/`styleUrl`, `elementClass`, every
   public input and the `download` output.
8. The system SHALL keep every class string of
   `src/agent/components/chat-conversation/theme.ts` byte for byte and SHALL document that module
   with JSDoc (`@module agent/components/chat-conversation/theme`), an
   `@interface IChatConversationTheme` doc block and a `@const chatConversationTheme` /
   `@type {IChatConversationTheme}` / `@memberOf module:agent/components/chat-conversation/theme`
   doc block, in the style of `src/builders/dashboard/theme.ts`.
9. The component spec SHALL keep its existing 19 tests without weakening any assertion and SHALL
   add an `expectSlotRendered` helper that asserts, reading each class string from
   `chatConversationTheme`, all seven slots by name through the rendered DOM — `root`, `transcript`,
   `empty`, `emptyMessage`, `toolbar` and `download` in the default state and `scroll` after
   `scrolledUp.set(true)` — replacing the generic `Object.values` walk with the stronger named walk.
10. The system SHALL add What it is, Consumer API, behavior contracts, Gotchas and Testing
    sections to `src/agent/components/chat-conversation/README.md`, its Testing section naming
    `npm run test:fast -- --include='**/chat-conversation.component.spec.ts'`, and the story at
    `src/stories/agent/chat-conversation.stories.ts` SHALL stay untouched with its `Dark mode` entry.

### S3: shared proof and gates (P1)

The mechanical contract gate and the shared roadmap gate are green at the reviewed HEAD.

**Acceptance Criteria**

11. The system SHALL leave
    `workdocs/ai/specs/features/entry-component-contract-port-chat-code-block-conversation/check-chat-code-block-conversation-contract.mjs`
    exiting 0 in default mode and in `--contract` mode, and
    `workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` exiting 0
    with rows 46 and 47 reading
    `in spec entry-component-contract-port-chat-code-block-conversation` in both `roadmap.md` and
    `evidence/inventory.tsv` while rows 45 and 48 stay outside this spec. Neither shared file is
    edited by this delivery: every status and gap change is reported in `REPORT.md` for the
    orchestrator to fold at close.
12. The scoped unit run SHALL pass both component specs in ONE call
    (`npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'`),
    and `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit` and
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other roadmap row (the later `agent` rows 51, 53, 62, 93, 94, 105, 133 and the other entries) | They belong to later waves and other lanes; Lane B owns only rows 46 and 47 |
| The tokenizer (`tokenizeAgentChatCode`) and its language tables | Its behavior is proven and untouched; the change is the theme class map, not the scanner |
| The conversation transcript helper (`agentChatTranscriptMarkdown`) and the download flow | Behavior proven by the existing 19 tests and unchanged |
| Editing either story, its story spec, or its `Dark mode` entry | Both stories already satisfy the storybook contract (title, location, dark entry); no input, output or variant changes |
| i18n catalogs (`src/lib/i18n/data/en.json` / `pt.json`) | Every key the two templates use already exists in both catalogs; no key is added, renamed or removed |
| Adding `ChangeDetectionStrategy.OnPush` anywhere or removing it | POLICY 2026-12-16: an existing `OnPush` is kept, a missing one is not added; both components already declare it |
| Moving either component into a different folder or renaming files | The six artifacts already live together in each folder; no program gap names a move |
| Reactivating the `--gx-code-*` hooks as published CSS variables | Nothing defines, consumes or documents them; the palette utilities are the documented styling vocabulary (flagged decision) |
| Running the full suite, `npm run test:app`, `storybook:build`, `build:lib` or Playwright | No demo-app or story file changes; the scoped run, lint and the two typechecks settle this change, and it is not packaging-visible |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the gate fails if one appears in the spec folder |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Rows 46 and 47 together, as two sequential slices of one spec | The orchestrator assigned both to this spec; the components share no product file (only the roadmap files, which this delivery does not edit), and each folder is small | y |
| Palette mapping for syntax tokens | `comment` gray-400, `string` success-300, `number` warning-300, `keyword` primary-300, `literal` secondary-light-300, `punctuation` gray-300 | These are the documented scales in `src/tailwind.theme.css`; each is a light step (300) that keeps the hue family of the replaced hex on the permanent `bg-neutral-950` surface and stays legible (same approach as the delivered builder-dashboard palette classes) | n |
| `--gx-code-*` hooks | Drop them; the fallback hex was their only effect | Defined, consumed and documented nowhere in the repository; the component README does not mention them; keeping them would need a hex or an extra variable layer for no consumer | n |
| Dead `state` record | Remove `copied`, `copyable`, `plain` from the interface and the constant | No template or class reference renders them; the program's theme decision requires every declared slot to be proven through the DOM, and an unrenderable slot cannot be (same call as `confirmOverlay` in row 15) | n |
| Conversation interface order | Reorder to `implements IDecafComponent, AfterViewChecked` | The program audit reads the literal `implements IDecafComponent`; the semantic contract is already met, so a reorder settles the mechanical reader with zero behavior change | n |
| Theme JSDoc | Required on both theme modules in the delivered builder-dashboard style | The component skill mandates theme.ts JSDoc (`@module`, `@interface`, `@const`, `@memberOf`); the delivered theme is the reference style | y |
| README sections | Add What it is, Consumer API, behavior contracts, Gotchas and Testing to both READMEs | The program contract and the component skill require the LLM-facing README with Consumer API, Gotchas and the scoped test command; the existing content is preserved, only re-sectioned and completed | y |
| Demo-app run (`npm run test:app`) | Not required | Grep over `src/app` finds no import of either component (no app model, page or route uses them); the library typecheck covers the entry | y |
| `saaskit/angular` counterpart | Inspected; it holds the same component, theme, spec and README files with formatting-only differences (quote style, union layout) and the same gaps | Owner instructed to inspect the reference for a partial migration; nothing there is migrated further than this checkout, so the port is contract alignment here | y |
| Story state | Untouched: both already declare title, location and the closing `Dark mode` entry | No input, output or variant changes, so the storybook skill's trigger does not fire | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the saaskit reference has the same code and the
same gaps, and the contract is defined by the program policy, the component skill and the roadmap
rows.

## Sources

- Owner decision, 2026-12-16 (verbatim): "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez".
- Orchestrator assignment, 2026-12-16: rows 46 and 47 are assigned to `entry-component-contract-port-chat-code-block-conversation`; both are planned here sequentially even though they share no product file.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 46 and 47, `evidence/inventory.tsv` rows 46 and 47; neighbours 45 and 48 `ported`).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added to an existing component; the graph editor is excluded.
- Delivered slice of the same shape: `workdocs/ai/specs/.history/entry-component-contract-port-builder-dashboard/` (plan, checks, contract gate, evidence index) and its code `src/builders/dashboard/` (`theme.ts` JSDoc style, `expectSlotRendered`).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, palette-only rule, README contract), `decaf-angular-styling` (palette and dark rules), `decaf-angular-testing` (theme slot proof through the DOM), `decaf-angular-storybook` (story location and dark entry).
- Current state: `src/agent/components/chat-code-block/chat-code-block.component.ts` (`@Dynamic()` at 278, `templateUrl`/`styleUrl` at 281-282, `OnPush` at 285, `implements IDecafComponent` at 287, `tokenizeAgentChatCode` at 179-275), `theme.ts` (interface at 3-13, `tokens` hex fallbacks at 27-32, dead `state` at 12 and 34-38), `chat-code-block.component.html` (token binding at 15, no `theme.state`), `chat-code-block.component.spec.ts` (16 tests; partial theme walk at 251-265, `state` truthiness at 264), `README.md` (no Consumer API/Gotchas/Testing sections); `src/agent/components/chat-conversation/chat-conversation.component.ts` (`implements AfterViewChecked, IDecafComponent` at 41), `theme.ts` (interface at 1-9, constant at 11-23, no JSDoc), `chat-conversation.component.spec.ts` (19 tests; generic theme walk at 322-335), `README.md` (no Consumer API/Gotchas/Testing sections); stories `src/stories/agent/chat-code-block.stories.ts` (`title: 'Libraries/Agent/Code Block'`, `DarkMode` at the end) and `src/stories/agent/chat-conversation.stories.ts` (`title: 'Libraries/Agent/Chat Conversation'`, `DarkMode` at the end).
- Palette source: `src/tailwind.theme.css` (`--color-primary-*`, `--color-secondary-light-*`, `--color-success-*`, `--color-warning-*`, `--color-error-*` scales; neutrals are Tailwind `gray-*`/`neutral-*`).
- i18n: `src/lib/i18n/data/en.json` (`component.agent.codeBlock` at 257-261, `component.agent.conversation` at 642-647) and `src/lib/i18n/data/pt.json` (same namespaces); no key changes.
- `saaskit/angular` reference checkout `/home/demerson/development/saaskit/angular/src/agent/components/chat-code-block/` and `.../chat-conversation/` (read-only): same artifacts and gaps, formatting-only differences.
