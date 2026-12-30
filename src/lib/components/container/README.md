# DcfContainerComponent (`ngx-decaf-container`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

UIKit-style layout container: a single `<div class="dcf-container">` with width size
modifiers, optional flex positioning of content, vertical padding control and a
fullscreen (viewport height) mode. Ported from the upstream `ContainerComponent`; the
upstream custom SCSS/template were replaced by the theme's `container.scss` utilities.
Registered for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-container
  [size]="'small'"            <!-- ContainerSizes; default 'expand' (no max-width) -->
  [flex]="true"               <!-- flex layout; default true -->
  [position]="'center'"       <!-- FlexPosition; default 'center' -->
  [verticalPadding]="'small'" <!-- boolean | ContainerSizes; default 'small' -->
  [fullscreen]="true"         <!-- min-h-screen; default false -->
  [className]="extra"
>Content</ngx-decaf-container>
```

- Size modifiers: `xsmall` (750px), `small` (900px), `large` (1400px), `xlarge` (1600px),
  `expand` (no max-width). Sizes without a dedicated modifier keep the default 1200px.
- `position` only styles positions that have a `dcf-flex-*` utility (left, center, right,
  between, around); others resolve to an inert class.
- `verticalPadding`: `true` = responsive padding, `false` = none, a size = its matching
  padding scale; `expand` keeps the responsive padding.
- A flex container (the `dcf-flex` class from `flex`, or the Tailwind `flex` utility through
  `className`) is `display: flex` and keeps every direct child at the full width. Without either
  class the container is `display: flow-root`.

### Behavior contracts

- Uses `ViewEncapsulation.None` on purpose: the `dcf-*` utility classes must also style
  projected content and caller elements.
- `elementClass` is deliberately a **getter**, not a computed — the `[class]` binding
  does not unwrap signal values on its own; keep that shape when editing.

## Gotchas (do not regress)

- **`.dcf-container` must not set `display` unconditionally.** This sheet is injected unlayered,
  after the consumer's `styles.css`, so its `display` beat both `dcf-flex` (same specificity,
  later in the document) and the Tailwind `flex` utility (layered): `flex`, `position` and every
  caller `className` such as `dcf-flex-middle` or `items-center` had no effect. The `flow-root`
  rule is gated by `:not(.flex):not(.dcf-flex)`.
- **Never `@use` the full theme (`src/assets/theme/variables.scss`) in this (or any)
  component stylesheet.** With `ViewEncapsulation.None` the component CSS ships into the
  consumer document as a global inline `<style>` injected after the consumer's own
  styles.css; the theme's rendered `:root { --dcf-*: ... }` palette block would then win
  by document order (same `:root` specificity) and silently revert every consumer palette
  override (live-proven: `--dcf-color-primary` flipped from a consumer's `#002060` back to
  the lib default `#5b2ecc` on route mount). Breakpoint SCSS variables come from
  `src/assets/theme/breakpoints.scss` (zero CSS output). Enforced by the palette contract
  test in `container.component.spec.ts`.

## Testing

Spec: `container.component.spec.ts` — default classes, size modifiers, fallback
max-width, flex on/off, position, fullscreen, className append, content projection,
plus C1–C3/C7 engine registration and public-API contract cases. Run:

```bash
npm test -- --include="**/container.component.spec.ts"
```

Stories: `src/lib/components/container/container.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-container [theme]="{ size: { large: 'custom-class' } }">…</ngx-decaf-container>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
