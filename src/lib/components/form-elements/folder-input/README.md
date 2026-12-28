# DcfFolderInputComponent (`ngx-decaf-folder-input`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

A folder path form field extending `DcfFormFieldDirective`. It is a plain input: value in, value out,
alone, in a reactive form (`formControl` or `formGroup` + `name`) or in a model rendered through the
renderer. It knows nothing about any server or workspace: a folder tree comes from the
`listFolders` handler, folder creation from `createFolder`, and the folder chooser from `pickFolder`
(or the browser folder chooser when no handler is registered).

The field is `[ folder strip | text ... chevron ]` built on a kit `ngx-decaf-input` (height,
padding, text size, border, focus, disabled and error come from the input field theme). When a
chooser exists, the folder strip sits at the START of the field as the kit clear button does
(same position, width formula, divider on its right side, rounded left corners, colours, hover
and focus), and the text starts after the divider; `[data-folder-pick]` comes first in DOM and
keyboard order. The tree chevron sits alone at the END of the field, vertically centred, as the
select chevron does. The field reserves start/end padding for the buttons that show. The tree
panel opens in the flow of the page under the field, styled after the select and dropdown panels:
clickable path on top, an up row, one row per folder (the name chooses the folder and closes; the
chevron enters it), and a footer with "Use this folder" and "New folder" at the right (same kit button size,
one line) or the inline new folder row (the new folder name is a small kit `ngx-decaf-input`).
It ships loading, empty, error and truncated states.

## Consumer API

```html
<ngx-decaf-folder-input
  name="folder"
  [label]="'Workspace folder'"
  placeholder="Choose or type a path"
  [(value)]="folder"
  [(formControl)]="folderControl"       <!-- or [formGroup]="form" -->
  [browse]="true"                        <!-- false: plain typed field, no buttons, no panel -->
  [startPath]="'/home/ana'"              <!-- folder the tree opens at -->
  [rootPath]="'/home/ana'"               <!-- screen bound: the tree cannot go above it -->
  [newFolder]="true"                     <!-- offer "New folder" when createFolder exists -->
  [handlers]="handlers"                  <!-- listFolders, createFolder, pickFolder -->
  [hint]="'Use a project folder'"
  (changeEvent)="onChange($event)"
  (folderChosenEvent)="onChosen($event)"
/>
```

Inherited field bindings: `value`, `label`, `placeholder`, `hint`/`helperText`, `required`,
`disabled`, `readonly`, `error`, `success`, `formControl`, `formGroup`, `name`, `path`, `className`
(forwarded to the kit input), `theme` (partial override of `folderInputTheme`). Outputs:
`inputEvent` on typing, `changeEvent` on commit and on any chosen folder, `blurEvent`/`focusEvent`,
and `folderChosenEvent` carrying `IFolderInputFolder` (`{ name, path?, handle? }`).

### Handlers (`handlers` registry, also `@uihandlers` / route `handlers`)

| Key (constant) | Gets | Answers |
| --- | --- | --- |
| `listFolders` (`FOLDER_INPUT_LIST_FOLDERS_HANDLER`) | path, or nothing | `{ path, folders: [{ name, path, badge?, icon? }], parent?, truncated? }` |
| `createFolder` (`FOLDER_INPUT_CREATE_FOLDER_HANDLER`) | parent path, name | the created folder (`IFolderInputEntry`) |
| `pickFolder` (`FOLDER_INPUT_PICK_FOLDER_HANDLER`) | present value | a path, `{ name, path?, handle? }`, or `null` when cancelled |

- **No `listFolders` → no chevron.** **No `createFolder` → no "New folder".** Both have NO default:
  they need a server. `newFolder: false` hides the row even with the handler.
