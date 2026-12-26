# DcfTooltipDirective (`[ngx-decaf-tooltip]`)

Appends a `.dcf-tooltip` help balloon inside the host element when its text exceeds the limit.
The balloon reveals on host hover and keyboard focus, closes when focus leaves, and is dismissed
by Escape through the global `src/assets/theme/utils/tooltip.scss` sheet. The directive writes
a role and name only on a plain `div`, `span` or `i` host it can judge; native controls, links,
custom elements, and hosts with their own role or name keep theirs.

## Consumer API

```html
<span tabindex="0" [ngx-decaf-tooltip]="{ text: help, position: 'top', color: 'info' }">?</span>
<span [ngx-decaf-tooltip]="'Short help text that exceeds the default limit'">Host</span>
<button type="button" [ngx-decaf-tooltip]="{ text: help, announce: false }">Own label</button>
```

| Input (`ngx-decaf-tooltip`)             | Default  | Meaning                                              |
| ---------------------------------------- | -------- | ---------------------------------------------------- |
| `text`                                   | required | Tooltip text and source for the optional truncation  |
| `truncate`                               | `false`  | Replace the host's visible text with the cut text    |
| `limit`                                  | `30`     | Minimum text length that renders the balloon; `0` always shows it for any non-empty text |
| `trail`                                  | `'...'`  | Suffix appended to the truncated host text           |
| `position`                               | `'top'`  | `'top'`, `'bottom'` or `'over'`; a plain string input defaults to `'bottom'` |
| `color` (`TooltipColor`)                 | `'dark'` | `'primary'`, `'success'`, `'error'`, `'warning'`, `'info'`, `'light'`, `'dark'` |
| `announce`                               | `true`   | Synthesize host semantics and `aria-describedby`; `false` writes nothing and hides the balloon from assistive technology |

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

## Accessibility and host semantics

- With `announce` omitted (default `true`), a `div`, `span` or `i` host with no `role` and no
  accessible name (`aria-label`, `aria-labelledby`, `title`) receives `role="img"` and
  `aria-label` = sanitized tooltip text, so a focusable help span or icon keeps a name without
  being announced as a button. It receives neither when it holds an interactive descendant or a
  custom element that is not inside `aria-hidden="true"`.
- Every other host keeps its own semantics: native elements (button, link, form controls, table
  cells, headings), custom elements (`ion-button`, `ngx-decaf-button`, `ion-icon`), whose control
  may sit in shadow DOM or render later, and hosts with an existing role or name. The balloon only
  describes the host through `aria-describedby`, and an existing value is preserved and restored.
  That description stays on the host: it does not reach a control inside a custom element. An
  icon-only custom element needs its own name.
- `announce: false` writes no `role`, `aria-label` or `aria-describedby`; the balloon is not
  referenced anywhere. Use it on wrappers/view hosts that already carry their own name (the
  table passes it for truncated cells so a cell stays a cell). The balloon itself is always
  `aria-hidden="true"`: it is exposed to assistive technology only as the host's
  `aria-describedby` description, never as part of a native host's content name.
- Attributes are written only when the balloon renders; text shorter than `limit` (or empty)
  writes nothing on the host. When the text becomes empty, cleanup removes only the values the
  directive wrote and restores the host's previous attributes and class ownership.
- Keyboard focus adds `dcf-tooltip-focus` to the host (including focus on a descendant) and
  opens the balloon; blur removes it and closes the balloon. A pointer press never adds that
  class, so clicking a focusable host with the mouse does not leave the balloon open after the
  pointer leaves. Escape adds `dcf-tooltip-dismissed` while focus or hover stays; leaving the
  host clears it. Mouse hover is unchanged.

## Behavior contracts

- Renders only when the sanitized text is non-empty and longer than `limit`; an empty or
  whitespace-only config leaves the host untouched.
- The balloon is appended as plain text (`Renderer2.createText`), never HTML.
- Each rendered balloon gets a unique `dcf-tooltip-<n>` id.

## Gotchas

1. **The host span carries the bubble.** Renderer-created DOM is outside Angular style
   encapsulation, so the visual rules stay in the global sheet; keep them at single-class
   specificity so consumer `.dcf-tooltip` rules keep winning.
2. **`over` has no positioning rule** in `tooltip.scss`; use `top` or `bottom` (the stories
   omit a gallery for `over`).
3. **Hover reveal is `:hover`; keyboard focus uses `dcf-tooltip-focus`.** A synthetic
   `dispatchEvent` does not activate `:hover`; verify hover reveal and Escape dismissal in a
   browser, not only in a class-only unit spec.

## Testing

- Spec: `tooltip.directive.spec.ts` (and the contrast contract in `src/lib/tokens.spec.ts`).
- Stories: `tooltip.stories.ts` (`For Angular/Directives/Tooltip`).

```bash
npm run test:fast -- --include='lib/directives/tooltip/**/*.spec.ts' --include='lib/tokens.spec.ts'
```
