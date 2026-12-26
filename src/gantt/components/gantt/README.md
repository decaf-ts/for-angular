# `DcfGanttComponent`

`DcfGanttComponent` (`ngx-decaf-gantt`) is a typed, controlled adapter over
`@worktile/gantt`. The host owns task data and persistence. This folder contains the component,
theme, pure utility and mapping modules, vendor locale adapter and their specs.

## Basic use

```ts
import { type GanttConfig } from '@decaf-ts/for-angular/gantt';

const config: GanttConfig<Task> = {
  id: (task) => task.id,
  title: (task) => task.title,
  start: (task) => task.start,
  end: (task) => task.end,
};
```

```html
<ngx-decaf-gantt [items]="tasks()" [config]="config"
  [(viewType)]="scale" (taskDateChangedEvent)="commitDates($event)" />
```

Persist an accepted output and update the `items` input. The component never mutates a task or
pretends the host change has been saved. A refused date or progress request emits its rejection
output and no accepted-change output.

## Dates

Task `start`/`end` values accept `Date`, epoch seconds or milliseconds, `yyyy-MM-dd` and other
parseable strings, normalized to local dates. Every instant handed to `@worktile/gantt` — the
timeline `start`/`end` bounds and each task item's `start`/`end` — goes as an ISO 8601 string: the
vendor `GanttDate` reads numbers with fewer than 13 characters as epoch seconds, which misplaces
instants before 2001-09-09 (and negative values whose text has fewer than 13 characters), while the
string branch keeps the exact instant and the configured vendor time zone for any date.

## Inputs

The component retains the upstream inputs: `items`, required `config`, `selectedId`, `readonly`
(the `readOnly` signal alias), `disabled`, `loading`, `error`, `viewType`, `start`, `end`,
`showToolbar`, `draggable`, `selectable`, `showTodayLine`, `showTodayMarker`, `sideWidth`, `label`,
`emptyLabel`,
`loadingLabel`, `retryLabel`, `taskColumnLabel`, `progressColumnLabel`, `toolbarLabel`,
`keyboardHelp`, `instanceId` and `viewTypeLabels`.

It also implements `IDecafComponent`: `className`, `elementClass`, `uid`, `locale`, `refreshing`
and `enableDarkMode`. Caller classes follow the root theme classes. The template id prefix is
`instanceId()` when set, otherwise `uid()`.

`items`, `selectedId` and `viewType` are writable `model()` signals (backward compatible with the
template bindings above) so an event handler holding the instance can drive them on model routes;
`handlers` and `events` are the engine-written handler registries that make `render` hooks fire on
this component (it does not extend `DcfBaseDirective`; see
`workdocs/ai/skills/decaf-angular-renderer/references/handler-driven-state.md`).

`showTodayMarker` defaults to `true`. When it is `false` the root carries
`dcf-gantt-today-marker-off`, the axis today underline is hidden and the today tick date stays
readable (the marker is an underline under the tick, never a pill over the date).

`sideWidth` defaults to `280` px. At or below the `640` px (`sm`) breakpoint the side table is
hidden and the timeline spans the full canvas width, so the first bar mounts on a `390` px viewport
and narrower viewports mount it once the timeline is scrolled into view; `.gantt-main-scrollbar`
remains the horizontal scroller. Between `641` and `672` px the side table stays visible and the
first bar mounts after a small horizontal scroll. Task titles stay visible in the bars and the
detail panel.

`autoHeight` defaults to `false` (fixed 32rem canvas, 24rem at or below 640 px). When `true` the canvas
is as tall as its content: the 36 px header, 32 px per visible row (group rows included, collapsed
branches excluded), the horizontal scrollbar and the border. The fixed heights become the maximum and
taller content scrolls inside the canvas. The row count comes from the vendor view, never from `items`.

`showHelp` defaults to `true`. When `false` the keyboard help uses the `srOnly` slot: off screen, still
the target of `aria-describedby`.

`theme` is a `Partial<IGanttTheme>` merged over `ganttTheme`: a given slot replaces its class string, the
others keep theirs. The `dcf-gantt` hooks that the stylesheet needs are static in the template.

An empty label input uses its translated `component.gantt.*` value. A non-empty value overrides
that value. Scale labels may be overridden individually through `viewTypeLabels`.

## Grouped rows

`GanttConfig.group(task)` (and the `GanttFieldMap` `group` property) returns a group id for a task.
Declaring an id switches the timeline to the vendor groups mode: one group row per distinct id in
declaration order, carrying the vendor caret, the group title (the id) and a count badge with the
number of its tasks, both in the side table (`#group`) and on the timeline (`#groupHeader`). Tasks
whose accessor returns no id while other tasks declare one render in a fallback group whose title
is the translated `component.gantt.group_ungrouped` value, so they never disappear from the
timeline. With no task declaring a group the mapping output and the rendered tree are unchanged: no
group row and no `group_id` on any item. Grouped mode is flat; the `parent` hierarchy applies only
to the ungrouped tree.

