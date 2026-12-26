# `@decaf-ts/for-angular/code-editor`

Code and formula editing surface backed by the CodeMirror 6 family. CodeMirror is
loaded lazily from this entry point, so the root bundle does not include it. When
the optional CodeMirror packages cannot load, `DcfCodeEditorComponent` renders a
native textarea fallback.

## Install

```bash
npm install @decaf-ts/for-angular \
  @codemirror/state@^6.7.6 @codemirror/view@^6.43.14 \
  @codemirror/commands@^6.11.1 @codemirror/language@^6.13.1 \
  @codemirror/autocomplete@^6.20.3 @codemirror/lint@^6.9.7 \
  @codemirror/lang-javascript@^6.2.5 @codemirror/theme-one-dark@^6.1.3
```

Every CodeMirror package is an optional peer dependency of the library. Install
them only in applications that import `/code-editor`.

### Compatibility

| Package | Tested range |
| --- | --- |
| `@angular/*` | `21.2.17` – `21.2.25` |
| CodeMirror packages | versions listed above |
| `@decaf-ts/for-angular` | `1.7.x` |

### Bare-host / non-Angular install

A plain install in an empty directory can fail with npm 11 because its optional
peer resolution may float Angular to 22. For a scratch or non-Angular host use:

```bash
npm install @decaf-ts/for-angular --legacy-peer-deps
```

## Controlled-view contract

The editor never persists code and never runs it. `code` is the two-way model;
the component mirrors it, and `codeChange` emits the full document after each
editor or fallback edit. Feeding that value back through `code` skips the echo
update, so the cursor remains in place.

`mode="code"` enables JavaScript syntax diagnostics, line numbers, folding and
the lint gutter. `mode="formula"` removes code diagnostics and gutters and
renders a compact expression field. The editor surface is statically One Dark in
both app palettes; the syntax colours are the library palette steps
(`text-primary-300`, `text-error-300`, `text-gray-400`) applied through
CodeMirror's token `class`. `enableDarkMode` only gates the host
`dcf-palette-dark` class toggle and never lightens the editor.

If CodeMirror cannot load, the native textarea stays editable and emits through
the same `codeChange` model output. It uses eight rows in code mode and one
content-sized row in formula mode.

## Usage

```ts
import { Component, signal } from '@angular/core';
import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';

@Component({
  standalone: true,
  imports: [DcfCodeEditorComponent],
  template: `
    <ngx-decaf-code-editor
      [code]="source()"
      (codeChange)="source.set($event)"
      mode="code"
      placeholder="return value * 2;"
      ariaLabel="Transform expression"
    />
  `,
})
export class ExpressionEditorComponent {
  readonly source = signal('return value * 2;');
}
```

### API

| Member | Type | Purpose |
| --- | --- | --- |
| `mode` | `'code' \| 'formula'` model | Full editor or compact expression field. |
| `code` | `string` model | Document content and two-way binding. |
| `codeChange` | `string` model output | Full document after each change. |
| `placeholder` | `string` input | Placeholder when the document is empty. |
| `ariaLabel` | `string` input | Accessible name; defaults to the translated editor label. |
| `height`, `minHeight` | `string` input | CSS sizes of the editor in code mode; ignored in formula mode. |
| `className` | `string` input | Classes appended to the host theme classes. |
| `enableDarkMode` | `boolean` input | Gates the host `dcf-palette-dark` class; the surface stays One Dark. |

Selector: `<ngx-decaf-code-editor>`.

`ViewEncapsulation.None` lets the stylesheet reach CodeMirror's generated DOM;
selectors are scoped under the component's `dcf-code-editor-host` hook. The
native fallback uses its theme slot and does not depend on Ionic or a form
context.

## Accessibility and SSR

- The CodeMirror content and native textarea receive the supplied `ariaLabel`,
  or the translated `component.code_editor.aria_label` catalog entry.
- Keyboard editing, history, folding and completion use CodeMirror keymaps.
- CodeMirror loads only after the view initializes. Import-time code does not
  touch `window` or `document`.
- The content is never executed or persisted by this component.

## License

The CodeMirror packages are MIT-licensed; they are external optional peers and
are not vendored.
