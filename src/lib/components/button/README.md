# DcfButtonComponent (`ngx-decaf-button`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Semantic action control that renders a native `<button>` or `<a>` depending on `href`.
Styling comes from `buttonTheme` (`theme.ts`); interaction gating (disabled) and the
host-to-inner click delegation live in the component. Registered for dynamic rendering
via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-button
  [color]="color"          <!-- ElementColor; default 'primary' ('danger' aliases 'error') -->
  [fill]="fill"            <!-- 'solid' (default) | 'light' | 'outline' | 'clear' -->
  [size]="size"            <!-- 'small' | 'default' | 'large'; default 'default' -->
  [shape]="shape"          <!-- ElementShape; '' | 'round' | ... ; default '' -->
  [expand]="expand"        <!-- 'default' | 'block' | 'full'; default 'default' -->
  [flex]="flex"            <!-- 'none' (default) | 'start' | 'center' | 'end' -->
  [strong]="strong"        <!-- bold text; default false -->
  [disabled]="disabled"    <!-- writable model<boolean>; blocks clicks + disabled styling; default false -->
  [type]="'submit'"        <!-- native button type; default 'button' -->
  [form]="'login-form'"     <!-- native form association (button branch only) -->
  [href]="url"             <!-- presence switches rendering to an <a> -->
  [target]="target"        <!-- anchor target (anchor branch only) -->
  [rel]="rel"
  [download]="download"    <!-- string | boolean -->
  [autofocus]="autofocus"
  [className]="extra"      <!-- appended after generated classes -->
  [unstyled]="unstyled"    <!-- caller classes replace generated presentation classes -->
  [label]="labelKey"       <!-- translated visible text; replaces projected content and names control by default -->
  [startIcon]="icon"       <!-- trusted HTML (safeHtml) -->
  [endIcon]="icon"
  [ariaLabel]="label"      <!-- aria-label / [aria-label] also work; [attr.aria-label] does not reach the inner control -->
  [ariaDescribedBy]="descriptionIds" <!-- forwarded to the native control -->
  [ariaControls]="controlledIds" <!-- forwarded to the native control -->
  [ariaHasPopup]="'menu'"  <!-- boolean | 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog'; forwarded to the native control -->
  [ariaPressed]="pressed" <!-- boolean | 'true' | 'false' | 'mixed'; native button only -->
  [tabIndex]="tabIndex"   <!-- optional native control tab order -->
  (clickEvent)="save($event)"
>Save</ngx-decaf-button>
```

`aria-label` is an aliased input (`ariaLabel`, selector alias `aria-label`) — declare it
so the attribute lands on the inner `<button>`/`<a>`, which carries the button role.
It overrides the translated `label`; if omitted, the label supplies the accessible name.
The value goes through the translate pipe like `label`: a locale key becomes its text, raw text is kept.
`ariaPressed` forwards its value to the rendered native `<button>`; its default `undefined` leaves
`aria-pressed` absent. `tabIndex` forwards an optional tab order to the rendered native control.
`ariaControls` forwards IDs to `aria-controls` on the rendered native button or anchor; its default
`undefined` leaves the attribute absent.
`ariaHasPopup` forwards the popup kind to `aria-haspopup` on the rendered native button or anchor
(mirroring `ariaLabel` and `ariaExpanded`, it also accepts the native `aria-haspopup` binding
alias); its default `undefined` leaves the attribute absent.
`unstyled` defaults to false. When true, `className` is the complete class list, while the native
button semantics, disabled behavior, click output and accessibility inputs remain active.
`disabled` is a writable model signal; existing input bindings keep working, and renderer handlers
can update the state with `disabled.set(value)`.
Use `@uionrender` to capture the rendered button before updating its state from another control.

### Behavior contracts

- Anchor branch: `href` present renders `<a>`; when `disabled()`, the anchor's `href`
  attribute is dropped, `aria-disabled="true"` and `tabindex="-1"` are set, and the click is
  prevented without emitting `clickEvent`.
- Anchor `target="_blank"` always yields `noopener` and `noreferrer` in `rel`, appended to any
  caller tokens without duplicates.
- Theme override: `[theme]="{ size: { large: 'px-8 py-4' }, color: { primary: { solid: 'bg-primary-600' } } }"`
  is merged one level deep over `buttonTheme` by the `theme` input.
- Disabled buttons never emit `clickEvent` — `handleClick` preventDefaults and returns.
- Clicks dispatched on the host (outside the inner element) are delegated to the inner
  `button`/`a` via `@HostListener('click')`, so wrapping consumers still trigger the action.
- `elementClass` is a getter (not a computed) combining base/size/shape/expand/weight/
  `color[fill]`/interaction plus `className`.
- In forced-colors mode, keyboard focus uses a solid `Highlight` outline because the
  normal focus ring is not visible there. Heights come from `--dcf-control-height`: `default` uses it, `small` is 0.5rem less, `large` 0.75rem more; a `round` button is always the default square.
- `shape: 'round'` maps to the theme's `round` slot; any other value (including `''`)
  uses the `default` slot.
- **Text & non-text boundary contrast** (BUG-23-11-2026-06, BUG-08-12-2026-03): every `clear`,
  `outline`, `light` and `solid` slot keeps at least 4.5:1 text contrast (WCAG 1.4.3) and 3:1 UI
  boundary contrast (WCAG 1.4.11) across light and dark surfaces (including the `#171f2e` dark card).
  `primary.outline` pairs `border-primary-500` with `dark:border-primary-300`; neutral `default.outline`,
  `light.outline` and `transparent.outline` pair `border-gray-500` with `dark:border-gray-400`; and
  dark-filled `solid` buttons (`primary`, `default`, `error`, `success`, `tertiary`, `dark`) add
  `border border-transparent` with a contrasting `dark:border-*` perimeter so their boundary remains
  >= 3:1 on dark cards while preserving the semantic solid fill. `src/lib/tokens.spec.ts` and
  `button.component.spec.ts` lock these pairings.

## Gotchas (do not regress)

1. **`aria-label` must stay an aliased input.** The host has no implicit role, so a plain
   `attr.aria-label` on `ngx-decaf-button` dies on the host and the inner element stays
   unnamed (spec covers both branches).
2. **`type` is ignored on the anchor branch** — only the native button receives it.
3. **Native button `type` is normalized to `button` or `submit`.** The plain input may receive an
   invalid value from rendering metadata; browsers treat invalid native button types as `submit`,
   which could submit an enclosing form.
4. `buttonTheme.color.danger` must stay an alias of `color.error` (spec asserts identity).
5. The `small` size (28px on desktop, 34px on touch) is below the 44px WCAG 2.5.5 Target Size (Enhanced)
   target.

## Testing

Spec: `button.component.spec.ts` — branch rendering, aria-label, aria-haspopup and
aria-pressed mirroring, tab order, unstyled caller classes, variant classes, focus ring contrast, the dark text
pairing of the `clear` and `outline` slots, disabled click suppression, and exhaustive
theme contract sweeps (color x fill, size, expand, shape, weight, interaction). The dark
text contrast ratios are proven in `src/lib/tokens.spec.ts`. Run:

```bash
npm run test:fast -- --include="**/button.component.spec.ts"
```

Stories: `src/lib/components/button/button.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-button [theme]="{ base: 'custom-class' }">…</ngx-decaf-button>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
