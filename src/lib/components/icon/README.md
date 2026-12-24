# DcfIconComponent (`ngx-decaf-icon`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Tabler icon primitive with an **`ion-icon`-compatible API**. Renders icons through an SVG
sprite (`assets/icons-sprites.svg`), accepts Ionic-style presets (`name`/`color`/`size`/
`flipRtl`), and adds optional themed fill containers (`fill`/`shape`). Does NOT extend
`DcfBaseDirective` — it implements `IDecafComponent` directly. Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-icon
  name="home"                          <!-- or legacy 'ti-home'; ti- prefix is stripped -->
  [spritePath]="'assets/icons-sprites.svg'"
  [color]="'primary'"                  <!-- palette name or any CSS color -->
  [size]="'large'"                     <!-- 'small' (18) | 'large' (32) | number | numeric string; default 24 -->
  [stroke]="1.5"
  [flipRtl]="true"
  [ariaLabel]="'Home'"                 <!-- decorative aria-hidden when empty -->
  [className]="'custom-icon'"
/>
<ngx-decaf-icon name="home" [button]="true" (clickEvent)="onClick($event)" />
<ngx-decaf-icon name="home" color="success" fill="light" shape="circled" />
```

When `button` is true the wrapper renders as a `<button>` (with `type`, default
`'button'`) and emits `clickEvent: MouseEvent`; `disabled` blocks and suppresses the click.
Decorator registration: `@Dynamic()` on the component class.

### Behavior contracts

- **Sprite resolution**: `name` → `spritePath()#tabler-<cleanName>`; `cleanName` strips a
  legacy `ti-` prefix. The SVG carries `tabler-icon-<name> ti-<name> ti` classes.
- **Sizing goes on the SVG**, never on the wrapper span: `small`=18, `large`=32, numbers
  and numeric strings pass through, everything else defaults to 24 (Tabler default).
- **Color resolution**: `var(--dcf-color-<name>, <raw>)` so palette names and raw CSS
  colors both work. Suppressed when a `fill` is active — the glyph then inherits the fill
  palette's text color via `currentColor`.
- **`border: true` is an alias for `fill="outline"`**: an explicit `fill` always wins; both
  render through the same `effectiveFill` path with token-identical classes.
- **Fill containers**: `fill` in `clear | outline | light | solid`; color must be one of
  `primary | success | error | warning | info | light | dark`, unknown values fall back to
  the `primary` palette. `shape` (`circled | rounded`) only applies with a `fill`.
- **Accessibility contract**: `ariaLabel` set → `role="img"` + `aria-label`; empty →
  `aria-hidden="true"`.
- **Button reset**: full box reset (`bg-transparent border-none p-0 m-0 ...`) when no fill;
  with a fill the box resets are dropped so fill classes win the cascade (margin and cursor
  resets always stay).
- **Keyboard focus**: every `button` rendering carries `iconTheme.buttonFocus`
  (`focus-visible:outline-2 outline-offset-2 outline-primary-shade`, dark
  `outline-primary-tint`). The reset used to ship `outline-none`, which sets
  `outline-style: none` and cancelled the slot's own `focus-visible:outline-2` — icon
  buttons (trash, reorder, eye) painted no focus indicator at all.

## Gotchas (do not regress)

- **Do not reintroduce `.dcf-icon` / `.dcf-icon-button` legacy classes** — the spec
  explicitly asserts they are absent and that layout utilities live on the wrapper instead.
- **Size classes like `icon-small` must not appear on the wrapper** — sizing is attribute +
  inline style on the SVG (asserted).
- **`resolvedColor` must stay `undefined` while a fill is active** — if the inline
  `stroke`/`style.color` leaks through, solid fills render glyphs in the wrong color
  (asserted: `stroke` attribute null and inline color empty under `fill="solid"`).
- **Fill coverage is compile-enforced**: `iconTheme.fill` is keyed by `ElementFill ×
  IconColor` via `as const satisfies`; adding a fill or color without a palette entry is a
  type error, and the spec sweeps every pair (4 fills × 7 colors).
- **`shape` without `fill` is a silent no-op** — documented, not an error.
- **Never put `outline-none` in the button reset again** — it overrides the
  `focus-visible:outline-*` every consumer slot declares (spec-pinned).

## Testing

Spec: `icon.component.spec.ts` — sprite href + aria-hidden, `ti-` sanitization, default and
preset/numeric sizing, stroke default, palette color resolution, labelled vs decorative
a11y, `flipRtl`, wrapper/button utility classes (legacy class absence), border toggle,
button click emission + disabled suppression, and the full fill/shape/color contract. Run:

```bash
npm test -- --include="**/icon.component.spec.ts"
```

Story: `src/lib/components/icon/icon.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-icon [theme]="{ fillBase: 'custom-class' }">…</ngx-decaf-icon>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
