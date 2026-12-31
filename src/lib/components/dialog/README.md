# ngx-decaf-dialog (`DcfDialogComponent`)

Shared dialog frame: top-layer overlay (`popover="manual"`), focus handling, Escape and Tab
order between stacked dialogs, header/body/footer regions, width presets, fullscreen and resize.
The caller owns the content and the `open` state. `ngx-decaf-dialog-section` is the companion
content block for the body (wraps long lines and scrolls only vertically). Do not confuse it with
`ngx-decaf-modal`, which wraps Ionic's `ion-modal`.

## Consumer API

```html
<ngx-decaf-dialog
  [(open)]="open"
  [title]="'my.title' | translate"
  size="large"
  [fullscreenToggle]="true"
  (closeEvent)="onDismissed()"
>
  <ngx-decaf-icon dcfDialogTitleIcon name="folder" />
  <ngx-decaf-button dcfDialogActions>...</ngx-decaf-button>
  <p>Body content</p>
  <div dcfDialogFooter>...</div>
</ngx-decaf-dialog>
```

| Member | Kind | Contract |
| --- | --- | --- |
| `open` | model, `false` | `true` renders the dialog; the component writes `false` when the user closes it. |
| `title`, `description` | input | Text already translated. `title` is also the accessible name. An empty `description` renders nothing. |
| `titleClassName`, `contentClassName`, `className` | input | Extra classes for the `h2`, the body region and the dialog. |
| `size` | input, `"default"` | `small`, `default`, `large`, `xlarge`, `expand` or `full`. |
| `headless` | input, `false` | Default content alone in the dialog: no header, close button, body region, footer or handle. |
| `fullscreenToggle`, `resizable` | input, `false` | Header toggle and corner resize handle (drag, or arrow keys on it). No handle when headless, fullscreen or `size="full"`. |
| `maxHeight` | input, `"inherit"` | `"inherit"` limits the height by the `size` preset (its width × 1.2, never past the screen); `"auto"` grows with the content up to the screen. Fullscreen and a resize go past the limit (theme slots `heightCap`, `uncapped`). |
| `bodySize` | input, `"default"` | `"blank"` drops the body and side padding, so the content reaches the dialog edges (as the decaf card `blank` size); header and footer keep theirs (theme slots `framedBlank`, `bodyBlank`). The content may shrink to the dialog, so one with its own scroll area scrolls inside itself; otherwise the body scrolls. |
| `backdropBlur` | input, `true` | Blur of the page behind the mask. |
| `animation` | input, `"slide-bottom"` | Surface preset through `DcfAnimationDirective`'s `animationChild`: `slide-bottom` (rises 10px while fading), `fade` or `scale`. The scrim always fades; an unknown value falls back to `slide-bottom`. |
| `shortcutModal` | input | Shortcut scope, written to `data-shortcut-modal`. |
| `closeLabel`, `expandLabel`, `collapseLabel` | input | Replace the translated button labels, as given. |
| `closeOnEscape` | input, `true` | Whether Escape closes the dialog. `false` keeps it open on Escape (close button and mask click still close). |
| `closeDisabled` | input, `false` | Disables the close button and ignores Escape and mask clicks while a caller action runs. |
| `closeEvent` | output | Once per user exit (close button, Escape, mask click). Not emitted when the caller sets `open` to `false` or destroys the dialog. |
| `[dcfDialogTitleIcon]`, `[dcfDialogActions]`, `[dcfDialogFooter]` | slot | Plain attributes, nothing to import. A `div` in `[dcfDialogFooter]` with no class is transparent (`contents`): its buttons are the footer row's items, aligned to the end. |
| `[data-dialog-autofocus]` | attribute | Marks the element focused on open; on a kit host its inner control is focused. |
| `theme` | input | Partial `IDialogTheme` merged one level deep over `dialogTheme` (`resolvedTheme`). |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | `IDecafComponent` | Standard surface; the host toggles the dark palette class from `NgxMediaService`. |

## Behaviour contracts (do not regress)

- `role="dialog"`, `aria-modal="true"`, `aria-label` = `title`, `aria-describedby` = the description.
- The overlay is a `popover="manual"` element shown with `showPopover()` after render, so it sits in
  the top layer. Without the Popover API (jsdom) it stays a fixed overlay.
