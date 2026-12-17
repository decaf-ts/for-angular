# AtFileSettingsComponent (`ngx-decaf-at-file-settings`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

Standalone settings panel for workspace file mentions. It reads the resolved files settings,
edits the `enabled` and `ignorePastedMentions` toggles plus the file-filter rules of the global or
the selected workspace scope, and sends one `{ field, value }` update per action. Rules are
validated before they are saved. Every visual class comes from [`theme.ts`](./theme.ts)
(`atFileSettingsTheme`) and the host palette follows `NgxMediaService` (`dcf-palette-dark`).

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/files`; standalone import works too.

```ts
import { AtFileSettingsComponent } from '@decaf-ts/for-angular/files';
```

```html
<ngx-decaf-at-file-settings
  [workspace]="workspaceRoot" <!-- workspace root whose scoped rules can be edited; default '' -->
/>
```

Contract members (`IDecafComponent`): `className` (caller classes joined to the root slot), `uid`
(`dcf-at-file-settings-<random>`), `locale`, `refreshing`, `enableDarkMode` (default `true`) and
`elementClass`. Registration through the decaf dynamic registry comes from `@Dynamic()`.

Data flow goes through `AtFileService` (also from `@decaf-ts/for-angular/files`):

- `getSettings()` on `ngOnInit` — `GET /files/settings`.
- `updateSettings({ field, value })` on every toggle, rule add/remove, defaults restore and
  workspace clear — `PUT /files/settings`; the response replaces the local settings.

## Behavior contracts

- **Load**: the first `getSettings` response fills the panel; a request failure surfaces its
  message in the error line.
- **Toggles**: both checkboxes send one `PUT` each and adopt the server response.
- **Scope switching**: the `Global` and `Workspace` tabs switch the edited rule list; the
  `Workspace` tab is disabled while `workspace` is empty.
- **Rule validation**: an exact rule may not contain a path separator, a regex must compile, and a
  duplicate of an existing rule is rejected; each rejection writes the translated `error` and
  keeps the typed pattern. A valid rule is appended and the input resets.
- **Defaults and workspace clear**: `Restore defaults` appends the built-in filters to the global
  scope; `Clear this workspace` empties only the current workspace entry, preserving the others.
- **Save failure**: a failing `PUT` clears `saving` and renders the error line.

## DOM and selector contract

- Root: the `at-file-settings` hook on the `<section>`; the scope bar is a `role="tablist"` with
  translated `at.file.settings.scope`, each tab is `role="tab"` with `aria-selected`.
- Controls keep their translated `aria-label`s (`at.file.settings.ruleType`,
  `at.file.settings.ignoreFiles`, `at.file.settings.remove` with `{name}` replaced).
- The error line is `role="alert"`; the in-flight status is `role="status"`.
- Hook classes kept for existing selectors: `at-file-settings`, `at-file-settings__title`,
  `__subtitle`, `__toggle`, `__hint`, `__scope`, `__tab`, `__tab--active`, `__rules`, `__rule`,
  `__kind`, `__pattern`, `__case`, `__remove`, `__empty`, `__add`, `__select`, `__input`,
  `__caseToggle`, `__addButton`, `__actions`, `__link`, `__error`. They ride inside the theme
  slots; new code selects by roles or classes.

## Gotchas

- One `[class]` binding per element: the active scope tab is a ternary between `theme.tab` and
  `theme.tabActive`; never add `[class.x]` beside `[class]`.
- The panel persists nothing locally: every action is one `PUT` and the server response is the new
  truth. Do not keep a local copy of the rules.
- A workspace-scoped save preserves the other workspaces' entries; never replace the whole
  `workspaceIgnoreFiles` list with the edited one.
- Do not add `ChangeDetectionStrategy.OnPush` or host class metadata: the contract keeps the
  component config as shipped and binds classes in the template.
- Dark mode has two layers: the host class from the media effect (`dcf-palette-dark`) and the
  `dark:` utilities inside every slot.

## Testing

```bash
npm run test:fast -- --include='**/at-file-settings.component.spec.ts'
```

The spec drives the HTTP layer with `provideHttpClientTesting`, proves the fourteen behaviour
contracts, every theme slot through the rendered DOM (`expectSlotRendered`), the
`IDecafComponent` surface and the dark on/off reaction.
