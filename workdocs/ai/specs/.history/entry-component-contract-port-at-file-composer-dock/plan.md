# Entry component contract port — files slice: at-file composer and dock

**Approved**: 2026-12-16 - user: "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez"

## Problem

This spec takes roadmap rows 123 and 124 of the shared `entry-component-contract-port` inventory,
both assigned here by the orchestrator as two slices of one spec (Lane D, the `files` entry):

- row 123, `AtFileComposerComponent` (`ngx-decaf-at-file-composer`, added 2026-11-19 in
  `15175932`), audited gaps `no theme.ts; no README; no dark story; no @Dynamic; no
  IDecafComponent/base; off-palette hex #1a237e,#78909c,#90caf9,#b91c1c`;
- row 124, `AtFileDockComponent` (`ngx-decaf-at-file-dock`, added 2026-11-19 in `15175932`), audited
  gaps `no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex
  #0f172a,#0f766e,#b91c1c,#cbd5e1`.

The audit is accurate and understates the state of each folder. Both components live in their own
folders with `.html`, `.scss` and a spec, but neither carries `theme.ts`, a README, `@Dynamic()` or
`IDecafComponent`, and neither reacts to the dark palette: every visual rule sits in BEM hook classes
whose CSS lives in the component `.scss`, with off-palette CSS-variable fallbacks
(`var(--gx-danger-fg, #b91c1c)`, `var(--gx-border-soft, #cbd5e1)`, `var(--gx-text-strong, #0f172a)`,
`var(--gx-teal-focus-strong, #0f766e)`, `var(--gx-surface, #ffffff)`) that no other file in the
repository defines. The composer's own JSDoc carries the treating-copy of those literals in its
`@mermaid` init block (`#e3f2fd`, `#90caf9`, `#1a237e`, `#78909c`, `#fce4ec`, `#e8f5e9`). The composer
story (`src/stories/files/at-file-composer.stories.ts`, 57 lines) has five stories and no closing
`Dark mode` entry, no output spy and no story spec; the dock story (84 lines) has its dark entry but
hand-rolls the dark decorator instead of using the shared `enterDarkMode()` helper. Both components
declare `styleUrls` instead of the component skill's `styleUrl`.

The cost is a contract that reads as delivered but is not: the files entry cannot be themed through
the shared class-slot contract, neither surface follows the media service's dark palette like every
contract-compliant component, a consumer cannot register them through the decaf dynamic registry,
and the next component copies a folder without README or theme. When this ships, both components
carry the six contract artifacts, every look comes from component `theme.ts` slots made of palette
Tailwind utilities with `dark:` counterparts (their legacy hook classes preserved so existing
selectors keep working), they register through `@Dynamic()` and react to the dark palette through
`NgxMediaService`, their READMEs document the API and the gotchas, and their stories prove every
state in light and dark. Nothing changes for a consumer: every input, output, signal, selector,
emitted value and i18n key keeps its name and behavior, and the rendered class strings change only
by gaining palette utilities and dark pairs.

## Shape

This reuses the contract folder and proof pattern already delivered in
`src/harness-ui/workspaces/harness-file-preview/` (theme.ts + `expectSlotRendered` every-slot DOM
walk + `IDecafComponent` + the media-service dark effect), `src/harness-ui/providers/harness-provider-manager/`
(theme slots that ride the legacy hook class plus Tailwind utilities in one string, and the
`elementClass()` root binding) and `src/builders/dashboard/` (theme.ts as the folder's only
constants module). No new abstraction is introduced; each component keeps its folder, its class name
and its current data flow. The rules that change an outcome stay in the component classes: the dock's
`draftMentions` filtering over the index, and the composer's settings/index load, `@` query state,
picker delegation, reference insertion, paste protection and error mapping.

1. `AtFileDockComponent` (`src/files/components/at-file-dock/at-file-dock.component.ts`, exists)
   renders through `at-file-dock.component.html` (exists) binding the slots of
   `src/files/components/at-file-dock/theme.ts` (new), and keeps emitting `remove` and `open`.