- **`pickFolder` has a default**: `pickFolderFromBrowser` (exported) calls
  `window.showDirectoryPicker()` and answers `{ name, handle }` — a page never receives the full
  path, so the field value becomes the folder **name** and the handle travels on
  `folderChosenEvent`. Where the browser has no chooser and no handler was registered, the
  open-folder button is not drawn. Register a `pickFolder` handler to replace the default.
- A failing handler shows its message under the field (`role="alert"`, wired in
  `aria-describedby`), keeps what was typed and leaves the buttons working. A cancelled chooser
  (answer `null`, or an `AbortError`) is not an error. Late answers (tree closed, another folder
  opened, component destroyed) are dropped; a chooser answer survives closing the tree and is
  dropped only after destroy.

### Inputs

- `browse` (default `true`): `false` turns both buttons off and never opens the panel.
- `startPath`: folder the tree opens at; without it the typed value, then what the handler decides
  (called with no argument).
- `rootPath`: the path steps start there and the up row stops there; a declared parent above it is
  clamped to it, and a listing started outside it has no up row. **It is not a protection — the
  server enforces access.**
- `newFolder` (default `true`) and `theme`.

### Paths

Linux, Windows and UNC paths are handled by `paths.ts` (exported: `folderRoot`, `folderSeparator`,
`normalizeFolderPath`, `isRootFolder`, `childFolder`, `parentFolder`, `folderName`, `folderSteps`,
`isInsideFolder`). Child and parent paths use the separator of their kind (`/` or `\`).

## Behavior contracts

- **Required announcement**: `required` is forwarded to the main inner `ngx-decaf-input` (`data-folder-text`) as `[required]` and `[clearInput]="true"`; the inner input renders `aria-required="true"` without a native `required` attribute.
- Typing writes the value model and the bound control (`dirty`), emits `inputEvent`; committing
  emits `changeEvent`. Choosing a folder writes the value, marks the control dirty, emits
  `changeEvent` and `folderChosenEvent`, and announces "Folder chosen: {name}" in the polite live
  region. Creating announces "Folder created: {name}" and reloads the listed folder.
- The chevron carries `aria-expanded` and `aria-controls`; the panel is a labelled `region` in the
  flow of the page (`role="list"` rows). Keyboard: ArrowUp/ArrowDown move between rows (wrap),
  Home/End jump, Enter chooses, ArrowRight enters, ArrowLeft goes up, Escape closes and returns
  focus to the chevron. Arrows inside a text input are left to it.
- The read-only branch (`readonly` input, READ or DELETE operation) renders the static path.
- The focus moves into the panel when a listing resolves (first row, else "Use this folder"),
  onto Retry after a failure, and back to the field after choosing.

## Gotchas (do not regress)

- Never bind plain `[hidden]` on this host; use `[attr.hidden]="cond ? '' : null"`.
- `listFolders` and `createFolder` have no default; only `pickFolder` falls back to the browser.
- Without a `listFolders` handler the panel cannot open, even with `browse` true.
- The default browser chooser gives no path: the value is the folder name and the handle lives on
  `folderChosenEvent`; do not expect a path string from it.
- `rootPath` is a screen bound only; never treat it as an access control.
- The handler messages are shown verbatim (not translated); only the fallback text uses i18n.
- Never replace the field with a native `<input>` or `ngx-decaf-input` with field look classes: the
  kit input owns border, focus, disabled and error; `className` is the only styling hook. Without a
  `label` a translated `sr-only` label names the field.
- The folder strip copies the kit clear button (`pickHost`/`pickButton`/`controlPick` against
  `input-field/theme.ts` `clearButton`/`controlClearable`): keep its position, width formula,
  divider and left radius in sync; it is a `ngx-decaf-button` `[unstyled]`, never a native button.

## Tests

`folder-input.component.spec.ts` and `paths.spec.ts` (1 command):
`npm run test:fast -- --include='lib/components/form-elements/folder-input/**/*.spec.ts'`.
The UI skill guide (`skills/decaf-angular-ui/components/folder-input.md`) holds the consumer
accessibility checklist.
