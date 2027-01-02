# Graph page (`src/app/pages/graph`)

LLM-facing guide for the graph editor page folder. The page itself
(`graph.page.ts`, `graph.page.html`) hosts the canvas, the floating toolbar and the
modal components in this folder. Components below are app-owned (`src/app`), so i18n
keys live in the app catalogs `src/assets/i18n/en.json` and `pt.json`, never in
`src/lib/i18n/data`.

## `GraphBreadcrumbsComponent` (`app-graph-breadcrumbs`)

### What it is

Graph workflow breadcrumb trail (design spec §13 "Workflow navigation breadcrumbs"):
it ends in the current workflow and lets the user rename that workflow in place.
The rename affordance only ever applies to the trailing (current) step. Built on the
kit standard: Tailwind class map in `theme.ts`, `ngx-decaf-button`, `ngx-decaf-icon`
and `ngx-decaf-input`; no component stylesheet.

### Consumer API

```html
<app-graph-breadcrumbs
  [steps]="breadcrumbSteps()"
  [workflowName]="workflowName()"
  [renamable]="renamable()"
  (renameEvent)="onRenameWorkflow($event)"
/>
```

Inputs: `steps` (`GraphBreadcrumbStep[]`, default `[]`), `workflowName` (string, default
`''`), `renamable` (boolean, default `true`).
Output: `renameEvent` (`string`) — the trimmed new name when the user commits a rename.
A step is `{ id: string; labelKey: string; route?: string }`; a step with `route`
renders a `routerLink` anchor, one without renders plain text.

Public members kept for hosts and stories: `editing`, `draftName`, `startRename()`,
`commitRename()`, `cancelRename()`, `handleRenameInput(value)`.

### Behavior contracts

- The trailing step shows `workflowName()`, falling back to the translated
  `graph.breadcrumbs.untitled` label when empty.
- `renamable()` false never renders the rename trigger; `startRename()` is a no-op.
- Committing trims the draft, closes the editor and emits `renameEvent` only when the
  trimmed name is non-empty and differs from the current `workflowName()`. Enter commits,
  Escape cancels.
- Clicking outside the trailing step cancels the editor (`document:click` host listener);
  clicks inside the step (trigger, input, confirm/cancel buttons) never cancel it.
- The rename input receives focus after the editor renders.
- `steps` labels and the untitled fallback are resolved through the `translate` pipe;
  `graph.breadcrumbs.*` keys live in both app catalogs.
- The leading chevron separators are decorative (`ngx-decaf-icon` default `aria-hidden`);
  each action button carries a translated `ariaLabel`; the rename input is labelled by a
  visually hidden `<label>` wired through the component-unique `renameInputId`.

### Styling

- Class strings live in `theme.ts` (`appGraphBreadcrumbsTheme`): `root`, `list`, `item`,
  `link`, `step`, `separator`, `separatorSize`, `current`, `renameGroup`, `renameInput`,
  `actionIconSize`.
- Light and dark are Tailwind utilities with `dark:` counterparts (driven by
  `html.dcf-palette-dark`); no component SCSS.
- Sizes derive from `--dcf-control-height`: separators and action glyphs are
  `calc(var(--dcf-control-height)*7/18)` and `calc(var(--dcf-control-height)*5/9)`; the round
  action buttons are `ngx-decaf-button shape="round"`.

### Gotchas (do not regress)

- `src/theme/entry-tokens.spec.ts` still asserts the removed
  `.graph-breadcrumbs__rename-input` SCSS rule and `graph-breadcrumbs.component.spec.ts`
  still mocks the removed `IonInput` `renameInputRef` setter — both belong to the pending
  spec round.
- `#renameInput` is read with `{ read: ElementRef }`; without `read` Angular returns the
  component instance and `.nativeElement.querySelector('input')` breaks.

### Spec and story

`graph-breadcrumbs.component.spec.ts` and `graph-breadcrumbs.stories.ts` beside this
README. Stories: `editable`, `readOnly`, `untitled`, `renameEditing`, `DarkMode`.

## `GraphPage` (`app-graph`)

### What it is

The routed graph editor page (`graph.page.ts` / `.html`). It hosts the canvas
renderer, the top row with the workflow breadcrumbs and the Save split control, the
floating toolbar and the first-save create modal. Built on the kit standard:
`ngx-decaf-alert` for the backend warning, Tailwind class map in `theme.ts`
(`appGraphPageTheme`) for the shell layout and no component stylesheet
(`graph.page.scss` was removed).

