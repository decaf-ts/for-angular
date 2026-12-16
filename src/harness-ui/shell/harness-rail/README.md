# HarnessRailComponent (`ngx-decaf-harness-rail`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Presentational primary navigation rail for the harness workspace (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It renders a labelled navigation landmark with a vertical
list of caller-supplied `HarnessRailItem`s, one accessible button per item showing an icon or the
label's first letter plus an optional badge, and emits the activated item. It never routes: the
host owns navigation. Styling comes from `harnessRailTheme` (`theme.ts`); the component implements
`IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-rail
  [items]="items"            <!-- readonly HarnessRailItem[]; default [] -->
  [label]="'Primary'"        <!-- navigation accessible name; default 'Primary' -->
  [className]="extra"        <!-- appended to the nav root slot -->
  [enableDarkMode]="true"    <!-- follows NgxMediaService.isDarkModeSignal() when true -->
  (itemActivated)="onActivate($event)"  <!-- emits the activated HarnessRailItem -->
/>
```

| Member | Kind | Contract |
| --- | --- | --- |
| `items` | input, default `[]` | Rail entries in display order, tracked by `id`. |
| `label` | input, default `'Primary'` | Accessible name applied to the `nav` landmark. |
| `itemActivated` | output | Emits the activated `HarnessRailItem` once per click. |
| `activate` | method | Ignores disabled items and emits `itemActivated` for the rest. |

`uid` defaults to `dcf-harness-rail-<generated value>`, and `locale`, `refreshing` and
`enableDarkMode` complete the `IDecafComponent` surface. No project-authored id exists.

## Behavior contracts (do not regress)

- One `<li>` and one native `<button type="button">` render per item; the list carries
  `role="list"` and the nav carries `[attr.aria-label]="label()"`.
- The active item (`item.active`) carries `aria-current="page"` and the `buttonActive` theme slot;
  every other item carries the `button` slot. There is no `is-active` class.
- A disabled item renders a native `[disabled]` button and `activate(item)` never emits for it.
- The glyph shows `item.icon` when present, else `item.label.charAt(0)`, uppercased via CSS and
  marked `aria-hidden="true"`.
- The badge renders only when `item.badge` is neither `null`, `undefined` nor `''`.
- At 768px and below the rail turns horizontal and space-around via `max-[769px]:` utilities (the
  inclusive form: Tailwind's `max-[Npx]` variant is strict, so the boundary carries one pixel
  above it); the reduced-motion collapse is owned by the global a11y guard, not this component.

## Data-testid contract

Static testids only; no dynamic testid or project-authored id:

- `harness-rail` (nav), `harness-rail-list` (list), `harness-rail-item` (every entry),
  `harness-rail-button` (every button), `harness-rail-glyph`, `harness-rail-badge`.

ARIA wiring stays: `aria-label` on nav and buttons, `aria-current="page"` on the active item,
`aria-hidden` on the glyph and native `disabled` on disabled items.

## English defaults and translation

`label` keeps its English default `'Primary'` and `HarnessRailItem.label` supplies the visible
name. The component renders no library translation key: no `translate` pipe is used and no
`harness.*` catalog key is added. A consumer that needs another language binds `label` and the
item labels itself.

## Gotchas

- **Hook classes are the `dcf-` contract**: `dcf-harness-rail` and its `__*` slots live in
  `theme.ts`; the old flat classes and flat file path are gone. Import the class from the entry
  (`@decaf-ts/for-angular/harness-ui`) or
  `harness-ui/shell/harness-rail/harness-rail.component`.
- **The active slot repeats the base slot**: `buttonActive` carries every base class it
  composes and overrides only the colour set (background, text and hover pair). Do not add a
  reset colour to it, or the compiled CSS order decides between reset and state.
- **`disabled` is semantics, not a class**: the button uses the native attribute, so the muted
  opacity and the not-allowed cursor hang off `disabled:` variants.
- **No `src/lib` relative imports** in production code; import library symbols from
  `@decaf-ts/for-angular`.

## Spec

`harness-rail.component.spec.ts` proves the five behaviors (one button per item with glyph and
badge, custom nav label, active slot and `aria-current`, one emission per click, disabled never
emits), every theme slot through the DOM, the `IDecafComponent` surface and the dark-palette
reaction; the story spec proves the four stories.

```bash
npm run test:fast -- --include='**/shell/harness-rail/harness-rail.component.spec.ts' --include='**/harness-rail.stories.spec.ts'
```
