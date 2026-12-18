# Card surfaces (S1) and related smells (S2, S3)

Worked from the Kanban board and column changes (2026-11-19). Files were read from disk after the
owner's follow-up edits; the snippets below are what is on disk now.

## S1 - hand-rolled card surface

**Signal.** A `div`/`section` whose theme slot carries its own border, radius and background, for
example `rounded-lg border border-gray-500 bg-gray-50 dark:border-gray-400 dark:bg-gray-800`.

**Fix.** Wrap the content in `ngx-decaf-card`. The card already owns `overflow-hidden rounded-lg`,
the border and the dark palette ([`card.component.ts`](../../../../../src/lib/components/card/card.component.ts)
`elementClass`, [`theme.ts`](../../../../../src/lib/components/card/theme.ts)). The inner element keeps
only layout (flex, gap, padding, text); surface classes move to the card.

### Card inputs that matter

| Input       | Effect                                                                                                    |
| ----------- | --------------------------------------------------------------------------------------------------------- |
| `size`      | `CardSize`: `'blank' \| 'small' \| 'default' \| 'medium' \| 'large'` (body padding; `blank` = none).      |
| `color`     | `ElementColor` surface from `CARD_COLOR_CLASSES`.                                                         |
| `borders`   | Forces the outer border on or off. When unset, only the default and light surfaces draw it.               |
| `divider`   | Line above the body; only drawn when the card has a border.                                               |
| `className` | Appended last to the card classes. Use it for a one-off background such as `bg-gray-50 dark:bg-gray-800`. |

### Gotcha: `size="blank"` ignores `color`

`elementClass` picks the surface with `this.size() === 'blank' ? CARD_COLOR_CLASSES['transparent'] : ...`,
so a blank card is always transparent whatever `color` says. `color="light"` next to `size="blank"` has no
effect. For a background on a blank card use `className`, or use a non-blank size.

### Worked example 1 - board loading state

File: [`kanban-board.component.html`](../../../../../src/kanban/components/kanban-board/kanban-board.component.html)

Before: the loading `div` carried the surface in its theme slot.

```html
<div [class]="theme.loading" aria-busy="true">...</div>
```

```ts
loading: 'dcf-kanban-state dcf-kanban-state-loading flex min-h-32 items-center justify-center gap-2 rounded-lg border border-gray-500 bg-gray-50 p-4 text-center text-sm text-gray-700 dark:border-gray-400 dark:bg-gray-800 dark:text-gray-200 forced-colors:border-[CanvasText] forced-colors:text-[CanvasText]',
```

After (on disk): the card is the surface, the `div` is layout only.

```html
<ngx-decaf-card [borders]="true" size="blank" color="light">
  <div [class]="theme.loading" aria-busy="true">
    <ngx-decaf-spinner [className]="theme.spinner" [label]="..." />
    <span aria-hidden="true">...</span>
  </div>
</ngx-decaf-card>
```

```ts
loading: 'dcf-kanban-state-loading flex min-h-24 gap-2 p-4 text-center text-sm  dcf-flex dcf-flex-middle dcf-flex-center',
```

Notes on this state:

- `DcfCardComponent` was added to the board component `imports`.
- `color="light"` is dead here because of the blank-size gotcha above; the visible surface is the card's
  transparent classes plus the border. Drop it or move the background to `className`.
- The slot string has a double space before `dcf-flex` (S2).

### Worked example 2 - column

File: [`kanban-column.component.html`](../../../../../src/kanban/components/kanban-column/kanban-column.component.html)
and [`theme.ts`](../../../../../src/kanban/components/kanban-column/theme.ts)

The column already is a card: `size="blank" [borders]="true" [divider]="false"` with
`[className]="elementClass() + overLimit + readOnly"`. The slot `root` keeps layout and a
background (`bg-white dark:bg-gray-900`, forced-colors mapping). That background is the leftover to move
onto the card surface when the column is next touched.

In the same change the owner renamed hooks from `dcf-kanban-column__header` style to
`dcf-kanban-column-header`, `-title`, `-count`, `-dropzone`, `-empty`; specs that query the old names must
follow (the column spec was updated for `-count`).

### Still hand-rolled (not migrated)

Candidates for the same fix, listed so nobody copies them as a pattern:

- `kanbanBoardTheme.emptyBoard` and `kanbanBoardTheme.error`
  ([`theme.ts`](../../../../../src/kanban/components/kanban-board/theme.ts)): own border, radius, background.
- `kanbanColumnTheme.empty`: dashed border and radius around the empty state.
- The Kanban card root ([`kanban-card/theme.ts`](../../../../../src/kanban/components/kanban-card/theme.ts)).
  Decide first whether the draggable task card can be an `ngx-decaf-card`; do not assume it.

## S2 - double space in a theme string {#s2}

**Signal.** Two spaces in a slot, as in `text-sm  dcf-flex` in `kanbanBoardTheme.loading`.

**Why.** `expectSlotRendered` in the component specs splits on spaces; an empty token can never be found in a
class list, so the slot reads as not rendered (lesson L-048).

**Fix.** Single-space the string.

## S3 - literal bound with brackets {#s3}

**Signal.** `[size]="sm"` or any `[input]="word"` where `word` is meant as text.

**Why.** Brackets evaluate an expression: `sm` is read as a property of the component, which is `undefined`.
Even as a string, `'sm'` is not in `CardSize`; the valid small value is `'small'`.

**Fix.** `size="small"` for a literal, `[size]="expr"` only for a real expression, and check the value against
the input's type (`CardSize`, `ButtonSize`, ...). Note the library has two size vocabularies today
(`small | default | large` in card, button, badge, spinner; `sm | md` in input-field and radio); pick the
vocabulary of the component you are binding to.

## S4 - theme property not named `theme` {#s4}

**Signal.** A component declares `protected readonly mathInputTheme = mathInputTheme` (or
`inputFieldTheme`) and the template reads `mathInputTheme.field`.

**Why.** `DcfBaseDirective` declares the abstract `theme` member and documents the contract
([`base.directive.ts`](../../../../../src/lib/directives/base/base.directive.ts) near the `theme` member):
a public `theme` input for consumer overrides plus a `resolvedTheme` computed. A second name forks the
contract and consumers cannot override it. Owner rule, 2026-11-19: `theme`, not `mathInputTheme`.

**Fix.** Keep the exported const named `<name>Theme` (repo convention) and expose it through the input:

```ts
readonly theme = input<Partial<IMathInputTheme>>();
protected readonly resolvedTheme = computed<IMathInputTheme>(() => mergeTheme<IMathInputTheme>(mathInputTheme, this.theme()));
```

```html
<math-field [ngClass]="resolvedTheme().field" />
```

Reference implementation: `DcfSelectComponent` (`readonly theme = input<Partial<ISelectTheme>>()` + `resolvedTheme`)
and `DcfMathInputComponent`. Still on the old name: `DcfInputFieldComponent` (`inputFieldTheme`), which
`DcfMathInputComponent` reads through its template for the group and hint slots until the input field is renamed.
