---
author: claudez/glm-5.3-flash
session: claudez-runner-dispatch-2026-12-11
date: 2026-12-11
---

# TICKET-11-12-2026-04: Convert remaining hand-written forms to model-driven crud-form

## Update 2026-12-13

- **Owner note:** some demo pages will be deleted and others moved, so parts of this ticket may
  stop applying. Re-check the routes in `src/app/AppRoutes.ts` before starting any step.
- **Method:** grep of form elements in `src/app/pages`, `src/gantt`, `src/scrum`, `src/builders`
  and `src/diagrams`, plus a read of `src/app/AppRoutes.ts`. The pages were NOT opened in a
  browser.
- **Base URL:** `http://localhost:8110` (`npm start`).
- **Excluded:** `/features/form-elements` (it showcases loose elements on purpose).

| Page URL | Hand-written elements | Model-driven twin | Recommendation |
| --- | --- | --- | --- |
| `/features/barcode` | payload text-area, symbology select, native `<input type=range>` | `/models/barcode-model` | CONVERT |
| `/features/calendar` | native `<form>` with input and select | `CalendarPageModel` exists, no route | CONVERT |
| `/features/charts` | cell input grid, checkbox toolbar, curve controls | `/models/charts-model` (live hosts stay) | CONVERT |
| `/features/gantt` | view-scale select | `/models/gantt-model` | CONVERT |
| `/features/gantt` and `/models/gantt-model` | task detail panel in `src/gantt`: 2 date pickers, 1 number input | none | CONVERT WITH CONDITION |
| `/features/math` | math-input with page-drawn error | `/models/math-model` | CONVERT WITH CONDITION |
| `/features/graph/create` | run input panel | none | CONVERT WITH CONDITION |
| no route (`src/app/pages/storyboard`) | name input + confirm | `/models/storyboard` | CONVERT WITH CONDITION |
| `/features/scrum` and `/models/scrum-model` | search + checkboxes toolbar, sprint and assignee selects | `/models/scrum-model` | KEEP |
| `/features/feature-flags` | checkbox grid | `/models/feature-flags-model` | KEEP |
| `/builders/dashboard` | settings checkboxes and selects | none | KEEP |
| `/features/graph/create` | canvas editor: nodes, headerbar, modals, I/O viewer | none | KEEP |
| no route (`src/app/pages/kanban`) | search + checkboxes | `/models/kanban` (routed) | KEEP |
| no route (`src/app/pages/code-editor`) | mode select | `/models/code-editor-model` (routed) | KEEP |
| `/features/workflows` | filter `ion-select` in `src/app/pages/graph/list/workflow-list.page.html` | none | NOT ASSESSED before |
| graph pages (breadcrumbs) | `ion-input` in `src/app/pages/graph/graph-breadcrumbs.component.html` | none | NOT ASSESSED before |

Notes on the body below (left unchanged):

- The inventory row for `src/app/pages/graph` (+ list, executions) says "clean". That misses the
  two NOT ASSESSED rows above; assess them before closing this ticket.
- "No route" in the body for kanban, storyboard and code-editor refers to the hand-written pages
  under `src/app/pages`. Their model routes (`/models/kanban`, `/models/storyboard`,
  `/models/code-editor-model`) are routed.
- The "Key finding" paragraph says every feature page has a model-driven twin route.
  `CalendarPageModel` still has no route (confirmed on 2026-12-13).
- `/features/form-elements` is a routed feature page that the inventory does not list; it is
  excluded on purpose (see above).
- The `AppRoutes.ts` line numbers quoted in the body have drifted (for example, the
  `barcode-model` entry now starts at line 220). Trust the route paths, not the line numbers.
- The `models` route group declares no explicit `path`; the `/models/...` prefix follows the body
  of this ticket and was not confirmed in a browser.

## Found while

Read-only sweep of every feature page (`src/app/pages/**`, routes group `features` in
`src/app/AppRoutes.ts:79-186`), model route (group `models`, `AppRoutes.ts:188-284`) and the
secondary entry points those pages render, looking for hand-written forms that could become
model-driven `ngx-decaf-crud-form`. No code was changed.

