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

## Sibling files

- `graph.page.ts` / `graph.page.html` / `graph.page.scss` — the routed editor page.
- `graph-workflow-create.modal.ts` / `.html` and `graph-workflow-create-modal.stories.ts`
  — first-save workflow create modal.
- `list/` — workflow list page and item components.
- `executions/` — workflow execution list page and run item components.
