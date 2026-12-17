# Entry component contract port — files slice: at-file picker and settings

**Approved**: 2026-12-17 - user: "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez"

## Problem

This spec takes roadmap rows 125 and 126 of the shared `entry-component-contract-port` inventory,
both assigned here by the orchestrator as two slices of one spec (Lane H, the `files` entry):

- row 125, `AtFilePickerComponent` (`ngx-decaf-at-file-picker`, added 2026-11-19 in `15175932`),
  audited gaps `no theme.ts; no README; no @Dynamic; no IDecafComponent/base; off-palette hex
  #0f172a,#64748b,#cbd5e1`;
- row 126, `AtFileSettingsComponent` (`ngx-decaf-at-file-settings`, added 2026-11-19 in
  `15175932`), audited gaps `no theme.ts; no README; no dark story; no @Dynamic; no
  IDecafComponent/base; off-palette hex #0f172a,#0f766e,#64748b,#b91c1c`.

The audit is accurate and understates the state of each folder. Both components live in their own
folders with `.html`, `.scss` and a spec (picker 9 tests, settings 14 tests), but neither carries
`theme.ts`, a README, `@Dynamic()` or `IDecafComponent`, and neither reacts to the dark palette:
every visual rule sits in BEM hook classes whose CSS lives in the component `.scss`, with off-palette
CSS-variable fallbacks (`var(--gx-border-soft, #cbd5e1)`, `var(--gx-surface, #ffffff)`,
`var(--gx-text-strong, #0f172a)`, `var(--gx-text-muted, #64748b)`, `var(--gx-teal-fg, #0f766e)`,
`var(--gx-danger-fg, #b91c1c)`, `var(--gx-surface-wash, rgba(13, 148, 136, 0.14))`,
`var(--gx-border-soft, #e2e8f0)`) that no other file in the repository defines, plus a functional
colour literal in the picker's panel shadow. Both declare `styleUrls` instead of the component
skill's `styleUrl`. The picker story (`src/stories/files/at-file-picker.stories.ts`, 102 lines) has
seven stories and a `Dark mode` entry that hand-rolls the dark decorator instead of using the shared
`enterDarkMode()` helper; the settings panel has no story at all (only embedded inside the composer
story's `Settings` render).

The cost is a contract that reads as delivered but is not: the files entry cannot be themed through
the shared class-slot contract, neither surface follows the media service's dark palette like every
contract-compliant component, a consumer cannot register them through the decaf dynamic registry,
and the next component copies a folder without README or theme. When this ships, both components
carry the six contract artifacts, every look comes from component `theme.ts` slots made of palette
Tailwind utilities with `dark:` counterparts (their legacy hook classes preserved so existing
selectors keep working), they register through `@Dynamic()` and react to the dark palette through
`NgxMediaService`, their READMEs document the API and the gotchas, the picker's dark story uses the
shared decorator, and the settings panel gains its own story in light and dark. Nothing changes for
a consumer: every input, output, selector, emitted value and i18n key keeps its name and behavior,
and the rendered class strings change only by gaining palette utilities and dark pairs.

## Shape

This reuses the contract folder and proof pattern already delivered in the same entry by rows
123/124 (`src/files/components/at-file-dock/` and `at-file-composer/`: theme.ts with hook + utility
slots, `expectSlotRendered` every-slot DOM walk, `IDecafComponent`, the `NgxMediaService` dark
effect, README, dark story through `enterDarkMode()`). No new abstraction is introduced; each
component keeps its folder, its class name and its current data flow: the picker still ranks caller
entries through `rankEntries`/`candidateRows` and emits `pick`; the settings panel keeps its
`AtFileService` GET/PUT flow, scope switching, rule validation and error mapping.

1. `AtFilePickerComponent` (exists; `src/files/components/at-file-picker/at-file-picker.component.ts`)
   renders through `at-file-picker.component.html` (exists) binding the slots of a new
   `src/files/components/at-file-picker/theme.ts` (new), and keeps emitting `pick`.
2. `AtFileSettingsComponent` (exists; `src/files/components/at-file-settings/at-file-settings.component.ts`)
   renders through `at-file-settings.component.html` (exists) binding a new
   `src/files/components/at-file-settings/theme.ts` (new), keeping its `AtFileService` reads and
   writes.
3. `src/files/index.ts` (exists) keeps exporting both classes from their current paths; the
   composer `.ts`/`.html` keep importing the picker class (exists) and its spec keeps selecting the
   picker's hook classes.
4. out: `src/stories/files/at-file-picker.stories.ts` (exists) switches its hand-rolled dark
   decorator to `enterDarkMode()` (exists); `src/stories/files/at-file-settings.stories.ts` (new)
   with `at-file-settings.stories.spec.ts` (new) renders the panel from a stubbed `AtFileService`
   provider (exists).

```mermaid
flowchart LR
    A["AtFilePickerComponent (exists)"] --> B["at-file-picker.component.html (exists)"]
    B --> C["at-file-picker/theme.ts (new)"]
    A --> D["IDecafComponent + NgxMediaService (exists)"]
    E["AtFileSettingsComponent (exists)"] --> F["at-file-settings.component.html (exists)"]
    F --> G["at-file-settings/theme.ts (new)"]
    E --> D
    E --> S["AtFileService (exists)"]
    H["src/files/index.ts (exists)"] --> A
    H --> E
    I["at-file-picker.component.spec.ts (exists)"] --> C
    J["at-file-settings.component.spec.ts (exists)"] --> G
    K["at-file-picker.stories.ts (exists)"] --> A
    L["at-file-settings.stories.ts (new)"] --> E
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, every input with its default (`files`, `query`, `loading`, `truncated`, `disabled`; `workspace`), the `pick` output, every signal/computed (`activeIndex`, `candidates`, `listId`; `settings`, `scope`, `mode`, `pattern`, `caseSensitive`, `saving`, `error`, `rules`, `canUseWorkspace`), every method (`move`, `pickActive`, `choose`, `activeId`; `ngOnInit`, `load`, `setMode`, `setScope`, `toggleEnabled`, `togglePastedMentions`, `addRule`, `removeRule`, `restoreDefaults`, `clearWorkspace`) and every emitted payload keep their names, types and behavior; the only additions are the `IDecafComponent` members (`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), `@Dynamic()` and the dark-palette reaction |
| stored data | nothing to migrate - nothing is persisted by either component; the settings panel keeps issuing `GET /files/settings` and `PUT /files/settings` through `AtFileService`, and the picker stays presentational |
| readers | `src/files/index.ts` exports the same classes from the same paths; in-repo readers are the composer template/class (imports `AtFilePickerComponent`), the composer spec (selects `.at-file-picker*` hooks), the two component specs and the stories; no `src/app` or `src/lib` file imports the files entry (`grep` over both returns none) |

