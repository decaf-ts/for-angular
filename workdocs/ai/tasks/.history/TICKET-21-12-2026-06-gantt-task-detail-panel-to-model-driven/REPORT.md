# REPORT — TICKET-21-12-2026-06 (Gantt task detail panel to model-driven crud-form)

**Base commit:** c4c629be4ff9b3e547c94dc68cebb498186b10a3

## Playbook: refactoring

Route: ticket (`TICKET-21-12-2026-06-gantt-task-detail-panel-to-model-driven.md`, written this run
through the handoff generator; source: archived `TICKET-11-12-2026-04` C1 + survey
`workdocs/ai/analisys/forms-survey-ticket-1112-04.md` C1/D2 owner decision "do it"). Classification
order: no existing spec; no data migration and no public-contract break (component inputs,
outputs, `applyDateChange`/`setProgress`/`requestTaskEdit` unchanged; model/handler internal);
not tiny-fix; not a defect fix; 5 production files (≤ 10) → ticket route. The structure changes
(hand-written fields + host error paragraphs → library-owned model + handler rendered through
`ngx-decaf-renderer` + `ngx-decaf-crud-form`) while observable behaviour stays (prefill, immediate
commit outputs, rejection outputs and translated rejection message, milestone one-date field,
read-only/disabled text, Escape/close focus). `refactoring.md` therefore applies.

Evidence: `evidence/BEHAVIOR-CONTRACT.md` (trace + engine facts + subtraction list),
`evidence/PROPOSALS.md` (P1/P2/P3), baseline logs in `evidence/`.

## Pin

- Pin: existing detail-fields characterization suite in `src/gantt/components/gantt/gantt.component.spec.ts`
  (`describe('detail fields')` :831-1085; detail open/close :783-828; theme slots :1704-1710). It
  already exists and is green at base, so no pin commit is needed (the playbook's "no coverage"
  branch does not apply).
- Command: `npm run test:fast -- --include='gantt/**/*.spec.ts'` → 4 files, 91 tests passed at
  base `c4c629be` (`evidence/baseline-gantt-spec.txt`). Story specs:
  `npm run test:fast -- --include='stories/gantt/**/*.spec.ts'` → 1 file, 2 tests passed
  (`evidence/baseline-gantt-stories-spec.txt`).
