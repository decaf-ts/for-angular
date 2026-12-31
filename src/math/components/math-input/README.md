# DcfMathInputComponent (`ngx-decaf-math-input`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

LaTeX formula input backed by [MathLive](https://mathlive.io). Wraps the `<math-field>`
custom element, loaded after the first render through a dynamic `import('mathlive')`.
`mathlive` is an optional peer dependency. If the import fails, the field stays inert and the
component does not throw. Extends `DcfInputFieldComponent`, so it inherits the input field
contract and appearance, and is registered for dynamic rendering via `@Dynamic()`.

The component loads MathLive's font stylesheet and enables static fonts itself; consumers
need no global stylesheet or CSS variable setup. See the [math entry README](../../README.md).

## Consumer API

```html
<ngx-decaf-math-input
  [(value)]="latex"                  <!-- inherited model, type unknown; LaTeX string in practice -->
  [name]="'formula'" [label]="'Formula'"
  [placeholder]="'Type a formula'"   <!-- translation key; literal text when translatable is false -->
  [required]="true" [disabled]="false" [readonly]="false"
  [hint]="'Enter a formula'" [helperText]="'Optional help text'"
  [size]="'large'"                   <!-- small | default | large; defaults to large -->
  [error]="false" [success]="false"
  (inputEvent)="onInput($event)"     <!-- inherited { value, event } output -->
/>
```

- The inherited `value` model is typed `unknown`; its value is a LaTeX string in
  normal use. Input edits update it and emit the inherited `inputEvent`.
- `size` defaults to `'large'`. The math theme owns the `size` slot: each size sets a math-specific
  `min-height` floor derived from `--dcf-control-height` (`small` = `calc(var(--dcf-control-height)
  - 0.25rem)`, `default` = `calc(var(--dcf-control-height) + 0.25rem)`, `large` =
  `calc(var(--dcf-control-height) + 0.75rem)`), and the field grows with MathLive's content
  instead of using the input field's fixed `h-*` heights.
- Formula typography, vertical/horizontal padding and the keyboard/menu toggles are owned by the
  math stylesheet and derived from the global tokens (see
  [Math sizing custom properties](#math-sizing-custom-properties)). They are not the input
  field's `text-sm`/`text-base` box: the formula font size steps from `--text-sm` to
  `calc(var(--text-lg) + 0.125rem)` so integrals, limits, fractions and exponents stay legible
  inside the field at desktop and narrow widths.
- `elementClass` combines the input field classes with `mathInputTheme.field` and is
  bound to `<math-field>`. The template theme property is the inherited `theme` slot. Focus is
  the inherited text-field single indicator (`focus:outline-hidden`, `focus:ring-3`,
  `focus:ring-primary-500/20`, `focus:border-primary-500`, dark `dark:focus:border-primary-300`);
  the math stylesheet adds no outline or box-shadow.
- `disabled || readonly` sets MathLive's `readOnly` property.
- The component declares `schemas: []`; it does not add `CUSTOM_ELEMENTS_SCHEMA`.

### Math sizing custom properties

Every value below is read as `var(--dcf-math-*, <default>)` on the host, so a consumer overrides
it on `ngx-decaf-math-input` or any ancestor. The defaults follow the global tokens
(`--dcf-control-height`, `--dcf-font-size`, `--text-*`), which the library updates for narrow /
touch viewports.

| Custom property | Default | Effect |
| --- | --- | --- |
| `--dcf-math-font-size-small` | `var(--text-sm)` (14px desktop / 16px touch) | Formula font size for `size="small"`. |
| `--dcf-math-font-size-default` | `var(--text-base)` (16px / 18px) | Formula font size for `size="default"`. |
| `--dcf-math-font-size-large` | `calc(var(--text-lg) + 0.125rem)` (19px / 21px) | Formula font size for `size="large"`. |
| `--dcf-math-padding-block` | `calc(var(--dcf-control-height) * 0.125)` (4.5px / 5.5px) | Vertical padding between the border and MathLive's content; replaces the input field's `px-4` with the inline token below. |
| `--dcf-math-padding-inline` | `calc(var(--dcf-font-size) + 0.125rem)` (16px / 18px) | Horizontal padding of the math field, aligned with the input field text. |
| `--dcf-math-toggle-size` | `max(1.5rem, calc(formula font size * 1.75))` (24.5/28/33.3px desktop; 28/31.5/36.8px touch) | Square size of the keyboard and menu toggles; never below the 24px target. |
| `--dcf-math-toggle-gap` | `calc(var(--dcf-font-size) * 0.125)` (1.75px / 2px) | Gap after each toggle against the field edge. |

```html
<ngx-decaf-math-input
  style="--dcf-math-font-size-default: 1.125rem; --dcf-math-padding-block: 0.5rem; --dcf-math-toggle-size: 2rem"
/>
```

### Behavior contracts

- The initial value is pushed through MathLive commands even when the custom
  element already holds the same string, so its rendered formula cannot remain
  blank. Later external `value` writes are pushed only when they differ.
- `placeholder`, `readOnly` and `mathVirtualKeyboardPolicy='manual'` are synchronized
  imperatively after MathLive loads and when the inherited inputs change.
- The MathLive virtual keyboard shows a native close button in its top-right toolbar slot. The
  button carries the translated accessible label and tooltip from
  `component.math_input.keyboard_close` (English and Portuguese library catalogs),
  `aria-keyshortcuts="Escape"` and a 32px target; its styles live in
  `src/assets/theme/utils/math-keyboard.scss` because MathLive appends the keyboard panel to
  `document.body` (outside component style encapsulation). The button is a `body` sibling of
  `.ML__keyboard`, positioned over the keyboard toolbar from MathLive's `boundingRect` (updated on
  show and `geometrychange`); placing it inside `.ML__keyboard` would trap focus back to the math
  field. Clicking it or pressing Escape while the keyboard is visible hides the keyboard and
  returns focus to the math field that opened it; `ngOnDestroy` hides the global keyboard and
  detaches the listeners, and an Angular `NavigationStart` subscription hides it on route
  navigation (Ionic caches routed pages, so `ngOnDestroy` may not run), so it never stays open
  after leaving the page.
- SCSS styles MathLive through CSS custom properties (including caret, selection, placeholder,
  formula font size, padding, UI menu font size and line height) and the `container`,
  `content`, `menu-toggle` and `virtual-keyboard-toggle` parts. MathLive exposes no input for
  swapping the toggle icons. The formula font size is set on the host (`font-size`) from the
  `--dcf-math-font-size-*` variables; `--ui-font-size` keeps the MathLive menu typography bound to
  `var(--text-sm)` for small/default and `var(--text-base)` for `large` (14/16px desktop,
  16/18px touch).
- MathLive's shadow stylesheet gives the container a 4px padding and 39px minimum height and
  forces 60px toggles on coarse pointers. The math stylesheet resets the container padding and
  minimum height, sets the toggle width/height and min-width/min-height, and makes the host a
  column flex container with `justify-content: center` so the MathLive wrapper span stays
  centered when the theme `min-h` floor is taller than the content (the column direction also
  lets the wrapper span shrink to the host width for wide formulas). The keyboard and menu
  toggles are positioned absolutely in the `::part(container)` at `top: 50%; transform:
  translateY(-50%)` (the container reserves their width plus gaps on the right), so they stay
  vertically centered in the field for one-line and tall formulas at every size, desktop and
  narrow; fractions, limits and integrals grow the field and stay inside its border.
- Every colour in `math-input.component.scss` reads a library palette token with no hex
  fallback: `--dcf-color-primary` (caret, selection, part hover), `--dcf-color-gray-5`
  (placeholder and part icons, the muted-text pair of the input field) and
  `--dcf-color-gray-4` (dark placeholder and dark part icons). The focus border and glow come
  from the inherited input field utilities.

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

1. **Do not type the field against `import('mathlive')` types** — the structural
   `IMathfieldElementLike` interface keeps MathLive types out of the public API.
2. The dynamic import failure is swallowed on purpose; do not "fix" the empty catch.
3. Attribute sync is imperative on the custom element. Keep placeholder and read-only
   synchronization in `syncAttributes()`.
4. The placeholder is resolved imperatively (the `<math-field>` template never pipes
   `translate`): `syncAttributes()` translates the key when `translatable` is on and the
   constructor re-resolves it on `onLangChange` (searchbar pattern, L-064). Model routes pass
   translation keys as props. Proof: "translates a placeholder key on the field" in the spec.
5. Never reintroduce a hex or `rgb(`/`rgba(`/`hsl(`/`hsla(` value in
   `math-input.component.scss`: every colour reads a library palette token
   (`--dcf-color-primary`, `--dcf-color-gray-5`, `--dcf-color-gray-4`). The numbered
   `--color-primary-*` scales are `@theme inline` and emit no runtime variables, so they are
   not usable here.
6. Keep the math sizing in the `--dcf-math-*` custom properties in `math-input.component.scss`
   (formula font size, padding, toggle size/gap) with defaults derived from the global tokens;
   do not shrink the formula back to the UI `text-sm` alone or restore MathLive's 39px container
   min-height / 60px coarse toggle minimum, and do not remove the `::part(container)` and toggle
   part rules. Consumers override through those properties, not `className` padding (the math
   field's own padding rule wins over utilities). Proof:
   "tunes formula typography, padding and toggles through overridable math custom properties"
   in the spec.
7. Keep the toggle vertical centering: MathLive's `.ML__toggles` wrapper is not a part and pins
   itself to the container top. The math field relies on `math-field { display: flex;
   flex-direction: column; justify-content: center }`, `::part(container) { position: relative;
   min-width: 0; padding-right: calc(...) }` and the absolutely positioned toggles at
   `top: 50%; transform: translateY(-50%)` with the `right` offsets and reserved padding kept in
   sync; removing any of them sends the toggles back to the top, lets the formula run under
   them, or makes a wide formula overflow the field. Proof:
   "centers the keyboard and menu toggles vertically in the field at every size" in the spec.
8. Keep the virtual keyboard close button and dismissal wiring: MathLive appends the keyboard to
   `document.body` and removes/rebuilds it on every show, so `virtual-keyboard.ts` injects the
   button after each open as a `body` sibling (never inside `.ML__keyboard`: MathLive refocuses
   the field whenever focus enters the panel) and positions it from `boundingRect`; the styles
   stay in `src/assets/theme/utils/math-keyboard.scss` (imported by
   `src/assets/main.no-core.scss`), never in the component stylesheet. The component pins
   `mathVirtualKeyboardPolicy='manual'`, so MathLive does not hide the keyboard on blur; keep the
   Escape listener, the `ngOnDestroy` hide and the `NavigationStart` hide. Proof: the four virtual
   keyboard tests in the spec.

## Testing

```bash
npm run test:fast -- --include='**/math-input.component.spec.ts' --include='**/math-input.stories.spec.ts'
```

Spec: `math-input.component.spec.ts` — creation, field render, LaTeX input and two-way
value, placeholder/disabled sync, translated placeholder keys, inherited theme + `className`
classes, math `min-height` floors and theme override, the overridable math sizing custom
properties, the single focus indicator and stylesheet, translated `aria-label`, inherited
`IDecafComponent` signals, dark-palette wiring, the translated close button (both locales) with
focus return, Escape dismissal, `ngOnDestroy` keyboard teardown and route-navigation close.

Story contract: `src/math/components/math-input/math-input.stories.spec.ts`. Stories:
`src/math/components/math-input/math-input.stories.ts`.
