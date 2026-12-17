# HarnessCommandPaletteComponent (`ngx-decaf-harness-command-palette`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Presentational command palette for the harness workspace (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It renders a modal dialog with a search combobox, a
filtered listbox of commands (label, optional category, optional shortcut) and a no-match
message, and emits the selected command or the dismissal. It never executes commands or
fetches data: the host supplies `HarnessCommand[]`. Styling comes from
`harnessCommandPaletteTheme` (`theme.ts`); the component implements `IDecafComponent`,
carries `@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-command-palette
  [(open)]="paletteOpen"          <!-- two-way open state; default false -->
  [commands]="commands"           <!-- readonly HarnessCommand[]; default [] -->
  [label]="'Command palette'"     <!-- dialog and listbox accessible name; default 'Command palette' -->
  [placeholder]="'Search commands'" <!-- input placeholder and accessible name; default 'Search commands' -->
  [emptyLabel]="'No matching commands'" <!-- no-match text; default 'No matching commands' -->
  [className]="extra"             <!-- appended to the dialog root slot -->
  [enableDarkMode]="true"         <!-- follows NgxMediaService.isDarkModeSignal() when true -->
  (commandSelected)="run($event)" <!-- emits the selected HarnessCommand -->
  (dismissed)="onDismiss()"       <!-- emits when closed by Escape, the backdrop or selection -->
/>
```

| Member | Kind | Contract |
| --- | --- | --- |
| `open` | model, default `false` | Two-way bindable visibility; opening focuses and selects the search input, closing clears the query. |
| `commands` | input, default `[]` | Caller-supplied commands in source order. |
| `label` | input, default `'Command palette'` | Dialog and listbox accessible name. |
| `placeholder` | input, default `'Search commands'` | Input placeholder and accessible name. |
| `emptyLabel` | input, default `'No matching commands'` | Text rendered when the query matches nothing. |
| `commandSelected` | output | Emits the active command once on Enter or click; disabled commands never emit. |
| `dismissed` | output | Emits when `close()` runs while open (Escape, backdrop pointerdown, selection). |
| `query` | signal | Current search term. |
| `activeIndex` | signal | Index of the keyboard-active option in the filtered list. |
| `listId` | computed | Listbox id derived from `uid` (`<uid>-list`). |
| `filtered` | computed | Commands matching the trimmed, lower-cased query. |
| `activeDescendant` | computed | Id of the active option, or `null` when the list is empty. |

Methods: `optionId(index)` builds `<uid>-option-<index>`; `setActive(index)`,
`onQuery(event)`, `onInputKeydown(event)`, `move(delta)`, `select(command)`, `close()`,
`toggle()` and `onDocumentKeydown(event)` keep the keyboard and lifecycle contract.
`uid` defaults to `dcf-harness-command-palette-<generated value>`, and `locale`, `refreshing`
and `enableDarkMode` complete the `IDecafComponent` surface.

## Behavior contracts (do not regress)

- Cmd/Ctrl+K on the document toggles the palette; Escape from the search input or anywhere in
  the document closes it and emits `dismissed` once.
- Opening resets `activeIndex` to `0` and focuses and selects the search input; closing clears
  the query.
- ArrowDown/ArrowUp wrap with `move`, Home/End jump to the ends, Enter selects the active
  command exactly once; a disabled command is never selected by Enter or click.
- The filter matches the label, id, category and `keywords` case-insensitively; no match
  renders the empty item and clears `aria-activedescendant`.
- One click or mousemove activation updates state once; the backdrop pointerdown closes the
  palette.

## Data-testid contract

Static testids only; no dynamic testid or project-authored id:

- `command-palette` (dialog), `command-palette-backdrop`, `command-palette-input`,
  `command-palette-list`, `command-palette-empty`;
- `command-palette-option` (every option), `command-palette-option-label`,
  `command-palette-option-category`, `command-palette-option-shortcut`.

ARIA wiring stays: `role="dialog"` + `aria-modal="true"` + `aria-label` on the dialog;
`role="combobox"`, `aria-autocomplete="list"`, `aria-expanded="true"`, `aria-controls`,
`aria-activedescendant` on the input; `role="listbox"` with the uid-derived id on the list;
`role="option"`, `tabindex="-1"`, `aria-selected`, `aria-disabled` on every option; the
`aria-hidden` backdrop; the `kbd` shortcut hint.

## English defaults and translation

The four label inputs (`label`, `placeholder`, `emptyLabel`, plus the `commands` data) keep
their English defaults. The component renders no library translation key: no `translate` pipe
is used and no `harness.*` catalog key is added. A consumer that needs another language binds
the inputs itself.

## Gotchas

- **Hook classes are the `dcf-` contract**: `dcf-harness-command-palette` and its `__*` slots
  live in `theme.ts`. The active option is the `optionActive` slot (repeating every base class
  of `option` plus `dcf-harness-command-palette__option--active`), not a state class.
- **Ids derive from `uid`**: `listId` and `optionId(i)` follow the `IDecafComponent` `uid`
  input; two instances never share aria ids, and changing `uid` re-derives them.
- **The backdrop is `position: fixed`**: inside an Ionic `.ion-page` it anchors to the page,
  not the viewport (see the styling skill). Host pages must not paint above `z-[1001]`.
- **Disabled cue is keyed on `aria-disabled`** (`aria-disabled:opacity-45
  aria-disabled:cursor-not-allowed`); keep the attribute or the disabled command loses its cue.
- **No `src/lib` relative imports** in production code; import library symbols from
  `@decaf-ts/for-angular`.

## Spec

`harness-command-palette.component.spec.ts` proves the ten behaviors (Ctrl/Cmd+K toggle,
focus, arrows with wrap, Enter selection and close, disabled guard, Escape from input and
document, empty query, label/id/category/keyword filter, empty label), every theme slot through
the DOM, the uid-derived ids, the `IDecafComponent` surface and the dark-palette reaction; the
story spec proves the nine stories.

```bash
npm run test:fast -- --include='**/command-palette/harness-command-palette.component.spec.ts' --include='**/harness-command-palette.stories.spec.ts'
```