Data: none - the change moves class strings from `.scss` into `theme.ts` and adds contract members;
it reads and writes no stored or fetched shape beyond what the components already call.

## Surface

None - nothing is consumed outside: the selectors `ngx-decaf-at-file-picker` /
`ngx-decaf-at-file-settings`, every input with its default, the `pick` output and its payload
(`AtFileEntry`), the exported classes, the `at.file.*` i18n keys and the `AtFileService` calls keep
their names and types. `IDecafComponent` only adds optional members; no existing signature changes.

## Landing

None - no persisted schema, no new dependency and no external consumer binds to a deep module; the
`theme.ts` pattern, `@Dynamic()`, `IDecafComponent` and the secondary entry already exist in the
repository, and the class files stay where they are.

## Slices

Two slices, each independently verifiable and committed separately. The folders share no file, so
the order is the roadmap order: the picker first (smaller, and its hooks are selected by the
composer spec, which must stay green throughout), then the settings panel.

1. **S1 - `AtFilePickerComponent` contract.** Create `theme.ts` (slots `root`, `status`, `list`,
   `row`, `rowActive`, `kind`, `text`, `name`, `detail`, `empty`), convert the template to slot
   bindings, reduce the `.scss` to `:host`, add `@Dynamic()` + `IDecafComponent` + the dark effect,
   prove every slot and the dark reaction in the spec, write the README, and switch the story's dark
   decorator to `enterDarkMode()`.