## Summary and the owner's rule

**An error belongs to the field. Forms are model-driven `ngx-decaf-crud-form` with handlers
(`@uimodel`/`@uilayout`/`@uielement` + `@uihandlers`/route handlers). A host does not draw its
own form markup or error text** (owner rule, `decaf-angular-pages` skill, "Forms are models with
handlers"; example: `src/app/forms/LoginForm.ts` + `src/app/handlers/LoginHandler.ts`).

Key finding of this sweep: **every feature page that hosts a real form already has a
model-driven twin route** under `models/*` (`BarcodePageModel`, `CalendarPageModel`,
`ChartsPageModel`, `GanttPageModel`, `MathPageModel`, `ScrumPageModel`, `KanbanPageModel`,
`StoryboardPageModel`, `CodeEditorPageModel`, `CronSelectorPageModel`,
`FeatureFlagsPageModel`, `UserRequestPageModel`, `SteppedForm`). The remaining work is
therefore (a) converge/remove the hand-written duplicates, (b) fix the two forms that have NO
model equivalent yet (gantt task detail panel, graph run-input panel), and (c) one
in-component loose field (storyboard name+confirm). One already-proven in-repo precedent of a
hand-written form becoming a crud-form without a page: `graph-workflow-create.modal.ts`
renders `GraphWorkflowFormModel` through `ngx-decaf-renderer`
(`src/app/pages/graph/graph-workflow-create.modal.ts:57-85`).

## Inventory (every folder checked)

| Folder checked | Hand-written forms found | Verdicts |
| --- | --- | --- |
| `src/app/pages/barcode` | payload text-area, symbology select, NATIVE `<input type=range>` | 1 CONVERT (twin exists) |
| `src/app/pages/calendar` | native `<form>` add-event (text input + select) | 1 CONVERT (model exists, route missing) |
| `src/app/pages/charts` | per-cell input grid, live toolbar, curve controls row | 1 CONVERT (page twin exists) + 2 KEEP (live hosts) |
| `src/app/pages/gantt` | view-scale select wired by hand | 1 CONVERT (twin exists) |
| `src/app/pages/storyboard` | name input + confirm (no route today) | 1 CONVERT WITH CONDITION |
| `src/app/pages/scrum` | demo toolbar (searchbar + 3 state checkboxes) | 1 KEEP |
| `src/app/pages/kanban` | demo toolbar (no route today) | 1 KEEP |
| `src/app/pages/code-editor` | mode select toolbar (no route today) | 1 KEEP |
| `src/app/pages/feature-flags` | toggle grid driving the visibility demo live | 1 KEEP |
| `src/app/pages/math` | math-input with host-drawn evaluation error | 1 CONVERT WITH CONDITION |
| `src/app/pages/cron-selector` | none on the page (builder lives inside the widget) | clean |
| `src/app/pages/chat` | none (scenario buttons are not form fields) | clean |
| `src/app/pages/user-request` | none (button + result panel) | clean |
| `src/app/pages/steps-form` | none — already `ngx-decaf-renderer` + `SteppedForm` | clean |
| `src/app/pages/diagrams` | none on the page (canvas) | clean |
| `src/app/pages/graph` (+ list, executions) | none — create-modal is ALREADY model-driven; lists use `ngx-decaf-list` + searchbar | clean (see graph canvas row) |
| `src/app/pages/access`, `layout-replica`, `model`, `category`, `login` | none / out of scope | clean / out of scope |
| `src/gantt` | task detail panel: 2 date-pickers + 1 number input + host-drawn alerts | 1 CONVERT WITH CONDITION |
| `src/scrum` | sprint-selector select; per-card assignment select | 2 KEEP |
| `src/kanban`, `src/charts`, `src/storyboard`, `src/calendar`, `src/barcode`, `src/code-editor`, `src/files`, `src/primitives`, `src/slots` | none | clean |
| `src/cron` | cron-builder internals (preset inputs, field inputs) | 1 KEEP (`ngx-decaf-cron-selector-field` is the sanctioned crud-form integration — `MedicationScheduleModel`) |
| `src/math` | math-input widget internals | 1 KEEP (see math page entry) |
| `src/builders` | dashboard settings checkboxes/selects | 1 KEEP |
| `src/diagrams/components/graph` | run-input panel; node inline editor; workflow-input editor; headerbar name/tag/file; io-viewer search/page-size; annotations; snapshot | 1 CONVERT WITH CONDITION + rest KEEP (canvas tool) |
| `src/terminal` | terminal-question `<form>` | out of scope — NO ROUTE in `AppRoutes.ts` |
| `src/app/forms/**`, `src/app/models/**` | already models (`LoginForm`, `SteppedForm`, `UserDataForm`, page models) | clean |

## Candidate details

### C1 — Gantt task detail panel — CONVERT WITH CONDITION

- **URL/element**: `http://localhost:8110/features/gantt` and
  `http://localhost:8110/models/gantt-model` — select a task, the detail `aside` opens inside
  `ngx-decaf-gantt`.
- **Owner**: `src/gantt/components/gantt/gantt.component.html:252-377` (detail aside),
  logic in `gantt.component.ts:812-844` (`handleDetailDateChange`,
  `handleDetailProgressChange`), commit outputs `:1036`, `:1083`.
- **Fields**: `start` (`ngx-decaf-date-picker`, `gantt.component.html:272-287`), `end`
  (`ngx-decaf-date-picker`, `:305-319`), `progress` (`ngx-decaf-input type=number` min 0 max
  100 step 1, `:348-363`). Values come from `editingTask` (mapped task), each change is
  validated by the chart's own rules (rejection reasons) and either committed via
  `taskDateChanged`/`taskProgressChanged` or held in `detailDateError`/`detailProgressError`
  signals.
- **Error display**: host-drawn `<p role="alert" id="gantt-<field>-<uid>-error">`
  (`:323-338`, `:365-376`). No FormGroup, no model handler. This is the open bug
  `BUG-11-12-2026-07`: after the standalone error blocks were removed from the form elements,
  the date-pickers no longer reference the host-drawn alert at all.
- **Upstream parity**: the upstream gantt template
  (`/home/demerson/development/_outros/for-angular/src/gantt/components/gantt.component.html`)
  has NO built-in fields at all — only the `[ngx-decaf-gantt-task-detail]` slot. The panel is
  a local addition (grep upstream: zero hits for date-picker/input/select/form).
- **Model already exists?** No. Demo task data exists as plain objects
  (`GanttPageModel.ts:28-65`), not as a decorated model.
- **Verdict**: CONVERT WITH CONDITION. Conditions:
  1. `BUG-11-12-2026-07` owner decision lands first (standalone `errorId` contract) — the
     conversion removes the standalone usage entirely, but the bug changes the same template.
  2. The panel lives in a LIBRARY entry (`src/gantt`): the detail model + handler must be
     library-owned (no app handlers), following the `handler-driven-state` recipe — a
     `GanttTaskDetailHandler` captures the chart via the `render` hook and calls its
     validation/commit methods; the rejection reasons are NOT standard field validators, so
     the handler validates before commit and writes the error into the field's own error slot.
  3. The detail spec (`gantt.component.spec.ts`, test "shows the rejection reason next to the
     field and emits the rejection output", ~line 780) is the equivalence proof and must be
     rewritten against the crud-form field error instead of the host `<p>`.
- **Needs**: `GanttTaskDetailModel` (`@uimodel('ngx-decaf-crud-form', ...)`, `@uielement` date
  start/end + number progress), `GanttTaskDetailHandler`, detail template swaps the three
  elements + two `<p>` alerts for one `ngx-decaf-renderer [model][definition]`; deleted: the
  loose elements and both host error paragraphs.
- **Risk/size**: M. **Proof**: adapted detail spec passes; pixel-compare of the open panel
  before/after; keyboard flow (Enter/Escape) unchanged.

### C2 — Calendar add-event form — CONVERT (conversion already implemented, route missing)

- **URL**: `http://localhost:8110/features/calendar`.
- **Owner**: `src/app/pages/calendar/calendar.page.html:156-200` — native
  `<form (submit)="handleAddEvent($event)">`, native `<input type=text>` title (`:167-174`),
  native `<select>` color (`:180-190`), native submit button gated by `canAddEvent()`
  (`:192-199`). Values flow to `newEventTitle()`/`newEventColor()` signals and create an event
  on `ngx-decaf-calendar`. No per-field error display (button disable is the only gate).
- **Model already exists?** YES — `src/app/models/CalendarPageModel.ts` (`CalendarControlsModel`:
  `ngx-decaf-input` title `:43`, `ngx-decaf-select` color `:52`, add/clear-day/reset buttons
  `:63-87`) + `src/app/handlers/CalendarHandler.ts:76+`. **But no route references it**
  (`AppRoutes.ts` models group lists no calendar entry — also flagged in
  TICKET-11-12-2026-03).
- **Verdict**: CONVERT. The conversion exists and is proven code; the step is wiring a route
  to `CalendarPageModel` and retiring the hand-written page. Size S.
- **Proof**: pixel-compare `/features/calendar` vs the new model route (add event, remove
  event, range selection); Playwright calendar specs retargeted.

### C3 — Barcode page controls — CONVERT (twin exists)

- **URL**: `http://localhost:8110/features/barcode`.
- **Owner**: `src/app/pages/barcode/barcode.page.html` — payload `ngx-decaf-text-area`
  `[(value)]` (`:22-28`), symbology `ngx-decaf-select` (`:30-35`), **native**
  `<input type=range>` with hand-written label + `<output>` (`:37-51`), live preview
  `ngx-decaf-barcode` re-rendered on every change (`:67-73`). No submit, no validation.
- **Model already exists?** YES — `src/app/models/BarcodePageModel.ts`
  (`BarcodeControlsModel`: text-area `:50`, select `:60`, **`ngx-decaf-range`** `:71`,
  reset button `:84`) + `BarcodeHandler`; route `models/barcode-model` is live
  (`AppRoutes.ts:214-220`). The native range is already replaced by the kit component there.
- **Verdict**: CONVERT (converge on the model route, retire the hand-written page). Size S.
  Note for validation: the scale control visual changes (native slider → `ngx-decaf-range`);
  behavior (live preview) is identical.
- **Proof**: pixel-compare both routes; char-count badge updates live on both.

### C4 — Charts page — CONVERT page (twin exists); KEEP the two live control hosts

- **URL**: `http://localhost:8110/features/charts`.
- **Hand-written forms**:
  - Dataset grid: one `ngx-decaf-input` per cell (type per column, required,
    `charts.page.html:99-131`), add-row button `:135-141`, remove-row icon `:120-129`; values
    flow through `handleCellInput` into `rows()` and re-render the charts live; host-drawn
    `<p role="alert">` chart error `:148-155`.
  - Live toolbar: family select + 5 conditional checkboxes (`:19-67`) — reconfigures the
    chart per change.
  - Curve controls: interpolation select + formula input, live per keystroke (`:233-259`).
- **Model already exists?** YES — `src/app/models/ChartsPageModel.ts`: the grid became
  `ngx-decaf-editable-table` (`:115-129`); the toolbar/curve controls stayed as app host
  components rendered by tag (`app-chart-controls` `:87-90`, `app-chart-curve-controls`
  `:399-405`) whose loose elements are driven by `ChartsHandler`
  (`src/app/components/chart-controls/chart-controls.component.ts:20-55`,
  `chart-curve-controls.component.ts:21-45`).
- **Verdict**: CONVERT the page (the twin is live at `models/charts-model`). KEEP the two app
  hosts as they are: they are live control surfaces (per-change re-render), already the
  accepted pattern of the model route, and the owner rule targets hosts that draw forms +
  field errors, not toggle rows feeding a chart. Size S (route convergence only).
- **Proof**: edit a cell / add row / toggle family on both routes; identical charts.

### C5 — Storyboard playground name+confirm — CONVERT WITH CONDITION

- **URL**: hand-written page has NO route (TICKET-11-12-2026-03); model route
  `http://localhost:8110/models/storyboard` is live.
- **Hand-written**: name `ngx-decaf-input` + confirm button on the page
  (`storyboard.page.html:81-101`) — and the same pair encapsulated INSIDE the app host
  `app-storyboard-demo` rendered by the model route
  (`src/app/components/storyboard-demo/storyboard-demo.component.ts:29-43`). `StoryboardPageModel`
  renders the whole host by tag (`StoryboardPageModel.ts:110-112`) and `StoryboardHandler`
  drives it via `personName`/`confirmedValue` models.
- **Verdict**: CONVERT WITH CONDITION — promote the name field + confirm button to direct
  model fields (`@uielement('ngx-decaf-input')` + button on `StoryboardPageModel`, resolved by
  `StoryboardHandler`), leaving `app-storyboard-demo` as status panel only.
  **Condition**: the tutorial storyboard targets DOM hooks —
  `[data-tutorial="confirm"]` and the `.dcf-storyboard-model-controls` whitelist
  (`StoryboardHandler.ts:116-121`) — the promoted fields must keep those hooks in the DOM.
  Size S/M.
- **Proof**: tutorial still highlights and passes the confirm step; `storyboard-confirmed`
  testid still appears after confirm.

### C6 — Graph run-input panel — CONVERT WITH CONDITION (capability missing)

- **URL**: `http://localhost:8110/features/graph` (and `/graph/create`, `/graph/update/:id`),
  same renderer on `http://localhost:8110/features/diagrams`.
- **Hand-written**: dynamic reactive form keyed by workflow input ports —
  `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.html`
  (~`:560-645`): textarea/number/checkbox/date/email/url/text per `controlType`,
  `[formControlName]`, **host-drawn error list** (`graph-renderer__errors` after `:630`),
  per-field "place on canvas" action. Sibling shapes: `graph-workflow-input-editor.component.html`
  (`:4-85`, own FormGroup) and `graph-node-inline-editor.component.html` (`:1-76`,
  `ion-checkbox`/`ion-input`/`ion-textarea`).
- **Model already exists?** No — the field schema is derived from graph ports at runtime.
- **Verdict**: CONVERT WITH CONDITION. The create/save flow right next to it is the repo's own
  precedent that a hand-written form can become a rendered model
  (`graph-workflow-create.modal.ts` renders `GraphWorkflowFormModel`). But this panel needs a
  **runtime-generated model/definition** (builder-style) because ports are data, not
  decorators; the workflow-input form feeds `runWorkflow`, and its errors must move into the
  fields per the owner rule. Until that capability is agreed, KEEP — it is part of the canvas
  tool governed by `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md`
  (any change updates that doc in the same change). Do NOT put this on the critical path.
- **Risk/size**: L, blocked on owner decision + capability.

### C7 — Feature-flags toggles — KEEP

- `http://localhost:8110/features/feature-flags`, `feature-flags.page.html:79-141`: switcher
  checkboxes drive the visibility-contract demo live (`feature-flags.page.ts:109-234` — every
  toggle recomputes all demo sections; `formState()`/`submitForm()` `:180-235` is a live
  inspector of a demo FormGroup, not a data form). The model twin
  (`FeatureFlagsPageModel`, `models/feature-flags-model`) already renders the same toggles
  model-driven; the hand-written page is a duplicate. If the owner removes the page, nothing
  is lost.

### C8 — Scrum / Kanban demo toolbars and board controls — KEEP

- `http://localhost:8110/features/scrum` (`scrum.page.html:15-57`), kanban page (no route;
  `kanban.page.html:15-58`): searchbar (debounced live filter) + readonly/loading/error
  checkboxes that mutate the board live — demo-harness control surfaces, both already
  replicated model-driven (`ScrumPageModel`, `KanbanPageModel` use the same kit components
  through handlers).
- `src/scrum/components/sprint-selector/sprint-selector.component.html:6-18` (single select,
  controlled, status region) and
  `src/scrum/components/scrum-backlog/scrum-backlog.component.html:54-83` (per-card assignment
  select with reject-and-restore semantics inside a drag-and-drop board): widget-internal
  controls, not forms.

### C9 — Code-editor page — KEEP

- No route (TICKET-11-12-2026-03). `code-editor.page.html:19-25` mode select is a toolbar;
  the editor is the CodeMirror widget (`:39-47`); `:85-102` is editor status (not a field
  error). Model twin `models/code-editor-model` renders the same select + widget through
  `CodeEditorPageModel`.

### C10 — Math page — CONVERT WITH CONDITION (or KEEP)

- `http://localhost:8110/features/math`, `math.page.html:21-27`: `ngx-decaf-math-input`
  `[(value)]` with live evaluation and a **host-drawn evaluation error** `<p role="alert">`
  (`:84-90`) — the error belongs to the field per the owner rule. The model twin
  (`models/math-model`) presents the same evaluation outcome via OUTPUT BADGES
  (`MathPageModel.ts` `MathOutputModel`), not a field-attached alert.
- **Condition**: converting the page onto the model route changes the error presentation
  (field alert → badge). To honor the rule fully, `ngx-decaf-math-input` (library, `src/math`)
  would need to expose/own its parse error so a crud-field can render it in the field error
  slot (precedent: `ngx-decaf-camera` renders its own error). Owner picks: converge now with
  badge presentation, or make the widget field-error-capable first. Size S (converge) / M
  (widget change).

### C11 — Canvas / builder tool surfaces — KEEP (not forms)

- `src/builders/dashboard/builder-dashboard.component.html:71-197` (settings checkboxes + 4
  selects reconfigure the gridstack live), palette search
  (`graph-renderer.component.html:204`), annotations textarea (`:118`), dev snapshot textarea
  (`:805`), headerbar inline name/tag editors + hidden import file input
  (`graph-headerbar.component.html:27-35`, `:71-80`, `:290-295`), io-viewer search + page-size
  select (`graph-io-viewer.component.html:123`, `:274-285`), cron-builder preset/field inputs
  (`cron-builder.component.html:55-73`, `:204-211`) — live toolbars, canvas annotations and
  widget internals. The sanctioned way a widget becomes a crud-form field already exists:
  `ngx-decaf-cron-selector-field` consumed by `MedicationScheduleModel`
  (`src/app/models/MedicationScheduleModel.ts:53-57`).

## Roadmap

Delivery standard for EVERY step (owner rule 2026-12-11): delegate updates specs, stories and
READMEs in the same change; before/after screenshots of the page (same state, 1440x900) are
attached; the report names the URL and the exact element to validate; then ALL gates once at
the end — `npm run lint`, `npx tsc -p tsconfig.app.json --noEmit`,
`npx tsc -p tsconfig.spec.json --noEmit`, `npm run test:fast`, `npm run test:app`,
`npm run build:lib`, `npm run storybook:build` (one heavy job at a time) — fixed and rerun
until green; then **STOP for orchestrator review and owner validation before the next step
starts**. Commit message `DECAF-26 <summary>` (no attribution lines). The main agent never
implements (Delegation Lock).

1. **Step 1 — Calendar: route `CalendarPageModel`, converge `/features/calendar` (C2).**
   Files: `src/app/AppRoutes.ts` (add models-group entry for `CalendarPageModel`),
   `tests/playwright/**` calendar specs retarget, page docs. Acceptance: model route renders
   controls + calendar + badges; add/remove event and range selection behave like the
   hand-written page; hand-written page removed (owner-confirmed). Depends on: the owner's
   route decision (TICKET-11-12-2026-03) — if `CalendarPageModel` stays unrouted, this step is
   void and the add-event form keeps its hand-written twin.
2. **Step 2 — Barcode: converge `/features/barcode` onto `models/barcode-model` (C3).**
   Files: `src/app/AppRoutes.ts`, remove `src/app/pages/barcode`, retarget specs/stories.
   Acceptance: live preview + char count on the model route; scale control is
   `ngx-decaf-range`. Depends on: step 1 pattern (route convergence recipe), no code deps.
3. **Step 3 — Gantt page: converge `/features/gantt` onto `models/gantt-model` (toolbar part).**
   Files: `src/app/AppRoutes.ts`, remove `src/app/pages/gantt`, retarget specs/stories.
   Acceptance: view-scale select + last-event badge model-driven; chart interactions
   (select/date/progress commit) unchanged. Depends on: step 1-2 recipe. NOTE: the task
   detail panel (C1) is NOT part of this step.
4. **Step 4 — Charts: converge `/features/charts` onto `models/charts-model` (C4).**
   Files: `src/app/AppRoutes.ts`, remove `src/app/pages/charts` + `charts.page.spec.ts`
   retarget. Acceptance: editable-table grid, add/remove row, family toggles and curve
   controls behave identically; chart error surfaces via the model route's error badges.
   Depends on: steps 1-3 (same recipe).
5. **Step 5 — Gantt task detail panel: model-driven mini crud-form (C1).** M, first step
   touching library code. Files: `src/gantt/components/gantt/gantt.component.html`,
   `gantt.component.ts`, new `gantt-task-detail.model.ts` + handler, `gantt.component.spec.ts`
   (rewrite the rejection test), gantt README. Depends on: `BUG-11-12-2026-07` owner decision
   (same template region) landing first; owner confirmation that the panel becomes
   library-owned model + handler. Acceptance: rejection reason renders in the field's error
   slot; commit outputs and readonly mode unchanged; pixel-compare of the open panel.
6. **Step 6 — Storyboard: promote name+confirm out of `app-storyboard-demo` into
   `StoryboardPageModel` (C5).** Files:
   `src/app/models/StoryboardPageModel.ts`, `src/app/handlers/StoryboardHandler.ts`,
   `src/app/components/storyboard-demo/storyboard-demo.component.ts` (+ theme, spec, README),
   stories. Depends on: step 1-4 recipe; owner keeps `models/storyboard` as the storyboard
   route. Acceptance: tutorial highlights `[data-tutorial="confirm"]` and completes;
   `storyboard-confirmed` still renders; status panel untouched.
7. **Step 7 (optional, owner-decided) — Math: converge `/features/math` onto
   `models/math-model` (C10).** Two variants: (a) plain convergence, evaluation error becomes
   the output badge (small presentation change, S); (b) first make `ngx-decaf-math-input`
   field-error-capable in `src/math`, then converge (M). Owner picks the variant.
8. **Step 8 (blocked) — Graph run-input panel (C6).** Only after the owner decides to build
   the runtime-generated model/definition capability for crud-form; must update
   `08-graph-design.md` in the same change. Do not schedule until then.

## Out of scope / kept as is

- `/login` hand-written page (outside features/models): already has the model twin
  `/login-form` (`LoginForm` + `LoginHandler`); the plain login page stays by design.
- `src/terminal/**` — no route in `AppRoutes.ts`; not a feature/model page.
- Demos/layouts/handlers route groups — already model-driven
  (`CategoryModel`, `FieldSetModel`, `EmployeeModel`, `HandlersDemoModel`, ...).
- All KEEP verdicts above (live control surfaces, canvas tools, widget internals).

## Open questions for the owner

1. **Which hand-written feature pages will be removed before this work starts?** Removing any
   of these drops its step: `/features/calendar` (step 1 — but note `CalendarPageModel` has NO
   route today; removing the page without adding the route deletes the only converted
   calendar form), `/features/barcode` (step 2), `/features/gantt` (step 3), `/features/charts`
   (step 4), `/features/math` (step 7). The route-less pages (`/features/storyboard`,
   `/features/code-editor`, pages/kanban) — remove or restore?
2. `BUG-11-12-2026-07` standalone error contract (`errorId` input vs crud-form conversion) —
   decision gates step 5 (gantt detail panel).
3. Gantt detail panel (C1): is a library-owned model + handler inside `src/gantt` acceptable,
   or should the panel keep its hand-written fields and only the error linkage get fixed?
4. Graph run-input panel (C6): invest in runtime-generated model/definition capability, or
   keep the reactive form as canvas tool?
5. Math (C10): badge presentation (a) or field-error-capable widget first (b)?

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change
that completes it.

STATUS: DONE
