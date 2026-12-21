# REPORT — TICKET-11-12-2026-04 (C2 Calendar and C5 Storyboard only)

**Base commit:** 3ad641afcc4e49dcad953d8896dee0ed799ad62e
## Playbook: feature
**Route:** ticket (the open artifact is the source, not rewritten). Branch `DECAF-26_control-size-tokens`, in place.
**Owner's words:** "dos que vc colocou, apenas calendar e story board, depois fecha o ticket". C1, C6, harness-ui and
widgets are out of scope, get no new ticket; the ticket is archived at the end.

## Trace
- `/features/calendar` (`src/app/AppRoutes.ts:135-139`) loads the hand-written `CalendarPage`. `CalendarPageModel` +
  `CalendarHandler` exist with no route and no `ngxProviders`.
- `ngx-decaf-calendar` is a secondary entry (not boot-served). Only `CalendarPage` imports `DcfCalendarComponent` as a
  value; the handler imports types only. Without `static ngxProviders` the model route cannot render the grid.
- `/features/storyboard` is already `StoryboardPageModel`; name + confirm live inside `app-storyboard-demo`
  (`storyboard-demo.component.ts:29-43`), wired by `StoryboardHandler`.
- Tutorial targets: `#tutorial-name`, `[data-tutorial="confirm"]`, `[data-tutorial="playground"]`,
  `.dcf-storyboard-model-controls`. A `@uielement` passes inputs only, so it cannot set a `data-*` attribute.

## Data shape
Declarative model fields with handler-held state (`CalendarPageModel` pattern): name input and confirm button become
`StoryboardPageModel` fields; `app-storyboard-demo` becomes a read-only status panel.

## Throughput
- blocking first steps: none.
- independent workstreams: calendar and storyboard touch disjoint files.
- shared mutable state: none (`tests/playwright/**` belongs to another agent: not touched).
- smallest safe decomposition: one implementer, two slices (calendar, storyboard), small enough to run in sequence.

## Decision
No proposals subagent: the owner fixed the shape (D1, D3).
- Calendar: route `CalendarPageModel` at the same path `calendar`, `isCrud: false`, menu unchanged; delete the page.
  `static ngxProviders = [DcfCalendarComponent]`; `selectionMode: 'range'` and `minDate` (today) as `@uielement` props.
- Storyboard: the confirm step targets a class hook `.dcf-storyboard-model-confirm` (same style as the other model
  hooks); name keeps `#tutorial-name` via the `for` input; `data-tutorial="playground"` stays on the status panel.
- DECISION FLAGGED FOR REVIEW: retire the page accepting the model's existing gaps (no per-event list/remove, only
  "Clear date"; event titles not visible; no selected-range readout; no intro) vs build an app event-list component
  first. The owner asked to route the existing model; a new component is new scope.
- DECISION FLAGGED FOR REVIEW: calendar status/count badges stay English-only (`CalendarHandler` strings, page was
  translated en/pt) vs translate them in this task (handler + en.json + pt.json = 12 files, which would make it a spec).
- DECISION FLAGGED FOR REVIEW: `.dcf-storyboard-model-confirm` replaces `[data-tutorial="confirm"]` vs a library change
  to let a button carry data attributes (out of scope).
- Unused i18n keys (`calendarPage.*` page-only keys, `storyboardPage.demo_title`/`demo_intro`) are left in place.

## Live scenario
See REVIEWER-PROMPT.md.