The projected `#group`/`#groupHeader` templates expose `GanttGroupTemplateContext`
(`$implicit`, `group`, `title`, `count`, `expanded`). The wrapper always provides them, so the
vendor toggle stays the only click handler on a group row and the count badge is plain text.

## Outputs and methods

The eight upstream outputs are `taskSelectedEvent`, `taskEditRequestedEvent`, `taskDateChangedEvent`,
`taskDateChangeRejectedEvent`, `taskProgressChangedEvent`, `taskProgressChangeRejectedEvent`, `modelIssuesChangeEvent`
and `retryRequestedEvent`. Date events include prior and current ranges, reason (`control`, `drag` or
`keyboard`) and mode (`move` or `resize`). Progress events include prior/current values and reason.

`applyDateChange`, `setProgress` and `requestTaskEdit` provide the same controlled operations to
the host. Date and progress refusal reasons are typed in `theme.ts`; the component does not mutate
items when these methods are called.

## Projected templates

- `[ngx-decaf-gantt-bar]` replaces the default bar label. Its context includes the task, id, dates,
  progress, milestone, selection, read-only state and tooltip. Milestones render a separate diamond
  before the label, so the label stays unrotated; bar content can overflow to the right without
  changing the duration-based bar width.
- `[ngx-decaf-gantt-task-detail]` renders in the non-modal `ngx-decaf-offcanvas` detail panel opened by an edit request.
- The built-in detail dialog opens even without a projected detail template. It is a library-owned
  model (`GanttTaskDetailModel`, internal to this entry) rendered through `ngx-decaf-renderer` as
  a button-less `ngx-decaf-crud-form`: no clear or submit button renders and the no-op submit
  handler consumes an implicit Enter. It includes translated start date, end date and progress
  fields; milestones show one date field (`end` is dropped from the definition). Each field uses
  the library date picker or number input and routes commits through the same controlled change
  rules as the public methods. A rejected value renders in the field's own error slot
  (`ngx-decaf-field-error` with `role="alert"`, control `aria-invalid="true"` and
  `aria-describedby` resolving to the rendered error id). The host's projected detail template
  renders after these built-in fields. The detail panel has no event of its own: every change
  made in it leaves through the existing outputs (`taskDateChangedEvent`,
  `taskProgressChangedEvent`, `taskDateChangeRejectedEvent` and
  `taskProgressChangeRejectedEvent`), and the consumer needs no model or handler. After selecting
  a task, users can also open the editor with the visible Edit button in the toolbar.
- `[ngx-decaf-gantt-empty]` replaces the default library empty-state component.

## Bars, markers and duration