### Layout contracts

- The page host is `block h-full`; the root column (`theme.root`) is
  `flex h-full min-h-0 flex-col` so the top row sits on top and the renderer
  (`theme.renderer`: `flex-1 min-h-0`) fills the rest without scrolling.
- The top row (`theme.topRow`, `flex flex-wrap items-center gap-2`) holds the
  workflow breadcrumb trail (`app-graph-breadcrumbs`) on the left and the Save split
  control on the far right (`theme.menuWrap`, `ml-auto`). The row wraps its units at
  narrow widths instead of overlapping. In the `demo` operation the breadcrumbs are
  hidden and the row only shows the Save control.
- Below 1100px (`max-[1100px]`) the root falls back to block flow and auto height,
  matching the renderer's own responsive dock (canvas over the inspector sheet).
- The backend warning renders as a non-closable `ngx-decaf-alert` (`warning`,
  `translatable=false`); its English text is still hardcoded (no i18n key exists
  in the app catalogs).

### Save control contract

- The Save split control moved here from `ngx-decaf-graph-toolbar`: a default kit
  `ngx-decaf-button size="small"` for Save (`Save` / `Saving…` with a
  `ngx-decaf-spinner size="small"`) beside a default kit round Save options chevron
  (`shape="round" fill="clear" color="light"`, `aria-haspopup="menu"`,
  `aria-expanded`), laid out as plain buttons (`theme.actions`, no custom pill wrapper
  or button theme override).
- The menu holds **Save now** (`role="menuitem"`) and the **Auto-save** switch
  (`role="menuitemcheckbox"`, `aria-checked`, `ngx-decaf-checkbox [switcher]="true"`
  bound one-way with `(changeEvent)` — never `[(checked)]`); the panel and rows mirror
  the kit dropdown skin (`rounded-xl border shadow-lg`, `px-4 py-2 text-sm`).
- Save is disabled while `GraphSaveService.saving` is true, while the graph is invalid
  (`graphValidity.isInvalid`) or when `GraphEngineCapabilityService.canUpdateWorkflow`
  is false; `saveTitle()` explains why. Auto-save is wired through
  `GraphAutoSaveService.setEnabled`.
- Clicking outside the Save control (`#saveControl` wrapper) closes the menu
  (`document:click` host listener); Save and Save now close it before calling
  `onSaveWorkflow()`.
- The page theme (`appGraphPageTheme`) carries the Save layout slots (`menuWrap`,
  `actions`, `button`, `menu`, `menuItem`, `menuRow`, `iconSize`); button sizing and
  surface come from the kit defaults (`--dcf-control-height`).

## `GraphWorkflowCreateModalComponent` (`app-graph-workflow-create-modal`)

### What it is

First-save create modal (design spec §13). It renders `GraphWorkflowFormModel`
through the kit `ngx-decaf-modal` (`[model]`, `[globals]`, `[title]`), replacing
the former Ionic modal markup. The host classes `graph-workflow-create-modal` and
`gx-editor` stay on the modal overlay (`appGraphWorkflowCreateModalTheme`).

### Behavior contracts

- A confirmed form submit dismisses the modal with the form payload, which the
  component re-emits as `submittedEvent` (`GraphWorkflowCreateResult`); the close
  button, backdrop, Escape or the form Back action (the form runs as a modal
  child) emit `cancelledEvent`.
- The form model is a local subclass of `GraphWorkflowFormModel` carrying
  `@uihandlers`: the kit modal's model renderer drops globals handlers
  (`toFieldDefinition` keeps only class handlers), so the submit handler is
  declared on the class and forwards the crud form's submit event through the
  renderer `listenEvent`. A no-op `submitInvalidEvent` handler keeps validation
  errors from bubbling into the kit modal's data-less-event cancellation.

## Sibling files

- `graph.page.ts` / `graph.page.html` / `graph.page.scss` — the routed editor page.
- `graph-workflow-create.modal.ts` / `.html` and `graph-workflow-create-modal.stories.ts`
  — first-save workflow create modal.
- `list/` — workflow list page and item components.
- `executions/` — workflow execution list page and run item components.
