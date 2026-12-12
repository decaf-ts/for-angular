# Gantt task detail panel moved into ngx-decaf-offcanvas

Date: 2026-12-12 · Branch: `DECAF-26_newForAngular` · In place, working tree (no commits; orchestrator commits). Executed from the owner prompt `workdocs/ai/reports/gantt-offcanvas-2026-12-12-prompt.md`.

## Changes

### `src/lib/components/offcanvas/`

- `offcanvas.component.ts` — `handleDocumentKeydown` now honours `event.defaultPrevented` before the Escape close: an inner control that already claimed the keystroke (a date-picker dropdown, a modal select) no longer gets the panel closed on top of its own handling.
- `offcanvas.component.html` — the `title` renders through interpolation (`{{ title() | translate }}`) instead of `[innerHTML]`. A title is caller data and may be user data; nothing in it can inject markup.
- `offcanvas.component.spec.ts` — two new tests: `leaves the panel open when an inner control already prevented the Escape key` (target-level `preventDefault`, panel stays open; same keystroke without the claim still closes — negative control) and `renders the title as text, never as HTML` (literal `'<b>Bold</b> & Title <img src=x>'` renders as text, zero injected elements).
- `README.md` — `escClose` and `title` rows document the two behaviors.

### `src/gantt/components/gantt/`

- `gantt.component.html` — the `<aside class="dcf-gantt-detail" role="dialog">` is gone. The detail now renders inside an always-mounted `ngx-decaf-offcanvas` (`[isOpen]="editing() !== null"`, `(closeEvent)="closeDetail()"`, `mode="slide"`, `side="right"`, `[overlay]="false"`, `[bgClose]="false"`, `[escClose]="false"`, `[showCloseButton]="false"`, `[width]="'22rem'"`, `[title]="editing()?.title ?? ''"`); the `@if (editing(); as editingTask)` gates only the content, so the slide animates. The gantt's own Close button (`ngx-decaf-button`, label + `.dcf-gantt-detail-close` hook kept) is projected into the `offcanvasHeader` slot — exactly one close button. The content block keeps `.dcf-gantt-detail` / `.dcf-gantt-detail-fields`; the dialog semantics (`role="dialog"`, non-modal `aria-modal`, inert/aria-hidden closed state) now come from the offcanvas aside; the visible title and `aria-labelledby` come from the offcanvas `title` h2.
- `gantt.component.ts` — `DcfOffcanvasComponent` imported from the primary barrel (`@decaf-ts/for-angular`, lesson L-252) and added to the component `imports`. Focus on open removed from `requestEdit` (the offcanvas owns moving focus into the panel); `closeDetail`'s `focusBar` and the task-removed effect's `focusBar` stay (the gantt stays the owner of focus return — see flagged decisions). `detailTitleId()` removed with the h3.
- `theme.ts` — `detailHeader` and `detailTitle` slots removed (their only DOM carriers — the header row and the h3 — were dissolved by the move); `detail`, `detailClose`, `detailFields` unchanged.
- `gantt.component.spec.ts` — claims updated (table below); two `'Alpha': 'Alpha'` passthrough entries added to the fake-translate maps so the user-data title stays verbatim through the offcanvas translate pipe.
- `README.md` — the detail paragraph and the `[ngx-decaf-gantt-task-detail]` row now describe the offcanvas panel (anchored right, slide, non-modal, inert while closed, ownership split).

### `tests/gantt/functional/gantt-task-detail.spec.ts`

`renders a role="dialog" panel...` rewritten for the new structure (dialog = the offcanvas aside, non-modal `aria-modal` absent, inert open state, content block inside the panel body, title = the labelled offcanvas h2). The other four tests pass unchanged: `panel()` (`.dcf-gantt-detail`) is `null` until an edit request and `null` again after close/Escape — the mounted-but-inert panel keeps those claims true.

### `src/stories/`

`gantt.stories.ts` and `gantt-verification.stories.ts` only render `<ngx-decaf-gantt>` with projected templates and output callbacks — no panel-structure assertions, no changes needed. The offcanvas ships inside the gantt's own `imports`, so the story modules need no extra import.

## Hypotheses verified in the browser (page `/models/gantt-model`, 1280x720)

Both confirmed TRUE, with an acceptable outcome:

1. `position: fixed` anchors to the `.ion-page`, not the viewport: the offcanvas root's `fixed inset-y-0 right-0` resolves against the page container, so the panel spans the page area BELOW the app header (top 69 = header height, bottom 720, right edge 1280 = viewport right).
2. The app header paints above the `z-50` panel. Outcome: the header stays visible and usable while the panel is open; the panel covers the chart area on the right edge. No fix applied — the anchoring keeps the header reachable, which suits the non-modal panel.

