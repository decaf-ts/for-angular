# HarnessRewindConfirmComponent (`ngx-decaf-harness-rewind-confirm`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Presentational confirmation dialog for retracting a chat message (rewind) in the harness
chat surfaces (`src/harness-ui`, entry `@decaf-ts/for-angular/harness-ui`). It renders over
the host page with a backdrop, names the fork boundary, the child session, the archived
source and the running-turn outcome, and emits the accept/dismiss intent. It never calls the
rewind route itself. Styling comes from `harnessRewindConfirmTheme` (`theme.ts`); the
component implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the
media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-rewind-confirm
  [open]="open"                    <!-- whether the dialog is visible; default false -->
  [busy]="busy"                    <!-- request in flight; disables both actions -->
  [running]="running"              <!-- source turn still running; adds the running fact -->
  [error]="error"                  <!-- server error text or null; renders role="alert" -->
  [messagePreview]="preview"       <!-- retracted message text; omitted when empty -->
  [titleKey]="'rewind.confirm.title'"        [titleFallback]="'Retract this message?'"
  [bodyKey]="'rewind.confirm.body'"          [bodyFallback]="'This forks the conversation...'"
  [confirmKey]="'rewind.confirm.confirm'"    [confirmFallback]="'Retract and continue'"
  [cancelKey]="'rewind.confirm.cancel'"      [cancelFallback]="'Cancel'"
  [className]="extra"
  (accept)="rewind()"
  (dismiss)="close()"
/>
```

`uid`, `locale`, `refreshing` and `enableDarkMode` complete the `IDecafComponent` surface.
Both actions render through `ngx-decaf-button`: cancel is the neutral outline, confirm is
`color="danger"`, and both bind `[disabled]="busy()"`.

## Focus and keyboard contract (do not regress)

- The dialog carries `role="dialog"`, `aria-modal="true"`, `aria-labelledby` and
  `aria-describedby`; both referenced ids exist whenever the dialog renders.
- Opening focuses **Cancel**, never the destructive action.
- `Tab` from the confirm action wraps to Cancel; `Shift+Tab` from Cancel wraps to confirm.
  The trap reads the native buttons inside the library button hosts.
- `Escape` and a backdrop click emit `dismiss` while idle; while `busy` both are ignored,
  both actions are disabled, and neither emits.
- One activation emits exactly one intent: the host-level click delegation of
  `ngx-decaf-button` must not double-fire with the inner button.

## Consumer-owned translation keys

The `rewind.confirm.*` subtree is consumer-owned: the library catalog does not ship it.
Keys keep their fallbacks (`titleFallback`, `bodyFallback`, `confirmFallback`,
`cancelFallback`), and the facts use `rewind.confirm.forkAt.*`, `rewind.confirm.child.*`,
`rewind.confirm.source.*` and `rewind.confirm.running.*` with inline fallbacks, so an
untranslated key renders the fallback text, never a raw key.

## Gotchas

- The dialog and backdrop are `position: fixed`; inside an Ionic `.ion-page` they anchor to
  the page, not the viewport (see the styling skill). Host pages must not paint an overlay
  above `z-[61]`.
- The dialog stops click propagation on itself; keep that or a host page listener fires
  while the user interacts with the dialog.
- `rw-*` hook classes (`rw-dialog`, `rw-title`, `rw-body`, `rw-facts`, `rw-preview`,
  `rw-error`, `rw-actions`) are carried by the theme slots and used by the spec; do not drop
  them when editing the theme.
- The `translateFallback` pipe comes from `@decaf-ts/for-angular/agent`; it resolves through
  `GraphTranslateService`, which degrades to the supplied fallback when no `TranslateService`
  is provided (unit-test and embedded contexts).

## Spec

`harness-rewind-confirm.component.spec.ts` proves the states, both intents, the dialog
semantics and aria associations, initial focus, the Tab trap, Escape and backdrop
dismissal, the busy lockout, every theme slot through the DOM, the library buttons, the
`IDecafComponent` members, the dark-palette toggle and axe WCAG A/AA.

```bash
npm run test:fast -- --include='**/harness-rewind-confirm*.spec.ts'
```