The bar body is a 6 px-radius track tinted 16% from the primary token with a 1 px 60% primary
border. The progress amount is the primary fill at 30 % opacity over the track in the light
palette with no edge ring; the dark palette uses the opaque 80% primary / contrast-white mix (the
lightest mix whose muted bar text clears 4.5:1). Hovering an editable bar shows the vendor's
resize frame and handles; the dark palette gives that frame the same light surface and vendor
box-shadow as the light palette, and focus/selection draws the primary-token outline in both
palettes. The default bar content renders its title and a duration tag to the right of the bar:
`<duration> · <progress>%` (for example `2 d · 55%`); a task without progress renders the
duration alone and a milestone renders a 12 px warning-mix diamond with its date (no duration tag).
The title renders inside the bar with no surface scrim.
On the hour scale the duration reads `1h 30m` and the tag moves to the bar's left when the bar ends
in the right third of the track. Every token is a palette variable or a `color-mix` over one; the
five gantt source files carry no literal color (enforced by the contract gate's palette scan).

The axis today marker is a 3 px primary underline under the today tick, switchable with
`showTodayMarker`; the now line is 1 px primary with a 6 px round dot and a 2 px surface ring, and
neither renders when the current time falls outside the visible range. The horizontal scrollbar
uses the shared global scrollbar look (6 px track, rounded thumb) from `src/assets/main.no-core.scss`;
the gantt defines no scrollbar styles of its own.

## States and locale

The toolbar has day, week, month, quarter, year and hour scales. It is hidden while loading or in an
error state. Loading is a status; errors use an alert and a retry control. If no valid tasks map,
the component renders the projected empty template or its translated empty label. Validation
issues are listed with a translated list name; issue details remain English helper output so a
host can translate by the stable issue `code`.

When `locale` is empty, the vendor timeline follows the app language and updates on a language
change: English, German, Japanese, Russian, Simplified Chinese, Traditional Chinese and Portuguese
use their available vendor tables. Portuguese has a local date-fns-backed table. Other languages
fall back to `en-US`. A set `locale` takes precedence.

## Keyboard and accessibility

The region name comes from `label`; its description points to the keyboard help. The default help and
the `aria-keyshortcuts` of each bar name only what works: `disabled` uses
`keyboard_help_disabled`; `readonly`, `draggable` off or a board where no task is editable uses
`keyboard_help_readonly`; and a bar that cannot be edited lists
`Enter Space E` alone. A non-empty `keyboardHelp` replaces the text in every state. The scale
picker is a named `toolbar`; its buttons expose `aria-pressed`. Loading and errors use status and
alert semantics. Warnings have a translated accessible name. There is one polite live region for
announcements.

| Focused bar action | Keyboard | Pointer equivalent |
| --- | --- | --- |
| Select | `Enter` or `Space` | Click the bar |
| Request edit | `E` | Select a task and activate the toolbar Edit button, or double-click the bar |
| Close detail | `Escape` | Activate the named Close button |
| Move one day | `Alt` + `ArrowLeft` / `ArrowRight` | Drag the bar |
| Resize one edge by a day | `Alt` + `Shift` + arrow | Drag a bar edge |
| Change progress by 10% | `[` / `]` | Edit the percentage in the detail panel |
| Change dates | `Alt` + arrow keys | Edit the date fields in the detail panel |
| Move between scale controls | `ArrowLeft` / `ArrowRight` | Focus a scale button |

The toolbar follows the standard roving-tabindex pattern: Tab enters at the focused scale, arrow
keys move between its buttons, and Enter or Space activates the focused scale.

Bars are keyboard reachable and expose button role, translated name, selected state and busy state.
The task detail renders inside the library `ngx-decaf-offcanvas` side panel: anchored to the right
viewport edge in `slide` mode, non-modal (`overlay` and `bgClose` off, `aria-modal` absent), always
mounted and inert + `aria-hidden` while closed. The gantt stays the owner of Escape, of the close
action (the offcanvas's own icon close button, given the gantt's translated label and the `dcf-gantt-detail-close` hook through `closeButtonProps`) and of returning focus to
its bar on close; the offcanvas owns moving focus into the panel on open and is labelled by the
task title. Its date and percentage controls have translated labels and keyboard support; a
rejection is rendered by the changed field's own error slot with the translated
`component.gantt.detail_rejected` message, and when the board is read-only or disabled (or the task
is not editable) the form renders with the read operation and the field values are presented as
read-only text. The scale controls use `ngx-decaf-button`, which forwards their
pressed state and roving tab order to its rendered native button. Retry and close use the library
button, loading uses the library spinner, and the default empty state uses the library empty-state
component. Visible focus rings include an offset. Interactive controls meet the 24 CSS pixel
minimum target; a 22 px-tall bar sits inside a 32 px row, so its hit area keeps the WCAG 2.2
spacing separation from the neighbouring task. Tailwind provides forced-colors and reduced-motion
variants; responsive dimensions
support a 320 CSS pixel viewport (at or below the 640 px `sm` breakpoint the side table is hidden
and the timeline fills the canvas). Light/dark text and border utilities use the shared token palette.

## Styling and regression tests

`theme.ts` owns the Gantt Tailwind slots and uses flat `dcf-gantt-*` hook names, sizes the view buttons from `--dcf-control-height` (`min-h-(--dcf-control-height) min-w-(--dcf-control-height)`, `text-sm`) and reads the derived scale for title (`text-base`), issues/help (`text-sm`) and micro labels (`text-xs`); `toolbarEdit` and `retry` carry no fixed `min-h-8 min-w-8`, including separate
`barMilestone` and `barMilestoneDiamond` slots for the milestone label wrapper and diamond. The
visual contract adds `tableDot`, `tableRange`, `barDuration`, `barMilestoneDate`, `groupRow`,
`groupTitle` and `groupCount`; every slot is rendered by the template and asserted by the
theme-slot spec. State
classes are chosen exclusively where a base class would otherwise set the same visual property. Component
SCSS imports the vendor stylesheet and keeps selectors for the timeline elements ngx-gantt creates;
`gantt-theme.scss` maps the vendor palette variables.

`gantt.component.spec.ts` proves public signals, event behavior, rendered theme slots, translations,
locale updates and accessibility. `gantt.utils.spec.ts`, `gantt-mapping.spec.ts` and
`gantt-locale.spec.ts` cover pure helpers, mapping and locale tables. Keep these tests aligned with
the behavior documented here when changing the component.