- The overlay enters and leaves through `DcfAnimationDirective` (`[dcfAnimation]="'slide-bottom'"`, `[animationSpeed]="'fast'"`, `[animationLeaveSpeed]="'slow'"`, `[animationChild]="resolvedAnimation()"`): the scrim fades and the surface follows the `animation` preset (`slide-bottom` rises 10px while fading, `fade` or `scale`); `fast` enters in 0.15s and `slow` leaves in 0.25s. The leaving overlay stays in the DOM until its animation ends and takes no pointer events. Content the caller removes in the same pass as `open = false` leaves at once, so hold it with its own `animate.leave` of at least the 0.25s leave (analog: the node view in `graph-renderer.component.html`, held 0.2s; raise it if the dialog leave is longer). Reduced motion is covered globally.
- `dialog-layer-stack.ts` holds the open dialogs. Only the last one opened reacts to Escape and Tab.
  Destroying an open dialog takes it off the stack.
- An `ion-modal` presented while the dialog is open (`presentModalConfirm`) is made a
  `popover="manual"` too, so it paints above the overlay; Tab and Escape are left to it until
  `ionModalDidDismiss`.
- Escape is heard on the document, ignored when `defaultPrevented`, and default-prevented when used.
  With `[closeOnEscape]="false"` Escape is left alone and the dialog stays open.
- Focus returns to the opener. When a lower dialog closes first, the one above inherits its opener.
- A press that starts in the dialog and ends on the mask (text selection, resize drag) does not close.
- The body region and the footer row are absent from the DOM when nothing is projected in them. The
  component reads the projected nodes, so a caller `@if` around the footer works.
- Fullscreen and the dragged size reset on close. Fullscreen ignores both the preset and the drag.
- A drag ends when its handle leaves the DOM (fullscreen by keyboard, `size`, `resizable` or
  `headless` changed mid-drag), because the release never reaches it. The size reached is kept.
- The handle is a focusable `role="separator"`, the last Tab stop, named `component.dialog.resize`,
  with the width as its value and "width × height" as its text. Arrows resize by
  `theme.resizeStep`, Shift+arrow by `theme.resizeLargeStep`; keys with Alt, Ctrl or Meta are left to
  the browser.
- `dialog-resize.ts` clamps a drag or a key press between `theme.minSize` and the overlay without its
  padding; the available space wins when it is smaller than the minimum.
- The resize handle box is a fraction of `--dcf-control-height` (`*2/3`, 24px at 36px), per the
  library sizing tokens.

## Gotchas

- `ngx-decaf-select` and `ngx-decaf-multi-select` default-prevent the Escape that closes their open
  panel, so the dialog stays open and the next Escape closes it. Any other projected control that
  uses Escape must call `preventDefault` too, or the dialog closes with it.
- Projected content is created with the caller's view, even while the dialog is closed, and keeps its
  state across a close and reopen. Wrap it in `@if (open)` to start fresh each time.
- Declare stacked dialogs as siblings. One nested in another's body loses its overlay when the outer
  one closes, but stays open on the stack.
- The dialog is centred, so while resizing the handle moves half the pointer distance.
- A resize sets both axes: on a dialog shorter than `theme.minSize`, the first key press or drag also
  raises its height to the minimum.
- A `div` in `[dcfDialogFooter]` with a class of its own must arrange its own buttons; leave it with
  no class so the footer row aligns them to the end.

## Testids and translation keys

Testids: `dialog-dialog`, `dialog-header`, `dialog-description`, `dialog-controls`,
`dialog-fullscreen`, `dialog-close`, `dialog-body`, `dialog-footer`, `dialog-resize-handle`.
Keys in `src/lib/i18n/data/{en,pt}.json`: `component.dialog.close`, `component.dialog.expand`,
`component.dialog.collapse`, `component.dialog.resize`.

## Spec

Contract spec: [`dialog.component.spec.ts`](./dialog.component.spec.ts), ported from the
`harness-modal` contract spec, plus the pure-helper specs
[`dialog-layer-stack.spec.ts`](./dialog-layer-stack.spec.ts) and
[`dialog-resize.spec.ts`](./dialog-resize.spec.ts). Run them with
`npm run test:fast -- --include='lib/components/dialog/**/*.spec.ts'`. Stories live in
[`dialog.stories.ts`](./dialog.stories.ts).
