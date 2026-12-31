# DcfThemeToggleButtonComponent (`ngx-decaf-theme-toggle-button`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Dedicated light/dark theme toggle button. Wraps `DcfButtonComponent` + `DcfIconComponent`
around `NgxMediaService`, which owns the color-scheme state, the toggle action and
persistent storage synchronization. Implements `IDecafComponent` (no `DcfBaseDirective`
chain). Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-theme-toggle-button
  [borders]="true"                      <!-- default false; adds the hover border treatment -->
  [fill]="'outline'"                   <!-- optional; default: 'outline' when bordered, 'clear' otherwise -->
  [size]="'default'"                   <!-- ButtonSize preset -->
  [shape]="'round'"                    <!-- default round (circular toggle) -->
  [lightIcon]="'sun'"                  <!-- sprite icon while the light theme is active -->
  [darkIcon]="'moon'"                  <!-- sprite icon while the dark theme is active -->
  [className]="'extra'"
/>
```

The button is self-contained: clicking calls `NgxMediaService.toggleDarkMode()`; there is
no output to subscribe to. The rendered icon follows `mediaService.isDarkModeSignal`
(20px, `darkIcon` in dark mode, `lightIcon` in light mode).

### Behavior contracts

- **Color is fixed to `dark`** in both themes — the toggle must read as a dark control on
  the light menu (commented in source); there is no `color` input.
- **Fill resolution**: explicit `fill` input wins; otherwise `border ? 'outline' : 'clear'`.
- **Base styling** carries gray hover tokens; the button's `round` shape supplies the
  `--dcf-control-height` square (`w-(--dcf-control-height) h-(--dcf-control-height) p-0`),
  and `border` adds the light/dark border + hover-border classes on top.
- **Aria label** switches with the theme: `component.theme_toggle.to_light` in dark mode,
  `component.theme_toggle.to_dark` in light mode (translated).

## Gotchas (do not regress)

- **Theme state lives in `NgxMediaService`, not in the button** — every toggle button and
  the `DcfBaseDirective` dark-mode effect observe the same singleton; do not add local
  state.
- **Do not add a `color` input** — the fixed dark tone is a deliberate design decision.
- **`fill` must keep overriding the border-driven default** (spec-asserted); collapsing
  `resolvedFill` back to just the border ternary drops that override.

## Testing

Spec: `theme-toggle-button.component.spec.ts` — creation, light/dark icon names per theme,
click → theme toggle, border styling, clear fill without border, and `fill` override of the
border-driven default. Run:

```bash
npm test -- --include="**/theme-toggle-button.component.spec.ts"
```

Story: `src/lib/components/utils/theme-toggle/theme-toggle.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-theme-toggle-button [theme]="{ base: 'custom-class' }">…</ngx-decaf-theme-toggle-button>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