## Baseline gates (at base)
| Gate | Result |
| --- | --- |
| `npm run test:app` (67 files, 385 tests) | pass (`evidence/baseline-test-app.log`) |
| `npx tsc -p tsconfig.app.json --noEmit` | pass |
| `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| `rtk proxy npm run lint` | pass |

## Complexity
5/10 — 9 non-test files, no one-way door; risk is engine rendering (component registration, tutorial selectors on
rendered DOM) that unit tests with fakes do not cover.

## Regression test
required: `src/app/models/ngx-providers.spec.ts` (CalendarPageModel lists the calendar component), `AppRoutes.spec.ts`
(`calendar` resolves `CalendarPageModel`), `StoryboardHandler.spec.ts` (name input + confirm click set
`confirmedValue`; every tutorial target selector exists in the rendered model controls). Guards changed behaviour.

## Tokens
- planner: not available
- implementer: not available

## Implementer completion

### What was built

- **C2 Calendar:** `/features/calendar` is now a lazy model route rendering `CalendarPageModel`
  (`isCrud: false`, `title: 'menu.calendar'`, menu unchanged). `CalendarPageModel.static ngxProviders`
  registers `DcfCalendarComponent` from `src/calendar/components/calendar/calendar.component.ts`; the
  `grid` field carries `selectionMode: 'range'` and `minDate: CalendarHandler.todayKey()`. The
  hand-written `src/app/pages/calendar/` (`calendar.page.ts/.html/.scss/.spec.ts`) was deleted with
  `git rm`.
- **C5 Storyboard:** `StoryboardPageModel` gained `personName` (`ngx-decaf-input`, `for:
  'tutorial-name'`, label/placeholder i18n keys, `@uionrender`) and `confirm` (`ngx-decaf-button`,
  label `storyboardPage.confirm`, primary/outline, `className: 'dcf-storyboard-model-confirm'`,
  `@uionclick`) between `controls` and `demo`. `StoryboardHandler` captures the input by
  `inputEvent` + `label() === 'storyboardPage.name_label'`, mirrors the text into a static
  `personName` and back into the input `value.set`, resets the static on capture, and confirms it
  into `demo.confirmedValue` from `handleClick` case `confirm`. The confirm tutorial step targets
  and whitelists `.dcf-storyboard-model-confirm`; `#tutorial-name` and
  `.dcf-storyboard-model-controls` stay. `app-storyboard-demo` is now the status panel only
  (status, active step, last event, `storyboard-confirmed`), root keeps
  `data-tutorial="playground"`.

### Data shape

`StoryboardPageModel` fields: `intro`, `controls` (`@uichild`), `personName`, `confirm`,
`demo` (`app-storyboard-demo`), `tutorial`. Handler statics: `tutorial`, `demo`, `nameInput`,
`personName`, `buttons`. `DemoView` now exposes only `confirmedValue`, `statusKey`, `activeStep`,
`lastEvent`; `personName`/`nameInputEvent`/`confirmEvent` were removed from the demo shape.

### Deviations and flagged decisions

- `DECISION FLAGGED FOR REVIEW: src/app/handlers/CalendarHandler.ts and its spec changed outside the
  listed files vs leaving the signal reads as-is —` the newly reachable route exposed a real defect:
  Angular model signals have no `.get()`, so `calendarEvents.get?.() ?? []` always returned `[]`
  (event count showed `0 events on this date` with seeded markers on screen, and add/clear replaced
  the whole event list). The handler now reads model signals as callables (`calendarEvents()`) and
  the spec fakes mirror the real callable signal shape. Committed as `dd0fa7f7`.
- `DECISION FLAGGED FOR REVIEW: personName/confirm on separate rows 3 and 4 (personName full width,
  confirm auto width), shifting demo/tutorial to rows 5/6 vs sharing one row —` matches the old
  playground stack (full-width input above a left-aligned confirm button).
- `DECISION FLAGGED FOR REVIEW: appStoryboardDemoTheme.grid changed to 'grid gap-4' vs keeping the
  two-column grid —` the status panel is now the only child; keeping `grid-cols-[2fr_1fr]` would
  leave it in the narrow left track. Removed unused slots `playground`, `title`, `intro`, `nameWrap`.
- `DECISION FLAGGED FOR REVIEW: reset-on-capture resets the static personName only vs also writing
  '' to the captured input's value —` a newly rendered field starts empty already; writing back on
  every capture could wipe an existing value if the hook fired again on the same instance.
- The `CalendarHandler` status/count strings stay English-only (planner-flagged decision, kept).

### Live scenario result (owner dev server :8110)

- `/features/calendar`: card title, title input, color select, Add/Clear/Reset buttons, month grid
  with today (2026-12-21) selected and seeded markers (18, 21, 23, 26), date/count badges
  (`2026-12-21`, `1 event on this date`); past days disabled. Typed "Live check" + Add event →
  count `2 events on this date`, input cleared. Clear day events → `0 events on this date`.
  Clicked 22 then 23 → gridcells show `Range start` / `Range end` with range classes. 0 console
  errors.
- `/features/storyboard`: Start → Next highlighted `#tutorial-name`; typed "Demo user" → Next
  highlighted the Confirm button (`.dcf-storyboard-model-confirm`); click Confirm → "Value
  confirmed: Demo user"; bubble Next → step "Tour complete"; End → status "Completed", last event
  "Tutorial finished: Completed". Left via the Calendar menu and returned: clicking Confirm still
  confirms "Demo user". 0 console errors.

### Reference Map (opened this run)

