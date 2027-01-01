# Modal components (`ngx-decaf-modal`, `ngx-decaf-modal-confirm`)

Guide for LLM agents using these components. Read this before writing consumer code or
touching the component internals.

## What it is

`DcfModalComponent` (`ngx-decaf-modal`) wraps Ionic's `ion-modal` (controlled `[isOpen]`
mode) with a Flowbite-styled panel: header row with close/expand controls, scrollable body,
inline content slots, loading state, and dynamic content rendered through
`ngx-decaf-renderer` (either a `model` or an explicit `tag` + `globals`). Extends
`DcfParentComponentDirective`. Registered via `@Dynamic()`.

`DcfModalConfirmComponent` (`ngx-decaf-modal-confirm`) extends it with a translated
confirmation message (`component.modal.confirm.operations.<role>.message`), an optional
typed confirmation code gate, alert layout, and confirm/cancel buttons.

The folder also exports the presentation helpers used by callers: `getNgxModalComponent`,
`getNgxModalCrudComponent`, `presentNgxLightBoxModal`, `presentNgxInlineModal`,
`getNgxInlineModal`, `getNgxSelectOptionsModal` (in `modal.component.ts`) and
`presentModalConfirm` / `presentModalAlert` (in `modal-confirm.component.ts`), plus
`modal/testing/modal-testing.ts` for specs.

## Consumer API

```html
<ngx-decaf-modal
  [(isOpen)]="show"                    <!-- controlled mode: the model drives the overlay -->
  [title]="'Confirmation'"
  [tag]="'ngx-decaf-my-component'"     <!-- component to render via the renderer -->
  [globals]="{ operation: 'create' }"  <!-- props forwarded to the rendered component -->
  [inlineContent]="'Are you sure?'"    <!-- string | HTMLElement | SafeHtml; strings sanitized, elements images-only -->
  [inlineContentPosition]="'bottom'"   <!-- 'top' | 'bottom' -->
  [fullscreen]="false"
  [expandable]="false"
  [lightBox]="false"
  [blank]="false"                       <!-- no panel surface/spacing; content over the backdrop -->
  [headerTransparent]="false"
  [headerBackground]="'transparent'"
  [showHeader]="true"
  [showCloseButton]="true"
  [borders]="true"
  [options]="{ canDismiss: true }"     <!-- merged over DefaultModalOptions -->
  (willDismissEvent)="onDismiss($event)"
/>
```

Programmatic: `create(props)` = `prepare(props)` + `present()` + popstate auto-cancel;
`cancel()` / `confirm(event?)` close through the `isOpen` model; `handleWillDismiss` resets
`isOpen` and emits `willDismissEvent`; `handleDidDismiss` tears down engine-created hosts.

Confirm dialog: `presentModalConfirm({ data: { uid, item, pk } })` — translated message per
CRUD role, optional `requireConfirmCode` (6-char lowercase code typed to unlock submit),
`alert: true` renders the danger OK-only layout; buttons default confirm=`danger`,
alert-OK=`primary`, overridable via `buttonColor`.

Pin modal: `presentModalPin(props?, awaitDismiss?, injector?)`
(`src/lib/components/form-elements/pin/pin-modal.ts`) opens `ngx-decaf-pin` inside the modal
(`dcf-modal-pin`). Default (`awaitDismiss=false`) returns the presented `IonModal`; the consumer
presents and reads `onDidDismiss()` (role `confirm` carries the code, `cancel` carries
`undefined`). `awaitDismiss=true` presents and awaits the dismiss itself, resolving the
confirmed code or `undefined` on cancel. A partial (short) code never dismisses the modal.

### Behavior contracts

- The expand control announces its current action. When a confirmation code is required, its message describes the input and confirm button, and the input uses the shared text-field focus border and ring (no extra outline).

- **Controlled overlay**: Ionic ignores programmatic `dismiss()` while `[isOpen]` is true,
  so all close paths flip the model (with an explicit `detectChanges()` — zoneless hosts
  never tick on their own). The shared `modalController` fallback applies only to never-
  presented instances.
- **Renderer hops**: `model` set → renderer receives model + globals; else `tag` set →
  renderer receives `component=tag`, `props=globals`; never both (model wins); neither →
  spinner only. Child emissions are routed by event name first (field events, below) and then
  by payload: carrying `data` confirms the modal with that payload (the pin's complete emission
  arrives as `{ name, data: code }`); empty emissions cancel it.
