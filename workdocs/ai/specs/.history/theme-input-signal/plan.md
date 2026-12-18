# Theme input signal

**Approved**: 2026-12-18 - user: "Owner APPROVED the plan." (relayed by the orchestrator)

## Problem

Every library component in `src/lib` hard-wires its class map: the theme slot is a protected
member the consumer cannot reach. Today it takes three shapes:

- a `protected override get theme(): I<X>Theme` getter over the `DcfBaseDirective` slot
  (`src/lib/directives/base/base.directive.ts:575`, typed `unknown`), in 31 components
  (button excluded - it reads `buttonTheme` directly);
- a `protected readonly theme: I<X>Theme = <x>Theme` field, in 16 components (loading, menu,
  menu-list, progress, tab, header, logo, image x4, error-message, label, spinner,
  add-properties, fixture);
- no `theme` member at all, reading the constant directly, in 20 components (button, badge,
  section, imenu, layout, flex, grid, col, container, renderer, shell, dropdown, dropdown-item,
  list, list-item, icon, toast, theme-toggle, lang-toggle, not-found).

Counts are from `grep` in this worktree on 2026-12-18: 56 `theme.ts` files under `src/lib`,
~67 component classes. The "146 implementers" codegraph figure counts every
entry point and is not the `src/lib` number.

`IDecafComponent` (`src/lib/shared/interfaces.ts:200`) does not mention `theme`, so nothing
stops a new component from naming the slot otherwise (smell S4 in `decaf-code-smells`).
A consumer who needs one different slot (a darker card header, a wider modal) has to fork
the component or fight specificity with `className`.

Second gap: the text primitive exists only as `ngx-decaf-primitive-text` in the `primitives`
secondary entry (`src/primitives/primitive-text/`); the root library has no text primitive.

When this ships: a consumer writes `<ngx-decaf-card [theme]="{ header: '...' }">` (or passes
`theme` through `@uielement` props) and only that slot changes; every `src/lib` component
exposes the slot under the same name, checked by a spec; `ngx-decaf-text` is importable from
`@decaf-ts/for-angular`.

## Skills selected

- `spec-lean` - this plan's workflow (plan, checks, build, verify).
- `decaf-angular-component` - `theme.ts` contract, `IDecafComponent`, `@Dynamic`, README, barrels; owns every slice.
- `decaf-angular-testing` - theme contract spec per component (input -> rendered class) and the `test:fast` validation chain.
- `decaf-angular-storybook` - stories change when the `theme` input is added (new arg / control).
- `decaf-angular-styling` - class strings move byte for byte; Tailwind-first, no BEM hooks introduced.
- `decaf-angular-renderer` - `setInput` of props/globals; the global key `theme` renamed to `colorScheme` (door 3).
- `accessibility-audit` - link focus ring, `aria-disabled`, disabled cursor (WCAG 2.2 AA).
- `security-check` - `target=_blank` safe `rel`; `href` binding stays on Angular URL sanitization.
- `decaf-angular` - consumer-facing usage doc gets the `[theme]` override recipe (final slice).
- `angular` / `typescript` - `input()`/`computed()` and `Partial<>` typing; local skills win where they differ.
- `decaf-code-smells` - smell S4 (non-`theme` slot names) is what the contract spec enforces.

## Shape

Reuses each component's existing `<x>Theme` constant as the default. One new shared helper,
`mergeTheme` in `src/lib/shared/helpers.ts` (none exists today: no `merge` helper in
`src/lib/shared` or `src/lib/utils`), does the one-level merge (owner, OQ2); this overrides the
component skill's "no merge helper" line, recorded for the S12 report. The rule lives in each component class, reached by
its own spec through `fixture.componentRef.setInput('theme', ...)`.

