# Offcanvas component — fix round report (2026-12-12)

Task source: ai-memory page `prompts/offcanvas-component-k2.md`
(`page_id 01a268b9-3789-70a1-b721-c868d4db2c1c`, read untruncated at 6 808 chars).
Previous round: `workdocs/ai/reports/offcanvas-component-2026-12-12.md`.

Scope honoured: only `src/lib/components/offcanvas/**`, `src/stories/offcanvas.stories.ts` and
this report were written. No git operation, no dependency install, no other file touched.

## D1 — outside close now confirmed on the document `click`

**What changed.** `pointerdown` still arms the outside target; the confirmation moved from
`pointerup` to a bubble-phase document `click` listener. The click runs after the target's own
handlers, so a toggle control that closed the panel itself is no longer flipped back open by its
`(click)`. Close happens only when the panel is still open, the click target is the armed target
and the event is not `defaultPrevented`. The `pointerup` listener is gone; teardown removes
exactly `keydown`, `pointerdown`, `click`, `focusin`.

**Files.** `offcanvas.component.ts` (`handleDocumentPointerUp` → `handleDocumentClick`, listener
set in the constructor, `bgClose` JSDoc), `offcanvas.component.spec.ts`, `README.md`.

**Specs proving it** (`offcanvas.component.spec.ts`):

- `lets the clicked toggle control close the panel instead of being flipped back open` — real host
  with a real `<button>` bound to `[(isOpen)]`, real `pointerdown` → `pointerup` → `click` order;
  ends CLOSED for both the host signal and the component.
- `closes on an outside click but not on a drag or a lone pointerup` — a lone `pointerup` closes
  nothing, a drag (down on one element, up on another, click on the common ancestor) does not
  close, and the same target on down + click closes.
- `does not close when the confirming click is default-prevented`.
- `does not close on outside clicks when bgClose is false`.
- `releases the document listeners and the scroll lock on destroy` — updated to the registered
  listener set (`click` replaces `pointerup`).

## D2 — `push` mode never closes on an outside click

**What changed.** One predicate, `canCloseOnOutside()` (`bgClose() && !isPush()`), now guards both
arming and confirmation. Escape and the close button are untouched. Documented in the `bgClose`
JSDoc, the README modes table and gotchas, and the `Push` story summary.

**Spec.** `never closes on an outside click in push mode, but Escape still closes` — full outside
pointer/click sequence leaves the panel open; Escape then closes it.

`DECISION FLAGGED FOR REVIEW: an outside click never closes a push panel, whatever bgClose is vs bgClose also applying in push — in push the panel is part of the layout and the user keeps working on the sibling content (first consumer: the Gantt chart next to its detail form), so a click on that content must not destroy the panel; orchestrator decision pending the owner's confirmation.`

## D3 — focus restore no longer steals focus from an outside control

**What changed.** `restoreFocus()` returns early unless, at close time, focus is inside the panel,
on the panel itself, or nowhere (`document.body` / no active element). The opener still regains
focus in the normal close path (Escape, close button, panel-internal action).

**Specs.**

- `moves focus into the panel on open and restores it on close` — existing normal path, still
  green.
- `leaves focus outside when the user closed the panel from an outside control` — focus moved to
  an outside input before the close; that input keeps focus.

## D4 — overlay focus containment is now tested

**What changed.** No implementation change was needed: the four specs pass against the existing
Tab and `focusin` logic. The previously `not checked` matrix row is now proven.

**Specs.**

- `wraps the overlay Tab focus from the last focusable element to the first and back` — Tab on the
  last focuses the first, Shift+Tab on the first focuses the last, both with the event cancelled.
- `keeps focus on the overlay panel when it has no focusable element` — Tab is cancelled and focus
  stays on the panel.
- `pulls focus back into the overlay panel when focus lands outside` — a `focusin` outside moves
  focus to the panel's first focusable element.
- `does not contain focus without the overlay` — Tab is not cancelled and focus stays outside; a
  `focusin` outside is ignored.

## Files changed

| File                                                       | Change                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------- |
| `src/lib/components/offcanvas/offcanvas.component.ts`      | D1, D2, D3: click confirmation, push guard, conditional focus restore. |
| `src/lib/components/offcanvas/offcanvas.component.spec.ts` | 21 tests (was 13); updated outside-click and teardown specs.         |
| `src/lib/components/offcanvas/README.md`                   | `bgClose` row, modes, accessibility, gotchas, tests section.          |
| `src/stories/offcanvas.stories.ts`                         | `Push` story JSDoc (outside click never closes).                     |

Public API unchanged: no input, output, slot, default or method added or removed.

## Gates

One at a time, output to `/home/demerson/.claude/jobs/56ad14d8/tmp/`.

| #   | Command                                                             | Result              | Duration                          |
| --- | ------------------------------------------------------------------- | ------------------- | --------------------------------- |
| 1   | `npm run test:fast -- --include='**/offcanvas.component.spec.ts'`   | PASS — 21/21, exit 0 | 22.4 s wall (19.1 s build, 2.10 s in-file) |
| 2   | `npm run lint`                                                      | PASS — exit 0 ("All files pass linting") | wall time not captured (first attempt denied by the sandbox classifier; the retry was not timed) |

Not run, per the prompt: `npm run build:lib`, full suite, `storybook:build`, `npm start`.

## Documented symbols

`offcanvas.component.ts` (JSDoc updated): `bgClose`, the constructor (document listener set),
`handleDocumentPointerDown`, `handleDocumentClick` (replaces `handleDocumentPointerUp`),
`canCloseOnOutside` (new), `restoreFocus`. The class-level JSDoc was re-read and remains accurate.
`src/stories/offcanvas.stories.ts`: `Push` story annotation. `README.md`: consumer API, modes,
accessibility, gotchas and tests sections.

## Flagged decisions

`DECISION FLAGGED FOR REVIEW: an outside click never closes a push panel, whatever bgClose is vs bgClose also applying in push — in push the panel is part of the layout and the user keeps working on the sibling content, so a click there must not destroy the panel (orchestrator decision pending owner confirmation).`

`DECISION FLAGGED FOR REVIEW: keeping the pointerdown arming instead of removing it — a pure click listener would close on a drag that ends outside the panel (the browser reports the common ancestor), so the armed target is what preserves the drag exemption.`

STATUS: DONE
