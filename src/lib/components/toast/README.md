# DcfToastComponent (`ngx-decaf-toast`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Standalone toast notification with a Flowbite-inspired layout and Ionic-compatible overlay
lifecycle (`willPresentEvent`, `presentEvent`, `willDismissEvent`, `didDismissEvent`).
Uses signal inputs/outputs and extends **no base directive** (some doc comments claim
`DcfBaseDirective` — the class declaration does not; `className`/`elementClass` are
re-declared locally to keep the styling contract). Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-toast
  [(isOpen)]="isOpen"                  <!-- two-way: true presents, false dismisses -->
  [message]="'Operation completed'"
  [header]="'Saved'"
  [color]="'success'"                  <!-- ToastColor; drives palette + default status icon -->
  [icon]="'check'"                     <!-- overrides the color-derived icon -->
  [duration]="3000"                    <!-- ms; 0 = indefinite; timeout role on auto-dismiss -->
  [position]="'bottom'"                <!-- 'top' | 'bottom' | 'middle' -->
  [layout]="'baseline'"                <!-- 'baseline' | 'stacked' -->
  [buttons]="[{ text: 'Undo', handler, role, icon, color, fill, side }]"
  [animated]="true"                    <!-- 200ms enter / 250ms exit; false = instant -->
  [translucent]="false"
  [keyboardClose]="false"
  [borders]="false"                     <!-- true: surface border takes the icon color -->
  [className]="'extra'"
  [baseClassName]="..."                <!-- overrides the theme base slot -->
  (willPresentEvent)="..."
  (presentEvent)="..."
  (willDismissEvent)="..."             <!-- IToastEventDetail { data, role } -->
  (didDismissEvent)="..."
/>
```

Imperative component API: `present()`, `dismiss(data?, role?)` → `Promise<boolean>`,
`onWillDismiss()`, `onDidDismiss()` → `Promise<IToastEventDetail>`. Use the shared toast helper
to create and present an overlay:

```ts
const toast = getNgxToast({ duration: 5000 });   // ToastOptions seeds the defaults
await toast.show('Saved', { color: 'success' }); // any subset; the rest merges over the toast defaults
await toast.create({ message: 'Saved' });        // no complete options object needed
```

`ToastOptions` (exported from `src/lib/shared/types.ts`) is the accepted parameter type of
`getNgxToast`, `NgxToast` (`constructor`, `show`, `create`, `inform`) and
`NgxRenderingEngine.getToast`: every member is optional, `duration` takes any number, and the
`cssClass` key is the legacy alias of `className`. Omitted keys resolve to
`DEFAULT_TOAST_OPTIONS` (`duration: 3000`, `position: 'top'`, `animated: true`); a complete
`DecafToastOptions` object stays assignable.

`provideDecafEnvironment()` / `provideDecafRoutes()` capture the permanent
`NgxRenderingEngine.environment` once (never replaced by later session injectors;
BUG-20-10-2026-02). `NgxToast.create` obtains a child injector from
`NgxRenderingEngine.injectProviders(DcfToastComponent)` (resolves explicit injector, else
`NgxRenderingEngine.environment`, else active dispatch injector; throws if none; registers the
component without instantiating it so `ElementRef` injection does not fail with `NG0201`, and
never overwrites `NgxRenderingEngine.environment`). `NgxRenderingEngine.createHostComponent`
attaches the host `<div>` to `ngx-decaf-shell`, else `ion-app`, else `document.body`, and the
helper calls `destroyHostComponent` 50 ms after `didDismissEvent`.

### Behavior contracts

- **`isOpen` is the single source of truth**: the constructor effect presents/dismisses on
  flips; both paths write it back. Concurrent transitions are guarded no-ops.
- **Animated transitions**: present waits a `requestAnimationFrame` + 200 ms enter window;
  dismiss runs a 250 ms exit (`isHiding`) before unrendering. `animated: false` skips both.
- **Buttons**: string shorthand normalizes to `{ text }`; `start`/`end` partition by
  `side`; a button `handler` runs first and returning exactly `false` suppresses dismissal;
  otherwise the toast dismisses with `role: btn.role ?? 'cancel'`. Button color falls back
  to `'medium'` for `role: 'cancel'`, then to the toast color, then `'primary'`.
- **Contextual icons**: `success`→`check`, `danger`→`x`, `warning`→`alert-triangle`,
  everything else→`info-circle`; a caller `icon` always wins. The Flowbite-style
  icon/text divider renders only in `baseline` layout with an icon.
- **Duration**: a positive value auto-dismisses with role `'timeout'`; the timer is cleared
  on any dismissal or re-present.

## Gotchas (do not regress)

- **`onWillDismiss`/`onDidDismiss` replay the last detail** after dismissal completes
  (single-fire promises would hang overlay-compatible consumers).
- **`dismiss` returns `false` when nothing is rendered** or a dismissal is in flight.
- **The divider vs plain content classes hinge on layout + icon presence** — stacked layout
  and icon-less toasts must keep the plain start margin (asserted per branch).
- **Unknown `color` values fall back to the `default` theme entries** for both icon badge
  and border — do not let them render empty class strings.
- **`create()` only forwards the enumerated option keys** (`ToastOptions` mirrors exactly that
  list plus the legacy `cssClass`) — adding a new input requires extending both, or
  `create({ newInput })` silently drops it (the closed type makes an unknown key a compile error).
- **Auto-destroy is deferred 50 ms after dismiss** so the exit animation finishes.
- **Close button box** is `max(1.5rem, T*8/9)` (32px at the 36px control height); margins and padding stay fixed spacing.
- **Stacking band**: the fixed container is `z-index: 50000`, above Ionic overlays (`20000 + n`, which
  painted over a lower toast, BUG-14-12-2026-03) and above the loading spinner (`40000`). Do not
  lower it into either band.

## Testing

Spec: `toast.component.spec.ts` — default/signal inputs, present/dismiss lifecycle +
`isOpen` bridge, `onWillDismiss`/`onDidDismiss` (including cached details), duration
auto-dismiss, button handler flow (including `false` suppression), start/end partitioning,
`@Dynamic` engine registration, programmatic `create`, and theme contracts (base classes,
content divider/plain/stacked, icon badge per color with default fallback, neutral vs
colored border, close-button per layout). Run:

```bash
npm test -- --include="**/toast.component.spec.ts"
```

Specs creating toast hosts directly or through `NgxToast` must destroy them via
`NgxRenderingEngine.destroyHostComponent` in `finally` / `afterEach` (and avoid leaking body hosts
across spec files; L-244).

Story: `src/lib/components/toast/toast.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-toast [theme]="{ base: 'custom-class' }">…</ngx-decaf-toast>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