2. `AtFileComposerComponent` (exists;
   `src/files/components/at-file-composer/at-file-composer.component.ts`) renders through
   `at-file-composer.component.html` (exists) binding
   `src/files/components/at-file-composer/theme.ts` (new), and keeps wrapping `ngx-decaf-chat-composer`
   with `ngx-decaf-at-file-picker` and `ngx-decaf-at-file-dock` (exists).
3. `src/files/index.ts` (exists) keeps exporting both classes from their current paths; the composer
   `.ts`/`.html` keep importing the picker and dock classes (exists).
4. out: `src/stories/files/at-file-composer.stories.ts` (exists) gains the closing `Dark mode` story,
   the `fn()` output spies and a new `at-file-composer.stories.spec.ts` (new);
   `src/stories/files/at-file-dock.stories.ts` (exists) switches its hand-rolled dark decorator to
   `enterDarkMode()` (exists).

```mermaid
flowchart LR
    A["AtFileDockComponent (exists)"] --> B["at-file-dock.component.html (exists)"]
    B --> C["at-file-dock/theme.ts (new)"]
    A --> D["IDecafComponent + NgxMediaService (exists)"]
    E["AtFileComposerComponent (exists)"] --> F["at-file-composer.component.html (exists)"]
    F --> G["at-file-composer/theme.ts (new)"]
    E --> D
    E --> H["AtFileDockComponent (exists)"]
    E --> I["AtFilePickerComponent (exists)"]
    E --> J["DcfChatComposerComponent (exists)"]
    K["src/files/index.ts (exists)"] --> A
    K --> E
    L["at-file-dock.component.spec.ts (exists)"] --> C
    M["at-file-composer.component.spec.ts (exists)"] --> G
    N["at-file-composer.stories.ts (exists)"] --> E
    O["at-file-composer.stories.spec.ts (new)"] --> N
    P["at-file-dock.stories.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, every input with its default (`value`, `sessionId`, `disabled`, `running`, `placeholder`; `draft`, `indexed`, `enabled`), every output (`valueChange`, `send`, `stop`, `slashQuery`, `openPath`; `remove`, `open`), every signal/computed and every emitted payload keep their names, types and behavior; the only additions are the `IDecafComponent` members (`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), `@Dynamic()` and the dark-palette reaction |
| stored data | nothing to migrate - nothing is persisted; the composer keeps issuing the same `GET /files/settings` and `GET /files/search` calls through `AtFileService` and the dock keeps rendering only what the caller passes |
| readers | `src/files/index.ts` exports the same classes from the same paths; only in-repo readers are the composer template (imports `AtFileDockComponent`/`AtFilePickerComponent`), the two component specs and the stories; no `src/app` file imports the files entry (`grep` over `src/app` returns none) |

Data: none - the change moves class strings from `.scss` into `theme.ts` and adds contract members;
it reads and writes no stored or fetched shape beyond what the components already call.

## Surface

None - nothing is consumed outside: the selectors `ngx-decaf-at-file-composer` /
`ngx-decaf-at-file-dock`, every input with its default, the outputs and their payloads
(`AtFileEntry`, `{ start, end }`, `string | null`, `void`), the exported classes, the `at.file.*`
i18n keys and the `AtFileService` calls keep their names and types. `IDecafComponent` only adds
optional members; no existing signature changes.

## Landing

None - no persisted schema, no new dependency and no external consumer binds to a deep module; the
`theme.ts` pattern, `@Dynamic()`, `IDecafComponent` and the secondary entry already exist in the
repository, and the class files stay where they are.

## Slices

Two slices, each independently verifiable and committed separately. The dock goes first: the
composer template renders `<ngx-decaf-at-file-dock>` and the composer spec asserts the dock's
rendered hook classes, so the dock's DOM contract is stable before the composer changes.

1. **S1 - `AtFileDockComponent` contract.** Create `theme.ts`, convert the template to slot
   bindings, reduce the `.scss` to `:host`, add `@Dynamic()` + `IDecafComponent` + the dark effect,
   prove every slot and the dark reaction in the spec, write the README, and switch the story's dark
   decorator to `enterDarkMode()`.
