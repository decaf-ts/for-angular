# HarnessWorkspacePickerComponent (`ngx-decaf-harness-workspace-picker`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Workspace picker of the harness project screens (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It replaces the free-text workspace input with a
searchable, validated `<select>` backed by the registered workspace list: an empty "no
workspace" option, one option per registered workspace rendered as `title — path`, and an
explicit invalid option plus status hint when the stored id is not registered. It is a
`ControlValueAccessor`, so a parent `ReactiveFormsModule` form binds it with
`formControlName`. Styling comes from `harnessWorkspacePickerTheme` (`theme.ts`); the
component implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the
media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-workspace-picker
  [workspaces]="workspaces()"        <!-- WorkspaceView[]; default [] -->
  controlId="settings-workspace"      <!-- id of the select and the search id prefix; default 'workspace-picker' -->
  testIdPrefix="settings-workspace-picker" <!-- data-testid prefix; default 'workspace-picker' -->
  formControlName="workspaceId"       <!-- ControlValueAccessor binding -->
  [className]="extra"                 <!-- appended to the root slot -->
  [enableDarkMode]="true"             <!-- follows NgxMediaService.isDarkModeSignal() when true -->
></ngx-decaf-harness-workspace-picker>
```

| Member | Default | Contract |
| --- | --- | --- |
| `workspaces` | `[]` | Input; registered workspaces to pick from. |
| `controlId` | `'workspace-picker'` | Input; `<select>` id and the `<controlId>-search` / `<controlId>-invalid` prefixes. |
| `testIdPrefix` | `'workspace-picker'` | Input; prefix of every `data-testid` hook. |
| `value` | `null` | Signal; current stored workspace id. |
| `disabled` | `false` | Signal; set by `setDisabledState`; disables both controls. |
| `search` | `''` | Signal; current search term. |
| `options` | Computed | Filtered option list (current selection kept, unknown id synthesized). |
| `isUnknown` | Computed | Whether the stored id is not registered. |
| `onTouchedFn` | no-op | Touched callback registered by the form. |
| `uid` | Generated | Unique `IDecafComponent` instance identifier. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

No outputs. The picker renders its own native `input` and `select`; no library form
primitive replaces them.

## ControlValueAccessor behaviour

- `writeValue(value)` sets the signal; it never emits `onChange`.
- `registerOnChange(fn)` / `registerOnTouched(fn)` store the form callbacks.
- `onSelect(event)` emits the raw selected string through `onChange` and marks the control
  touched through `onTouchedFn`.
- The blank option emits `''` and sets the signal to `null` (an unassign).
- `setDisabledState(disabled)` disables the search input and the select.
- `onSearch(event)` updates the search term only; it never emits a form value.

## Search and unknown-id rules

- The search is case-insensitive over `title`, `path` and `workspaceId`.
- The current selection stays visible even when it does not match the term.
- A stored id that is not registered keeps an explicit option with that id and renders the
  `unknown` hint with `aria-invalid` and `aria-describedby`; the value is never dropped.
- With an empty registry and no stored id, the `noneRegistered` hint explains the state.

## i18n keys

Rendered through `DcfTranslatePipe`; no key is added or renamed by consumers:

| Key | Use |
| --- | --- |
| `harness.projects.workspace.search` | Search input placeholder and `sr-only` label. |
| `harness.projects.workspace.none` | Empty "no workspace" option. |
| `harness.projects.workspace.unknown` | Invalid stored id hint (`{id}` interpolation). |
| `harness.projects.workspace.noneRegistered` | Empty registry hint. |
| `harness.projects.field.workspace` | `aria-label` of the select. |

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `testIdPrefix()` | Root element. |
| `testIdPrefix() + '-search'` | Search input. |
| `testIdPrefix() + '-select'` | Workspace select. |
| `testIdPrefix() + '-invalid'` | Unknown-id hint, `role="status"`. |

The `noneRegistered` hint also carries `role="status"` but no testid.

## Gotchas

- **Do not drop the unknown id.** Removing the explicit invalid option would silently clear a
  stored assignment the user never touched.
- **Do not emit on `writeValue`.** Echoing the form value back through `onChange` marks the
  control dirty and loops the parent form.
- **Keep every data-testid and aria hook.** The project-settings and projects-page consumers
  query `settings-workspace-picker-search`, and the story/spec rely on the prefixes.
- **The dark palette comes from the media service, not from CSS alone.** The
  `IDecafComponent` effect toggles `dcf-palette-dark` on the host; without it the `dark:`
  utilities never match.
- **No off-palette hex and no `color-mix` literal.** Colours come from the Tailwind palette
  utilities in `theme.ts`, each with its `dark:` counterpart.

## Spec

```bash
npm run test:fast -- --include='**/harness-workspace-picker*.spec.ts'
```

`harness-workspace-picker.component.spec.ts` proves the option projection, the search
filter, the unknown-id and empty-registry hints, the CVA pair, the disabled state, the
parent `controlId`/`testIdPrefix`, every theme slot through the DOM, the `IDecafComponent`
surface, the dark palette reaction and WCAG A/AA.
