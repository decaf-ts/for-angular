# DcfEmptyStateComponent (`ngx-decaf-empty-state`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Card-backed empty-state block: icon, (translated) title and subtitle, optional action
button. Built on `ngx-decaf-card` companions; extends `DcfBaseDirective` (so it gets
`refreshing`, `translatable`, `model`, `route`, `operations`, router helpers).
Registered for dynamic rendering via `@Dynamic()`.

The loading wrapper is a `role="status"` live region that stays mounted with a translated label;
`aria-busy` follows `refreshing()`, and the wrapper takes no height while idle (only while the
skeleton renders, `aria-hidden` inside the labelled status region).

## Consumer API

```html
<ngx-decaf-empty-state
  [title]="'No invoices'"          <!-- translated when translatable (default true) -->
  [subtitle]="'Nothing for {{0}}'" <!-- translated with { '0': searchValue() }; sanitized HTML -->
  [searchValue]="'abc'"            <!-- interpolated into the subtitle translation -->
  [icon]="'folder-open'"           <!-- icon name; default 'folder-open' -->
  [showIcon]="true"                <!-- default true -->
  [iconSize]="'large'"             <!-- 'large' | 'small' -->
  [iconColor]="'medium'"           <!-- ElementColor or raw class token -->
  [titleColor]="'primary'"         <!-- optional dcf-color- class token -->
  [subtitleColor]="'dark'"
  [buttonText]="'Create'"          <!-- presence alone shows the button -->
  [buttonLink]="'/invoices/create'" <!-- string route OR () => void callback -->
  [fill]="'solid'" [color]="'primary'" [size]="'default'"  <!-- action button styling -->
  [translatable]="true"
  [className]="extra"              <!-- forwarded to the card -->
  (buttonEvent)="onAction()"
/>
```

- Button visibility (`showActionButton`): non-empty `buttonText`, OR a `buttonLink`,
  OR `model` + `route` set and CREATE is among the granted `operations` (base
  directive). Without `buttonText` the label falls back to the
  `component.empty_state.button_create` translation key.
- Click routing (`handleButtonClick`): string `buttonLink` -> `router.navigate`;
  function `buttonLink` -> invoked; neither but `model`+`route` -> navigate to
  `/{route}/create`. Always emits `buttonEvent`.

### Behavior contracts

- While `refreshing()` (inherited) only an `ngx-decaf-skeleton` renders; the card is withheld.
- The action button carries `emptyStateTheme.actionButton[size()]` after the button size preset
  (`h-auto` plus a `min-h-*` token formula matching that preset: `--dcf-control-height` default,
  0.5rem less for small, 0.75rem more for large). A label that wraps in a narrow container grows
  the pill instead of painting outside the preset's fixed height; a single-line label keeps the
  preset's height. BUG-10-12-2026-01; spec case inside the theme contract block.
- Subtitle translation receives the search term as `{ '0': searchValue() }` and is
  bound through `[innerHTML]` (Angular sanitizes it).
- Title/subtitle render conditionally — all three content blocks can be absent.
- `name` input defaults to `'EmptyStateComponent'` (engine identity).

## Gotchas (do not regress)

1. The subtitle goes through `[innerHTML]` after translation — keep the value
   developer-controlled; the spec pins Angular's sanitization of the binding.
2. The create-by-model-route path silently depends on the granted `operations` list
   (default is READ only): a missing button with `model`+`route` set is usually a
   permissions default, not a rendering bug.
3. Do not pin a fixed height back onto the action button: the size preset's height from
   `--dcf-control-height` is neutralized by `emptyStateTheme.actionButton` and a wrapped label
   must be allowed to grow it (do not regress BUG-10-12-2026-01).

## Testing

Spec: `empty-state.component.spec.ts` (C1, C17–C26) — loading skeleton gating, button emission,
string vs function `buttonLink` navigation, subtitle interpolation + sanitization,
input defaults, engine registration, barrel exports, theme contract. Run:

```bash
npm test -- --include="**/empty-state.component.spec.ts"
```

Stories: `src/lib/components/empty-state/empty-state.stories.ts`.

The loading wrapper is a `role="status"` live region that stays mounted with a translated label;
`aria-busy` follows `refreshing()`, and the wrapper takes no height while idle (only while the
skeleton renders, `aria-hidden` inside the labelled status region).

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-empty-state [theme]="{ spinnerContainer: 'custom-class' }">…</ngx-decaf-empty-state>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