2. **S2 - `AtFileComposerComponent` contract.** The same for the composer (theme slots `root`,
   `surface`, `picker`, `error`; drop the mermaid init colour line), plus the composer story's
   closing `Dark mode`, the `fn()` output spies and the new story spec.

## Criteria

### S1: `AtFileDockComponent` contract (AC 1-10)

**Acceptance Criteria**

1. The dock SHALL carry the six contract artifacts in `src/files/components/at-file-dock/` -
   `at-file-dock.component.ts`, `at-file-dock.component.html`, `at-file-dock.component.scss`,
   `theme.ts`, `README.md` and `at-file-dock.component.spec.ts` - and `src/files/index.ts` SHALL
   keep exporting `AtFileDockComponent` from `./components/at-file-dock/at-file-dock.component.js`.
2. The class SHALL render through `templateUrl` and `styleUrl` for its `.html`/`.scss` pair, SHALL
   declare no inline `template`, `styles` or `host` metadata, SHALL keep the selector
   `ngx-decaf-at-file-dock`, the inputs `draft` (default `''`), `indexed` (default `[]`) and
   `enabled` (default `true`), the outputs `remove` and `open`, and the `AgentTranslateFallbackPipe`
   import, and SHALL NOT declare a `ChangeDetectionStrategy` (POLICY 2026-12-16 keeps an existing
   one and never adds one to an existing component).
3. The dock `theme.ts` SHALL export `IAtFileDockTheme` and `atFileDockTheme` declared
   `as const satisfies IAtFileDockTheme`, and the theme SHALL declare exactly the slots `root`,
   `row`, `path` and `remove`; each slot SHALL keep the hook class it renders today (`at-file-dock`,
   `at-file-dock__row`, `at-file-dock__path`, `at-file-dock__remove`), SHALL add only Tailwind
   palette utilities with their `dark:` counterparts, and SHALL be referenced by the template or the
   class. The component SHALL expose the constant as its `theme` property.
4. The dock template SHALL bind `[class]="elementClass()"` on the root element of the rendered dock,
   SHALL bind the remaining slots through `[class]="theme.<slot>"`, and SHALL keep the existing
   `role="group"`, translated `aria-label`, `data-at-file-dock`, `data-at-file-row`, the path
   button's `[attr.title]` and the remove button's translated `aria-label`.
5. The dock `.component.ts`, `.component.html`, `.component.scss` and `theme.ts` SHALL carry zero
   off-palette hex values, zero functional colour literals (`rgb`/`rgba`/`hsl`/`hsla` other than
   white/black alpha), zero `color-mix` literals and no `--gx-*` custom-property hook; the `.scss`
   SHALL keep only the `:host { display: block }` rule.
6. The dock class SHALL implement `IDecafComponent` with the `className` input, a generated `uid`
   default prefixed `dcf-at-file-dock-`, the `locale` model, the `refreshing` model, the
   `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the `root`
   slot with the caller classes, and SHALL carry `@Dynamic()` above `@Component`.
7. WHILE `enableDarkMode` is `true` and `NgxMediaService.isDarkModeSignal()` reports dark, the dock SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` (`dcf-palette-dark`) on its host inside `untracked`; WHEN the signal turns light or `enableDarkMode` is `false`, it SHALL remove the class.
8. The five existing dock behaviour tests SHALL pass without weakening any assertion, and the spec
   SHALL keep proving the indexed-only filtering, the hidden states (no mentions, disabled), the
   emitted removal span (read back against the draft text) and the emitted relative path, plus the
   `role="group"` name and the per-row remove label.
9. The dock README SHALL document What it is, the Consumer API (three inputs, two outputs), the DOM
   and selector contract (`data-at-file-dock`, `data-at-file-row`, the hook classes), the behavior
   contracts, the Gotchas and a Testing section naming
   `npm run test:fast -- --include='**/at-file-dock.component.spec.ts'`.
