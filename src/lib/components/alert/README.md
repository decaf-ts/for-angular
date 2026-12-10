# DcfAlertComponent (`ngx-decaf-alert`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The toast content (message, header, icon, color variants, buttons, layouts) as a persistent block in the
page flow: a normal `div`, not an overlay. No position, no timer, no animation, no engine present/dismiss
lifecycle, never moved to `document.body`. The close button hides the block. Registered via `@Dynamic()`.

Approach: standalone component (option b), NOT a subclass of `DcfToastComponent`. The toast owns an
auto-dismiss timer, animation phases, dismiss promises and an overlay lifecycle driven by `isOpen`; none can be
switched off cleanly from a subclass. Only the pure helpers (button normalization, colors) and the theme shapes
are reproduced here. Shared types (`ToastColor`, `ToastLayout`, `IToastButton`, `IToastEventDetail`) come from
`src/lib/shared`.

## Consumer API

```html
<ngx-decaf-alert
  [(visible)]="show"                   <!-- two-way; false renders nothing, true shows it again -->
  [message]="'Storage nearly full'"
  [header]="'Warning'"
  [color]="'warning'"                  <!-- ToastColor; palette, default icon, role -->
  [icon]="'check'"                     <!-- overrides the color-derived icon -->
  [layout]="'baseline'"                <!-- 'baseline' | 'stacked' -->
  [buttons]="[{ text: 'Undo', handler, role, icon, color, fill, side }]"
  [closable]="true"                    <!-- false: no close button -->
  [borders]="false"                    <!-- true: border takes the color -->
  [className]="'extra'"
  [baseClassName]="..."                <!-- overrides the theme base slot -->
  (closeEvent)="..."                   <!-- IToastEventDetail { data: undefined, role } -->
>
  projected content
</ngx-decaf-alert>
```

### Behavior contracts

- Close button (and any action button whose handler does not return `false`) sets `visible` to `false` and
  emits `closeEvent` once with the button role (`cancel` for the close button).
- Setting `visible` back to `true` renders the block again.
- Role: `role="alert"` for `danger` and `warning` (`ALERT_ASSERTIVE_COLORS` in `theme.ts`), `role="status"`
  otherwise.
- Close button accessible name: translated `component.alert.close` (en and pt).
- Close button has a visible focus ring (`focus-visible:ring-2`); every class lives in `theme.ts` with `dark:` variants.

## Differences from the toast

No `isOpen`, `duration`, `position`, `animated`, `translucent`, `keyboardClose`; no `present()`/`dismiss()`, no
lifecycle events, no `NgxToast`-style helper. The close button shows with action buttons too (toast replaces it).

## Gotchas

- The host is `display: block`; the surface is `w-full`. Constrain width from the parent.
- `theme` is a getter, not a field (L-251). Theme strings must stay single-spaced (L-048).
- Not hidden by a timer: the host owns `visible`.

## Spec

`alert.component.spec.ts` (content, variants, layouts, no overlay behavior, close/reopen, roles, theme contract).
