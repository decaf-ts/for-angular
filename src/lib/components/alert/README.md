# DcfAlertComponent (`ngx-decaf-alert`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The toast content (message, header, icon, color variants, buttons, layouts) as a persistent block in the
page flow: a normal `div`, not an overlay. No position, no timer, no engine present/dismiss
lifecycle, never moved to `document.body`. The close button hides the block with a short leave fade.
Registered via `@Dynamic()`.

Approach: standalone component (option b), NOT a subclass of `DcfToastComponent`. The toast owns an
auto-dismiss timer, animation phases, dismiss promises and an overlay lifecycle driven by `isOpen`; none can be
switched off cleanly from a subclass. Only the pure helpers (button normalization, colors) and the theme shapes
are reproduced here. Shared types (`ToastColor`, `ToastLayout`, `IToastButton`, `IToastEventDetail`) come from
`src/lib/shared`.

`DcfAlertComponent` extends `DcfBaseDirective` and is a first-class engine node: a field rendered through
`ngx-decaf-alert` undergoes `@uionrender` with the alert as `this` and first argument,
`findElement`/`findComponent` resolve it through `session.componentRefs`, and inherited `session`, `name`,
`handlers`/`events` (registries), `translatable`, `className`, `enableDarkMode` and `uid` apply. Because the
base injects `Router`, the alert requires a router provider (tests and stories provide one).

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
  [animated]="true"                    <!-- false: no enter/leave animation -->
  [borders]="false"                    <!-- true: border takes the color (boolean | undefined) -->
  [translatable]="true"                <!-- inherited; false renders header/message verbatim -->
  [className]="'extra'"                <!-- inherited -->
  [baseClassName]="..."                <!-- overrides the theme base slot -->
  (closeEvent)="..."                   <!-- IToastEventDetail { data: undefined, role } -->
>
  projected content
</ngx-decaf-alert>
```

### Header and message translation

`translatable` (default `true`, inherited from `DcfBaseDirective`) drives both `header` and `message`.
With the default, each renders through `TranslatePipe` and follows language changes; `[translatable]="false"`
renders the values verbatim. Literal strings without a matching key render unchanged either way.

```ts
@uielement('ngx-decaf-alert', { header: 'menu.dashboard', message: 'menu.reports' })
@uielement('ngx-decaf-alert', { header: 'Raw header', translatable: false })
```

### Behavior contracts

- Close button (and any action button whose handler does not return `false`) sets `visible` to `false` and
  emits `closeEvent` once with the button role (`cancel` for the close button).
- Leave animation: when animated (default), the block fades/slides out over ~200ms (`dcf-alert-leave`
  keyframes in `alert.component.scss`, applied through the native `animate.leave` binding) and the DOM
  removal waits for `animationend`; `closeEvent` still emits immediately. `animated: false` removes the
  element right away. `prefers-reduced-motion` is covered by the global guard in
  `src/assets/theme/utils/a11y.scss` — no per-component media query.
- Setting `visible` back to `true` renders the block again.
- Role: `role="alert"` for `danger` and `warning` (`ALERT_ASSERTIVE_COLORS` in `theme.ts`), `role="status"`
  otherwise.
- Close button accessible name: translated `component.alert.close` (en and pt).
- Close button box is `max(1.5rem, T*8/9)` (32px at the 36px control height); the `-mx-1.5` margins and `p-1.5` padding stay fixed spacing.
- Close button has a visible focus ring (`focus-visible:ring-2`); every class lives in `theme.ts` with `dark:` variants.

## Differences from the toast

No `isOpen`, `duration`, `position`, `translucent`, `keyboardClose`; no `present()`/`dismiss()`, no
lifecycle events, no `NgxToast`-style helper. The close button shows with action buttons too (toast replaces it).
`animated` exists here too, with the same default (`true`), but the implementation is the native
`animate.enter`/`animate.leave` bindings, not the toast's animation phases.

## Gotchas

- The host is `display: block`; the surface is `w-full`. Constrain width from the parent.
- `theme` and `elementClass` are overriding getters, not fields (L-251). Theme strings must stay single-spaced (L-048).
- Not hidden by a timer: the host owns `visible`.
- Base inheritance adds inputs/outputs the alert does not drive: `title` is unused (the alert renders
  `header`), and `clickEvent`, `refreshEvent`, `listenEvent`, `handlers`/`events` are only wired through the
  engine. `borders` is typed `boolean | undefined` to match the base; the alert default stays `false`.
- A router provider is required (base injects `Router`).

## Testing

Specs: `alert.component.spec.ts` (content, variants, layouts, no overlay behavior, close/reopen, leave
animation, roles, theme contract, base-directive inheritance and header/message translation) and
`alert-base-directive.contract.spec.ts` (engine-materialized alert: `@uionrender` identity, session lookup,
inherited `translatable` hydration and translation). Run:

```bash
npm run test:fast -- --include='**/alert.component.spec.ts' --include='**/alert-base-directive.contract.spec.ts'
```

Stories: `src/lib/components/alert/alert.stories.ts` (`For Angular/Alert`; covers the translated/verbatim header and
message contract).

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-alert [theme]="{ base: 'custom-class' }">…</ngx-decaf-alert>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
