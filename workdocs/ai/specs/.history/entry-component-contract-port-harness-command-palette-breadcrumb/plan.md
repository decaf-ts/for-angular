# Entry component contract port — harness-ui slice: command palette and breadcrumb

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 89 and 90 of the shared `entry-component-contract-port`
inventory, the first two `pending` in-scope rows in roadmap order after row 88:
`HarnessCommandPaletteComponent` (`ngx-decaf-harness-command-palette`) and
`HarnessBreadcrumbComponent` (`ngx-decaf-harness-breadcrumb`), both added 2026-12-09 in
`38baefae`. Together they are 545 lines, below the program's 1144-line solo benchmark, and they
share no product file, so they take one spec with two sequential slices.

- `HarnessCommandPaletteComponent` at `src/harness-ui/command-palette/harness-command-palette.component.ts`
  (415 lines; already inside a folder): selector at 41, `OnPush` already declared at 43, inline
  template at 44-97, inline styles at 98-194 (14 blocks including `:host { display: contents }` at
  100; no media block), class at 196-415, the module counter `nextPaletteInstance` at 19 and the
  `instanceId` at 199. Inputs `commands` 203, `label` 205, `placeholder` 207, `emptyLabel` 209;
  model `open` 212; outputs `commandSelected` 214 and `dismissed` 216; signals `query` 219 and
  `activeIndex` 221; `listId` 224; computeds `filtered` 227 and `activeDescendant` 237; methods
  `optionId` 264, `setActive` 273, `onQuery` 283, `onInputKeydown` 293, `move` 339, `select` 352,
  `close` 364, `toggle` 376 and the document listener `onDocumentKeydown` 387; private `matches`
  403. No `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`;
  hooks are the 11 `.harness-palette__*` classes (the active state is the `is-active` class at
  77/158) and no testid. No off-palette hex; 10 `color-mix` literals, 29 `--dcf-alias-*`
  references, 11 CanvasText and 2 Highlight keywords; no translated key (the four labels are
  plain inputs with English defaults).
- `HarnessBreadcrumbComponent` at `src/harness-ui/shell/harness-breadcrumb.component.ts` (130
  lines, flat inside the shared `shell/` folder): selector at 22, `OnPush` already declared at 24,
  inline template at 25-50, inline styles at 51-109 (8 blocks including `:host { display: block;
  min-width: 0 }` at 53; no media block), class at 111-130 with the `items` input 113, the `label`
  input 115, the `navigate` output 118 and the `select` method 126. No `.html`, no `.scss`, no
  `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`; hooks are the 6
  `.harness-breadcrumb__*` classes and no testid. No off-palette hex; 3 `color-mix` literals, 9
  `--dcf-alias-*` references, 5 CanvasText and 1 Highlight keyword; no translated key.
- Palette spec `harness-command-palette.component.spec.ts` (246 lines, 10 tests) selects
  `.harness-palette__*` at 26/30, 78/85/94/105, 208-209, 222-223, 227-228, 232-233 and 243, and
  provides `PLATFORM_ID: 'browser'` at 67. Breadcrumb spec
  `harness-breadcrumb.component.spec.ts` (106 lines, 6 tests) selects `.harness-breadcrumb__*` at
  44, 58, 68, 80, 88 and 100.
- Palette story `src/stories/harness-ui/harness-command-palette.stories.ts` (114 lines, 9 exports
  with the closing `Dark mode` at 96-114) has `Filter`, `Keyboard` and `Dismiss` plays selecting
  `.harness-palette__input` at 65-66/76/88, `__option` at 68 and `__label` at 69. Breadcrumb story
  `src/stories/harness-ui/harness-breadcrumb.stories.ts` (93 lines, 6 exports with the closing
  `Dark mode` at 75-93) has no plays.
- The palette's only in-repo consumer is the demo page
  `src/app/pages/harness/command-palette/` (`command-palette.page.ts` imports the class from its
  current path at 11; `command-palette.page.spec.ts`, 169 lines, selects `.harness-palette` at 49,
  `.harness-palette__input` at 53, `.harness-palette__option` at 119/126/156, `__label` at 128 and
  `__empty` at 135). The selector, inputs, outputs and import path do not change, so the page
  itself is untouched; only its spec's selectors move to the stable testids.

