# DcfLogoComponent (`ngx-decaf-logo`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Standalone brand/logo block for the menu header (`menuHeader` slot) or the app header,
following the app-sidebar reference: the square icon logo and the full logo + text block
are **exclusive states**. While the host menu rail is collapsed, only the icon renders and
the full block is revealed through the rail's `group-hover:`/`group-focus-within:`
expansion — the exact pattern the menu item labels use. Implements `IDecafComponent`
(no `DcfBaseDirective` chain). Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-logo
  [collapsed]="collapsed()"            <!-- host menu rail state; drives the swap -->
  [title]="'Decaf App'"                <!-- visible text block + alt fallback -->
  [alt]="'Decaf company logo'"         <!-- independent image alternative text -->
  [subtitle]="'v1.0.0'"                <!-- optional muted line under the title -->
  [iconSrc]="'assets/images/decaf-logo-icon.svg'"
  [logoSrc]="'assets/images/decaf-logo.svg'"        <!-- light scheme -->
  [logoSrcDark]="'assets/images/decaf-logo-white.svg'" <!-- dark scheme -->
  [logoWidth]="150"                    <!-- optional full-logo width in pixels -->
  [logoHeight]="69"                    <!-- optional full-logo height in pixels -->
  [iconSize]="48"                       <!-- optional square icon size in pixels -->
  [className]="'extra'"
/>
```

Dimension inputs also accept CSS lengths such as `'9.375rem'`. When omitted, the full logo
keeps its current `w-28 h-8` fallback and the collapsed icon keeps `w-8 h-8`.

Typical placement — inside a `menuHeader` slot, where the menu panel provides the
`group` class that powers the hover/focus swap:

```html
<ngx-decaf-menu [(collapsed)]="collapsed">
  <ngx-decaf-logo menuHeader [collapsed]="collapsed()" title="Decaf App" />
</ngx-decaf-menu>
```

### Behavior contracts

- **Rail state** (`collapsed: true`): the icon img renders (`h-8 w-8` unless `iconSize` is set) with
  `group-hover:hidden`/`group-focus-within:hidden` swap classes; the full-logo block and
  text block are `hidden` and revealed by the same group variants.
- **Expanded state**: the icon hides, the full logo renders with optional `logoWidth`/`logoHeight`
  and a light/dark source swap
  (`dark:hidden` on the light img, `hidden dark:block` on the dark one) plus the optional
  title/subtitle text block (each rendered only when non-empty).
- **Image alt text**: `alt` is independent of the visible `title`; when omitted, images use
  `title() || 'Logo'`. An explicit empty `alt` remains empty.
- **Color scheme**: the component follows `NgxMediaService` so its dark utility classes and
  light/dark logo sources follow the active palette.
- **`motion-reduce:transition-none`** is carried on the swappable blocks.

## Gotchas (do not regress)

- **The swap only works inside a Tailwind `group` ancestor** — the menu panel supplies it.
  Used standalone without a `group` parent, a collapsed logo simply never reveals its full
  block on hover.
- **The icon and the wordmark must stay exclusive states** (module contract) — do not render
  both simultaneously.
- **`collapsed` is an input, not wired to `NgxMenuService`** — the consumer passes the rail
  state; the component does not observe the menu itself.

## Testing

Spec: `logo.component.spec.ts` — state swapping, dimensions and fallbacks, alternative text,
media-service reaction, theme slots and light/dark image classes. Run:

```bash
npx ng test app --no-watch --include='**/logo.component.spec.ts'
```

Story: `src/lib/components/utils/logo/logo.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-logo [theme]="{ root: 'custom-class' }">…</ngx-decaf-logo>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
