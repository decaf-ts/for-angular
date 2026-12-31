# `@decaf-ts/for-angular/gantt`

`DcfGanttComponent` adapts typed host task data to `@worktile/gantt`. It exposes a controlled
timeline: date, progress, selection and edit requests are reported to the host, and task objects
are never mutated by the component.

## Install

Applications that import this optional entry point need `@worktile/gantt` 21, `date-fns` 4,
`@date-fns/tz` 1 and `html2canvas` 1.4. The latter is needed by the vendor's lazy print import.
The repository already declares these packages for its development build.

### Bare-host install note

A plain `npm install @decaf-ts/for-angular` in an empty directory (no `@angular/*` packages yet) can
fail with `ERESOLVE` because npm 11 auto-installs the optional `@angular/cdk` peer, resolves it to a
newer CDK that accepts Angular 22, and then picks `@angular/common@22` against this package's
`^21.2.0` peer. This is an npm optional-peer resolution artifact, not a manifest error. It does not
occur in an Angular 21 host that already pins `@angular/core`, `@angular/common`, and
`@angular/cdk` to 21.x. For a scratch or non-Angular host, use:

```bash
npm install @decaf-ts/for-angular --legacy-peer-deps
```

The packed-package hygiene test documents this contract; do not replace the optional peer with a
regular dependency.

## Usage

```ts
import { DcfGanttComponent, type GanttConfig } from '@decaf-ts/for-angular/gantt';

interface Task { id: string; title: string; start: string; end: string; progress: number; }
const config: GanttConfig<Task> = {
  id: (task) => task.id,
  title: (task) => task.title,
  start: (task) => task.start,
  end: (task) => task.end,
  progress: (task) => task.progress,
};
```

```html
<ngx-decaf-gantt
  [items]="tasks()"
  [config]="config"
  [(viewType)]="scale"
  (taskDateChangedEvent)="saveDates($event)"
  (taskProgressChangedEvent)="saveProgress($event)"
  (taskSelectedEvent)="selectTask($event.taskId)" />
```

The host applies accepted changes to its task collection. Until the host supplies updated
`items`, the timeline renders the original date and progress values.

## Inputs and outputs

The upstream input names and eight output names remain stable. Inputs cover task/config data,
selection, read-only/disabled/loading/error states, scale, date range, toolbar and vendor behavior,
labels, locale, caller classes and `IDecafComponent` members. `readonly` aliases `readOnly`, and
`viewType` is a two-way model. See [`gantt.component.ts`](gantt.component.ts) for the typed surface.

`autoHeight` (default `false`) sizes the canvas by its visible rows up to the fixed height, `showHelp`
(default `true`) keeps the keyboard help on screen or only for assistive technology, and `theme` overrides
single slots of `ganttTheme`.

Date and progress outputs include the previous and requested values, the trigger reason, and a
machine-readable rejection reason. `modelIssuesChangeEvent` reports malformed task data; `retryRequestedEvent`
reports activation of the error-state retry button. The three public methods are
`applyDateChange`, `setProgress` and `requestTaskEdit`.

## Scales, markers and groups

The toolbar exposes six scales: day, week, month, quarter, year and hour (the time-of-day axis).
The timeline renders 32 px rows, a primary today underline controlled by the `showTodayMarker`
input (default `true`), a thin now line with a dot, a discreet horizontal scrollbar and bars with a
duration tag (`2 d · 55%`, `1h 30m · 30%` on the hour scale). `GanttConfig.group(task)` turns the
timeline into labelled group rows with a caret and a task count; with no group declared the
timeline is unchanged. Styling is palette-only: every color comes from the shared tokens or a
`color-mix` over them, so light and dark palettes follow the application theme.

## Projected templates

- `[ngx-decaf-gantt-bar]` supplies task bar contents and its selection, date, progress, milestone,
  read-only and tooltip context.
- `[ngx-decaf-gantt-task-detail]` supplies the non-modal task detail panel. The built-in panel
  renders as a library-owned model-driven `ngx-decaf-crud-form` (start and end date pickers, a
  number progress input; one date field for a milestone) with no clear or submit buttons. A
  rejected value renders in the field's own error slot (`ngx-decaf-field-error`), and a read-only
  or disabled board shows the values as read-only text.
- `[ngx-decaf-gantt-empty]` supplies the empty-state contents.

The template context interfaces (`GanttBarTemplateContext`, `GanttGroupTemplateContext`,
`GanttTaskDetailTemplateContext`) and all public helper types are exported from this entry point.
The theme slots live in `theme.ts` (`IGanttTheme`/`ganttTheme`): `tableDot`, `tableRange`,
`barDuration`, `barMilestoneDate`, `groupRow`, `groupTitle` and `groupCount` join the existing
slots and every one is rendered by the template.
Mapping and locale internals stay private.

## Validation and controlled edits

The pure mapping and utility modules normalize dates, validate eleven issue codes, map parents and
dependencies, and preserve the source task references. Date edits reject invalid ranges, milestone
resizes, dependency violations, unchanged values, unknown ids, and non-editable states. Progress is
clamped only for keyboard stepping; direct requests outside `0..1` are rejected. The component
emits events and never writes into host records.

The implementation details and regression cases are documented in
[`components/gantt/README.md`](components/gantt/README.md) and proven by the component, mapping,
utility and locale specs in that folder.
