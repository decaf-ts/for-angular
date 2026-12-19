# AtFilePickerComponent (`ngx-decaf-at-file-picker`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

Presentational picker that ranks workspace entries against the `@` query typed in a composer,
renders at most `MAX_CANDIDATES` rows and tracks one keyboard-active row. It owns no state and
performs no I/O: the host loads the index, forwards keyboard navigation and handles the selection.
Every visual class comes from [`theme.ts`](./theme.ts) (`atFilePickerTheme`) and the host palette
follows `NgxMediaService` (`dcf-palette-dark`).

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/files` and is used by
`AtFileComposerComponent`; standalone import works too.

```ts
import { AtFilePickerComponent } from '@decaf-ts/for-angular/files';
```

```html
<ngx-decaf-at-file-picker
  [files]="entries"          <!-- entries to rank; default [] -->
  [query]="query"            <!-- query typed after @; default '' browses the tree -->
  [loading]="loading"        <!-- shows the indexing status line; default false -->
  [truncated]="truncated"    <!-- shows the index-truncated note; default false -->
  [disabled]="disabled"      <!-- renders the list but blocks selection; default false -->
  (pickEvent)="onPicked($event)"  <!-- emits the selected AtFileEntry -->
/>
```

Contract members (`IDecafComponent`): `className` (caller classes joined to the root slot), `uid`
(`dcf-at-file-picker-<random>`), `locale`, `refreshing`, `enableDarkMode` (default `true`) and
`elementClass`. Registration through the decaf dynamic registry comes from `@Dynamic()`.

## DOM and selector contract

- Root: the `at-file-picker` hook with `role="group"`.
- Listbox: `at-file-picker__list` with `id` = `listId`, `role="listbox"`, the translated
  `at.file.picker.aria` label and `aria-activedescendant` pointing at the active option.
- Rows: `at-file-picker__row` (active row also carries `at-file-picker__row--active`) with
  `role="option"`, `aria-selected`, a per-instance id and `tabindex="-1"`.
- Row parts: `at-file-picker__kind` (`aria-hidden`), `at-file-picker__text`,
  `at-file-picker__name`, `at-file-picker__path` (the directory description).
- Status and empty lines: `at-file-picker__status` (`role="status"` while loading, `role="note"`
  for the truncated note) and `at-file-picker__empty`.
- The hook classes ride inside the theme slots; new code selects by roles, the slot classes or
  `[id]` derived from `listId`.

## Behavior contracts

- **Ranking**: `rankEntries` sorts matches for the query; an empty query browses the tree with
  directories first, then files by name. `candidateRows` derives the display name and the
  directory description, disambiguating duplicated basenames.
- **Wrapped movement**: `move(delta)` wraps at both ends and is a no-op on an empty list.
- **Active-row reset**: any change to `files` or `query` resets `activeIndex` to `0`.
- **Selection**: `pickActive` and `choose` emit `pickEvent` with the `AtFileEntry`; both are no-ops
  while `disabled` is `true`.
- **States**: `loading` renders the status line above the list; `truncated` renders the note
  below; an empty candidate list renders the empty line inside the listbox.
- **Keyboard and pointer**: `mouseenter` moves the active row; click, `keydown.enter` and
  `keydown.space` (with `preventDefault`) select.

## Gotchas

- Do not re-enable row tab stops: rows stay `tabindex="-1"` and the listbox owns focus through
  `aria-activedescendant`, so `listId` ids must remain stable per instance.
- Do not add `ChangeDetectionStrategy.OnPush` or host class metadata: the contract keeps the
  component config as shipped and binds classes in the template.
- Dark mode has two layers: the host class from the media effect (`dcf-palette-dark`) and the
  `dark:` utilities inside every slot. Keep both; a slot without its `dark:` counterpart drifts
  between palettes.
- The composer spec selects `.at-file-picker*` hooks; every slot must keep its hook class even
  though the look comes from the palette utilities.

## Testing

```bash
npm run test:fast -- --include='**/at-file-picker.component.spec.ts'
```

The spec proves the nine behaviour contracts, every theme slot through the rendered DOM
(`expectSlotRendered`), the `IDecafComponent` surface and the dark on/off reaction.