Neither component can be themed through the shared class-slot contract, registered through the
decaf dynamic registry, or follow the media service's dark palette like every other
contract-compliant component; their specs and the palette's story plays select the old
`.harness-palette__*`/`.harness-breadcrumb__*` classes.

When this ships, both components live in their own folder with the six contract artifacts, their
looks come from `theme.ts` slots with palette-only Tailwind classes in light and dark, they
register and react to the dark palette like the rest of the library, their specs select stable
testids and prove the theme through the DOM, their stories keep every export with the closing
`Dark mode`, the entry re-exports them from the folder paths, and both READMEs document the API,
behavior rules and gotchas.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in
every harness-ui slice delivered or in flight before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/` + `recovery/`, `chat/harness-decisions/` +
`chat/harness-plan-table/`, `projects/harness-scoped-credentials/` +
`projects/harness-scoped-integrations/`, `projects/harness-workspace-picker/`, `studio/`,
`workflow/`, `board/` and `graph/graph-canvas/`): external template and styles, `theme.ts` class
slots, `IDecafComponent`, `@Dynamic()`, README and the canonical story with the closing
`Dark mode` story. The closest analogs are the delivered overlay
`chat/harness-rewind-confirm/` (a dialog with a backdrop) and the delivered same-entry
`workspaces/harness-file-preview/` (theme, template root binding, spec patterns). No new
abstraction is introduced. The rules that change an outcome stay in the component classes: the
palette's shortcut/close/filter/keyboard-selection pipeline and the breadcrumb's link-versus-button
selection.

1. `HarnessCommandPaletteComponent` (exists, stays at
   `src/harness-ui/command-palette/harness-command-palette.component.ts`) renders through
   `command-palette/harness-command-palette.component.html` (new), which binds the slots of
   `command-palette/theme.ts` (new) and the `elementClass()` root string; its
   `command-palette/harness-command-palette.component.scss` (new) holds only the current
   `:host` block (`display: contents`).
2. `HarnessBreadcrumbComponent` (exists) moves into
   `src/harness-ui/shell/harness-breadcrumb/` and renders through
   `harness-breadcrumb/harness-breadcrumb.component.html` (new), which binds the slots of
   `harness-breadcrumb/theme.ts` (new) and the `elementClass()` root string; its
   `harness-breadcrumb/harness-breadcrumb.component.scss` (new) holds only the current `:host`
   block (`display: block; min-width: 0`).
3. `src/harness-ui/public-api.ts` (exists) re-exports the palette unchanged (same path) and the
   breadcrumb from its folder path (line 3 changes; line 4 stays).
4. The palette's per-instance ids move from the module counter to the component's own uid input:
   the list id becomes a computed over it and the option id builder returns the uid-based id (the
   a11y contract derives per-instance ids from the `IDecafComponent` uid); the module counter and
   the instance id field are removed. No other behavior changes.
5. out: the same selectors, inputs, models, outputs, signals, computeds, methods and DOM
   structure, roles, aria attributes, labels and English input defaults; the additive testids and
   the `dcf-` hook classes are the new hook surface; the `is-active` state class becomes the
   `optionActive` theme slot.

```mermaid
flowchart LR
    A["HarnessCommandPaletteComponent (exists)"] --> B["command-palette/harness-command-palette.component.html (new)"]
    B --> C["command-palette/theme.ts (new)"]
    A --> D["command-palette/harness-command-palette.component.scss (new)"]
    E["HarnessBreadcrumbComponent (exists, moves)"] --> F["shell/harness-breadcrumb/harness-breadcrumb.component.html (new)"]
    F --> G["shell/harness-breadcrumb/theme.ts (new)"]
    E --> H["shell/harness-breadcrumb/harness-breadcrumb.component.scss (new)"]
    I["src/harness-ui/public-api.ts (exists)"] --> A
    I --> E
    J["stories/harness-ui/*.stories.ts (existing)"] --> A
    J --> E
    K["src/app/pages/harness/command-palette/command-palette.page.spec.ts (existing)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selectors, the inputs (`commands`, `label`, `placeholder`, `emptyLabel`, `items`), the `open` model, the `commandSelected`, `dismissed` and `navigate` outputs, every signal, computed and method, the DOM order, roles, aria wiring and English defaults keep their names and behavior; only the file location (breadcrumb), the styling source and the hook surface change |
| stored data | nothing to migrate - both components are presentational projections over caller-supplied `HarnessCommand`/`HarnessBreadcrumbItem` arrays; no shape changes |
| readers | `src/harness-ui/public-api.ts` re-exports the breadcrumb from its folder path and the palette from its unchanged path; the moved specs, the palette story plays and the palette demo page spec select the new testids instead of the old classes; the stories keep their export sets and the closing `Dark mode` |

Data: none - both components render caller-supplied arrays; the only stored shapes are the types
in `src/harness-ui/types.ts`, which do not change.

## Surface

None - nothing is consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-harness-command-palette` and `ngx-decaf-harness-breadcrumb`, the exported
class names, every input/model/output and the rendered behavior keep their names and types. The
only public-contract detail that moves is the module path of `HarnessBreadcrumbComponent`, which
the entry re-exports unchanged and every in-repo importer updates in the same slice; the additive
testids and the `dcf-` hook classes are the new hook surface.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the stable-testid convention
already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately.

1. **S1 - `HarnessCommandPaletteComponent` contract (criteria 1-9).** Extract the template and the
   `:host` block into the palette folder; create `theme.ts` with 11 scalar slots; rebuild the look
   with palette utilities and `dcf-` hooks; delete every `color-mix` literal, `--dcf-alias-*`
   fallback and CanvasText/Highlight keyword; add the 9 stable testids; derive the ids from
   `uid()`; add `@Dynamic()`, `IDecafComponent` and the dark-palette effect; update the spec
   (testids, theme contract, contract surface, dark mode), the story plays and the demo page
   spec's selectors; write the palette README. Verification: the scoped lib run, the palette page
   spec and the app suite.
2. **S2 - `HarnessBreadcrumbComponent` contract (criteria 10-18).** Move the flat component and
   spec into `shell/harness-breadcrumb/`; extract the template and the `:host` block; create
   `theme.ts` with 6 scalar slots; rebuild the look with palette utilities and `dcf-` hooks; delete
   every `color-mix` literal, `--dcf-alias-*` fallback and CanvasText/Highlight keyword; add the 6
   stable testids; add `@Dynamic()`, `IDecafComponent` and the dark-palette effect; update the
   spec, `public-api.ts` (line 3) and the story hooks; write the breadcrumb README. Verification:
   the scoped lib run and the contract gate.
3. **S3 - entry README, evidence, roadmap, gates (criteria 19-22).** Add the entry README
   statements naming both components, fill the evidence index with the real gate output, keep the
   shared roadmap rows current, update `REPORT.md`, and run every gate.

**Sequence at the shared files.** `src/harness-ui/public-api.ts` (the breadcrumb export line 3;
the palette export line 4 stays) and `src/harness-ui/README.md` (two additive statements) are
shared with the sibling slices: rows 76-88 are `in spec`, rows 80-82 are implemented or being
implemented in this checkout, and rows 83-88 have their specs written (row 88 owns the
workspaces-page export line, rows 83-85 the canvas/mini/project-settings lines). Every edit here is
additive on this spec's own lines - replace only the breadcrumb export line and add only the two
component names - and never reword, reorder or revert another slice's line. If a sibling's change
is present, it stays. `api/types.ts`, `api/harness-api.service.ts`, `api/errors.ts`,
`testing/harness-ui-testing.ts`, `testing/harness-fixtures.ts`, `types.ts` and every sibling
product folder are untouched.

Rows 89 and 90 are ported by one implementer in three slices, never in parallel: S1 owns
`command-palette/`, S2 owns `shell/harness-breadcrumb/` and the one shared export line, and S3 owns
the shared prose, evidence and gates. No neighbouring gate is relaxed: every `check-*.mjs` of the
series was scanned on 2026-12-16, and the only occurrence of row 89 is the workspaces-page gate's
neighbour list (`[87, 89]`), which requires only that row 89 is not assigned to *that* spec - it
stays green with this assignment.

## Criteria

### S1: HarnessCommandPaletteComponent (P1)

The command palette reaches the contract layout, styling source and registration contract without
changing its behavior, and its spec and story select stable hooks.

**Acceptance Criteria**

1. The system SHALL keep `HarnessCommandPaletteComponent` in
   `src/harness-ui/command-palette/` and SHALL add
   `harness-command-palette.component.html`, `harness-command-palette.component.scss`, `theme.ts`
   and `README.md` beside the existing component and spec; the component SHALL render through
   `templateUrl` and `styleUrl` and SHALL carry no inline `template:` or `styles:` property and no
   `host` metadata; the `.scss` SHALL hold only the current `:host` block (`display: contents`)
   and no component class rule, media query, keyframes block or colour declaration.
2. The `theme.ts` module SHALL expose `IHarnessCommandPaletteTheme` and
   `harnessCommandPaletteTheme` (`as const satisfies`) with the 11 scalar slots `root`, `backdrop`,
   `search`, `input`, `list`, `empty`, `option`, `optionActive`, `label`, `category` and
   `shortcut`; every hook class SHALL carry the `dcf-` prefix (`dcf-harness-command-palette`,
   `dcf-harness-command-palette__backdrop`, `dcf-harness-command-palette__option--active`, ...);
   `optionActive` SHALL repeat every base class of `option` and add the active weight; the
   component SHALL expose `protected readonly theme: IHarnessCommandPaletteTheme =
   harnessCommandPaletteTheme`; the component spec SHALL walk every slot through the rendered DOM,
   reading each class string from the theme constant and never hardcoding it.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-command-palette`; the
   inputs `commands` (default empty), `label` (`'Command palette'`), `placeholder`
   (`'Search commands'`) and `emptyLabel` (`'No matching commands'`); the `open` model (default
   `false`); the outputs `commandSelected` and `dismissed`; the signals `query` and `activeIndex`;
   `listId`; the computeds `filtered` and `activeDescendant`; the methods `optionId`, `setActive`,
   `onQuery`, `onInputKeydown`, `move`, `select`, `close`, `toggle` and `onDocumentKeydown`; the
   private `matches`; the kept `OnPush` strategy (already declared, never added or removed by this
   port); the class and member JSDoc SHALL stay current, and the 10 existing behavior tests SHALL
   stay.
4. The palette's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values,
   zero `color-mix` literals, zero Canvas, CanvasText, Highlight, ActiveText, GrayText, Mark or
   LinkText keywords, zero `--dcf-alias-*` fallbacks, zero `is-active` class and zero relative
   `src/lib` imports; every colour SHALL be a Tailwind palette utility with its `dark:`
   counterpart in the same class string, muted text SHALL be `text-gray-500 dark:text-gray-400`,
   surfaces `bg-white dark:bg-white/[0.03]` (the dialog `bg-white dark:bg-gray-900`), borders
   `border-gray-200 dark:border-gray-700`, the active option the brand pair
   `bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400`; the search
   input, a text-like field, SHALL use the styling skill's text-field focus pattern
   (`focus:border-primary-500`, `focus:ring-3 focus:ring-primary-500/20`, `focus:outline-hidden`,
   `dark:focus:border-primary-300`) instead of an outline; the option row keeps
   `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
   focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400`; the measured
   geometry SHALL become exact arbitrary/vocabulary utilities (`top-12`, `z-[1000]`/`z-[1001]`,
   `w-[min(640px,calc(100vw-2rem))]`, `max-h-[min(70vh,560px)]`, `rounded-[0.875rem]`,
   `rounded-[0.625rem]`, `rounded-[0.375rem]`, the `0.75rem`/`0.5rem` paddings, the `0.6875rem`
   shortcut text, `text-xs` category, `font-mono`) and the disabled cue SHALL stay keyed on
   `aria-disabled`.
5. The template SHALL keep the dialog (`role="dialog"`, `aria-modal="true"`,
   `[attr.aria-label]="label()"`), the combobox search input (`role="combobox"`,
   `aria-autocomplete="list"`, `aria-expanded="true"`, `[attr.aria-controls]="listId"`,
   `[attr.aria-activedescendant]="activeDescendant()"`, `[attr.aria-label]`/`[attr.placeholder]`
   from `placeholder()`), the listbox (`role="listbox"`, `[id]="listId"`, `[attr.aria-label]`), the
   options (`role="option"`, `tabindex="-1"`, `[id]="optionId(i)"`,
   `[attr.aria-selected]="i === activeIndex()"`, `[attr.aria-disabled]="command.disabled ? 'true' :
   null"`, the click, `keydown.enter` and `mousemove` handlers), the `aria-hidden` backdrop with
   its pointerdown close, the empty item, the label/category/shortcut spans, and the `kbd`
   shortcut; the ids SHALL derive from `uid()` (`listId` a computed over `uid()`, `optionId(i)`
   returning `` `${uid()}-option-${i}` ``) and the module counter SHALL be gone; SHALL add the 9
   static testids `command-palette` (dialog), `command-palette-backdrop`,
   `command-palette-input`, `command-palette-list`, `command-palette-empty`,
   `command-palette-option` (every option), `command-palette-option-label`,
   `command-palette-option-category` and `command-palette-option-shortcut`; no project-authored id
   exists, so no `dcf-` id work.
6. The component SHALL preserve every behavior: the document-level Cmd/Ctrl+K toggle, the
   Escape close from the input and from the document, the focus-and-select of the search input on
   open, the query reset on close, ArrowDown/ArrowUp with wrap, Home/End, Enter selecting the
   active command exactly once, disabled commands never selected by Enter or click, the option
   click, the mousemove activation, the backdrop pointerdown close, the label/id/category/keyword
   filter, the empty label when nothing matches, the `aria-activedescendant` null when the list is
   empty; the 10 behavior tests SHALL pass driving the component through the rendered DOM.
7. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-command-palette-<generated value>`, a `locale` model, a `refreshing`
   model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
   the root slot with caller classes; the component SHALL carry `@Dynamic()`; and it SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`; the spec SHALL add the theme-contract, `IDecafComponent`-surface and dark-mode
   tests (analog: `harness-file-preview.component.spec.ts:69-82`, `:86-92` and `:214-303`).
8. The system SHALL update the palette's consumers: the spec SHALL select the new testids instead
   of `.harness-palette__*` and assert the active state through the `optionActive` slot instead of
   `is-active`; `src/stories/harness-ui/harness-command-palette.stories.ts` SHALL keep its 9
   exports and its closing `Dark mode`, re-pointing the `Filter`, `Keyboard` and `Dismiss` plays
   to the new testids; its 3-test story spec SHALL stay unchanged; and
   `src/app/pages/harness/command-palette/command-palette.page.spec.ts` SHALL select the new
   testids instead of `.harness-palette`, `__input`, `__option`, `__label` and `__empty` while the
   demo page itself stays untouched.
9. The palette folder SHALL carry `README.md` documenting what it is, the Consumer API, the
   behavior contracts, the data-testid contract, the English input defaults (no library
   translation key is added), gotchas and the scoped spec command.

### S2: HarnessBreadcrumbComponent (P1)

The breadcrumb reaches the contract layout, styling source and registration contract without
changing its behavior, and its spec and story select stable hooks.

10. The system SHALL place `HarnessBreadcrumbComponent` in
    `src/harness-ui/shell/harness-breadcrumb/` with
    `harness-breadcrumb.component.ts`, `harness-breadcrumb.component.html`,
    `harness-breadcrumb.component.scss`, `theme.ts`, `harness-breadcrumb.component.spec.ts` and
    `README.md`; the flat `src/harness-ui/shell/harness-breadcrumb.component.{ts,spec.ts}` SHALL be
    gone and `src/harness-ui/public-api.ts:3` SHALL export the class from
    `./shell/harness-breadcrumb/harness-breadcrumb.component`.
11. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
    `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
    current `:host` block (`display: block; min-width: 0`) and no component class rule, media
    query, keyframes block or colour declaration.
12. The `theme.ts` module SHALL expose `IHarnessBreadcrumbTheme` and `harnessBreadcrumbTheme`
    (`as const satisfies`) with the 6 scalar slots `root`, `list`, `item`, `link`, `current` and
    `separator`; every hook class SHALL carry the `dcf-` prefix (`dcf-harness-breadcrumb`,
    `dcf-harness-breadcrumb__link`, ...); the component SHALL expose `protected readonly theme:
    IHarnessBreadcrumbTheme = harnessBreadcrumbTheme`; the component spec SHALL walk every slot
    through the rendered DOM from the theme constant.
13. The component SHALL keep its public contract: selector `ngx-decaf-harness-breadcrumb`; the
    `items` input (default empty) and the `label` input (default `'Breadcrumb'`); the `navigate`
    output of `HarnessBreadcrumbItem`; the `select` method; the kept `OnPush` strategy (already
    declared, never added or removed by this port); the class and member JSDoc SHALL stay current,
    and the 6 existing behavior tests SHALL stay.
14. The breadcrumb's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
    values, zero `color-mix` literals, zero Canvas, CanvasText, Highlight, ActiveText, GrayText,
    Mark or LinkText keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib`
    imports; colours SHALL be palette utilities with `dark:` counterparts in the same class string
    (muted text `text-gray-500 dark:text-gray-400`, link hover `hover:bg-gray-100
    hover:text-gray-900 dark:hover:bg-white/10 dark:hover:text-white`, current
    `text-gray-900 dark:text-white`, focus
    `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
    focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400`); the geometry
    SHALL become exact utilities (`text-[0.8125rem]`, `max-w-[18ch]`, `max-w-[32ch]`,
    `rounded-[0.375rem]`, the `0.25rem` gaps, `px-1 py-0.5`); the link slot SHALL serve both the
    anchor and the button branch (borderless, transparent, inherited font).
15. The template SHALL keep the `nav [attr.aria-label]="label()"`, the ordered list, the
    link-versus-button branch (`href` renders an anchor, otherwise a native button), the current
    item as `<span aria-current="page">`, the `aria-hidden` separator between items and not after
    the last, and the `select` handler preventing default and emitting `navigate`; SHALL add the 6
    static testids `breadcrumb` (nav), `breadcrumb-list`, `breadcrumb-item`, `breadcrumb-link`
    (anchor and button), `breadcrumb-current` and `breadcrumb-separator`; no project-authored id
    exists, so no `dcf-` id work.
16. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-harness-breadcrumb-<generated value>`, a `locale` model, a `refreshing`
    model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
    the root slot with caller classes; the component SHALL carry `@Dynamic()`; and it SHALL toggle
    `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
    `untracked`; the spec SHALL add the theme-contract, `IDecafComponent`-surface and dark-mode
    tests.
17. The system SHALL update the breadcrumb's consumers: the moved spec SHALL select the new
    testids instead of `.harness-breadcrumb__*` and keep the 6 behavior tests;
    `src/stories/harness-ui/harness-breadcrumb.stories.ts` SHALL keep its 6 exports and its closing
    `Dark mode` (no play selects a class, so no play changes); its 3-test story spec SHALL stay
    unchanged; and no file SHALL import the flat path.
18. The breadcrumb folder SHALL carry `README.md` documenting what it is, the Consumer API, the
    behavior contracts, the data-testid contract, the English `label` default (no library
    translation key is added), gotchas and the scoped spec command.

### S3: entry README, evidence, roadmap and gates (P1)

The two components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared prose files and the series guide kept current.

19. The entry `src/harness-ui/README.md` SHALL name `HarnessCommandPaletteComponent`
    (`command-palette/`) and `HarnessBreadcrumbComponent` (`shell/harness-breadcrumb/`) among the
    components converted to the `theme.ts` contract while keeping the remaining-inline parity
    statement true; the edit SHALL be additive on this slice's lines and SHALL NOT reword or
    revert another slice's statement.
20. The evidence index SHALL record the scoped lib unit run, the palette page spec, the app suite,
    lint, the spec typecheck, the lib typecheck, both contract-gate modes and the parent roadmap
    gate with their exit status at the reviewed HEAD.
21. The shared roadmap rows 89 and 90 SHALL read
    `in spec entry-component-contract-port-harness-command-palette-breadcrumb` in `roadmap.md`
    (status and spec column) and in `evidence/inventory.tsv` (status column); row 88 SHALL stay
    the workspaces-page spec's, row 91 SHALL stay outside this spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
    and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
22. The scoped lib unit run SHALL pass the moved palette and breadcrumb specs (the 16 behavior
    tests plus the theme-contract, `IDecafComponent`-surface and dark-mode tests) and their two
    3-test story specs, the palette demo page spec SHALL pass inside the app suite, and the lint
    gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessRailComponent` (row 91) and `HarnessShellComponent` (row 92) | The next pending rows; they follow from the roadmap in their own spec |
| Every other harness-ui or gen-ui row | They follow from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Renaming the selectors, class names, inputs, models, outputs, signals or methods | They are the proven public contract |
| Changing `HarnessCommand`, `HarnessCommandCategory`, `HarnessBreadcrumbItem` or `src/harness-ui/types.ts` | The port preserves the type contracts |
| Changing the palette demo page `command-palette.page.ts` (selector, bindings, import path) | The page works unchanged; only its spec's selectors move to the stable testids |
| Adding i18n catalog keys | Neither component translates; the label inputs keep their English defaults and no `harness.*` key is added |
| Adding `ChangeDetectionStrategy.OnPush` | Both components already declare it; POLICY 2026-12-16 keeps it optional and this port keeps it |
| Rewriting the palette's keyboard/filter pipeline or the breadcrumb's item rendering | Structure preservation: the port aligns styling and registration, not the behavior |
| Running the full lib suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app suite, lint and the two typechecks settle this delivery |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 89 and 90 only (545 lines combined) | Rows 89 and 90 are the next two `pending` in-scope rows and both sit below the program's 1144-line solo benchmark; they share no product file | n |
| Folder layout | Palette stays in `command-palette/` (already a folder); breadcrumb moves into `shell/harness-breadcrumb/` | The roadmap rule moves a flat component into `<area>/<name>/`; the palette already sits in its own folder | n |
| Theme shape | Palette 11 scalar slots (`root`, `backdrop`, `search`, `input`, `list`, `empty`, `option`, `optionActive`, `label`, `category`, `shortcut`); breadcrumb 6 (`root`, `list`, `item`, `link`, `current`, `separator`); no record and no union-keyed map | Derived rule by rule from the current stylesheets (palette 14 blocks, breadcrumb 8 blocks); the hover and focus rules fold into the base slots, `is-active` becomes the `optionActive` variant slot, and no colour is keyed on a union | n |
| Brand colour mapping | CanvasText/Highlight/ActiveText and the alias fallbacks map to `gray-*` surfaces/text, `primary-*` focus and the active brand pair; no new colour | Settled from code precedent (delivered rows 80-88 and `harness-rewind-confirm`) and the styling skill's palette; no owner question | y |
| Additive testids | Palette 9, breadcrumb 6; no dynamic testid | The specs and the palette plays select the old classes today; stable testids keep every gesture proven, and the demo page spec selects the palette's internals | n |
| Id derivation | Palette `listId`/`optionId` derive from `uid()`; the module counter is removed | The a11y contract derives per-instance ids from the `IDecafComponent` `uid`; uniqueness is preserved and `optionId` keeps its signature | n |
| Palette demo page spec | Re-point its class selectors to the new testids; the page itself is untouched | The palette's only in-repo consumer selects internal classes that the contract removes; the page keeps working unchanged | n |
| `@decaf-ts/for-angular` counterpart | None with source | The reference checkout was searched on 2026-12-16 for both classes and tags; no component source exists, so there is no partially migrated implementation to compare (the roadmap records `saaskit: none`) | y |
| No neighbour gate relaxation | No neighbouring spec's gate pins row 89, row 90 or a palette/breadcrumb importer path | Every `check-*.mjs` was scanned and run on 2026-12-16: the workspaces-page gate lists row 89 only as a neighbour that must not be assigned to its own spec, and the assignment keeps it true | y |
| Translation keys | None added; the palette's four label inputs and the breadcrumb's `label` keep their English defaults | Neither component uses `DcfTranslatePipe` or a `harness.*` key today; adding keys would invent copy the consumer does not supply | y |

**Parallel safety.** The slice runs in this checkout, where rows 80-82 are implemented or being
implemented and rows 83-88 have their specs written; S1 touches `command-palette/`, S2 touches
`shell/harness-breadcrumb/` plus `src/harness-ui/public-api.ts:3`, and S3 touches
`src/harness-ui/README.md` and the spec folder. Every shared-file edit is additive on this spec's
own lines. The palette demo page spec is the only `src/app` file touched, and only its selectors
change.

**Open questions:** none blocking - the pairing, the folder layout, the theme shapes, the testids,
the id derivation and the settled colour mapping are recorded above and do not stop the
deliverable.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Program scope, 2026-12-16: only harness-ui and gen-ui entries; the graph editor is excluded (owner: "nao pow, nao inclui graph!").
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 89-90, `evidence/inventory.tsv` rows 89-90, `check-roadmap.mjs`); the freshest sliced templates `entry-component-contract-port-harness-workspace-files-tab/` (row 87) and `entry-component-contract-port-harness-workspaces-page/` (row 88).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, native-control reuse, README, no `[style.*]`), `decaf-angular-styling` (the `dcf-` selector prefix, palette, dark, the text-field focus pattern), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc characteristics, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/harness-ui/command-palette/harness-command-palette.component.ts` (415 lines; selector 41, `OnPush` 43, template 44-97, styles 98-194 with 14 blocks at 100, 103, 109, 125, 129, 139, 143, 149, 158, 161, 165, 172, 178 and 188 and no media block, class 196-415; `nextPaletteInstance` 19; `instanceId` 199; `listId` 224; 10 `color-mix`; 29 `--dcf-alias-*`; CanvasText 11, Highlight 2; no hex; no testid; no translated key), spec (246 lines, 10 tests; `.harness-palette__*` queries at 26/30, 78/85/94/105, 208-209, 222-223, 227-228, 232-233, 243; `PLATFORM_ID` provider 67), story (114 lines, 9 exports; `Filter` 62-71, `Keyboard` 73-83, `Dismiss` 85-94; `Dark mode` 96-114) and its 3-test story spec.
- Current state: `src/harness-ui/shell/harness-breadcrumb.component.ts` (130 lines; selector 22, `OnPush` 24, template 25-50, styles 51-109 with 8 blocks at 53, 57, 67, 73, 89, 93, 97 and 105 and no media block, class 111-130; `items` 113, `label` 115, `navigate` 118, `select` 126; 3 `color-mix`; 9 `--dcf-alias-*`; CanvasText 5, Highlight 1; no hex; no testid; no translated key), spec (106 lines, 6 tests; `.harness-breadcrumb__*` queries at 44, 58, 68, 80, 88, 100), story (93 lines, 6 exports; `Dark mode` 75-93, no plays) and its 3-test story spec.
- Consumers: `src/harness-ui/public-api.ts:3` (breadcrumb export, moves) and `:4` (palette export, unchanged); `src/app/pages/harness/command-palette/command-palette.page.ts:11` (palette import, unchanged) and `command-palette.page.spec.ts` (169 lines; selector sites at 49, 53, 119, 126, 128, 135 and 156); the story modules (barrel imports); no other production importer.
- Contract analogs: `src/harness-ui/chat/harness-rewind-confirm/` (overlay dialog: `@Dynamic()` at 46, `templateUrl`/`styleUrl` at 51-52, `implements IDecafComponent` at 60, `className` 93, `uid` 95, `locale` 97, `refreshing` 99, `enableDarkMode` 101, `elementClass` 111, dark effect 126-130; `theme.ts` backdrop/dialog slots; `.html` `[class]="elementClass()"` with testids) and `src/harness-ui/workspaces/harness-file-preview/` (component `:346` `@Dynamic()`, `:352-353` template/style, `:355` interface, `:357` theme property, `:370-384` the contract members, `:387-390` the dark effect; spec `:69-82` media provider, `:86-92` `expectSlotRendered`, `:214-303` theme-contract/contract-surface/dark-mode tests).
- Shared contracts and helpers: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/harness-ui/types.ts:35` (`HarnessBreadcrumbItem`), `:51` (`HarnessCommandCategory`), `:60` (`HarnessCommand`); `src/harness-ui/testing/harness-ui-testing.ts:54` (`createTranslateStub`), `:151` (`mountHarness`), `:168` (`harnessRoot`).
- Story utilities: `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`), `src/stories/utils/story-meta.ts:34` (`getStoryMeta`).
- i18n catalogs: neither component renders a translated key today (no `DcfTranslatePipe` use, no `harness.*` literal), so `src/lib/i18n/data/en.json` and `pt.json` are not touched; the four palette label inputs and the breadcrumb `label` keep their English defaults.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessCommandPalette`, `HarnessBreadcrumb`, `harness-command-palette` and `harness-breadcrumb`; no component source, matching the roadmap's `saaskit: none`.