10. The dock story SHALL keep the meta `Libraries/Files/At File Dock` and its four exports
    (`Default`, `Disabled`, `NoMentions`, `DarkMode` with name `Dark mode`), the `Dark mode` entry
    SHALL enter dark through the shared `enterDarkMode()` decorator and carry the in-canvas theme
    toggle through `darkModeTemplate`, and `at-file-dock.stories.spec.ts` SHALL keep passing
    unchanged.

### S2: `AtFileComposerComponent` contract (AC 11-22)

**Acceptance Criteria**

11. The composer SHALL carry the six contract artifacts in
    `src/files/components/at-file-composer/` - `.component.ts`, `.component.html`, `.component.scss`,
    `theme.ts`, `README.md` and `.component.spec.ts` - and `src/files/index.ts` SHALL keep exporting
    `AtFileComposerComponent` from `./components/at-file-composer/at-file-composer.component.js`.
12. The class SHALL render through `templateUrl` and `styleUrl`, SHALL declare no inline `template`,
    `styles` or `host` metadata, SHALL keep the selector `ngx-decaf-at-file-composer`, the inputs
    `value` (default `''`), `sessionId` (default `null`), `disabled` (default `false`), `running`
    (default `false`) and `placeholder` (default `null`), the outputs `valueChange`, `send`, `stop`,
    `slashQuery` and `openPath`, the `imports` array (`AgentTranslateFallbackPipe`,
    `DcfChatComposerComponent`, `AtFilePickerComponent`, `AtFileDockComponent`), and SHALL NOT
    declare a `ChangeDetectionStrategy`.
13. The composer `theme.ts` SHALL export `IAtFileComposerTheme` and `atFileComposerTheme` declared
    `as const satisfies IAtFileComposerTheme` with exactly the slots `root`, `surface`, `picker` and
    `error`; each slot SHALL keep its hook class (`at-file-composer`, `at-file-composer__surface`,
    `at-file-composer__picker`, `at-file-composer__error`), SHALL add only palette Tailwind utilities
    with `dark:` counterparts, and SHALL be referenced by the template or the class. The component
    SHALL expose the constant as its `theme` property.
14. The composer spec SHALL prove every one of the four slots through the rendered DOM with
    `expectSlotRendered` reading the class string from `atFileComposerTheme`, entering the state that
    renders each gated slot: the root and surface on mount, the picker with an active `@` query, and
    the error with a failing `GET /files/settings` request.
15. The composer `.component.ts`, `.component.html`, `.component.scss` and `theme.ts` SHALL carry
    zero off-palette hex values, zero functional colour literals (white/black alpha aside), zero
    `color-mix` literals and no `--gx-*` hook; the `@mermaid` sequence diagram in the class JSDoc
    SHALL stay, with its `%%{init: ... themeVariables ...}%%` colour line removed; the `.scss` SHALL
    keep only the `:host { display: block }` rule.
16. The composer class SHALL implement `IDecafComponent` with the six members of AC 6 (its `uid`
    default prefixed `dcf-at-file-composer-`), SHALL carry `@Dynamic()`, and its root element SHALL
    bind `[class]="elementClass()"` while keeping `(paste)="onPaste($event)"`.
17. WHILE `enableDarkMode` is `true` and the media service reports dark, the composer SHALL toggle
    `dcf-palette-dark` on its host inside `untracked`; WHEN the signal turns light or
    `enableDarkMode` is `false`, it SHALL remove the class.
18. The fourteen existing composer behaviour tests SHALL pass without weakening any assertion -
    settings/index load over `GET /files/settings` + `GET /files/search`, `slashQuery` re-emission,
    the `@` query opening the picker, directory/file insertion with and without the trailing slash,
    picker navigation delegation, paste protection on and off, dock removal, the three error-rendering
    branches, the disabled-settings inert state and the truncated note - and the template SHALL keep
    rendering `ngx-decaf-chat-composer`, `ngx-decaf-at-file-picker` and `ngx-decaf-at-file-dock`.
19. The composer README SHALL document What it is, the Consumer API (five inputs, five outputs), the
    behavior contracts (settings load, lazy index load, `@` query lifecycle, paste protection, error
    mapping), the Gotchas, the DOM and selector contract and a Testing section naming
    `npm run test:fast -- --include='**/at-file-composer.component.spec.ts'`.