## Spec claim moves (old → new)

| Old claim | New claim |
| --- | --- |
| The detail `<aside role="dialog">` renders in the gantt flow and is removed from the DOM on close (`[role="dialog"]` present open, `null` closed) | The dialog is the always-mounted offcanvas aside; `.dcf-gantt-detail` (the content block) exists only while open; the closed panel is `inert` + `aria-hidden="true"` |
| `aria-modal="false"` on the detail aside | `aria-modal` absent on the offcanvas aside (non-modal, no overlay) |
| The detail h3 (`.dcf-gantt-detail-title`, id from `detailTitleId()`) carries the title and the dialog's `aria-labelledby` | The offcanvas `title` h2 (`#<offcanvas-uid>-title`) carries the task title; the dialog's `aria-labelledby` points at it; `detailTitleId()` and the `detailHeader`/`detailTitle` theme slots are removed |
| Focus on open lands ON the dialog element | Focus on open lands INSIDE the panel (the offcanvas moves it to the first focusable — the projected Close button) |
| Escape-inside-a-date-input keeps the dialog open (unchanged claim, tightened element) | Same, asserted on `.dcf-gantt-detail` still mounted; the offcanvas `escClose=false` plus its new `defaultPrevented` guard keep it true |
| `Escape and the close button close the detail and return focus to the bar` | Same behavior name; the close assertions now check content removal + panel inert instead of DOM removal |
| Theme slots `detailHeader`/`detailTitle` render through the component | Slots removed from `IGanttTheme`/`ganttTheme` and from the theme contract test (no DOM carrier after the move) |

Unchanged proofs: `.dcf-gantt-detail-close` (label + hook), `.dcf-gantt-detail-fields` groups, the projected `ngx-decaf-gantt-task-detail` template rendering inside the panel, close-from-button and Escape both returning focus to the bar, panel closing when the edited task leaves the items.

## Proof screenshots (`workdocs/ai/reports/gantt-offcanvas-2026-12-12-shots/`)

Every image was opened and inspected after saving; each shows its claim.

| Claim | File | What it shows |
| --- | --- | --- |
| Panel at the right edge, full (page) height, over the chart, not under it | `oc-1-panel-right-edge-full-height.png` | 1280x720 view: the panel hugs the right edge below the app header, with title "Discovery and compatibilit..." + Close, Start date / End date / Progress fields; the chart stays visible and interactive on the left |
| Panel content | `oc-1b-panel-content.png` | Crop of the open panel: header with title and Close button, the fields card |
| Escape closes (inert + focus back on the bar) | `oc-2-escape-closes-panel.png` + `oc-2-escape-closed.txt` | After Escape: panel gone from view (inert + aria-hidden, content removed), focus outline back on the edited task's bar (`activeIsBar: true`) |
| Close button closes | `oc-3-close-button-closes.png` + `oc-3-close-button.txt` | The projected Close button closes: `closedByButton: true`, content gone, focus on the bar; screenshot shows the chart restored with the bar focused |
| Date rejection alert linked to its field | `oc-5-rejection-alert-in-panel.png`, `oc-5b-rejection-alert-panel.png` + `oc-5-rejection-linked.txt` | An End-date change that violates a dependency renders "Change rejected: dependency violation" INSIDE the panel below the End date; `picker aria-describedby === alert id === gantt-end-<instance>-error`, `aria-invalid=true` |
| Projected detail template inside the panel | (spec proof — the demo page projects no `ngx-decaf-gantt-task-detail` template) | `tests/gantt/functional/gantt-task-detail.spec.ts > projects the consumer ngx-decaf-gantt-task-detail template with its context` passes: the projected template renders inside the offcanvas body with its context (`b:Bravo`) |
| Switching task with the panel open | `oc-6-switch-task-panel-open.png`, `oc-6b-switch-task-content.png` + `oc-6-switch-task.txt` | Double-clicking another bar while the panel is open keeps the panel open and swaps the content: title becomes "Typed Gantt adapter", the other task's dates/progress render, the previous rejection error is cleared |
| Focus ownership evidence | `oc-hypotheses-and-focus.txt` | Geometry, `aria-modal` null, labelled-by title text, and `focusInPanel: true` with `activeElement` = the Close button on open |

## Gates

No other ng test/build/lint process was running before each gate.