- Target: `src/app/models/CalendarPageModel.ts:43-95` (controls fields), `:112-139` (grid/badges),
  `:148-169` (root); `src/app/models/StoryboardPageModel.ts:77-118`; `src/app/AppRoutes.ts:135-139`
  (calendar entry); `src/app/components/storyboard-demo/storyboard-demo.component.ts:23-70`.
- Analog: `src/app/models/CalendarPageModel.ts:43-70` + `src/app/handlers/CalendarHandler.ts:173-183`
  (input captured by label, button click by property); `src/app/models/StoryboardPageModel.ts:84-91`
  (`ngxProviders` doc pattern); `src/app/AppRoutes.ts:105-112` (storyboard model route).
- Kit primitives: `ngx-decaf-input`, `ngx-decaf-select`, `ngx-decaf-button`, `ngx-decaf-badge`,
  `ngx-decaf-section`, `ngx-decaf-calendar`, `ngx-decaf-storyboard-tutorial`, `app-storyboard-demo`.
- Inherited tokens/styles: Tailwind utilities in `theme.ts`; no new colors or fixed sizes.
- Facts verified: `src/lib/directives/form-field/form-field.directive.ts:198-209` (`for` → id),
  `src/lib/components/form-elements/input-field/input-field.component.html:51` (`[id]="inputId()"`),
  `src/lib/components/button/button.component.ts:137` (`className` input),
  `src/calendar/components/calendar/calendar.component.ts:104` (`selectionMode` input) and
  `:253-267` (range still emits `dateSelectedEvent`).
- Repository rules applied: `decaf-angular-pages`, `decaf-angular-renderer` (+
  `handler-driven-state.md`), `decaf-angular-component`, `decaf-angular-styling`,
  `decaf-angular-testing`, global `angular`/`typescript`.

### Deviations from the analog and why

- Storyboard fields are direct root-model fields (as requested) instead of a hosted controls
  component; the input/confirm layout rows were chosen to preserve the old vertical stack.
- Calendar model route keeps the model's existing controls layout; the hand-written page's intro,
  event list and range readout are the planner-flagged gaps.

### Quality checklist

- Decoration: verified — no new decorative elements; removed the playground card surface, status
  panel uses the existing theme slot.
- States and feedback: verified — status panel keeps idle/running/completed states and confirmed
  message; calendar empty state is `0 events on this date`; add clears input and updates count.
- Accessibility: verified — input label bound through `for="tutorial-name"` (label `for`/input `id`
  both rendered), confirm button has visible translated text, keyboard Enter starts the tutorial
  and Tab reaches the color select on calendar; kit components keep focus rings; labels do not wrap
  at 390px (verified in narrow screenshots). Loading/error states not changed (not checked as no
  async view changed).
- Screenshots (task `evidence/`, never committed), pairs by state:
  - `before-calendar-1440-light.png` ↔ `after-calendar-1440-light.png`
  - `before-calendar-1440-dark.png` ↔ `after-calendar-1440-dark.png`
  - `before-calendar-390-light.png` ↔ `after-calendar-390-light.png`
  - `before-calendar-390-dark.png` ↔ `after-calendar-390-dark.png`
  - `before-storyboard-1440-light.png` ↔ `after-storyboard-1440-light.png`
  - `before-storyboard-1440-dark.png` ↔ `after-storyboard-1440-dark.png`
  - `before-storyboard-390-light.png` ↔ `after-storyboard-390-light.png`
  - `before-storyboard-390-dark.png` ↔ `after-storyboard-390-dark.png`
- Kit findings: none new.

### Gates (final head `bd3acb54`, run one at a time)

| Gate | Duration | Result |
| --- | --- | --- |
| `npm run test:app` | 42.5s | pass — `Test Files 66 passed (66)`, `Tests 387 passed (387)` (`evidence/after-test-app.log`) |
| `npx tsc -p tsconfig.app.json --noEmit` | 4.6s | pass, empty output (`evidence/after-tsc-app.log`) |
| `npx tsc -p tsconfig.spec.json --noEmit` | 12.6s | pass, empty output (`evidence/after-tsc-spec.log`) |
| `rtk proxy npm run lint` | 12.3s | pass — `All files pass linting.` (`evidence/after-lint.log`) |

Before/after: planner baseline `npm run test:app` was 67 files / 385 tests; after C2+C5 it is 66
files / 387 tests (calendar page spec deleted, storyboard handler specs rewritten/added).

### Commits