2. **S2 - `AtFileSettingsComponent` contract.** The same for the settings panel (slots `root`,
   `title`, `subtitle`, `toggle`, `hint`, `scope`, `tab`, `tabActive`, `rules`, `rule`, `kind`,
   `pattern`, `case`, `remove`, `empty`, `add`, `select`, `input`, `caseToggle`, `addButton`,
   `actions`, `link`, `error`), plus its new story and story spec.

## Criteria

### S1: `AtFilePickerComponent` contract (AC 1-10)

**Acceptance Criteria**

1. The picker SHALL carry the six contract artifacts in `src/files/components/at-file-picker/` - `at-file-picker.component.ts`, `at-file-picker.component.html`, `at-file-picker.component.scss`, `theme.ts`, `README.md` and `.component.spec.ts` - and `src/files/index.ts` SHALL keep exporting `AtFilePickerComponent` from `./components/at-file-picker/at-file-picker.component.js`.
2. The class SHALL render through `templateUrl` and `styleUrl` for its `.html`/`.scss` pair, SHALL declare no inline `template`, `styles` or `host` metadata, SHALL keep the selector `ngx-decaf-at-file-picker`, the inputs `files` (default `[]`), `query` (default `''`), `loading` (default `false`), `truncated` (default `false`) and `disabled` (default `false`), the `pick` output, the `AgentTranslateFallbackPipe` import and the `listId`/`activeIndex`/`candidates` members, and SHALL NOT declare a `ChangeDetectionStrategy` (POLICY 2026-12-16 keeps an existing one and never adds one to an existing component).
3. The picker `theme.ts` SHALL export `IAtFilePickerTheme` and `atFilePickerTheme` declared `as const satisfies IAtFilePickerTheme`, and the theme SHALL declare exactly the slots `root`, `status`, `list`, `row`, `rowActive`, `kind`, `text`, `name`, `detail` and `empty`; each slot SHALL keep the hook class it renders today (`at-file-picker`, `at-file-picker__status`, `at-file-picker__list`, `at-file-picker__row`, `at-file-picker__row--active`, `at-file-picker__kind`, `at-file-picker__text`, `at-file-picker__name`, `at-file-picker__path`, `at-file-picker__empty`), SHALL add only Tailwind palette utilities with their `dark:` counterparts, and SHALL be referenced by the template or the class; the component SHALL expose the constant as its `theme` property.
4. The picker template SHALL bind `[class]="elementClass()"` on the root element, SHALL bind the remaining slots through `[class]="theme.<slot>"` (the active row picks `theme.rowActive` against `theme.row`), and SHALL keep `role="group"`, `role="listbox"`, `role="option"`, the translated `at.file.picker.*` labels, `aria-activedescendant`, `aria-selected`, `tabindex="-1"`, the `mouseenter`/`click`/`keydown.enter`/`keydown.space` handlers, `role="status"` loading text and the truncated note.
5. The picker `.component.ts`, `.component.html`, `.component.scss` and `theme.ts` SHALL carry zero off-palette hex values, zero functional colour literals (`rgb`/`rgba`/`hsl`/`hsla` other than white/black alpha), zero `color-mix` literals and no `--gx-*` custom-property hook; the `.scss` SHALL keep only the `:host { display: block }` rule.
6. The picker class SHALL implement `IDecafComponent` with the `className` input, a generated `uid` default prefixed `dcf-at-file-picker-`, the `locale` model, the `refreshing` model, the `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the `root` slot with the caller classes, and SHALL carry `@Dynamic()` above `@Component`.
7. WHILE `enableDarkMode` is `true` and `NgxMediaService.isDarkModeSignal()` reports dark, the picker SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` (`dcf-palette-dark`) on its host inside `untracked`; WHEN the signal turns light or `enableDarkMode` is `false`, it SHALL remove the class.
8. The nine existing picker tests SHALL pass without weakening any assertion - directory-first browse order, query ranking, wrapped keyboard movement, active pick, disabled guard, active-row reset on input change, loading/empty/truncated states, click and Enter selection, and the `tabindex`/`aria-activedescendant` contract - and the spec SHALL additionally prove every one of the ten slots through the rendered DOM with `expectSlotRendered` reading `atFilePickerTheme` (the active row proving `rowActive`), the `IDecafComponent` surface, and the dark on/off reaction.
9. The picker README SHALL document What it is, the Consumer API (five inputs, one output), the DOM and selector contract (roles, `aria-activedescendant`, the hook classes the slots carry), the behavior contracts, the Gotchas and a Testing section naming `npm run test:fast -- --include='**/at-file-picker.component.spec.ts'`.
10. The picker story SHALL keep the meta `Libraries/Files/At File Picker` and its seven exports (`Default`, `Query`, `Loading`, `Truncated`, `Disabled`, `Empty`, `DarkMode` with name `Dark mode`), the `pick` spy and its play step, the `Dark mode` entry SHALL enter dark through the shared `enterDarkMode()` decorator and carry the in-canvas theme toggle through `darkModeTemplate`, and `at-file-picker.stories.spec.ts` SHALL keep passing unchanged.

