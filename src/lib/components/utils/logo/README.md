# DcfLogoComponent (`ngx-decaf-logo`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Standalone brand/logo block for the menu header (`menuHeader` slot) or the app header,
following the app-sidebar reference: the square icon logo and the full logo + text block
share the same stage, one over the other, and are **exclusive in every settled state**.
While the host menu rail is collapsed, only the icon is shown; when the menu expands — or
while the collapsed rail is hover/focus expanded — the icon crossfades out and the full
block fades in and is revealed left to right (`clip-path`), in step with the menu width.
Implements `IDecafComponent` (no `DcfBaseDirective` chain). Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-logo
  [collapsed]="collapsed()"            <!-- host menu rail state; drives the swap -->
  [title]="'Decaf App'"                <!-- visible text block + alt fallback -->
  [alt]="'Decaf company logo'"         <!-- independent image alternative text -->
  [subtitle]="'v1.0.0'"                <!-- optional muted line under the title -->
  [iconSrc]="'assets/images/decaf-logo-icon.svg'"   <!-- optional, see "Image paths" -->
  [logoSrc]="'assets/images/decaf-logo.svg'"        <!-- light scheme -->
  [logoSrcDark]="'assets/images/decaf-logo-white.svg'" <!-- dark scheme -->
  [logoWidth]="150"                    <!-- optional full-logo width in pixels -->
  [logoHeight]="69"                    <!-- optional full-logo height in pixels -->
  [iconSize]="48"                       <!-- optional square icon size in pixels -->
  [className]="'extra'"
/>
```

Dimension inputs also accept CSS lengths such as `'9.375rem'`. When omitted, the full logo
is 7/9 of `--dcf-control-height` high and 7/3 wide (28px x 84px at 36px), matching the taller logo's aspect and the collapsed icon is a 2/3 square (24px). The resolved
widths also feed the `--dcf-logo-icon-w` and `--dcf-logo-logo-w` custom properties bound on
the root, which size the shared stage and anchor the text block in both states.

Typical placement — inside a `menuHeader` slot, where the menu panel provides the
`group` class that powers the hover/focus reveal:

```html
<ngx-decaf-menu [(collapsed)]="collapsed">
  <ngx-decaf-logo menuHeader [collapsed]="collapsed()" title="Decaf App" />
</ngx-decaf-menu>
```

### Image paths

`iconSrc`, `logoSrc` and `logoSrcDark` are optional. Each resolves on its own:

| Input | Then environment (`logo`) | Then built-in |
| --- | --- | --- |
| `iconSrc` | `icon` | `assets/images/decaf-logo-icon.svg` |
| `logoSrc` | `src` | `assets/images/decaf-logo.svg` |
| `logoSrcDark` | `srcDark`, then `src` | `assets/images/decaf-logo-white.svg` |

The environment is the object given to `provideDecafEnvironment` (`DECAF_ENVIRONMENT` token), never
`window.ENV`. An explicit `undefined` falls through. `logo.src` alone also serves the dark scheme.
Pass `logoSrcDark` together with `logoSrc`: with the input alone, the dark scheme shows the
environment logo (or the Decaf one), not the input image.

Only non-empty strings are taken from the environment (inputs are used as given):
`LoggedEnvironment.accumulate` answers a missing key with a proxy, not `undefined` (do not regress).

```ts
provideDecafEnvironment({ app, env, logo: { src: 'assets/images/logo.svg', srcDark: 'assets/images/logo-white.svg', icon: 'assets/images/logo-icon.svg' } });
```

### Behavior contracts

- **Stacked stage**: the icon is absolutely positioned over the root (`left-1/2` centered while
  collapsed, `left-0` while expanded, where the full logo starts at the same left edge); the
  full logo sits in flow inside the shared stage (`w-(--dcf-logo-icon-w)` collapsed,
  `w-(--dcf-logo-logo-w)` expanded). The text block uses `ml-3` when expanded and a
  compensating `calc(var(--dcf-logo-logo-w) - var(--dcf-logo-icon-w) + 0.75rem)` margin when
  collapsed, so icon, full logo and text keep the same rendered position in both states.
- **Rail state** (`collapsed: true`): the icon img renders (2/3 of `--dcf-control-height` square unless `iconSize` is set)
  with `visible opacity-100` and `group-hover:`/`group-focus-within:` classes that fade it out;
  the full-logo block and text block are `invisible opacity-0` with
  `clip-path: inset(0 100% 0 0)` and are revealed by the same group variants, both with the
  `delay-200` used by the CSS-expanded menu panel.
- **Expanded state**: the icon is `invisible opacity-0`; the full logo renders with optional
  `logoWidth`/`logoHeight` and a light/dark source swap (`dark:hidden` on the light img,
  `hidden dark:block` on the dark one) plus the optional title/subtitle text block (each
  rendered only when non-empty).
- **Reveal motion** (CSS only): `transition-[opacity,visibility,clip-path] duration-150
  ease-in-out` — half the time of the `ion-menu` width rule (0.3s), with the
  same `cubic-bezier(0.4, 0, 0.2, 1)`. Opening fades the icon out while the full logo and text fade in and reveal left to
  right; closing is the exact reverse. The hidden layer leaves the accessibility tree through
  `visibility`, so each settled state exposes one accessible logo image. No state change
  touches the header height (the root height is the max of the stage and text heights in both
  states). Reduced motion is covered by the global `prefers-reduced-motion` guard; the
  component carries no per-component guard.
- **Image alt text**: `alt` is independent of the visible `title`; when omitted, images use
  `title() || 'Logo'`. An explicit empty `alt` remains empty.
- **Color scheme**: the component follows `NgxMediaService` so its dark utility classes and
  light/dark logo sources follow the active palette.

## Gotchas (do not regress)

- **The collapsed hover/focus reveal only works inside a Tailwind `group` ancestor** — the
  standalone menu panel supplies it. Used standalone without a `group` parent, a collapsed
  logo simply never reveals its full block on hover.
- **The icon and the wordmark must stay exclusive in every settled state** (module contract) —
  one visible/accessible logo image at a time; the crossfade uses `visibility` in the
  transition, never `opacity` alone.
- **`collapsed` is an input, not wired to `NgxMenuService`** — the consumer passes the rail
  state; the component does not observe the menu itself.
- **Don't put `relative` on the stage or switch the hidden layers to `display: none`** — the
  absolute icon anchors on the root, the staged widths keep the reveal anchored while the
  stage snaps between states, and `display` swaps would kill the transition.

## Testing

Spec: `logo.component.spec.ts` — state swapping, dimensions and fallbacks, alternative text,
media-service reaction, theme slots and light/dark image classes. Run:

```bash
npm run test:fast -- --include='**/logo.component.spec.ts'
```

Story: `src/lib/components/utils/logo/logo.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-logo [theme]="{ root: 'custom-class' }">…</ngx-decaf-logo>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults. The theme map also carries the `stackCollapsed` and
`stackExpanded` slots (the shared stage width) beside the existing state slots.
