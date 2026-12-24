# DcfLoadingComponent (`ngx-decaf-loading`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Full-viewport loading overlay with an **`ion-loading`-compatible API**: dimmed backdrop,
focus traps, and a centered card hosting the first-party `ngx-decaf-spinner` plus an
optional message. Implements `IDecafComponent` (it does not extend `DcfBaseDirective`).
Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-loading
  [(isOpen)]="loading"                 <!-- two-way: true presents, false dismisses -->
  [spinner]="'dots'"                   <!-- 'crescent' | 'dots' | 'pulse' | null (no spinner) -->
  [spinnerColor]="'primary'"           <!-- ElementColor forwarded to the spinner -->
  [message]="'Loading records...'"     <!-- model; live-updatable; blank or undefined renders no message -->
  [duration]="5000"                    <!-- ms; 0 = open until dismissed; timeout role on auto-dismiss -->
  [showBackdrop]="true"
  [backdropDismiss]="false"
  [translucent]="false"
  [animated]="true"
  [keyboardClose]="true"
  [overlayIndex]="0"                   <!-- raise when stacking overlays (z-order) -->
  [className]="'extra'"
  [htmlAttributes]="{ 'data-x': 1 }"
  (willPresentEvent)="..."
  (presentEvent)="..."
  (willDismissEvent)="..."             <!-- ILoadingEventDetail { data, role } -->
  (didDismissEvent)="..."
/>
```

Imperative component API: `present()`, `dismiss(data?, role?)` → `Promise<boolean>`,
`willDismiss()`, `didDismiss()` → `Promise<ILoadingEventDetail>`. Use the shared spinner helper
to create and present an overlay:

```ts
const spinner = getNgxSpinner();
await spinner.show({ message: '...', duration: 3000 });
```

`provideDecafEnvironment()` / `provideDecafRoutes()` capture the permanent
`NgxRenderingEngine.environment` once (never replaced by later session injectors;
BUG-20-10-2026-02). `NgxSpinner.show` obtains a child injector from
`NgxRenderingEngine.injectProviders(DcfLoadingComponent, injector)` (resolves explicit `injector`
option, else `NgxRenderingEngine.environment`, else active dispatch injector; throws if none;
registers the component without instantiating or overwriting `NgxRenderingEngine.environment`).
`NgxRenderingEngine.createHostComponent` attaches the host `<div>` to `ngx-decaf-shell`, else
`ion-app`, else `document.body`, and the helper calls `destroyHostComponent` 50 ms after
`didDismissEvent`.

### Behavior contracts

- **`isOpen` is the single source of truth**: the effect presents/dismisses on flips; both
  `present()` and `dismiss()` write it back, so two-way binding and imperative calls stay
  coherent. Transitions are guarded (`isTransitioning`/`isDismissing`) — concurrent calls
  are no-ops.
- **Lifecycle events**: `willPresentEvent` → `presentEvent` on present;
  `willDismissEvent`/`willDismiss()` → `didDismissEvent`/`didDismiss()` on dismiss, all
  carrying `{ data, role }` (`backdrop` from backdrop tap, `timeout` from duration).
- **DOM removal is deferred**: `isRendered` gates content and the `animate.enter` /
  `animate.leave` native bindings hold the DOM until the leave transition ends; while not
  rendered the host carries `dcf-loading-hidden`.
- **A11y**: host is `role="dialog"` `aria-modal` with `aria-labelledby` pointing at
  `loading-<overlayIndex>-msg` only while a message exists; `keyboardClose` blurs the
  active element on present.
- **`message` is a model** so overlay helpers can update text live (mutable
  `HTMLIonLoadingElement` parity). Undefined, empty and whitespace-only values render no message
  and drop `aria-labelledby`.

## Gotchas (do not regress)

- **`spinner: null` removes the spinner slot entirely**; `undefined` shows the default.
  `showSpinner` checks only `!== null` — keep that distinction.
- **`htmlAttributes` skips the reserved `class`, `id` and `style` keys** on purpose; the
  class/id inputs own those attributes. Never widen the loop.
- **`dismiss` returns `false` when nothing is presented** — callers relying on `true` must
  handle the not-presented case (it also means a dismissed-then-recycled instance re-arms
  its `willDismiss`/`didDismiss` promises only after a completed dismissal).
- **`willDismiss()`/`didDismiss()` replay the last detail** when called after dismissal —
  overlay-compatible consumers must not assume a single-fire promise.
- **Auto-destroy of `create()`d instances is deferred 50 ms after dismiss** — removing the
  host earlier clips the leave animation.
- **`in-flight changes`**: this folder is under active work in another session; document
  from code, and re-read before editing internals.

## Testing

Spec: `loading.component.spec.ts` — present/dismiss lifecycle, `isOpen` two-way bridge,
duration timeout role, backdrop tap gating, a11y wiring, spinner `null` handling and theme
slots. Run:

```bash
npm test -- --include="**/loading.component.spec.ts"
```

Specs creating overlay hosts directly or through `NgxSpinner` must destroy them via
`NgxRenderingEngine.destroyHostComponent` in `finally` / `afterEach` (L-244).

Story: `src/lib/components/loading/loading.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-loading [theme]="{ wrapper: 'custom-class' }">…</ngx-decaf-loading>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