### S2: `AtFileSettingsComponent` contract (AC 11-22)

**Acceptance Criteria**

11. The settings folder SHALL carry the six contract artifacts in `src/files/components/at-file-settings/` - `.component.ts`, `.component.html`, `.component.scss`, `theme.ts`, `README.md` and `.component.spec.ts` - and `src/files/index.ts` SHALL keep exporting `AtFileSettingsComponent` from `./components/at-file-settings/at-file-settings.component.js`.
12. The class SHALL render through `templateUrl` and `styleUrl`, SHALL declare no inline `template`, `styles` or `host` metadata, SHALL keep the selector `ngx-decaf-at-file-settings`, the `workspace` input (default `''`), the `AgentTranslateFallbackPipe` import, the optional `TranslateService` injection and `implements OnInit`, and SHALL NOT declare a `ChangeDetectionStrategy`.
13. The settings `theme.ts` SHALL export `IAtFileSettingsTheme` and `atFileSettingsTheme` declared `as const satisfies IAtFileSettingsTheme` with exactly the slots `root`, `title`, `subtitle`, `toggle`, `hint`, `scope`, `tab`, `tabActive`, `rules`, `rule`, `kind`, `pattern`, `case`, `remove`, `empty`, `add`, `select`, `input`, `caseToggle`, `addButton`, `actions`, `link` and `error`; each slot SHALL keep its hook class (`at-file-settings`, `at-file-settings__title`, `at-file-settings__subtitle`, `at-file-settings__toggle`, `at-file-settings__hint`, `at-file-settings__scope`, `at-file-settings__tab`, `at-file-settings__tab--active`, `at-file-settings__rules`, `at-file-settings__rule`, `at-file-settings__kind`, `at-file-settings__pattern`, `at-file-settings__case`, `at-file-settings__remove`, `at-file-settings__empty`, `at-file-settings__add`, `at-file-settings__select`, `at-file-settings__input`, `at-file-settings__caseToggle`, `at-file-settings__addButton`, `at-file-settings__actions`, `at-file-settings__link`, `at-file-settings__error`), SHALL add only palette Tailwind utilities with `dark:` counterparts, and SHALL be referenced by the template or the class; the component SHALL expose the constant as its `theme` property.
14. The settings template SHALL bind `[class]="elementClass()"` on the root `<section>`, SHALL bind the remaining slots through `[class]="theme.<slot>"` (the active scope tab picks `theme.tabActive` against `theme.tab`), and SHALL keep `role="tablist"`, `role="tab"`, `role="alert"`, `role="status"`, the `at.file.settings.*` keys with their fallbacks, `aria-selected`, the translated `aria-label`s, the per-control `disabled` bindings and the `keydown.enter` add handler.
15. The settings `.component.ts`, `.component.html`, `.component.scss` and `theme.ts` SHALL carry zero off-palette hex values, zero functional colour literals (white/black alpha aside), zero `color-mix` literals and no `--gx-*` hook; the focus-visible rule SHALL move into the slots of the interactive controls; the `.scss` SHALL keep only the `:host { display: block }` rule.
16. The settings class SHALL implement `IDecafComponent` with the six members of AC 6 (its `uid` default prefixed `dcf-at-file-settings-`), SHALL carry `@Dynamic()`, and its root element SHALL bind `[class]="elementClass()"`.
17. WHILE `enableDarkMode` is `true` and the media service reports dark, the settings panel SHALL toggle `dcf-palette-dark` on its host inside `untracked`; WHEN the signal turns light or `enableDarkMode` is `false`, it SHALL remove the class.
18. The fourteen existing settings tests SHALL pass without weakening any assertion - global rule rendering, both toggles over `PUT /files/settings`, exact-rule append with input reset, path-separator rejection, translate-service message resolution, invalid-regex rejection, duplicate rejection, case-sensitive regex append, rule removal, defaults restore, workspace scope edit preserving other workspaces, workspace clear, the disabled workspace scope and the save-failure error path - and the spec SHALL additionally prove every one of the 23 slots through the rendered DOM with `expectSlotRendered` reading `atFileSettingsTheme` in the states that render each one (global scope, workspace scope, active tab, error and saving states), the `IDecafComponent` surface, and the dark on/off reaction.
19. The settings README SHALL document What it is, the Consumer API (one input, the `IDecafComponent` members, the `AtFileService` endpoints it calls), the behavior contracts (load, toggles, scope switching, rule validation, defaults restore, workspace clear, save failure), the DOM and selector contract, the Gotchas and a Testing section naming `npm run test:fast -- --include='**/at-file-settings.component.spec.ts'`.
20. The settings story SHALL live in a new `src/stories/files/at-file-settings.stories.ts` declaring the meta `Libraries/Files/At File Settings` with the stories `Default` (global rules), `Workspace` (workspace input set and its scope tab activated) and `DarkMode` (name `Dark mode`, entering through `enterDarkMode()` and carrying the in-canvas toggle through `darkModeTemplate`), SHALL provide a stubbed `AtFileService` through `getStoryMeta` providers so the panel renders its rules deterministically without a backend, and a new `src/stories/files/at-file-settings.stories.spec.ts` SHALL assert the meta, every story and the stub provider; `npm run storybook:build` SHALL exit 0 with the changed stories.
21. The shared roadmap SHALL keep rows 125 (`AtFilePickerComponent`) and 126 (`AtFileSettingsComponent`) reserved for this spec in `roadmap.md` and `evidence/inventory.tsv` - status `pending` or `in spec entry-component-contract-port-at-file-picker-settings`, never another spec - and row 127 (`TerminalApprovalComponent`) SHALL stay outside this spec; at the reviewed HEAD `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and `node workdocs/ai/specs/features/entry-component-contract-port-at-file-picker-settings/check-at-file-picker-settings-contract.mjs` SHALL exit 0 in default mode and in `--contract` mode.
22. The scoped unit run SHALL pass `at-file-picker.component.spec.ts`, `at-file-settings.component.spec.ts`, `at-file-picker.stories.spec.ts` and `at-file-settings.stories.spec.ts`; `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass; and `evidence/index.md` SHALL record every gate command with its real output at the reviewed HEAD.

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other roadmap row, including row 127 `TerminalApprovalComponent` and the terminal rows | Another lane (terminal) owns its entry; it is the neighbour this spec must not claim |
| `AtFileComposerComponent` and `AtFileDockComponent` (rows 123/124, already `done 99b0fd7f`) and the composer story | Delivered by the previous spec of the same entry; the composer consumes the picker by tag and its spec selects the picker hooks, which stay |
| Moving `AtFileService`, `utils.ts`, `types.ts` or `locales.ts` into the component folders | Entry-level shared modules; no row gap names them, and the service's own JSDoc mermaid literals are outside these two components' own files (the contract audits the component folder only) |
| Adding `data-*` selector attributes to either template | Neither component renders one today, no row gap names one and the existing hooks and roles already select every node; adding a new selector surface is not this change |
| Changing any rendered copy, i18n key, spacing, or the DOM structure | The change is contract alignment: the look moves from `.scss` rules into palette utilities, no product surface changes; `at.file.*` keys stay in `src/files/locales.ts` |
| Adding or removing `ChangeDetectionStrategy.OnPush` | POLICY 2026-12-16: an existing component that lacks it stays without it |
| Adding new BEM hook classes or renaming the existing ones | The styling contract keeps the legacy `*__*` hooks only so existing selectors and specs keep working; new code adds none |
| An entry-level `src/files/README.md` | None exists today and no row gap names one; components get their own READMEs |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the contract gate fails if one appears in the spec folder |
| Changing the composer story's `Settings` entry to the new settings story | It renders the settings panel by tag and keeps working; rewiring it is not a gap and would grow the diff |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Both 125 and 126, one spec, two slices | The orchestrator assigned both to this lane explicitly; the folders share no file and the two components are independent (the picker has no import of the settings panel and vice versa) | y |
| Slice order | Picker first, settings second | The composer spec selects the picker's `.at-file-picker*` hooks, so the picker's DOM contract is touched first and proven green before the second slice; the settings folder has no consumer | n |
| Theme slot shape | Keep the current hook class inside each slot string and append Tailwind utilities with `dark:` counterparts | Delivered precedent in the same entry: rows 123/124 (`at-file-dock/theme.ts`, `at-file-composer/theme.ts`) ride the legacy hook class plus utilities in one string | n |
| Active-state slots | A dedicated `rowActive` / `tabActive` slot bound through a ternary, carrying the base hooks plus the active wash | One `[class]` binding per element is the delivered pattern; a boolean `[class.x]` beside `[class]` would put a hardcoded class string back in the template | n |
| Where the visual rules live | Every visual rule moves from the `.scss` into the theme slots; the `.scss` keeps only `:host { display: block }` | The theme contract makes `theme.ts` the folder's class-map home; delivered ports reduced their stylesheets to the host rule | n |
| Picker panel shadow | Translate the `rgba` box-shadow into a palette shadow utility (`shadow-lg`) instead of a literal | Off-palette functional colour literals are an audited gap; a stock shadow utility keeps the elevation with no literal | n |
| Settings story data | Provide a stubbed `AtFileService` (`of(settings)`) through `getStoryMeta` providers | Deterministic story without a backend; the repo already stubs services in stories (`src/stories/diagrams/graph-nodes.stories.ts:38`, `workflow-execution-list.stories.ts:42-55`) | n |
| Settings story scope | `Default`, `Workspace`, `Dark mode` only | The row gap names the missing dark story; the settings component spec already proves every other state (error, saving, validation); the story exists to be looked at | n |
| `styleUrl` vs `styleUrls` | Convert both components to `styleUrl` | The component skill fixes styles in `styleUrl`; the delivered contract folders all declare `styleUrl` | n |
| `@Dynamic()` on both components | Add it | The contract requires it on every library component; standalone direct imports keep working and the registry gains the tags | n |
| Dark palette stub in both specs | Provide a `NgxMediaService` stub (signal + `toggleClass` toggling the host class) in TestBed | The delivered `at-file-dock` spec uses the same stub; it makes the effect assertion deterministic in jsdom | n |
| `files` entry README | Not created | No entry README exists and no row gap names one; the entry README pattern applies only where it already exists | n |
| `@decaf-ts/for-angular` counterpart | None (`saaskit: none` for both rows) | Confirmed by grep over the read-only checkout: no `AtFilePicker`/`AtFileSettings` file exists there; upstream `for-angular` holds the same files this repository already carries, so there is nothing to migrate | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the contract is defined by the program policy,
the component skill and the roadmap rows.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez".
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 125-127; `evidence/inventory.tsv` rows 125-127; row 127 belongs to another lane).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is not added to an existing component.
- Delivered slices of the same shape, same entry: `workdocs/ai/specs/.history/entry-component-contract-port-at-file-composer-dock/` (rows 123/124, contract gate + evidence index) and the delivered files `src/files/components/at-file-dock/theme.ts`, `at-file-dock.component.ts`, `at-file-dock.component.spec.ts`, `at-file-composer/theme.ts`.
- Current state, picker: `src/files/components/at-file-picker/at-file-picker.component.ts` (113 lines; selector 30, `templateUrl` 31, `styleUrls` 32, class 36, inputs 38-46, `pick` 49, `listId` 52, `activeIndex` 54, `candidates` 56-58, methods 74-112); `.html` (50 lines; root `role="group"` 1, loading 2-6, listbox 8-46, empty 43-45, truncated 47); `.scss` (78 lines; panel 5-15, list 17-22, row 24-33, active 35-38, kind 40-42, text 44-47, muted 49-71, reduced motion 74-78); spec (9 tests); story `src/stories/files/at-file-picker.stories.ts` (102 lines; meta 27, exports 50-83, `DarkMode` 84-101 with the hand-rolled decorator 86-94); story spec (3 tests).
- Current state, settings: `src/files/components/at-file-settings/at-file-settings.component.ts` (244 lines; selector 27, `templateUrl` 28, `styleUrls` 29, class 33, `workspace` 35, service/translate 37-38, signals 54-62, `rules` 69-76, `canUseWorkspace` 80, methods 86-244); `.html` (163 lines; root section 1, header 2-7, toggles 9-41, scope tablist 43-63, rules 76-99, add row 101-142, actions 144-156, error 158-161); `.scss` (164 lines; root 5-8, muted 10-15, toggle 17-21, scope 23-29, tab 31-42, rules 44-76, remove 78-83, add 85-97, select/input 99-113, addButton 115-129, actions 131-136, link 138-144, error 146-152, focus 160-163); spec (14 tests); no own story (only the composer story's `Settings` render).
- Public surface: `src/files/index.ts` (exports picker/dock/composer/settings lines 16-19) and `src/files/public-api.ts` (6 lines); `src/files/locales.ts` (`at.file.picker.*`, `at.file.settings.*`); `src/files/services/AtFileService.ts` (`getSettings` 49, `updateSettings` 60, `search` 100-118); `src/files/types.ts` (`AtFileEntry`, `AtFileSettings`, `AtFileIgnoreRule`, `AtFileSettingsScope`); no `src/app`/`src/lib` consumer.
- Analog (same entry, delivered): `src/files/components/at-file-dock/at-file-dock.component.ts:36-46` (`@Dynamic()`, `styleUrl`, class, `theme`), `:57-79` (`IDecafComponent` members, `elementClass`), `:81-88` (media effect); `at-file-dock/theme.ts:38-43` (slot shape); `at-file-dock.component.spec.ts:8-24` (`NgxMediaService` stub), `:26-33` (`expectSlotRendered`), `:117-158` (slot walk, surface, dark tests); `src/files/components/at-file-composer/theme.ts`; story helpers `src/stories/utils/dark-mode.ts:26-73` (`darkModeTemplate`, `enterDarkMode`), `story-meta.ts:34` (`getStoryMeta`); story stub precedent `src/stories/diagrams/graph-nodes.stories.ts:38` and `src/stories/diagrams/workflow-execution-list.stories.ts:42-55`.
- Shell/test rules: the composer spec selects the picker hooks (`at-file-composer.component.spec.ts:144`, `:165-167`, `:260`, `:335`, `:341`, `:350`), so the picker hooks are kept inside every slot string.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts, `IDecafComponent`, `@Dynamic`, `styleUrl`, README), `decaf-angular-styling` (OOCSS utility-first, palette and dark rules), `decaf-angular-storybook` (`enterDarkMode`, `darkModeTemplate`, output spies, story location), `decaf-angular-testing` (theme slot proof through the DOM, validation chain).
