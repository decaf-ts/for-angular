# DcfCodeEditorComponent (`ngx-decaf-code-editor`)

This guide covers the public contract and behavior of the code editor. The
component is standalone, registered with `@Dynamic()`, uses OnPush change
detection and implements `IDecafComponent`.

## What it is

`DcfCodeEditorComponent` edits code or compact formula expressions with
CodeMirror 6. It lazy-loads the optional CodeMirror packages after the first
render and keeps the CodeMirror view inside a single mount element. If a package
cannot load, the component shows an accessible native textarea fallback.

The editor treats content as text. It does not execute or persist the document.
The code-mode linter parses JavaScript syntax to report errors; it does not run
the supplied program.

## Consumer API

```html
<ngx-decaf-code-editor
  [code]="source()"
  (codeChange)="source.set($event)"
  mode="code"
  placeholder="return value * 2;"
  ariaLabel="Transform expression"
  [className]="'mt-4'"
  [enableDarkMode]="true"
/>
```

| Member                | Contract                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `code`                | Two-way `string` model; defaults to an empty document.                                                        |
| `codeChange`          | Model output containing the full document after each edit.                                                    |
| `mode`                | Two-way `'code'` or `'formula'` model; defaults to `'code'`.                                                  |
| `placeholder`         | Placeholder shown in the native textarea fallback.                                                            |
| `ariaLabel`           | Accessible name; an empty value uses the translated catalog label.                                            |
| `className`           | Caller classes appended to the editor host theme classes.                                                     |
| `height`              | CSS height of the editor in code mode, inline on the host; empty uses `--code-editor-height`, then `160px`.   |
| `minHeight`           | CSS minimum height in code mode; empty uses `--code-editor-min-height`, then `160px`.                         |
| `uid`                 | Stable per-instance identifier required by `IDecafComponent`.                                                 |
| `locale`              | Locale model required by `IDecafComponent`; content remains plain text.                                       |
| `refreshing`          | Refresh model required by `IDecafComponent`.                                                                  |
| `enableDarkMode`      | Gates the host `dcf-palette-dark` class toggle only; the CodeMirror surface is always One Dark.               |
| `handlers` / `events` | Writable registries populated by the rendering engine so model-route render hooks can capture this component. |

Import the component from `@decaf-ts/for-angular/code-editor`. The entry also
exports `codeEditorTheme`, `ICodeEditorTheme` and `CodeEditorMode`.

## Behavior contracts

- Code mode adds line numbers, folding, a lint gutter and JavaScript syntax
  diagnostics. Empty and whitespace-only documents have no diagnostic.
- Formula mode omits the code gutter and diagnostics, and uses the compact host
  slot. A mode change reconfigures the existing editor view. The fallback
  textarea auto-grows only in formula mode.
- User edits update the `code` model and emit `codeChange` with the whole
  document. Parent changes replace the document only when its value differs.
- Feeding an emitted value back through the model is skipped when it already
  matches the editor document, so an echo does not dispatch and reset the cursor.
- `mode` is a model, so consumers may continue to bind it as an input and model-route handlers can switch between code and formula modes. The `handlers` and `events` models let the engine run render hooks when the editor is rendered from a model.
- CodeMirror's theme is placed in a `Compartment`. It applies One Dark
  unconditionally, in both app palettes and with `enableDarkMode` false: the
  dark editor surface on a light page is the intended look. Palette changes
  reconfigure the live view without switching it to a light theme.
- The fallback is a native textarea. It uses eight rows in code mode and one
  content-sized row in formula mode, and its input updates the same model.
- Teardown destroys the view only when it was created, so destruction before
  the async load settles is safe.

## Rendering from a model

- Pass the initial document as the `code` prop of the `@uielement`: the engine maps a
  model property to the `value` prop, which this component does not have.
- A handler subscribes to the signals themselves (`editor.code.subscribe(...)`,
  `editor.mode.subscribe(...)`). In Angular 21 a model signal emits its own changes, and the
  instance carries no `codeChange` or `modeChange` property for a handler to find.
