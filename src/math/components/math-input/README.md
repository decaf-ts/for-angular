# DcfMathInputComponent (`ngx-decaf-math-input`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

LaTeX formula input backed by [MathLive](https://mathlive.io). Wraps the `<math-field>`
custom element, loaded after the first render through a dynamic `import('mathlive')`.
The package is a declared dependency. If the import fails, the field stays inert and the
component does not throw. Extends `DcfInputFieldComponent`, so it inherits the input field
contract and appearance, and is registered for dynamic rendering via `@Dynamic()`.

The component loads MathLive's font stylesheet and enables static fonts itself; consumers
need no global stylesheet or CSS variable setup. See [`../README.md`](../README.md).

## Consumer API

```html
<ngx-decaf-math-input
  [(value)]="latex"                  <!-- inherited model, type unknown; LaTeX string in practice -->
  [name]="'formula'" [label]="'Formula'"
  [placeholder]="'Type a formula'"   <!-- raw string passed to MathLive -->
  [required]="true" [disabled]="false" [readonly]="false"
  [hint]="'Enter a formula'" [helperText]="'Optional help text'"
  [size]="'large'"                   <!-- small | default | large; defaults to large -->
  [error]="false" [success]="false"
  (inputEvent)="onInput($event)"     <!-- inherited { value, event } output -->
/>
```

- The inherited `value` model is typed `unknown`; its value is a LaTeX string in
  normal use. Input edits update it and emit the inherited `inputEvent`.
- `size` uses the input field scale and typography, but defaults to `'large'`. The math theme
  owns the `size` slot: each size sets a token-based `min-height` floor
  (`small` = `calc(var(--dcf-control-height) - 0.5rem)`, `default` = `var(--dcf-control-height)`,
  `large` = `calc(var(--dcf-control-height) + 0.75rem)`) and the field grows with MathLive's
  content instead of using the input field's fixed `h-*` heights.
- `elementClass` combines the input field classes with `mathInputTheme.field` and is
  bound to `<math-field>`. The template theme property is the inherited `theme` slot. Focus is
  the inherited text-field single indicator (`focus:outline-hidden`, `focus:ring-3`,
  `focus:ring-primary-500/20`, `focus:border-primary-500`, dark `dark:focus:border-primary-300`);
  the math stylesheet adds no outline or box-shadow.
- `disabled || readonly` sets MathLive's `readOnly` property.
- The component declares `schemas: []`; it does not add `CUSTOM_ELEMENTS_SCHEMA`.

### Behavior contracts

- The initial value is pushed through MathLive commands even when the custom
  element already holds the same string, so its rendered formula cannot remain
  blank. Later external `value` writes are pushed only when they differ.
- `placeholder`, `readOnly` and `mathVirtualKeyboardPolicy='manual'` are synchronized
  imperatively after MathLive loads and when the inherited inputs change.
- SCSS styles MathLive through CSS custom properties (including caret, selection,
  placeholder, UI font size and line height) and the `menu-toggle` and
  `virtual-keyboard-toggle` parts. MathLive exposes no input for swapping those icons. The inner
  `--ui-font-size` reads `var(--text-sm)` for the small/default sizes and `var(--text-base)` for
  `large`, so the MathLive content follows the derived scale (14/16px desktop, 16/18px narrow/touch).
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

## Testing

```bash
npm run test:fast -- --include='**/math-input.component.spec.ts' --include='**/math-input.stories.spec.ts'
```

Spec: `math-input.component.spec.ts` — creation, field render, LaTeX input and two-way
value, placeholder/disabled sync, translated placeholder keys, inherited theme + `className`
classes, translated `aria-label`, inherited `IDecafComponent` signals and dark-palette wiring.

Story contract: `src/stories/math/math-input.stories.spec.ts`. Stories:
`src/stories/math/math-input.stories.ts`.