20. The composer story SHALL keep the meta `Libraries/Files/At File Composer` and the stories
    `Default`, `Running`, `Disabled`, `BackendUnavailable` and `Settings`, SHALL wire the five
    outputs with `fn()` in the meta args, and SHALL add a closing `Dark mode` story entering dark
    through `enterDarkMode()` and carrying the in-canvas toggle; a new
    `at-file-composer.stories.spec.ts` SHALL assert the meta and every story; `npm run
    storybook:build` SHALL exit 0 with the changed stories.
21. The shared roadmap SHALL reserve rows 123 (`AtFileComposerComponent`) and 124
    (`AtFileDockComponent`) for this spec in `roadmap.md` and `evidence/inventory.tsv` - status
    `pending` or `in spec entry-component-contract-port-at-file-composer-dock`, never another spec -
    and row 125 (`AtFilePickerComponent`) SHALL stay outside this spec; at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-at-file-composer-dock/check-at-file-composer-dock-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
22. The scoped unit run SHALL pass `at-file-dock.component.spec.ts`,
    `at-file-composer.component.spec.ts`, `at-file-dock.stories.spec.ts` and
    `at-file-composer.stories.spec.ts`; `rtk proxy npm run lint`,
    `npx tsc -p tsconfig.spec.json --noEmit` and
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass; and `evidence/index.md` SHALL
    record every gate command with its real output at the reviewed HEAD.

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other roadmap row, including rows 125 `AtFilePickerComponent` and 126 `AtFileSettingsComponent` | The picker and settings rows belong to the next wave; the composer story's `Settings` story keeps rendering the untouched settings panel |
| Moving `AtFileService`, `utils.ts`, `types.ts` or `locales.ts` into the component folders | Entry-level shared modules; no row gap names them, and `AtFileService`'s own JSDoc mermaid literals are outside these two components' own files (the contract audits the component folder only) |
| Changing any rendered copy, i18n key, spacing, or the picker's internal markup | The change is contract alignment: the look moves from `.scss` rules into palette utilities, no product surface changes; `at.file.*` keys stay in `src/files/locales.ts` |
| Adding or removing `ChangeDetectionStrategy.OnPush` | POLICY 2026-12-16: an existing component that lacks it stays without it |
| Adding new BEM hook classes or renaming the existing ones | The styling contract keeps the legacy `*__*` hooks only so existing selectors and specs keep working; new code adds none |
| An entry-level `src/files/README.md` | None exists today and no row gap names one; components get their own READMEs |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the contract gate fails if one appears in the spec folder |
| Touching `src/files/components/at-file-picker/**` or `at-file-settings/**` | Other lane rows; the composer only consumes the picker by tag |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Both 123 and 124, one spec, two slices | The orchestrator assigned both to this lane explicitly; the folders share no file (the composer imports the dock class by tag, a read-only dependency), and the dock's DOM contract must be stable before the composer slice | y |
| Theme slot shape | Keep the current hook class inside each slot string and append Tailwind utilities with `dark:` counterparts | Delivered precedent: `src/harness-ui/providers/harness-provider-manager/theme.ts` slots ride the legacy hook class plus utilities in one string; the styling rule keeps existing hooks untouched for now | n |
| Where the visual rules live | Every visual rule moves from the `.scss` into the theme slots; the `.scss` keeps only `:host { display: block }` | The theme contract makes `theme.ts` the folder's class-map home; delivered ports reduced their stylesheets to the host rule | n |
| Mermaid colour line | Remove the `%%{init: ... themeVariables ...}%%` line, keep the `sequenceDiagram` block | The delivered `harness-provider-manager` port removed the same init line from its JSDoc diagram; the diagram content is documentation, the colour literals are the audited gap | n |
| `styleUrl` vs `styleUrls` | Convert both components to `styleUrl` | The component skill fixes styles in `styleUrl`; the delivered contract folders all declare `styleUrl` | n |
| Composer story scope | Add the closing `Dark mode`, wire the five outputs with `fn()` and add a story spec | Row 123's gap names the missing dark story; the storybook coverage rule requires every output wired and the dock's story already carries a spec | n |
| Dock story dark decorator | Replace the hand-rolled decorator with `enterDarkMode()` | The storybook rule names `enterDarkMode()` as the only dark entry; behavior (class, storage, colorScheme) is identical | n |
| `@Dynamic()` on both components | Add it | The contract requires it on every library component; standalone direct imports keep working and the registry gains the tags | n |
| Dark palette stub in both specs | Provide a `NgxMediaService` stub (signal + `toggleClass` toggling the host class) in TestBed | The delivered `harness-file-preview` spec uses the same stub; it makes the effect assertion deterministic in jsdom | n |
| `files` entry README | Not created | No entry README exists and no row gap names one; the entry README pattern applies only where it already exists | n |
| `@decaf-ts/for-angular` counterpart | None (`saaskit: none` for both rows) | The roadmap audit records no counterpart, and both components were added here | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the contract is defined by the program policy,
the component skill and the roadmap rows.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez".
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 123-124; `evidence/inventory.tsv` rows 123-124; row 125 `pending`).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added to an existing component.
- Delivered slices of the same shape: `workdocs/ai/specs/.history/entry-component-contract-port-scoped-credentials-integrations/` (two rows, one spec, three slices, contract gate + evidence index) and `workdocs/ai/specs/.history/entry-component-contract-port-builder-dashboard/` (theme.ts + every-slot DOM walk).
- Contract implementation analogs: `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts` (`@Dynamic()` line 346, `OnPush` 350, `implements IDecafComponent` 355, `theme` 357, media effect 386-391) and its spec (`NgxMediaService` stub 69-82, `expectSlotRendered` 86-91, dark test 299-307); `src/harness-ui/providers/harness-provider-manager/theme.ts` (hook + utility slots 129-158) and its template (line 1 `[class]="elementClass()"`).
- Current state, dock: `src/files/components/at-file-dock/at-file-dock.component.ts` (61 lines; selector 27, `templateUrl` 28, `styleUrls` 29, class 33, inputs 35-39, outputs 42-44, `mentions` 47-50, `removeMention` 58); `.html` (29 lines; root div 2-7, row 9, path button 10-17, remove button 18-25); `.scss` (48 lines; host 1-3, hex fallbacks at 17, 27, 38, 46); spec (90 lines, 5 tests); story `src/stories/files/at-file-dock.stories.ts` (84 lines; meta 22, `DarkMode` 66 with the hand-rolled decorator 68-76, `darkModeTemplate` 78); story spec (3 tests).
- Current state, composer: `src/files/components/at-file-composer/at-file-composer.component.ts` (262 lines; selector 36, `templateUrl` 37, `styleUrls` 38, imports 39, inputs 44-52, outputs 55-63, signals 72-84, computeds 87-91, `@mermaid` block 113-135); `.html` (56 lines; root div 1-4, dock 5-11, picker `@if` 14-25, chat composer 27-41, error 44-55); `.scss` (27 lines; hex fallback at 25); spec (324 lines, 14 tests); story `src/stories/files/at-file-composer.stories.ts` (57 lines; meta 15, `Default` 32, `Running` 35, `Disabled` 40, `BackendUnavailable` 48, `Settings` 51; no dark, no `fn()`); no story spec.
- Public surface: `src/files/index.ts` (exports 10-19) and `src/files/public-api.ts` (6 lines); no `src/app` consumer.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts, `IDecafComponent`, `@Dynamic`, `styleUrl`, README), `decaf-angular-styling` (OOCSS utility-first, palette and dark rules), `decaf-angular-storybook` (`enterDarkMode`, `darkModeTemplate`, output spies, story location), `decaf-angular-testing` (theme slot proof through the DOM, validation chain).
- Story helpers: `src/stories/utils/dark-mode.ts` (`darkModeTemplate` frame, `enterDarkMode` 62-73) and `src/stories/utils/story-meta.ts` (`getStoryMeta`).
