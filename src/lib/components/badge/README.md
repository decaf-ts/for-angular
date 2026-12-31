# DcfBadgeComponent (`ngx-decaf-badge`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Compact semantic label (status/category chip) with optional leading and trailing icons.
Pure presentational: all styling comes from the computed Tailwind class string in
`theme.ts` (`badgeTheme`), which the compiler forces to cover every `BadgeColor` x
`ElementFill` pair. Registered for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-badge
  [fill]="fill"        <!-- 'clear' | 'outline' | 'light' | 'solid'; default 'light' -->
  [shape]="shape"      <!-- 'circled' (pill) | 'rounded'; default 'circled' -->
  [size]="size"        <!-- 'small' | 'default' | 'large'; default 'default' -->
  [color]="color"      <!-- BadgeColor; default 'primary' -->
  [ariaLive]="'polite'" <!-- optional: 'off' | 'polite' | 'assertive' -->
  [startIcon]="icon"   <!-- Tabler icon name (e.g. 'check') or legacy inline <svg>; optional -->
  [endIcon]="icon"     <!-- Tabler icon name (e.g. 'check') or legacy inline <svg>; optional -->
>Active</ngx-decaf-badge>
```

- `BadgeColor` is the subset `primary | success | error | warning | info | light | dark`
  (`Extract` of `ElementColor`) — an unsupported color is a compile error, not a missing class.
- `content` is an optional two-way model for a text label; when set, it replaces projected content. Otherwise the badge renders its projected label.
- `className` is appended after the generated classes (`<ngx-decaf-badge className="shrink-0">`); there are no user interaction outputs.
- `ariaLive` optionally sets `aria-live` on the inner label span. It has no default; when omitted, the rendered DOM stays unchanged.
- Registered with `NgxRenderingEngine` by `@Dynamic()` under its selector, so it can be
  rendered by the Decaf renderer / dashboard palette.

When the renderer creates a badge from a model, it supplies the resolved
`handlers` and `events` callback registries. They are engine-managed and are not
ordinary consumer inputs.

### Behavior contracts

- Host carries `class="flex"`; the visible element is the inner `<span>`.
- Icons render only when non-empty, before/after the projected label. A registered Tabler
  icon name (preferred) renders through `ngx-decaf-icon`; inline `<svg` markup (legacy)
  renders through the `safeHtml` pipe (sanitizer bypassed — developer-controlled markup only).
- The full class string is a single `computed` (`elementClass`): every input change
  re-resolves shape, size and `color[fill][color]` from the theme map.
- **Dark palette text contrast** (BUG-23-11-2026-06): every `clear` and `outline` slot
  keeps at least 4.5:1 on the dark surfaces (the gray-900 page and the kit card over it),
  at rest and hovered. `primary` reads with `dark:text-primary-300`, `error` with
  `dark:text-error-400` and `info` with `dark:text-secondary-light-400`; `success` and
  `warning` retain their passing dark text step, while `light` and `dark` are unchanged. The `light` fill with
  `primary` uses `dark:text-primary-300` as well, because `primary-400` falls to 4.1:1 over
  the primary tint. `src/lib/tokens.spec.ts` computes these ratios over the kit scale colors.
- The `light` fill with `error` and `info` passes 4.5:1 in dark mode (`error-400` and
  `secondary-light-400`), while `light.success` and `light.warning` use `text-success-700` and
  `text-warning-700` (`dark:text-warning-400`) to exceed 4.5:1 in light and dark (BUG-08-12-2026-03).
  In `solid` fill, `success` (`bg-success-700 text-white`), `error` (`bg-error-600 text-white`),
  `warning` (`bg-warning-500 text-gray-900`) and `light` (`bg-gray-200 text-gray-800 dark:bg-white/10 dark:text-white`)
  all exceed 4.5:1 across both palettes. In light mode, `clear` and `outline` success and warning
  text use `success-700` and `warning-700` and pass 4.5:1.

## Testing

Spec: `badge.component.spec.ts` — default/variant class application for fill, color,
size, shape, host flex, the dark text pairing of the slots that need one, plus an
exhaustive `badgeTheme` contract sweep over every `fill x color`, size and shape pair.
The dark contrast ratios are proven in `src/lib/tokens.spec.ts`. Run:

```bash
npm run test:fast -- --include="**/badge.component.spec.ts"
```

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-badge [theme]="{ base: 'custom-class' }">…</ngx-decaf-badge>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