- In code mode the mount element is 160px high by default (`hostSized` slot, resize-y kept).
  Set `height` / `minHeight` (inline style, highest precedence) or the CSS variables
  `--code-editor-height` / `--code-editor-min-height` on the host or an ancestor. Formula mode
  ignores all of them and stays content-sized. Inside a section rendered with `match`, every
  rendered child is forced to `height: 100%`, so a height set through `className` does not apply.

## Inside the graph editor

The `/diagrams` entry does not import this one. Its nodes render this component only when the
application registers it (`{ provide: GRAPH_CODE_EDITOR_COMPONENT, useValue: DcfCodeEditorComponent }`);
the host subscribes to the `code` signal, because the instance has no `codeChange` property.

## Styling and accessibility

`theme.ts` owns the `host`, `hostSized`, `hostFormula`, `fallback` and `fallbackFormula`
Tailwind slots, plus `codeEditorSyntaxTokens`: the three One Dark syntax families
(`violet`, `coral`, `stone`) recoloured to the palette classes `text-primary-300`,
`text-error-300` and `text-gray-400` and applied through the CodeMirror `TagStyle.class`
field. The `elementClass` getter joins active host slots with the caller's `className`.
The stylesheet reaches CodeMirror's generated elements under the stable
`dcf-code-editor-host` hook because the component uses `ViewEncapsulation.None`. The
`.cm-editor` text reads `var(--text-sm)` (14px desktop / 16px touch) and the formula
editor's minimum height is `calc(var(--dcf-control-height) - 0.5rem)` (28px / 36px), aligned
between `codeEditorTheme.hostFormula` and the stylesheet; the code-mode 160px defaults stay.
Focus uses the shared text-field pattern with one indicator: the host wrapper draws
`focus-within:border-primary-500`, `focus-within:ring-3`, `focus-within:ring-primary-500/20` and
`dark:focus-within:border-primary-300` instead of an inner CodeMirror outline (the stylesheet
replaces CodeMirror's base dotted outline on `.cm-editor.cm-focused` with a transparent outline
kept visible in forced-colors mode), and the fallback
textarea draws `focus:outline-hidden`, `focus:ring-3`, `focus:border-primary-500`,
`focus:ring-primary-500/20` and `dark:focus:border-primary-300`.

Both the CodeMirror content element and fallback textarea receive `ariaLabel`
when supplied. Otherwise they use `component.code_editor.aria_label`, defined
in the English and Portuguese catalogs. The CodeMirror name updates when the
active language changes. No Ionic textarea, form context or static accessible
name is required.

## Gotchas (do not regress)

1. Keep every CodeMirror package behind the dynamic imports in `loadCodeMirror`;
   a static package import would pull it into the root bundle.
2. Preserve `code` as a model so `[(code)]` and the existing `(codeChange)`
   consumer binding continue to work.
3. Skip model synchronization when its value already matches the editor
   document; dispatching an echo resets the user's cursor.
4. Keep line numbers, folding and lint extensions in code mode only.
5. Keep the palette extension compartment so scheme changes do not recreate the
   editor view, and keep One Dark unconditional there: `enableDarkMode` toggles
   only the host `dcf-palette-dark` class.
6. Keep the fallback native and named, with mode-based rows, formula-only
   content sizing and the same model output as CodeMirror.
7. Keep the syntax palette in `codeEditorSyntaxTokens` and key the map by the
   package's exported `color.violet`/`color.coral`/`color.stone`; no hex value
   belongs in this component's sources.
8. Keep the documented omissions: `height`/`minHeight` apply to code mode only.

## Testing

```bash
npm run test:fast -- --include='**/code-editor.component.spec.ts' --include='**/code-editor.stories.spec.ts'
```

The adjacent `code-editor.component.spec.ts` covers signal members, mount and
seed behavior, mode extensions, document synchronization and echo suppression,
syntax diagnostics, fallback behavior, teardown, accessible names, palette
reconfiguration, the rendered syntax-token palette classes and all theme slots
through the rendered DOM. The story contract lives in
`src/code-editor/components/code-editor/code-editor.stories.spec.ts`; the stories themselves are
in `src/code-editor/components/code-editor/code-editor.stories.ts` and keep the four upstream
examples.