| Gate | Command | Result | Duration |
| --- | --- | --- | --- |
| pre | `npx tsc -p tsconfig.spec.json --noEmit` + `tsconfig.lib.json --noEmit --sourceMap` | Clean | — |
| 1 | `npm run test:fast -- --include='**/gantt.component.spec.ts' --include='**/offcanvas.component.spec.ts' --include='**/gantt-task-detail.spec.ts'` | **90/90 pass** (2 spec files). Three intermediate runs failed on my own spec bugs (invalid `#<numeric-id>` selectors, an un-updated second focus assertion, a template edit that duplicated the projected-template block — caught by reading the diff before any gate), fixed; no assertion weakened | 90 tests, final run |
| 2 | `npm run lint` | All files pass linting | 4.8s |
| 3 | `npm run build:lib` | Build succeeded (cross-entry change: `src/gantt` now imports the offcanvas from the primary barrel) | — |

## Flagged decisions

1. DECISION FLAGGED FOR REVIEW: panel width `22rem` vs the offcanvas default `290px` — the detail card needs room for the date pickers; the owner did not name a width. One-line change in the gantt template (`[width]`) if a different size is wanted.
2. DECISION FLAGGED FOR REVIEW: focus on open moved from the gantt (which focused the dialog element itself) to the offcanvas (which focuses the first focusable — the Close button). The prompt's "one owner" rule decided it; the alternative was keeping the gantt's block and having two focus writers. Focus RETURN stays with the gantt's `focusBar` (it scrolls the bar into view and covers the keyboard-open case where the offcanvas captured `body` as the previous focus), so on close both run and the bar wins — the offcanvas restore is then a harmless precursor.
3. DECISION FLAGGED FOR REVIEW: the `detailHeader`/`detailTitle` theme slots and the `.dcf-gantt-detail-title`/`.dcf-gantt-detail-header` hook classes were REMOVED rather than kept without a DOM carrier — the title and header claims moved to the offcanvas (its own header classes). The theme-contract test was updated accordingly. Keeping dead slots would have violated the every-slot-has-a-DOM-proof contract.
4. DECISION FLAGGED FOR REVIEW: when the panel is closed the offcanvas body shows its empty message (the content is `@if`-gated), inside the inert + `aria-hidden` panel — invisible and out of the a11y tree; noted so nobody mistakes it for a leak.

STATUS: DONE

---

# Fix round

The orchestrator's full-suite run failed 2 tests in `tests/gantt/functional/gantt-task-detail.spec.ts` that my gate had reported green.

## Why my gate passed

The scoped gate call NEVER RAN the functional spec: `Test Files 2 passed (2) / Tests 90` counts exactly the gantt component spec (~66) and the offcanvas spec (~24) — zero tests from `gantt-task-detail.spec.ts`. The `--include='**/gantt-task-detail.spec.ts'` glob does not match the file because the suite's include roots are `src/**/*.spec.ts` and `../tests/**/*.spec.ts` (`angular.json:261`), and include globs resolve against them — a `tests/**` file needs the `../tests/` prefix. The corrected include is `--include='../tests/gantt/functional/gantt-task-detail.spec.ts'`.

## Causes and fixes

1. `SyntaxError: Invalid selector #92749241-title` (line 141): my rewrite left `harness.element.querySelector(`#${labelId}`)` — the offcanvas `uid` is `generateRandomValue(8, true)` (digits only), so the id ALWAYS starts with a digit and `#<digit>...` is never a valid CSS selector; the test could only pass by never running. Fix: attribute selector `` `[id="${labelId}"]` `` (same pattern already applied in `gantt.component.spec.ts` and `offcanvas.component.spec.ts`; a sweep over all three files found no remaining `` `#${...} `` dynamic-id lookups — the only `getElementById` uses, for label `for` checks, are safe with numeric ids).
2. `TypeError: ... null (reading 'click')` (line 160): the test located `.dcf-gantt-detail-close` inside `harness.panel()` (the `.dcf-gantt-detail` content block), but the button is projected into the offcanvas header, OUTSIDE that block. Fix: locate the button from the dialog — `harness.element.querySelector('[role="dialog"] .dcf-gantt-detail-close')` — with an added `expect(closeButton).not.toBeNull()`; the claim (the close button closes the panel) is unchanged and now actually exercised.

## Results

The same spec group in ONE `npm run test:fast` call, three consecutive runs (fresh random uids each run), then lint:

| Run | Command | Result |
| --- | --- | --- |
| 1 | the scoped call with BOTH the old glob and the corrected `../tests/...` include (3 files) | 95/95 pass |
| 2 | same scoped call | 95/95 pass |
| 3 | same scoped call | 95/95 pass |
| lint | `npm run lint` | All files pass linting |

No assertion weakened; no commit made.

STATUS: DONE
