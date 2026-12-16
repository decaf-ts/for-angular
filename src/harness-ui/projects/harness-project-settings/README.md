# HarnessProjectSettings (`ngx-decaf-harness-project-settings`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Settings section for one selected project of the harness project screens (`src/harness-ui`,
entry `@decaf-ts/for-angular/harness-ui`). It shows a read-only summary (workspace, branch,
visibility, description) and reveals a single collapsible edit panel for the mutable
settings: description, default git branch, linked workspace and visibility. It hosts the
scoped credentials and scoped integrations panels of the selected project. Styling comes
from `harnessProjectSettingsTheme` (`theme.ts`); the component implements
`IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the media service's dark
palette.

## Consumer API

```html
<ngx-decaf-harness-project-settings
  [className]="extra"         <!-- appended to the root slot -->
  [enableDarkMode]="true"     <!-- follows NgxMediaService.isDarkModeSignal() when true -->
></ngx-decaf-harness-project-settings>
```

| Member | Default | Contract |
| --- | --- | --- |
| `projects` | `[]` | Signal; loaded project list. |
| `workspaces` | `[]` | Signal; registered workspace catalog backing the picker. |
| `loading` | `false` | Signal; the project list is loading. |
| `error` | `null` | Signal; load/save failure message. |
| `saving` | `false` | Signal; a save is in flight (blocks a second submit). |
| `saved` | `false` | Signal; the last save succeeded. |
| `editing` | `false` | Signal; the edit panel is open. |
| `selectedId` | `null` | Signal; selected project id. |
| `pendingWorkspaceChange` | `null` | Signal; `{ from, to }` awaiting inline confirmation. |
| `selectedProject` | Computed | The selected `ProjectView`, or `null`. |
| `form` | non-nullable group | `description`, `defaultBranch`, `workspaceId`, `visibility`. |
| `loadWorkspaces()` / `load()` | - | Load the workspace catalog and the project list. |
| `selectProject(id)` | - | Select a project, resetting the form and the saved flag. |
| `toggleEdit(trigger?)` / `cancel()` | - | Open/close the panel; cancel resets and restores focus. |
| `save()` / `confirmWorkspaceChange()` / `cancelWorkspaceChange()` | - | Persistence and the confirmation state machine. |
| `uid` | Generated | `dcf-harness-project-settings-<value>` instance id. |
| `locale` / `refreshing` | `''` / `false` | Shared `IDecafComponent` models. |
| `className` / `elementClass` | `''` / computed | Caller classes appended to the root theme slot. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

No inputs, no outputs beyond the `IDecafComponent` models.

## API flow

`load()` reads `HarnessUiApi.projects()` and selects the first project; `loadWorkspaces()`
reads `HarnessUiApi.workspaces()` and a failure leaves the picker showing the stored value
as unknown. A save first sends the scalar fields through `updateProject(id, body)` (never
`workspaceId`), then reconciles the workspace through `assignProjectWorkspace(id, target,
reassign)` or `clearProjectWorkspace(id)`, and finally updates the local project row in
place.

## Workspace confirmation rule

- A first assignment (project had no workspace) is applied directly.
- Moving between existing workspaces, or unassigning, records
  `pendingWorkspaceChange` and freezes the picker; the inline `role="alert"` card names
  the transition.
- Confirm applies the FROZEN target named by the card, even if the (disabled) picker was
  changed programmatically while pending. Cancel restores the stored workspace and
  unlocks the picker.

## i18n keys

`harness.projects.settingsTitle|loading|empty`,
`harness.projects.field.{project,workspace,branch,visibility,description}`,
`harness.projects.card.{noWorkspace,noBranch,noDescription}`,
`harness.projects.visibility.{private,team,public}`,
`harness.projects.workspace.{confirm,reassignConfirm,unassignConfirm}` and
`harness.common.{cancel,edit,save,saved}`. No key is added or renamed here.

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `project-settings` | Root section with `aria-busy`. |
| `settings-project-select` | Project `<select>` (`#dcf-settings-project`). |
| `settings-edit` | Edit/cancel trigger with `aria-expanded`/`aria-controls`. |
| `settings-edit-panel` | Edit `<form>` (also `[hidden]` while collapsed). |
| `settings-error` / `settings-empty` | Error and empty states. |
| `settings-saved` | Saved status line. |
| `settings-facts` | Facts `<dl>`. |
| `settings-fact-<key>` | One fact row (`workspace`, `branch`, `visibility`, `description`). |
| `settings-workspace-confirm` | Inline confirmation card. |
| `settings-workspace-confirm-button` / `-cancel` | Confirmation actions. |
| `settings-save` | Submit button. |

Project-authored ids carry the `dcf-` prefix: `dcf-settings-project`,
`dcf-settings-edit-panel`, `dcf-settings-description`, `dcf-settings-branch`,
`dcf-settings-visibility`; every `for`/`aria-controls` reference matches.

## Hosted child components

`ngx-decaf-harness-workspace-picker` (`formControlName="workspaceId"`, `controlId`
`settings-workspace`, `testIdPrefix` `settings-workspace-picker`),
`ngx-decaf-harness-scoped-credentials` and `ngx-decaf-harness-scoped-integrations`
(`scopeKind="project"`, `scopeId`, `workspaceId`). The bindings are part of this
component's contract.

## Gotchas

- **The confirmed target wins over the frozen picker.** Never read the live form value
  when `confirmed` is true; the dialog named the target.
- **The form stays in the DOM while collapsed.** `[hidden]` is restored through the
  `form` slot's `[&[hidden]]:hidden` utility; removing it makes the UA rule lose to the
  grid display and the collapsed form reappears.
- **`buttonGhost` is a full replacement, not an addition.** It carries the base classes
  plus the transparent skin so the primary fill never competes with the reset.
- **The dark palette comes from the media service, not from CSS alone.** The
  `IDecafComponent` effect toggles `dcf-palette-dark` on the host.
- **The 480 px collapse is a utility** (`max-[480px]:grid-cols-1` on the `form` slot);
  do not reintroduce a media query in the `.scss`.
- **No off-palette hex and no `color-mix` literal.** Colours come from the Tailwind
  palette utilities in `theme.ts`, each with its `dark:` counterpart.

## Spec

```bash
npm run test:fast -- --include='**/projects/harness-project-settings/harness-project-settings.component.spec.ts'
```

`harness-project-settings.component.spec.ts` proves the load/empty/error states, the
summary and its refresh, the edit panel (prefill, reset, focus restore), the save pipeline
and saved status, the workspace confirmation state machine, the disabled states, every
theme slot through the DOM, the `IDecafComponent` surface, the dark palette reaction and
both axe renders.
