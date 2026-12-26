# DcfTooltipDirective (`[ngx-decaf-tooltip]`)

Appends a `.dcf-tooltip` help balloon inside the host element when its text exceeds the limit.
The directive owns the ARIA wiring (`role="button"`, `aria-label`, `aria-describedby`); the
balloon reveals on host hover through the global `src/assets/theme/utils/tooltip.scss` sheet.

## Consumer API

```html
<span tabindex="0" [ngx-decaf-tooltip]="{ text: help, position: 'top', color: 'info' }">?</span>
<span [ngx-decaf-tooltip]="'Short help text that exceeds the default limit'">Host</span>
```

| Input (`ngx-decaf-tooltip`)             | Default  | Meaning                                              |
| ---------------------------------------- | -------- | ---------------------------------------------------- |
| `text`                                   | required | Tooltip text and source for the optional truncation  |
| `truncate`                               | `false`  | Replace the host's visible text with the cut text    |
| `limit`                                  | `30`     | Minimum text length that renders the balloon        |
| `trail`                                  | `'...'`  | Suffix appended to the truncated host text           |
| `position`                               | `'top'`  | `'top'`, `'bottom'` or `'over'`; a plain string input defaults to `'bottom'` |
| `color` (`TooltipColor`)                 | `'dark'` | `'primary'`, `'success'`, `'error'`, `'warning'`, `'info'`, `'light'`, `'dark'` |

## Surface and color contract

- The balloon has no border. The light palette keeps its original fills: neutral `dark` is
  `bg-gray-500` with white text, neutral `light` is `bg-gray-100` with `text-gray-700`, and
  coloured entries keep their badge light tint byte for byte.
- The dark palette derives its fill from the page background: the named role
  `--dcf-tooltip-background` (`src/assets/theme/variables.scss`) mixes
  `color-mix(in oklch, var(--dcf-background-color), white var(--dcf-tooltip-shade))` with
  `--dcf-tooltip-shade` declared once (30%) in `:root`. The light `:root` default of the same
  variable is `var(--dcf-color-gray-5)`. Changing `--dcf-background-color` changes the dark
  balloon; an application `.dcf-tooltip` rule still wins because the global sheet keeps
  single-class specificity and no `!important`.
- The theme exposes the fill as the Tailwind color role `--color-tooltip`
  (`src/tailwind.theme.css`), used through `bg-tooltip`. Every dark-palette entry uses
  `dark:bg-tooltip`; neutral entries use `dark:text-white` and coloured entries keep their
  colour identity through a lighter step of their own scale chosen for at least 4.5:1 text
  contrast (`primary-100`, `success-300`, `error-100`, `warning-300`,
  `secondary-light-100`).
- The arrow is a rotated `::after` square with `background-color: inherit`, so it always
  matches the balloon fill. Position, radius, padding, shadow and reveal behaviour live in
  `src/assets/theme/utils/tooltip.scss` and `tooltipTheme.base`.

## Behavior contracts

- Renders only when the sanitized text is non-empty and longer than `limit`; an empty or
  whitespace-only config leaves the host without affordance attributes.
- The balloon is appended as plain text (`Renderer2.createText`), never HTML.
- Each rendered balloon gets a unique `dcf-tooltip-<n>` id referenced by the host's
  `aria-describedby`.

## Gotchas

1. **The host span carries the bubble.** Renderer-created DOM is outside Angular style
   encapsulation, so the visual rules stay in the global sheet; keep them at single-class
   specificity so consumer `.dcf-tooltip` rules keep winning.
2. **`over` has no positioning rule** in `tooltip.scss`; use `top` or `bottom` (the stories
   omit a gallery for `over`).
3. **Hover only.** A synthetic `dispatchEvent` does not activate `:hover`; verify reveal in a
   browser, not in a class-only unit spec.

## Testing

- Spec: `tooltip.directive.spec.ts` (and the contrast contract in `src/lib/tokens.spec.ts`).
- Stories: `tooltip.stories.ts` (`For Angular/Directives/Tooltip`).

```bash
npm run test:fast -- --include='lib/directives/tooltip/**/*.spec.ts' --include='lib/tokens.spec.ts'
```