1. consumer `[theme]` / `@uielement` props `theme` / engine `setInput('theme', obj)` -> component `theme = input<Partial<I<X>Theme>>()` (new per component)
2. `resolvedTheme computed` (new, door 2) - `mergeTheme(<x>Theme, this.theme())`: per top-level key, a plain-object value is spread one level (`{ ...base[k], ...override[k] }`), a string value is replaced
3. template (exists) and class code (exists) read `resolvedTheme().<slot>` instead of `theme.<slot>` / `<x>Theme.<slot>`
4. `DcfBaseDirective` (exists, already `abstract`) - getter removed, replaced by `abstract readonly theme: InputSignal<object | undefined>` and `protected abstract readonly resolvedTheme: Signal<object>`; abstract intermediates (`DcfModelDirective`, `DcfFormDirective`, ...) pass them through, every concrete subclass must declare both. `IDecafComponent.theme` becomes required for components that do not extend the base
5. `theme-contract.spec.ts` (new, `src/lib/components/`) - instantiates every exported `src/lib` component class via `reflectComponentType` and fails if `inputs` has no `theme` entry

```mermaid
sequenceDiagram
    participant C as Consumer / NgxRenderingEngine
    participant X as Component theme input
    participant R as resolvedTheme computed
    participant T as Template
    participant S as theme-contract.spec.ts
    C->>X: 1. setInput('theme', Partial<IXTheme>)
    X->>R: 2. resolvedTheme = {...xTheme, ...theme()}
    R->>T: 3. resolvedTheme().slot
    S->>X: 5. reflectComponentType inputs has theme
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `theme` meant "protected class map", now means "public `Partial` override input"; the effective map is `resolvedTheme` |
| engine | `GLOBAL_CONTEXT_KEYS` (`src/lib/engine/types.ts:59`) forwards a global named `theme` (a colour-scheme string, e.g. `'dark'`) into any node with a `theme` input; after this spec every component has one. The key is renamed to `colorScheme` (owner OQ1 = b, door 3). In-repo readers of the string global: only the test fixture `src/lib/components/renderer/testing/fixture-components.ts:74` (`theme = input<string>()`); dark palette runs on `NgxMediaService`, not on this global, so no component needs a new `colorScheme` input |
| stored data | nothing to migrate |
| readers | templates of every `src/lib` component; specs that read `component['theme']`; stories |

Data: none - no entity is read or written; the change is component API only.

OQ6 mechanism (owner: yes, abstract member + contract spec). Trade-off: every concrete
`DcfBaseDirective` subclass with no visual slots (e.g. renderer, test fixtures) must still
declare `theme`/`resolvedTheme` (empty interface); if TypeScript rejects
`InputSignal<Partial<IX> | undefined>` as an override of `InputSignal<object | undefined>`
(write-type brand variance), the fallback is `abstract readonly theme: InputSignal<any>`
with the contract spec carrying the type check - decided by the S0 compile, recorded in checks.

New: nothing persisted. One-way constraints: input name `theme`, computed name `resolvedTheme`.

### Text and link primitives (owner amendment 2026-12-18)

`DcfTextComponent` (`ngx-decaf-text`, `src/lib/text/`) is a redesign, not a copy of
`src/primitives/primitive-text`, which stays untouched. It follows the badge pattern
(`src/lib/components/badge/theme.ts`): `ITextTheme` with union-keyed maps
`color: Record<TextColor, string>`, `size: Record<TextSize, string>`,
`transform: Record<TextTransform, string>`; `TextColor = BadgeColor` keys
(`primary | success | error | warning | info | light | dark`, reused from the shared
`ElementColor` via `Extract`, not redeclared); `TextSize = 'none' | 'small' | 'medium' | 'large'`;
`TextTransform = 'none' | 'lowercase' | 'uppercase'`.

`DcfLinkComponent` (`ngx-decaf-link`, `src/lib/link/`) is new, beside text. Inputs `color`
(badge palette), `size` (same union as text), `mode: 'none' | 'button' | 'text'`, `href`,
`target`, `rel`, `disabled`. Per mode (owner correction 2026-12-18):

- `button`: renders `<ngx-decaf-button>` with `href` set (its anchor branch, `isAnchor`
  `button.component.ts:211`), forwarding `color`, `href`, `target`, `rel`, `disabled`; `size`
  maps `small`/`large` as is, `medium` and `none` -> button `default` (no `none` size added to
  the button).
- `text`: a native `<a>` styled by `linkTheme` (underline, `color` map, `size` map).
- `none`: a native `<a>` with no visual class (only focus ring, cursor and `className`).

`ILinkTheme` (own `theme.ts`): `base`, `mode: Record<'text' | 'none', string>`,
`color: Record<LinkColor, string>` (badge palette keys), `size: Record<TextSize, string>`
(`none` = empty), `state: { enabled: 'cursor-pointer', disabled: 'cursor-not-allowed ...' }`,
focus-ring in `base`. No `buttonTheme` string is copied.

Button gaps for mode `button` (verified in `button.component.html` l.5-24): `rel` is passed
raw, so `target="_blank"` gets no `noopener noreferrer`; a disabled anchor drops `href` and
sets `aria-disabled` but keeps `tabindex` and does not prevent the click. These two go to the
button in slice 1a (own commit); everything else mode `button` needs already exists.

Text and link default `size` is `'none'`: no size class, the element inherits the surrounding
text size; only an explicit size adds a class.

Both: signal inputs, `theme` input + `resolvedTheme` computed, `@Dynamic()`, `theme.ts`,
`README.md`, spec with theme contract, story (`src/stories/text.stories.ts`,
`src/stories/link.stories.ts`), export from `src/lib/public-apis.ts`. Folders are literal per
the owner. Flag: every other component lives under `src/lib/components/`; the barrel
`src/lib/components/index.ts` does not cover them, so both are exported from `public-apis.ts`
directly. `medium` departs from the library size vocabulary `small | default | large`; owner
confirmed it for text/link.

## Surface

| Member | In | Out | Status | Who |
| --- | --- | --- | --- | --- |
| `theme` input (every `src/lib` component) | `Partial<I<X>Theme> or undefined` | - | `200` override rendered; `400` tsc error on an unknown slot key | anyone (public input) |
| `resolvedTheme` computed (protected) | - | `I<X>Theme` | `200` merged map; `403` tsc error when read from outside the class | own template and class code only |
| `IDecafComponent.theme` | - | `InputSignal<object or undefined>` (required) | `200` compiles; `400` tsc error when missing | anyone implementing the interface |
| `<ngx-decaf-text>` | `color`, `size`, `transform`, `className`, `theme`, `uid`, `locale`, `refreshing`, `enableDarkMode`; content projected | text | `200` rendered; `404` unknown element when not imported/registered | consumers, engine |
| `<ngx-decaf-link>` | `color`, `size`, `mode`, `href`, `target`, `rel`, `disabled`, `className`, `theme`; content projected | `<a>` (`text`/`none`) or `<ngx-decaf-button>` anchor branch (`button`) | `200` navigates; `403` disabled: no navigation, `aria-disabled="true"`; `404` unknown element when not imported/registered | consumers, engine |

Status codes here are analogies (no HTTP surface): 200 = works, 400 = compile error, 403 = access-modifier error, 404 = not registered.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. public input name and type | `readonly theme = input<Partial<I<X>Theme>>();` | `themeOverride` input: owner requires the name `theme` |
| 2. effective-theme member | `protected readonly resolvedTheme = computed<I<X>Theme>(() => mergeTheme(<x>Theme, this.theme()));` (one-level merge) | keep `theme` as the merged map and name the input `themeInput`: inverts the owner's naming |
| 3. engine global key | `GLOBAL_CONTEXT_KEYS = ['locale', 'colorScheme', 'context']`; no `theme` alias. Consumers outside this repo passing `globals: { theme: ... }` must migrate to `colorScheme` (README/CHANGELOG note) | filter non-object `theme` globals (owner chose rename); keep `theme` as alias: it would still collide with the input, which is the bug |
| 4. new public components | `DcfTextComponent` / `ngx-decaf-text` / `src/lib/text/`; `DcfLinkComponent` / `ngx-decaf-link` / `src/lib/link/` | alias of `PrimitiveTextComponent`: forbidden by the no-alias rule; folders under `components/`: owner chose `src/lib/<name>` |
| 6. text/link input unions | `size: 'none' \| 'small' \| 'medium' \| 'large'`, `transform: 'none' \| 'lowercase' \| 'uppercase'`, `mode: 'none' \| 'button' \| 'text'` | `small \| default \| large`: owner chose `medium`; default `none` = no class |
| 7. button anchor hardening | button `<a>`: `target="_blank"` always adds `noopener noreferrer` to `rel`; disabled anchor gets `tabindex="-1"` and a prevented click | link re-implements the anchor for mode `button`: duplicates the button |
| 8. abstract contract | `abstract readonly theme` / `protected abstract readonly resolvedTheme` on `DcfBaseDirective` | contract spec only: owner wants compile-time enforcement too |
| 9. shared helper | `mergeTheme<T extends object>(base: T, override?: Partial<T>): T` in `src/lib/shared/helpers.ts` | shallow spread: owner wants nested keys kept |
| 5. `IDecafComponent.theme` required | `readonly theme: InputSignal<object or undefined>;` | optional member: does not force the name |

- Removing the protected `DcfBaseDirective.theme` getter is not one-way (internal).

## Criteria

### S0: Contract - the name `theme` is forced (P1)

1. The `IDecafComponent` interface SHALL declare `readonly theme: InputSignal<object | undefined>` as a required member, and `DcfBaseDirective` SHALL declare `abstract readonly theme` and `protected abstract readonly resolvedTheme`; a concrete subclass without them SHALL fail `tsc`.
1a. `mergeTheme(base, undefined)` SHALL return an object deep-equal to `base`; `mergeTheme({ a: 'x', m: { p: '1', q: '2' } }, { m: { p: '9' } })` SHALL return `{ a: 'x', m: { p: '9', q: '2' } }`; `mergeTheme(base, { a: 'y' })` SHALL replace `a`; `base` SHALL NOT be mutated (spec `src/lib/shared/helpers.spec.ts`).
2. WHEN `npm run test:fast -- --include='lib/components/theme-contract.spec.ts'` runs THEN it SHALL fail for any component class exported from `src/lib/public-apis.ts` whose `reflectComponentType(...).inputs` has no `propName === 'theme'`, naming the class.
3. WHILE components are not yet migrated, the spec SHALL read an explicit `PENDING` allow-list; each slice removes its components from it; the final slice SHALL leave the list empty.
4. `GLOBAL_CONTEXT_KEYS` SHALL equal `['locale', 'colorScheme', 'context']`; WHEN globals carry `colorScheme: 'dark'` THEN a descendant with a `colorScheme` input SHALL read `'dark'` and no component `theme` input SHALL be set from globals (update `NgxRenderingEngine.spec.ts:762` "Blocker-4", fixture `fixture-components.ts:39,74` renamed to `colorScheme`).
5. IF globals carry `theme: 'dark'` THEN the engine SHALL NOT forward it (no alias) - asserted.
6. Every `globals: { theme: ... }` in the repo SHALL use `colorScheme`: `src/lib/directives/renderable-component/renderable-component.directive.spec.ts:107`, `src/stories/agent/chat-model-selector.stories.ts:131,137`; `src/app/pages/feature-flags/feature-flags.page.spec.ts` checked at S0 start. `grep -rn "globals.*theme"` over `src/lib src/stories src/app` SHALL return 0 hits.
7. The renderer README and `decaf-angular-renderer` reference SHALL document the rename and the consumer migration note.

### S1: `ngx-decaf-text` (P1)

1. WHEN `<ngx-decaf-text>` renders with no inputs THEN the root SHALL carry `textTheme.base`, `textTheme.color.primary`, `textTheme.size.none` and `textTheme.transform.none` (defaults decided in checks).
2. WHEN `color` is set to each `TextColor` key THEN the root SHALL carry exactly `textTheme.color[key]` - asserted for all 7 keys.
3. WHEN `size` is set to each of `none`, `small`, `medium`, `large` THEN the root SHALL carry `textTheme.size[key]`.
4. WHEN `transform` is `uppercase` THEN the root SHALL carry `uppercase`; `lowercase` -> `lowercase`; `none` -> neither.
5. WHEN `theme` is `{ base: 'x-base' }` THEN the root SHALL contain `x-base`, SHALL NOT contain the default base, and the color/size/transform classes SHALL stay default.
6. The component SHALL be exported from `src/lib/public-apis.ts`, decorated `@Dynamic()`, and have `README.md` and `src/stories/text.stories.ts`.

### S1a: button anchor hardening (P1, before S1b)

1. WHEN the button has `href` and `target="_blank"` THEN the `<a>` `rel` SHALL contain `noopener` and `noreferrer`, plus any caller tokens (no duplicates).
2. WHILE `disabled` with `href` the `<a>` SHALL have `tabindex="-1"` and a click SHALL NOT navigate (default prevented) nor emit the click output.
3. Without `href`, the native `<button>` SHALL render exactly as today.
4. Button README, spec and story updated in the same commit.

### S1b: `ngx-decaf-link` (P1)

1. WHEN `mode` is `button` THEN it SHALL render exactly one `ngx-decaf-button` with an inner `<a>`, forwarding `color`, `href`, `target`, `rel`, `disabled`; `size` `small`/`large` as is, `medium`/`none` -> `default`.
2. WHEN `mode` is `text` THEN it SHALL render a native `<a>` (no `ngx-decaf-button`) carrying `linkTheme.base`, `linkTheme.mode.text`, `linkTheme.color[color]`, `linkTheme.size[size]`; every color and size key asserted; `size` `none` (default) adds no size class.
3. WHEN `mode` is `none` THEN the native `<a>` SHALL carry only `linkTheme.base` (focus ring), the state cursor class and `className`.
4. WHEN `target` is `_blank` (modes `text`/`none`) THEN `rel` SHALL contain `noopener noreferrer` plus caller tokens; `href` SHALL be bound through Angular's `[href]` (URL sanitization), never `[attr.href]` or `innerHTML`.
5. WHILE `disabled` the `<a>` SHALL have no `href`, `aria-disabled="true"`, `tabindex="-1"`, `linkTheme.state.disabled` (`cursor-not-allowed`), and a click SHALL NOT navigate; WHILE enabled it SHALL carry `linkTheme.state.enabled` (`cursor-pointer`) and no `aria-disabled`.
6. The `<a>` SHALL carry a `focus-visible:ring-*` class in modes `text` and `none` while enabled.
7. WHEN `theme` overrides one slot (or one key of `color`) THEN only that slot/key SHALL change (one-level merge).
8. Export, `@Dynamic()`, `README.md`, `src/stories/link.stories.ts` as in S1.

### S2..S11: per-component migration (P1, one row per slice in the roadmap)

For each component C in the slice:

1. C SHALL declare `readonly theme = input<Partial<I<C>Theme>>()` and `protected readonly resolvedTheme = computed(() => mergeTheme(<c>Theme, this.theme()))`.
1b. WHEN `theme` overrides one key of a nested map (e.g. `color.primary`) THEN the other keys of that map SHALL keep their defaults.
2. WHEN no `theme` is set THEN every rendered class SHALL equal the classes before the change (existing theme contract spec stays green unchanged in its expectations).
3. WHEN `theme` sets one slot S THEN the element bound to S SHALL render the override and every other slot SHALL keep its default - asserted for every slot of `I<C>Theme` through `setInput` (Decision 2026-09-24: input -> rendered class).
4. IF `theme` is set to `undefined` after an override THEN the defaults SHALL return.
5. C's `README.md` SHALL document the `theme` input (with one override example) in the same commit, written before the code change of that slice.
6. C's story SHALL expose `theme` as an arg (object control) when the story file exists.
7. C SHALL be removed from the S0 `PENDING` list.

### S12: Skills report (P2)

1. A report at `workdocs/ai/reports/theme-input-signal-skills.md` SHALL list, per skill (`decaf-angular-component`, `decaf-angular-testing`, `decaf-angular-storybook`, `decaf-angular-styling`, `decaf-angular`, `decaf-angular-renderer`, `decaf-code-smells`), the file, the section and the replacement text (e.g. component skill line 68 "`protected override readonly theme`" -> the door 1/2 literals; `references/theme-example.md` component snippet).

## Roadmap

Slices are groups; **each component inside a slice is its own commit, pushed right after**
(owner, OQ5): README first, code, then ONE `npm run test:fast -- --include='<glob>' ...` call
with every spec that component touches (never the full suite, never one call per spec),
`rtk proxy npm run lint`, commit `DECAF-26 feat(<component>): ...` with body
`Spec: theme-input-signal, slice N of 14` and `Status:` line, push to
`spec/theme-input-signal`. The implementer prompt repeats this rule verbatim. `npm run
build:lib` runs once, at the end (slice 12). Story column: `y` = story file exists in
`src/stories/`, to confirm at slice start. "Theme today": G = base getter, F = protected field,
N = no member.

| # | Component(s) | Folder (`src/lib/...`) | Theme interface | Theme today | Consumers of theme | README | Spec | Story |
| - | - | - | - | - | - | - | - | - |
| 0 | contract | `shared/interfaces.ts`, `directives/base`, `engine/types.ts`, `components/theme-contract.spec.ts` | - | G slot `unknown` | all | - | new | - |
| 1 | text (redesign, badge pattern) | `text/` | `ITextTheme` | new | template | new | new | new |
| 1a | button anchor hardening | `components/button` | `IButtonTheme` (unchanged) | N | template | update | update | update |
| 1b | link (new) | `link/` | `ILinkTheme` | new | template (`text`/`none`); mode `button` renders `ngx-decaf-button` | new | new | new |
| 2 | button, badge, icon, spinner, loading | `components/button`, `badge`, `icon`, `spinner`, `loading` | `IButtonTheme`, `IBadgeTheme`, `IIconTheme`, `ISpinnerTheme`, `ILoadingTheme` | N,N,N,F,F | templates, getters | update | update | y |
| 3 | card, alert, empty-state, toast, progress | `components/card`, `alert`, `empty-state`, `toast`, `progress` | `ICardTheme`, `IAlertTheme`, `IEmptyStateTheme`, `IToastTheme`, `IProgressTheme` | G,G,G,N,F | templates, getters | update | update | y |
| 4 | image family, logo | `components/image/**`, `utils/logo` | `IImageTheme`, `IImageGridTheme`, ..., `ILogoTheme` | F | templates | update | update | y |
| 5 | layout, flex, grid, col, container, section | `components/layout/**`, `container`, `section` | per folder | N,G? | templates | update | update | y |
| 6 | form-elements A: input-field, text-area, password-field, label, error-message, checkbox, radio | `components/form-elements/*` | per folder | G,F | templates, `DcfFormFieldDirective` config | update | update | y |
| 7 | form-elements B: select, multi-select, multi-input, pin, range, date-picker, time-picker, file-input | `components/form-elements/*` | per folder | G | templates | update | update | y |
| 8 | crud-form, crud-field, crud-wizard, fieldset, file-upload, add-properties | `components/crud-*`, `fieldset`, `file-upload`, `add-properties` | per folder | G,F | templates | update | update | y |
| 9 | list, list-item, table, editable-table, pagination, filter, searchbar | `components/list/**`, `table`, `editable-table`, `pagination`, `filter`, `searchbar` | per folder | N,G | templates, engine list metadata types in `list/theme.ts` | update | update | y |
| 10 | modal, modal-confirm, offcanvas, dropdown, dropdown-item, tab | `components/modal`, `offcanvas`, `dropdown/**`, `tab` | per folder | G,N,F | templates | update | update | y |
| 11 | page, shell, header, menu, menu-list, imenu, renderer, model-builder, theme-toggle, lang-toggle, not-found | `components/page`, `structure/**`, `menu`, `imenu`, `renderer`, `builders/model`, `utils/*` | per folder | G,F,N | templates | update | update | y |
| 12 | skills report + empty `PENDING` | `workdocs/ai/reports/` | - | - | - | - | contract spec, no allow-list | - |

Components without a `theme.ts` today (e.g. `utils/not-found`, `theme-toggle`,
`lang-toggle`, `dropdown/item`, `layout/flex|grid`, `renderer`) get one in their slice, class
strings moved byte for byte. The exact per-slice membership is re-counted at slice start
against `grep`; a component found missing joins the nearest slice.

Merge into `DECAF-26_newForAngular` only on owner request after slice 12. No build before
test; `npm run build:lib` once, at the end (slice 12). Visual checks on the
running dev server (`npm start`, port 8110, reuse if up) or Storybook; no screenshots committed.

## Out of scope

| Excluded | Why |
| --- | --- |
| Secondary entries (`src/primitives`, `agent`, `barcode`, `calendar`, `camera`, `charts`, `code-editor`, `cron`, `diagrams`, `files`, `gantt`, `gen-ui`, `kanban`, `math`, `scanner`, `scrum`, `slots`, `storyboard`, `terminal`, `builders`, `harness-ui`) | owner: later spec |
| `src/app` components (e.g. `app-menu-footer`) | not library |
| Merge deeper than one level | `mergeTheme` merges one level only (owner OQ2) |
| Directives' `config.ts` class maps (`tooltip`, `form-field`) | not components; no `theme` slot today |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| merge depth | one level via `mergeTheme` | owner answer OQ2 | y |
| `resolvedTheme` visibility | `protected` | templates only; no public effective-theme API | n |
| base directive | abstract `theme` + `resolvedTheme` | owner answer OQ6 | y |
| `resolvedTheme` name | `resolvedTheme` | owner answer OQ3 | y |
| commits | one per component, push each | owner answer OQ5 | y |
| text/link size | `none\|small\|medium\|large`, default `none` = no class | owner answer OQ7 | y |
| link implementation | mode `button` renders `ngx-decaf-button`; `text`/`none` native `<a>` with `ILinkTheme` | owner correction | y |
| engine global key | `theme` renamed to `colorScheme`, no alias | owner answer OQ1 | y |
| `@uielement` props `theme` | flows through existing `setInput`, no engine change besides the door 3 rename | props bag already sets every input | n |
| existing `[theme]` consumers | none in `src/app`/`src/stories` bind `[theme]` as an object today | grep found only `globals: { theme: 'dark' }` | n |

**Open questions:** none - all resolved or logged above.

**Answered (2026-12-18, owner):** OQ1 rename global `theme` -> `colorScheme`, no alias; OQ2 one-level merge; OQ3 `resolvedTheme`; OQ4 folders `src/lib/text`, `src/lib/link`; OQ5 one commit per component; OQ6 abstract member + spec; OQ7 sizes as written, default `none`; OQ8 link: mode `button` renders the button, `text`/`none` a native `<a>`.

## Differences from the source

None - no binding visual source.

## Sources

- Owner request 2026-12-18 (via orchestrator, translated) - binding - goals 1-8.
- Owner amendment 2026-12-18 - binding - text redesign on badge pattern, new link component, folders `src/lib/text` and `src/lib/link`.
- `src/lib/components/badge/theme.ts` - binding pattern for color/size maps.
- `workdocs/ai/skills/decaf-angular-component/SKILL.md` `## theme.ts contract` - binding rule today.
- Project decision 2026-09-24 (theme contract spec covers every slot) - binding.
