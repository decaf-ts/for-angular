# DcfBarcodeComponent (`ngx-decaf-barcode`)

Accessible Angular barcode renderer in the `@decaf-ts/for-angular/barcode` secondary entry point.
The framework-agnostic rendering helpers remain available for other hosts.

## Consumer API

```html
<ngx-decaf-barcode
  [value]="payload"
  [type]="BarcodeTypes.datamatrix"
  [options]="{ scale: 4 }"
  label="component.barcode.label"
  (renderErrorEvent)="handleRenderError($event)"
/>
```

- `value` is the payload string; empty and whitespace-only values show the translated empty state.
- `type` accepts a `BarcodeType` and defaults to `datamatrix`.
- `options` accepts renderer option overrides; the renderer's option allowlists and ranges apply.
- The rendered SVG always has a white background and at least one unit of padding on each side;
  `backgroundcolor` and zero or negative padding overrides cannot remove either guarantee.
- `label` is a translation key for the rendered image's accessible name. It defaults to
  `component.barcode.label`.
- `className`, `uid`, `locale`, `refreshing` and `enableDarkMode` implement `IDecafComponent`.
- `renderErrorEvent` emits the error message string for failed renders.
- `value`, `type` and `options` are writable `model()` signals (backward compatible with the
  template bindings above), so an event handler holding the instance can drive them on model
  routes. `handlers` and `events` are the engine-written handler registries; a component outside
  `DcfBaseDirective` needs them for `render` hooks to fire (handler-driven state, see
  `workdocs/ai/skills/decaf-angular-renderer/references/handler-driven-state.md`).

Import `DcfBarcodeComponent`, `BarcodeTypes` and `BarcodeType` from
`@decaf-ts/for-angular/barcode`.

## Integration notes

- Non-empty values are passed to the encoder unchanged; trimming is used only to detect empty input.
- `options` is optional. When omitted, the renderer applies `DEFAULT_BARCODE_OPTIONS`.
- GS1 application identifiers and check digits remain the consumer's responsibility.
- Changing `value`, `type` or `options` replaces the rendered SVG in the same container.
- `renderErrorEvent` is for consumer handling; the component's visible error remains translated.

## Security and behavior contracts

- The component contains no HTML string binding, sanitizer bypass, or trusted HTML wrapper.
- Rendering calls `renderBarcodeSvg(value, { bcid: type, options })`; its 4096-character payload
  limit, option allowlists, ranges and SVG allowlist remain the validation boundary.
- It parses the validated markup with `DOMParser` in `text/html`, requires one SVG root and attaches
  an imported node with `replaceChildren`.
- Rendering is asynchronous; results of superseded inputs or a destroyed component are dropped.
- Every update clears the existing SVG first. Any renderer, parser, or root error clears the view,
  shows a translated `role="alert"` and emits the error message string. It never leaves stale SVG
  behind or logs the payload.
- Missing `DOMParser` fails closed.
- Empty input shows `ngx-decaf-empty-state` and does not emit a render error.
- The barcode container carries `role="img"` and a translated accessible name (the rendered SVG itself is decorative markup inside it); failures use `role="alert"`.
- The component follows the Decaf dark-palette signal when `enableDarkMode` is enabled.

## Gotchas (do not regress)

- Keep input validation in `renderBarcodeSvg`; do not add a weaker parallel option or length check.
- Do not replace DOM parsing and `document.importNode` with an HTML string sink or sanitizer bypass.
- Do not retain an old SVG after an input changes or a render fails.

## Tests and story

Contract spec: `barcode.component.spec.ts`.
Story: `src/barcode/components/barcode/barcode.stories.ts`.
Run the component and renderer contracts with
`npx ng test for-angular-app --watch=false --include='**/barcode/**/*.spec.ts'`.