- `32629eee` — `DECAF-26 feat(calendar): route CalendarPageModel and retire the hand-written page`
- `e2917d5a` — `DECAF-26 feat(storyboard): promote name and confirm into the page model`
- `dd0fa7f7` — `DECAF-26 fix(calendar): read model signals as callables in CalendarHandler`
- `bd3acb54` — `DECAF-26 docs(storyboard): document StoryboardHandler capture and click members`

### Documented symbols

- `CalendarPageModel.ngxProviders` (new JSDoc) and the module header of `CalendarPageModel`.
- `StoryboardHandler` module/class docs, `StoryboardHandler.nameInput`, `StoryboardHandler.personName`,
  `StoryboardHandler.render`, `StoryboardHandler.handleClick`.
- `AppStoryboardDemoComponent` module/class docs and `README.md`; `appStoryboardDemoTheme` comment.

### Playwright follow-up (do NOT edit yet — belongs to TICKET-11-12-2026-03)

- `tests/playwright/features/calendar.browser.spec.ts` — `GRID` and `calendar-*` testids no longer
  exist (use `ngx-decaf-calendar`); the non-skipped roving-tabindex test is affected.
- `tests/playwright/features/routes.smoke.spec.ts` — calendar `ready` selector (:26); check
  storyboard (:24).
- `tests/playwright/features/new-pages.a11y.spec.ts` — calendar (:164) and storyboard (:134), both
  skipped.
- `tests/playwright/features/new-pages.browser.spec.ts` — storyboard lifecycle (:255), skipped.

## Review round 1 fixes (commit `ffdaf764`)

- **F1 — Calendar color select.** Root cause: `ngx-decaf-select` inherits `inputEvent` from
  `DcfFormFieldDirective`, so the title-capture branch matched the select and returned before the
  `changeEvent` branch. Fixed in `src/app/handlers/CalendarHandler.ts`: the input branch is gated
  by `label() === 'calendarPage.event_title_label'` (no early return for other fields); the color
  select branch captures the select and calls its real write path `handleSelect(value)` instead of
  the nonexistent `handleSelectOption`; `applyDefaults()` uses `handleSelect(DEFAULT_COLOR)` and a
  fresh select capture applies the current color so the trigger shows the default.
- **F2 — `CalendarHandler.spec.ts` fake select.** `fakeSelect` now mirrors `ngx-decaf-select`:
  inherited `inputEvent`, `changeEvent`, callable `value` and `handleSelect`; the reset test asserts
  `handleSelect('#2563eb')` and the value; a new test proves the select is captured despite
  `inputEvent` and that a picked color (`#16a34a`) lands on the new event; another asserts the
  default color is applied on capture.
- **N1 — Storyboard fresh-instance re-entry.** `StoryboardHandler` no longer clears the static
  `personName` on capture; it writes the stored name into the newly captured input through
  `setValue()` (falls back to `value.set`), which updates the bound form control and the native
  input. `StoryboardHandler.spec.ts` now asserts the restored name and confirmation on a new input.
  This supersedes the earlier flagged "reset on capture" decision.
- **N2** (minDate evaluated at module load) and **N3** (pre-existing shell overlay) left as notes.

Live check on owner dev server `:8110` (browser headless, DOM click for the confirm button where
the pre-existing collapsed-sidebar overlay intercepts pointer events — N3):

- Calendar: initial trigger `Event color\nBlue`; picked Green → added "Green check" → new day
  marker style `background: rgb(22, 163, 74);`, count `2 events on this date`; Reset calendar →
  trigger `Event color\nBlue`, count `1 event on this date`; 0 console errors.
- Storyboard deep-link flow (`/features/calendar` → menu storyboard → type "Demo user" → Confirm →
  menu calendar → menu storyboard): restored input value `Demo user`; Confirm again →
  "Value confirmed: Demo user"; 0 console errors.

Gates at `ffdaf764`:

| Gate | Duration | Result |
| --- | --- | --- |
| `npm run test:app` | 41.2s | pass — 66 files, 389 tests (`evidence/round1-head-test-app.log`) |
| `npx tsc -p tsconfig.app.json --noEmit` | 4.5s | pass, empty (`evidence/round1-head-tsc-app.log`) |
| `npx tsc -p tsconfig.spec.json --noEmit` | 11.7s | pass, empty (`evidence/round1-head-tsc-spec.log`) |
| `rtk proxy npm run lint` | 12.1s | pass — `All files pass linting.` (`evidence/round1-head-lint.log`) |

Tokens: implementer not available.
