# DcfFilterComponent (`ngx-decaf-filter`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals. See the `MIGRATION NOTES` block at the top of
`filter.component.ts` for every deliberate divergence from upstream.

## What it is

Three-step filter builder (index -> condition -> value) with a suggestion dropdown,
removable chips, a sort picker and an embedded searchbar fallback when no model indexes
resolve. Emits `IFilterQuery` envelopes through `filterEvent` for repository queries.
Extends `DcfBaseDirective`; registered for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-filter
  [model]="CategoryModel"          <!-- Model instance/class; indexes come from Model.indexes -->
  [name]="'FilterComponent'"       <!-- instance name; also the locale lookup key -->
  [multiple]="true"                <!-- false: one committed filter, input disables until reset -->
  [conditions]="['Equal','Contains']"  <!-- default: the six FilterCondition entries -->
  [sortOptions]="[{label, value}]" <!-- merged with translated model indexes -->
  [disableSort]="false"            <!-- true hides the whole sort block -->
  [(sortDirection)]="dir"          <!-- OrderDirection model; two-way bindable -->
  (filterEvent)="onQuery($event)"  <!-- IFilterQuery | undefined (undefined = cleared) -->
  (searchEvent)="onSearch($event)" <!-- forwarded from the embedded searchbar -->
/>
```

- Step machine: 1 = index selection, 2 = condition selection, 3 = free-text value +
  Enter. The dropdown offers the model indexes, then the conditions, then nothing.
- While building (step > 1) the draft renders as non-removable `dcf-filter-draft`
  chips; `filterValue` only ever holds committed filters.
- Responsive: below the window-width breakpoint (debounced resize, 300ms) the builder
  hides and the searchbar shows; the search and trash icons submit/clear.

### Behavior contracts

- **Sizes follow `--dcf-control-height` (T)**: the filter box and its input are T high (same as the
  sort select beside it), the clear/search icon cells are T wide, chips are
  `max(1.5rem, T*2/3)` (24px WCAG 2.5.8 floor, `--dcf-filter-chip-size`). Overriding the token on
  `:root` scales all of them; never reintroduce fixed px heights. Spec: `derives the filter box...`.

- **Placeholder palette (owner decision 2026-12-10)**: the search input placeholder is
  `--dcf-color-gray-5` (4.84:1 on white) in light and `contrast-white` at 50% opacity
  (5.26:1 on the dark surface); gray-400 and 30% white fail WCAG 2.2 AA. The disabled
  input keeps its transparent placeholder.

- `submit()` emits a **copy** of committed filters only (never partials, never the live
  array); with none, `query` is `undefined` while `sort` still carries value + direction.
- Chip removal is positional (`removeFilter(index)`): removing one of two same-valued
  chips drops only that chip; removal restarts a mid-build and always resets step and
  `lastFilter`.
- Backspace on an empty input: cancels the draft while building, otherwise full
  `reset()` + delayed submit; Backspace with text leaves committed filters untouched.
- `multiple: false` rejects a second filter and disables/blurs the input until reset.
- The builder input has a translated accessible label; a live status announces when an open dropdown has no suggestions.
- Blur closes the dropdown in two phases (close, then clear options) so an option click
  inside the window still commits.
- Router `NavigationStart` clears the filter; `ngOnDestroy` clears state synchronously
  (before the base lifecycle) and `submit()` is `destroyed`-guarded.
- Every builder-state mutator bumps the `viewVersion` signal — the panel computeds read
  it so zoneless hosts (Storybook) re-render.

## Gotchas (do not regress)

1. **Input id must stay unique per instance** (`dcf-filter-field-<uid>`): a static id
   repeats document-wide with multiple filters and jsdom id-cached selectors return
   stale elements across fixtures.
2. **`sortOptions` is a read-only input** — the merged list lives in
   `mergedSortOptions`; never reassign inputs in place (signal inputs are read-only).
3. **NG0953 trap**: emitting/clearing through output refs after teardown raises
   NG0953 — keep the synchronous `ngOnDestroy` clear and the `destroyed` guard in
   `submit()`.
4. The free-text input is a native element on purpose (suggestions, imperative
   focus/blur, composite chips+input box); the INPUT look lives on the `.dcf-filter`
   container, not the element.

## Testing

Spec: `filter.component.spec.ts` (C1–C17, RF1–RF5, DP1–DP2) — step machine, commit
flow, single mode, placeholders, submit envelope, searchbar fallback, suggestion
narrowing/no-suggestions restore, two-phase blur, chip removal, reset emission, sort
select + direction toggle, index merging, engine registration, draft chips, emission
copy semantics. Run:

```bash
npm test -- --include="**/filter.component.spec.ts"
```

Stories: `src/lib/components/filter/filter.stories.ts`.

The suggestion input uses combobox/listbox semantics. Arrow keys, Home, End and Escape
navigate or close suggestions while focus stays in the input.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-filter [theme]="{ componentWrap: 'custom-class' }">…</ngx-decaf-filter>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