- **Modal field events**: child notification emissions (`focusEvent`, `blurEvent`,
  `inputEvent`, `changeEvent`, `clickEvent`, `codeChangeEvent`, and the wizard's `pageEvent`)
  never dismiss the modal — they are matched by event name first, so a payload that happens to
  carry a `data` key still cannot dismiss. `codeChangeEvent` is the partial-code event of
  `ngx-decaf-pin`: without this allowlist entry the first keystroke's partial code would cancel
  a pin modal. `pageEvent` carries the wizard's page data on every Next/Back move: without it
  the first Next inside a modal confirmed and closed the modal (BUG-01-01-2027-01).
- **Modal form submit**: a `submit` handler owns persistence and must call `this.submit(event)`.
  `NgxTransactionHandler` then emits one final outcome through the model directive's
  `listenEvent`: success carries the persisted record as `data` and confirms; persistence failure
  or a before-hook veto carries `data: undefined` and cancels. The modal opener receives the saved
  record only on success.
- **`prepare()` merges options** three layers deep (`DefaultModalOptions` < instance
  `options` < argument), flags `isModalChild` in globals, and binds non-empty handlers onto
  the model class via `uihandlers`. Without the `DefaultModalOptions` merge, template usage
  writes `undefined` into `canDismiss`/`backdropDismiss`, silently blocking every dismissal.
- **XSS posture**: `string` `inlineContent` is sanitized by Angular's `[innerHTML]` binding;
  `HTMLElement` `inlineContent` is images-only (`img`/`svg`/`canvas` rebuilt as inert `<img>`,
  handlers/styles and non-image nodes dropped); only caller-marked `SafeHtml` renders verbatim
  (C4/C4a/C4b/C4c/C4d).
- **Browser popstate cancels** a `create()`d modal (listener registered once per instance).
- **Icon contrast**: dark header backgrounds, `headerTransparent` and lightbox flip
  `iconColor` to light.
- **Overlay teardown**: a presented modal is moved out of this component's DOM by Ionic
  (`document.body`, or the `ion-app` when the page has one), so Angular's teardown never removes
  it. When the component is destroyed while still open (engine-created host detached through
  `handleDidDismiss`, page destroyed with the modal open), the overlay is dismissed and removed
  and its focus trap cannot reach later content (BUG-24-11-2026-01; C23, C24). Upstream has no
  such teardown: this is a deliberate divergence.

## Gotchas (do not regress)

- **Keep the `resolvedOptions` merge** — see above; removing it makes template-based modals
  undismissable.
- **`prepare()` no longer mutates `className`** (it is a read-only input); the
  `dcf-modal-expand` class is template-bound. Reintroducing the upstream mutation breaks
  compilation semantics.
- **`handleEvent` receives renderer emissions spread over `{ component, name }`** (see
  `DcfRendererComponent.attachSink`), not upstream `CustomEvent`s; the `instanceof Event`
  guard is only for real DOM events. `focusEvent`/`blurEvent`/`inputEvent`/`changeEvent`/`clickEvent`/`codeChangeEvent`/`pageEvent` are
  ignored BY NAME (even when the payload carries `data`); any other data-less event cancels,
  so a click into an input used to close the modal.
- **`handleDidDismiss` calls `NgxRenderingEngine.destroyHostComponent`** — without it,
  repeated helper calls leak host elements, detached views and popstate listeners.
- **Keep the overlay teardown on destroy** exactly as written: `isOpen` is cleared and the
  overlay dismissed, `present` is replaced on the dead element and the element is removed on the
  next animation frame. Ionic completes a presentation on a deferred frame: that call re-attaches
  a removed overlay, and a presentation that is still starting fails with an unhandled
  `framework delegate is missing` rejection when the element is detached earlier.
- **`getNgxInlineModal` prepares but never presents** and substitutes an empty `<div></div>`
  for empty content so the body never shows the loading spinner.
- **Confirm-dialog alert/buttons behavior is a deliberate local API extension** (2026-09-25),
  not upstream parity — see the MIGRATION NOTES block before "restoring" upstream behavior.
- **`name` input defaults to `'ModalComponent'`** as the locale anchor (constructor-name
  fallback is minification-fragile).

## Testing

Specs: `modal.component.spec.ts` (C1–C17 + C23/C24 overlay teardown + theme contracts: shell
classes, title/header/close variants, present + sanitize rules, controlled cancel/confirm,
event routing, dismiss events, expand/fullscreen, prepare merge, icon color, popstate cancel,
lightbox/inline placement, renderer hops), `modal-confirm.component.spec.ts` (C18–C22: message
translation per role, alert layout, confirmation code gate, button colors/visibility),
`modal-helpers.spec.ts` for the presentation helpers. Run:

```bash
npm test -- --include="**/modal.component.spec.ts"
```

Stories: `src/lib/components/modal/modal.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-modal-confirm [theme]="{ host: 'custom-class' }">…</ngx-decaf-modal-confirm>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
