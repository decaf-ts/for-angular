# DcfTooltipDirective (`[ngx-decaf-tooltip]`)

Builds a `.dcf-tooltip` help balloon inside the host element only while it is shown (host hover or
keyboard focus). The bubble lives in the top layer through the shared overlay-panel positioning
helper (`src/lib/directives/overlay-panel/overlay-panel.helpers.ts`) and is removed from the DOM
when hidden; Escape dismisses it until the pointer and keyboard focus leave (leaving and
re-entering with the pointer re-shows it unless keyboard focus is what holds the host). The
directive writes a role
and name on a plain `div`, `span` or `i` host it can judge and on hosts with no text of their
own (icons included); native controls, links, buttons and hosts with their own name keep
theirs.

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
| `position`                               | `'top'`  | `'top'`, `'bottom'` or `'over'` (`over` maps to `top`); a plain string input defaults to `'bottom'` |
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

- With `announce` omitted (default `true`), a `div`, `span` or `i` host with a balloon, no `role`
  and no accessible name (`aria-label`, `aria-labelledby`, `title`) receives `role="img"` and
  `aria-label` = sanitized tooltip text, so a focusable help span or icon keeps a name without
  being announced as a button. It receives neither when it holds an interactive descendant or a
  custom element that is not inside `aria-hidden="true"`.
- A host with no text and no label of its own is named after render, whatever the text length
  (`limit` only controls the balloon). `ion-icon`, `ngx-decaf-icon`, `div`, `span`, `i`, `p`,
  `abbr` and other text-level elements get `role="img"` plus `aria-label`. Custom elements and an
  icon rendered as a button (`[button]="true"`) get `role="group"`, which keeps their content
  exposed; the inner button of such an icon still needs its own `ariaLabel`. Headings and hosts
  with an authored role get `aria-label` only. Do not regress: an icon stays named.
- Icon-only native `button` and `a`, unlabelled form controls (`input`, `select`, `textarea`),
  icon-only `ion-button`, other nameless `ion-*` elements and a wrapper around an unnamed control
  receive `aria-label` with the tooltip text. Native controls and Ionic elements never get a role
  from the directive; they stay buttons, links and inputs. A form control counts as labelled when
  it has `aria-label`, `aria-labelledby`, `title`, `placeholder`, a wrapping `<label>` or a
  `<label for>` bound to its id. An icon-only `ngx-decaf-button` and a wrapper around an unnamed
  control get `role="group"` so their content stays exposed. Ionic may copy the host `aria-label`
  to its inner button while it loads (`ion-button`); that inner button keeps its button role.
- Every other host keeps its own semantics: table cells, wrappers around a named control or
  around a focusable non-control, and hosts with their own text or name. While the bubble is
  shown it describes the host through `aria-describedby`, and an existing value is preserved and
  restored; the attribute exists only while the bubble exists. That description stays on the host:
  it does not reach a control inside a custom element.
- `announce: false` writes no `role`, `aria-label` or `aria-describedby`; the balloon is not
  referenced anywhere. Use it on wrappers/view hosts that already carry their own name (the
  table passes it for truncated cells so a cell stays a cell). The balloon itself is always
  `aria-hidden="true"`: it is exposed to assistive technology only as the host's
  `aria-describedby` description, never as part of a native host's content name.
- Apart from the name of a host with no text of its own, attributes are written only when the
  balloon renders; text shorter than `limit` (or empty) writes nothing else on the host. When the text becomes empty, cleanup removes only the values the
  directive wrote and restores the host's previous attributes and class ownership.
- Keyboard focus (including focus on a descendant) and pointer hover show the bubble; a pointer
  press does not count as keyboard focus, so clicking a focusable host with the mouse does not by
  itself show the bubble. Blur or leaving with the pointer removes it. Escape removes the shown
  bubble and dismisses it until the pointer and keyboard focus leave; leaving and re-entering with
  the pointer clears a dismissal held only by pointer-origin focus, while keyboard focus keeps it
  dismissed across pointer leave and re-entry.

## Behavior contracts

- The balloon exists in the DOM only while shown: hover (or keyboard focus) builds the
  `.dcf-tooltip` span, writes `aria-describedby` (when `announce` is not `false`) and lifts the
  span to the top layer with `openOverlayPanel` (`align: 'center'`, `matchWidth: false`, `gap: 0`,
  `inheritColor: false`, `constrain: false`); hiding runs the positioning cleanup, removes the
  span and restores `aria-describedby`. Nothing of the bubble is in the DOM at rest.
- The side class (`dcf-tooltip-top` / `dcf-tooltip-bottom`) and the `--dcf-tooltip-arrow` offset
  follow the side and left position actually used by the helper, so a flip updates both.
- The balloon renders only when the sanitized text is non-empty and longer than `limit`; an empty
  or whitespace-only config leaves the host untouched.
- The balloon is appended as plain text (`Renderer2.createText`), never HTML.
- Each rendered balloon gets a unique `dcf-tooltip-<n>` id while shown.
- Host destroy runs the cleanup and removes the span.

## Gotchas

1. **The host span carries the bubble.** Renderer-created DOM is outside Angular style
   encapsulation, so the visual rules stay in the global sheet; keep them at single-class
   specificity so consumer `.dcf-tooltip` rules keep winning.
2. **`over` maps to `top`** for placement; the fallback absolute rules in `tooltip.scss` apply
   only without the Popover API (`:not([popover])`), the top layer positions the shown bubble.
3. **The bubble is directive-driven, not CSS-hover-driven.** Synthetic `mouseenter`/`mouseleave`
   and `focusin`/`focusout` events exercise the reveal in unit specs; the stylesheet no longer
   carries reveal rules.

## Testing

- Spec: `tooltip.directive.spec.ts` (and the contrast contract in `src/lib/tokens.spec.ts`).
- Stories: `tooltip.stories.ts` (`For Angular/Directives/Tooltip`).

```bash
npm run test:fast -- --include='lib/directives/tooltip/**/*.spec.ts' --include='lib/tokens.spec.ts'
```