- The ticket names `gantt.component.spec.ts:994` ("shows the rejection reason next to the field
  and emits the rejection output") as the equivalence proof: it is rewritten against the
  crud-form field error slot (`ngx-decaf-field-error` + `role=alert` + `aria-invalid` +
  `aria-describedby` → rendered error id, same translated text). DOM-coupled assertions in the
  same describe (`[role="group"]` wrappers, `ganttTheme.fieldError` at :1024) are adapted or
  removed with the markup; the non-DOM claims stay.

## Target shape and Decision

Chosen shape: **P2 (boundary) with P1's footprint** — no new component, no change to `crud-form`,
`crud-field`, or the engine, no new public export.

- **New `src/gantt/components/gantt/gantt-task-detail.model.ts`** — library-owned
  `GanttTaskDetailModel extends Model` decorated `@uimodel('ngx-decaf-crud-form', { buttons: { clear: false }, theme: { buttonsGrid: 'hidden' } })`
  and `@uihandlers({ [ComponentEventNames.Submit]: GanttTaskDetailHandler })`:
  - `start`: `@uielement('ngx-decaf-date-picker', { label: 'component.gantt.detail_start', errorPrefix: '' })` + `@uion({ [ComponentEventNames.Change]: () => GanttTaskDetailHandler })`
  - `end`: same as start with `component.gantt.detail_end` (dropped from the definition for a milestone)
  - `progress`: `@uielement('ngx-decaf-input', { label: 'component.gantt.detail_progress', type: 'number', min: '0', max: '100', step: 1, errorPrefix: '' })` + `@uion({ [ComponentEventNames.Change]: () => GanttTaskDetailHandler })`
  - direct unwrapped tags (crud-field has no date-picker dispatch; the library README's
    unwrapped-form precedent `FormElementsUnwrappedForm` uses them).
  - holds a non-decorated `detailHost: IGanttTaskDetailHost` passed at construction (chart
    adapter; per model instance, no static state).
  - small helper `ganttTaskDetailDefinition(model, milestone)` built through
    `NgxRenderingEngine.instance().getDecorators(model, {})` that removes the `end` child when
    `milestone` is true.
- **New `src/gantt/components/gantt/gantt-task-detail.handler.ts`** — `IGanttTaskDetailHost` (typed
  boundary: commit date/progress, rejection message); `GanttTaskDetailHandler extends NgxEventHandler`:
  - `ChangeEvent(component, event, name)` — resolves the field control (`component.formControl()`
    or `component.session()?.formGroup?.get(name)`), clears ONLY that field's own error, calls
    the host commit for `start` / `end` / `progress`, marks dirty/touched, and on rejection calls
    `control.setErrors({ ganttRejection: message })`; on success leaves the control valid. The
    host formats the date/progress value and returns `{ accepted: true }` or
    `{ accepted: false, message }` where `message = text('detail_rejected', { reason: text('reason_' + reason) })`
    (identical to today's text).
  - `SubmitEvent()` — no-op, so an implicit form submit (Enter) is consumed by
    `DcfModelDirective.handleEvent` and never reaches the persistence pipeline.
- **`gantt.component.ts`** — removes `detailDateError`, `detailProgressError`, `lastDateRejection`,
  `lastProgressRejection`, `handleDetailDateChange`, `handleDetailProgressChange`,
  `rejectionText`; keeps `detailDateValue`/`detailProgressValue` (used to seed the model) and
  `detailReadOnly`; implements `IGanttTaskDetailHost` (adapter over the existing controlled
  `applyDateChange` / `setProgress` + `text` + formatters); exposes computed `detailModel()`
  (new `GanttTaskDetailModel` per mapped `editing()` task), `detailDefinition()` (milestone
  filter), `detailOperation()` (`read` when `detailReadOnly(task)` else `create`); imports
  `DcfRendererComponent`; adds every tag the detail form can materialize to its `providers`
  catalog per `decaf-angular-component` (crud-form, layout, date-picker, input and crud-form's
  tag-rendered dependencies).
- **`gantt.component.html`** — inside the existing `.dcf-gantt-detail-fields` div, replaces the
  three fields + two `<p role="alert">` blocks with one
  `<ngx-decaf-renderer [model]="detailModel()" [definition]="detailDefinition()" [operation]="detailOperation()" />`.
  Projected `[ngx-decaf-gantt-task-detail]` stays after it.
- **`theme.ts`** — remove `fieldError` slot (host error paragraphs gone).
- Specs/README/story updated in the same change (see Files section in the implementer prompt).

Why P2: right boundary (field change events and their error-slot contract in the handler;
chart only validates/commits through its typed host), small blast radius (one library entry, no
engine/shared API change), unit-testable handler/model with fake host + real `FormControl`,
smallest diff among the shapes that satisfy the owner rule. P1 leaves validation in the chart and
duplicates the bridge; P3 adds a public component and a shared `crud-form` API for one consumer.

### Decision flagged for review

DECISION FLAGGED FOR REVIEW: hide the crud-form button bar with the existing public `theme`
override (`theme: { buttonsGrid: 'hidden' }`) + `buttons: { clear: false }` vs adding a supported
`buttons.submit: false` / `showSubmitButton` input to `crud-form` — the theme override keeps the
shared crud-form contract untouched; a submit-button input is a shared-component API change out
of C1's scope. If the owner prefers the crud-form input, it becomes a follow-up ticket.

DECISION FLAGGED FOR REVIEW: the handler reaches the chart through a typed host object stored on
the model instance (`component.session()?.model.detailHost`) vs the archived ticket's "captures
the chart via the render hook" with static capture — the per-instance host is safe with more than
one gantt on a page (`DualLocaleHost` test renders two); static state would cross-wire them.

DECISION FLAGGED FOR REVIEW: `GanttTaskDetailModel` and `GanttTaskDetailHandler` stay internal to
`src/gantt` (no `src/gantt/public-api.ts` export) vs exporting them from the entry — no consumer
needs them yet; internal keeps the published API stable and skips a packaging/API promise.
Export later if a consumer must type/target the detail form.

DECISION FLAGGED FOR REVIEW: rejection errors clear per field (only the changed field's error
updates) vs today's single `detailDateError` signal that clears any date error when either date
field changes — the owner rule "an error belongs to the field" makes per-field ownership correct;
this is a small observable difference when a start error is shown and end then changes.

DECISION FLAGGED FOR REVIEW: editable detail renders with operation `create` (form-only model
default; host owns persistence, submit hidden and no-op) vs `update` — `create` is the model's
default in `NgxRenderingEngine.resolveOperation` for a form-only model and nothing persists;
`update` would only change the hidden submit label and has no behavioural effect.

## Throughput / order

Sequential, one implementer, no parallel batches: the model/handler files, the component
template/TS, theme, specs, READMEs and story overlap on the same component and shared spec file.
One implementer is the smallest safe decomposition (one entry, one component).

## Baseline gates (planner, at base `c4c629be`)

- Gantt entry specs: `npm run test:fast -- --include='gantt/**/*.spec.ts'` → 4 files, 91 tests
  passed, exit 0 (`evidence/baseline-gantt-spec.txt`, 7.24s test duration).
- Gantt story specs: `npm run test:fast -- --include='stories/gantt/**/*.spec.ts'` → 1 file, 2
  tests passed, exit 0 (`evidence/baseline-gantt-stories-spec.txt`).
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` → exit 0 (`evidence/baseline-tsc-spec.txt`).
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0 (`evidence/baseline-tsc-lib.txt`).
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (`evidence/baseline-lint.txt`).
- Dev server: `http://localhost:8110/` answered 200 at planner time (`evidence/live-server.txt`);
  owner-run, never start/restart/stop.
- No library build, Storybook build, docs or full suite at baseline: local library-entry change
  with affected specs recorded; the full suite and `storybook:build` run once at the final head
  (flow Gates 3 / testing skill).

## Complexity

6/10 — library entry component template + state + new model/handler + theme (5 production files)
plus adapted spec/README/story; an engine-rendered crud-form inside a published component with
app-route and Storybook consumers, DOM-coupled detail specs; no data migration, no public API
change, no one-way door.

## Regression test

required: `src/gantt/components/gantt/gantt.component.spec.ts` — the detail-fields suite (prefill
dates/percent, immediate commit outputs, two consecutive commits keeping both values, rejection
message/`role=alert`/`aria-invalid`/`aria-describedby` now through the crud-form field error slot,
milestone single date, read-only/disabled text, Escape inside date input and close/focus) plus a
new `src/gantt/components/gantt/gantt-task-detail.spec.ts` guarding the handler/model (change
routing to host commit, rejection message written to the field control and cleared on the next
valid change, no-op submit, milestone definition without `end`, prefill values). Signals: shared
library component with consumers outside the task, changed error behavior no test guards today,
score ≥ 5.

## Tokens

- planner: not available
- implementer: not available

---

# Completion report (implementer)

## What changed and why

The built-in Gantt task detail panel is now model-driven: the hand-written fields and host error
paragraphs are replaced by a library-owned `GanttTaskDetailModel` + `GanttTaskDetailHandler`
rendered through `ngx-decaf-renderer` as a button-less `ngx-decaf-crud-form`. Every behaviour from
the contract stays: prefill, immediate commit of start/end/progress through the same controlled
methods, rejection events and translated rejection message, milestone single date, read-only text,
Escape/close and focus return.

Structure that changed:

- New `src/gantt/components/gantt/gantt-task-detail.model.ts`: `GanttTaskDetailModel` with direct
  tags (`ngx-decaf-date-picker` for `start`/`end`, `ngx-decaf-input` `type: number` for
  `progress`), `errorPrefix: ''`, `@uion` change routing to the handler, `@uihandlers` no-op
  `SubmitEvent`, per-instance `detailHost`, and `ganttTaskDetailDefinition(model, milestone)`
  dropping the `end` child for milestones.
- New `src/gantt/components/gantt/gantt-task-detail.handler.ts`: `IGanttTaskDetailHost` typed
  boundary (commit date/progress returning `{ accepted, message? }`), `GanttTaskDetailHandler`
  resolving the control from the field or the session form group, and `SubmitEvent()` no-op.
- `gantt.component.ts`: implements the host as a private adapter over `applyDateChange` /
  `setProgress` / `text`; exposes `detailModel()`, `detailDefinition()`, `detailOperation()`;
  imports `DcfRendererComponent`; lists the renderable catalog (`DcfCrudFormComponent`,
  `DcfLayoutComponent`, `DcfDatePickerComponent`, `DcfInputFieldComponent`) in `providers`;
  removes `detailDateError`, `detailProgressError`, `handleDetailDateChange`,
  `handleDetailProgressChange`, `rejectionText` and the direct field imports from `imports`.
- `gantt.component.html`: the detail fields block is one `<ngx-decaf-renderer [model]
  [definition] [operation] />`; the projected `[ngx-decaf-gantt-task-detail]` template stays after
  it; offcanvas, close, title, Escape and focus behaviour untouched.
- `theme.ts`: `fieldError` slot removed (host error paragraphs gone).
- Specs, READMEs and story updated (see Changed files).

## Equivalence proof and gates

Pin (`detail fields` + open/close/theme suites) before the change: 4 files, 91 tests passed at base
(`evidence/baseline-gantt-spec.txt`). After the conversion, scoped run:
`npm run test:fast -- --include='gantt/components/gantt/*.spec.ts' --include='stories/gantt/*.spec.ts'`
→ 6 files, 102 tests passed (2.4s test time; includes the 9 new `gantt-task-detail.spec.ts` tests).
The rejection spec named by the ticket (`gantt.component.spec.ts`) now drives a real calendar
selection and asserts the crud-form field error slot: `ngx-decaf-field-error` with `role="alert"`,
its id equal to the date input's `aria-describedby`, `aria-invalid="true"`, and the translated text
`Change rejected: Dependency violation`.

Live scenario (`http://localhost:8110/features/gantt`, owner-run server reused, never
started/stopped):

- `adapter`, typed start `10/02/2026` + Enter → `taskDateChangeRejectedEvent`
  (`dependency-violation`), `ngx-decaf-field-error [role=alert]` with text
  `Change rejected: dependency violation`, error id `start-<uid>-error`, control
  `aria-invalid="true"`, `aria-describedby="start-<uid>-error"`; no error in the live region.
- `theme`, typed start `10/20/2026` + Enter → `taskDateChangedEvent` (`reason: 'control'`,
  `mode: 'resize'`, start 2026-10-20, end 2026-10-27), field refreshed to `10/20/2026`, error slot
  absent, announcement present.
- `adapter`, progress `70` → `taskProgressChangedEvent` (`current: 0.7`,
  `reason: 'control'`), badge `Progress adapter → 70%`.
- `review` (milestone) → one date field (`10/28/2026`) and the progress field.
- Keyboard walk: open moves focus into the panel (Close button); Escape closes the panel and
  returns focus to the `adapter` bar.

Gate results at the final head:

| Gate | Result |
| --- | --- |
| Scoped tests (`gantt/components/gantt/*.spec.ts` + `stories/gantt/*.spec.ts`) | 6 files, 102 tests passed |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| `rtk proxy npm run lint` | `All files pass linting.` |
| Full `npm run test:fast` | 608 passed / 3 failed files, 8778 passed / 4 failed tests, 149.31s — all 4 failures are pre-existing and in files untouched by this task: `src/lib/tokens.spec.ts` C14 (`math-keyboard.scss` `font-size: 1.5rem` literal), `tests/package/bundle-isolation.spec.ts` `./terminal` FESM (`@xterm/addon-fit`, `@xterm/xterm`) and cross-entry expectation, `src/lib/components/crud-field/crud-field.component.spec.ts` radio `mode` (also fails alone) |
| `npm run storybook:build` | exit 0, Vite built in 27.63s |

What got simpler: the template loses the three field blocks, two group wrappers, two host error
paragraphs, two error signals and the date-formatting/version `@for` wrappers (template 478 → 370
lines, component -90 net lines in the conversion commit); rejection text, error rendering, ARIA
pairing and read-only/disabled branching now come from the library field contract instead of
host code.

## Deviations and flagged decisions

DECISION FLAGGED FOR REVIEW: the rejection error is carried by a temporary per-control
`ValidatorFn` (module-level `WeakMap<AbstractControl, ValidatorFn>` keyed by the control) instead
of a raw `control.setErrors({ ganttRejection: message })` call — the real UI path showed that the
date picker's Angular value accessor (`DefaultValueAccessor.onChange`) recomputes the control right
after Flatpickr's `onChange`, wiping a manually set error, and an implicit Enter submit validates
the form the same way. The validator yields the same observable `control.errors` shape
(`{ ganttRejection: message }`), survives any `updateValueAndValidity`, and is removed on the
next change, so a valid change clears the field and an invalid one keeps it.

DECISION FLAGGED FOR REVIEW: kept the private `lastDateRejection` / `lastProgressRejection`
signals — the planner's subtraction list named them, but the binding implementation shape (and
`||` binding) requires reading the typed reason after `applyDateChange` / `setProgress` returns
false; removing them would require changing `rejectDate` / `rejectProgress` to return the reason.

DECISION FLAGGED FOR REVIEW: the handler resolves the field name from `component.name()` first and
only falls back to the `name` argument — the engine's node event dispatch reads the read-only input
signal without calling it (`NgxRenderingEngine.readCurrent` only unwraps writable signals), so the
third argument arrives as the signal function string, not `'start'`/`'end'`/`'progress'`. This is
an engine quirk outside this task's scope (worth a ticket); the handler works with both shapes.

DECISION FLAGGED FOR REVIEW: the story read-only state opens the detail with the bar `E` keyboard
shortcut instead of the toolbar Edit button, because read-only hides that button.

Browser scenario note: the planner's "valid start on `adapter`" cannot succeed with the demo seed —
`adapter` ends 2026-10-20 while its successor `mapping` starts 2026-10-14 (the page already shows
the model-issue warning), so any adapter date change is a `dependency-violation`. Valid date change
was verified on `theme` (start 2026-10-20) instead.

## Changed files

- `src/gantt/components/gantt/gantt-task-detail.model.ts` (new)
- `src/gantt/components/gantt/gantt-task-detail.handler.ts` (new)
- `src/gantt/components/gantt/gantt-task-detail.spec.ts` (new)
- `src/gantt/components/gantt/gantt.component.ts`
- `src/gantt/components/gantt/gantt.component.html`
- `src/gantt/components/gantt/gantt.component.spec.ts`
- `src/gantt/components/gantt/theme.ts`
- `src/gantt/components/gantt/README.md`
- `src/gantt/README.md`
- `src/stories/gantt/gantt.stories.ts`

Commits: `51c54aa7`, `73aa5474`, `63b9889e`, `f1662713`, `4f859390` (no push).

## Documented symbols touched

- New JSDoc (module header + element docs, better-docs ordering): `IGanttTaskDetailCommitResult`,
  `IGanttTaskDetailHost`, `IGanttTaskDetailChangeEvent`, `IGanttTaskDetailField`,
  `GanttTaskDetailHandler` (`ChangeEvent`, `SubmitEvent`), `GanttTaskDetailModel` (class, `start`,
  `end`, `progress`, `detailHost`, constructor), `ganttTaskDetailDefinition`.
- `gantt.component.ts`: new private members documented inline (`detailHost` adapter,
  `detailModel`, `detailDefinition`, `detailOperation`, `detailRejection`); class JSDoc unchanged
  (still accurate).
- Documentation prompts consulted: `skt-code-documenter` skill,
  `<global-ai>/prompts/documentation/typescript/{doc,interface,function,class}.md`.

## Frontend report

Reference Map (files opened this run; the planner's analog list was followed):

- Target panel: `src/gantt/components/gantt/gantt.component.html:304-325`,
  `src/gantt/components/gantt/gantt.component.ts:464-520`, `theme.ts:441-499`.
- Analog — direct-tag crud-form model: `src/app/forms/FormElementsUnwrappedForm.ts:55` (`@uimodel`
  props), `:62-70` (`@uielement` + decorators), `:194-199` (`ngx-decaf-date-picker` direct tag);
  renderer inside a library entry component: `src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.ts:25-37`
  and `.html:44-48`.
- Kit primitives composed: `DcfRendererComponent` (`src/lib/components/renderer/renderer.component.ts:39-75`),
  `DcfCrudFormComponent` (`src/lib/components/crud-form/crud-form.component.ts:60-102`, template
  `crud-form.component.html:17-125`), `DcfDatePickerComponent`
  (`date-picker.component.ts:74-118`, template `:17-92`), `DcfInputFieldComponent`
  (`input-field.component.ts`, template `:1-60,111-118`), `DcfFieldErrorComponent`
  (`error.component.html`), flow `DcfFormFieldDirective` (`form-field.directive.ts:520-533,658-711`),
  engine node change dispatch (`NgxRenderingEngine.ts:1520-1680`), model hydration
  (`NgxRenderingEngine.ts:1377-1424`), `NgxFormService.addFormControl`
  (`NgxFormService.ts:337-396`).
- Styles/tokens inherited: `.dcf-gantt-detail`/`.dcf-gantt-detail-fields` slots
  (`theme.ts:497-499`); crud-form card defaults to `blank` (`crud-form.component.ts:44-48`), so no
  double frame; button bar hidden through the public `theme` input (`buttonsGrid: 'hidden'`) plus
  `buttons: { clear: false }`; field labels/controls use the library field tokens
  (`--dcf-control-height`, error colours) with no new classes or colours.

Quality checklist:

- No reflex decoration: verified (no new visual elements; the panel renders the same bordered box
  with the library fields inside).
- States and feedback: normal, milestone, rejection, read-only/disabled text, progress commit —
  verified (screenshots + live scenario + specs).
- Accessibility: remaining field error is `ngx-decaf-field-error` `role="alert"` with control
  `aria-invalid="true"` and `aria-describedby` equal to the rendered error id (verified live and in
  spec); focus moves into the panel on open and returns to the bar on Escape/close (verified
  live); labels associated with controls in editable mode (spec). Not checked: full axe scan, and
  the library read-only field branch renders `ngx-decaf-label for` pointing to an input that is
  not rendered (pre-existing library behavior, kit finding worth a ticket).

Screenshots (git-ignored, never committed) under `workdocs/ai/reports/gantt-c1-shots/`:
`before-1440-light.png`, `before-1440-dark.png`, `before-390-light.png`, `before-390-dark.png`,
`after-1440-light.png`, `after-1440-dark.png`, `after-390-light.png`, `after-390-dark.png`,
`after-rejection-1440-light.png`, `after-milestone-1440-light.png`.

Visual verification note: the read-only detail state was not visually verified in the app because
the demo route has no read-only toggle; it is covered by the component spec and the Storybook
`TaskDetailReadOnly` story (built, not opened in a browser). Owner can check it at Storybook
`Libraries/Gantt` → `Task detail - read only`, or a read-only board.

Kit findings worth a ticket: (1) `NgxRenderingEngine.readCurrent` passes the read-only `name`
signal function as the node event handler's third argument; (2) library read-only field template
keeps a `label for` without a rendered control; (3) the demo seed's adapter/mapping dates violate
their own FS dependency.

STATUS: DONE
