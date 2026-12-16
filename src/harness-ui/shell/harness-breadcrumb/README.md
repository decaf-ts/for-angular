# HarnessBreadcrumbComponent (`ngx-decaf-harness-breadcrumb`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Presentational breadcrumb trail for the harness workspace (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It renders a labelled navigation landmark with an ordered
list of caller-supplied `HarnessBreadcrumbItem`s, a link or button per navigable entry, a
current-page span and decorative separators, and emits the selected item. It never routes:
the host owns navigation. Styling comes from `harnessBreadcrumbTheme` (`theme.ts`); the
component implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the
media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-breadcrumb
  [items]="trail"            <!-- readonly HarnessBreadcrumbItem[]; default [] -->
  [label]="'Breadcrumb'"     <!-- navigation accessible name; default 'Breadcrumb' -->
  [className]="extra"        <!-- appended to the nav root slot -->
  [enableDarkMode]="true"    <!-- follows NgxMediaService.isDarkModeSignal() when true -->
  (navigate)="go($event)"    <!-- emits the selected HarnessBreadcrumbItem -->
/>
```

| Member | Kind | Contract |
| --- | --- | --- |
| `items` | input, default `[]` | Trail entries in display order. |
| `label` | input, default `'Breadcrumb'` | Accessible name applied to the `nav` landmark. |
| `navigate` | output | Emits the selected `HarnessBreadcrumbItem` once per selection. |
| `select` | method | Prevents the native default and emits `navigate` with the item; disabled items do not exist. |

`uid` defaults to `dcf-harness-breadcrumb-<generated value>`, and `locale`, `refreshing` and
`enableDarkMode` complete the `IDecafComponent` surface. No project-authored id exists.

## Behavior contracts (do not regress)

- An item with `current: true` or the last item in the trail renders as a non-interactive
  `<span aria-current="page">` with the `current` slot, never as a link or button.
- A navigable item with `href` renders as an `<a>`; a navigable item without `href` renders as
  a native `<button type="button">`. Both share the `link` slot and call `select`.
- `select(event, item)` prevents the default action and emits `navigate` with the item.
- An `aria-hidden="true"` separator `/` renders between entries and never after the last one.

## Data-testid contract

Static testids only; no dynamic testid or project-authored id:

- `breadcrumb` (nav), `breadcrumb-list` (ordered list), `breadcrumb-item` (every entry),
  `breadcrumb-link` (both the anchor and the button branch), `breadcrumb-current` (current
  span), `breadcrumb-separator` (between entries).

ARIA wiring stays: `[attr.aria-label]` on the nav, `aria-current="page"` on the current span,
`aria-hidden` on the separators and `type="button"` on the button branch.

## English defaults and translation

`label` keeps its English default `'Breadcrumb'`. The component renders no library translation
key: no `translate` pipe is used and no `harness.*` catalog key is added. A consumer that
needs another language binds `label` itself.

## Gotchas

- **Hook classes are the `dcf-` contract**: `dcf-harness-breadcrumb` and its `__*` slots live
  in `theme.ts`; the old flat classes and flat file path are gone. Import the class from the
  entry (`@decaf-ts/for-angular/harness-ui`) or
  `harness-ui/shell/harness-breadcrumb/harness-breadcrumb.component`.
- **The `link` slot serves both branches**: it is borderless, transparent and inherits the
  font, and it carries the `focus-visible` outline and hover pair; do not split it per element.
- **Trailing item is always current**: even without `current: true`, the last item renders as
  the current span so the trail never ends in a link.
- **No `src/lib` relative imports** in production code; import library symbols from
  `@decaf-ts/for-angular`.

## Spec

`harness-breadcrumb.component.spec.ts` proves the six behaviors (trailing current, explicit
current, anchor/button branches, separators, link and button `navigate` with prevented
defaults), every theme slot through the DOM, the `IDecafComponent` surface and the
dark-palette reaction; the story spec proves the six stories.

```bash
npm run test:fast -- --include='**/shell/harness-breadcrumb/harness-breadcrumb.component.spec.ts' --include='**/harness-breadcrumb.stories.spec.ts'
```
