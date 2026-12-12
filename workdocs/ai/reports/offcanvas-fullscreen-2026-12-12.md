# `fullscreen` input on `ngx-decaf-offcanvas` (k1)

Owner task (2026-12-12), delegated prompt `prompts/offcanvas-fullscreen-k1.md`. Work tree
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, HEAD 4d4f4588. No commit.

## Task

Add input `fullscreen: boolean` (default `false`) to `ngx-decaf-offcanvas`. When `true`, the open
panel covers the full viewport height, INCLUDING the application header. Width, side and default
behaviour unchanged; `false` behaves exactly as today. Push-mode behaviour decided and flagged.

## Technique chosen and why

**The Popover API top layer (`popover="manual"` + `showPopover()`), applied to the positioning
ROOT while open.** The DOM is never moved.

Hypotheses from the prompt, checked and decided:

1. **Top layer + body-appended overlays paint under the panel — the hypothesis' premise does not
   hold for the real consumer.** The kit date-picker runs flatpickr in `static: true` mode
   (`src/lib/components/form-elements/date-picker/date-picker.component.ts:206`): the calendar
   renders INLINE inside the panel, not appended to `body`, so it paints WITH the top-layer panel.
   flatpickr's stylesheet also carries `z-index: 99999` (`node_modules/flatpickr/dist/flatpickr.css`),
   which would keep even a body-appended calendar above the `z-50` panel. The gantt's own
   select/input render inline (no `appendTo` in the kit select).
2. **Host-to-body teleport was REJECTED.** The gantt detail card provably depends on ancestor CSS
   custom properties: `theme.detail` uses `var(--gantt-color-*)` with no fallback, defined on
   `.dcf-gantt` (`src/gantt/components/gantt/gantt-theme.scss:1-36`) — an ancestor the teleported
   panel would lose. Generic enumeration of computed custom properties is not a reliable API, and
   a consumer patch (re-declaring vars) was outside this task's scope. Teleport would also need
   destroy-time cleanup (L-262).
3. **CSS-only escape was REJECTED.** `bottom: 0; height: 100dvh` inside the `.ion-page` containing
   block reaches the geometry, but the panel keeps painting inside the page stacking context —
   the header stays above it (verified fact from `gantt-offcanvas-2026-12-12.md`), which fails the
   "covers the header" requirement.

**The first live attempt put the popover on the `aside` (panel) and failed:** the UA stylesheet's
`[popover]` declarations (`inset: 0`, `width/height: fit-content`, `margin: auto`, `border`,
`padding`, `overflow: auto`, `background-color: Canvas`) win wherever author classes are silent —
the panel rendered left-anchored at a 352px right edge. Fix: the popover attribute goes on the
ROOT (which owns the fixed positioning and side classes) plus a `rootFullscreen` theme slot that
neutralizes the UA box (`left-auto`/`right-auto` per side, `bg-transparent`, `border-0`, `p-0`,
`overflow-hidden`). Geometry re-probed: top 0, bottom 720, right 1280 on a 1280x720 viewport.

Behaviour notes:

- `showPopover()` failure (or a runtime without the API) removes the attribute again — an unshown
  popover renders `display: none` and would swallow the panel. Hosts without the Popover API
  render today's fixed behaviour.
- On close the exit is DEFERRED: the panel slides out in the top layer first; `hidePopover()` runs
  on `transitionend` (`transform`, bubbled from the panel) or after a 320 ms fallback (reduced
  motion and engines without transitions never fire the event).
- Toggling while open works: on moves the open panel into the top layer, off leaves it
  immediately (panel stays open, returns to the page). Reopening during a pending exit cancels it.
- `push` mode ignores `fullscreen`: the panel is part of the flow and never leaves the layout.
- jsdom lacks the Popover API; the specs stub `HTMLElement.prototype.showPopover/hidePopover`
  (installed before fixture creation, restored in `afterEach`) and assert the contract through
  calls and attributes.

## Files changed

- `src/lib/components/offcanvas/offcanvas.component.ts` — `fullscreen` input, top-layer show/
  deferred hide, fullscreen effect (toggle while open), destroy cancels the pending exit,
  `rootFullscreen` extras in `rootClasses`.
- `src/lib/components/offcanvas/offcanvas.component.html` — `#root` template ref only.
- `src/lib/components/offcanvas/theme.ts` — `rootFullscreen` slot (UA neutralization, per side).
- `src/lib/components/offcanvas/offcanvas.component.spec.ts` — fullscreen describe (11 tests).
- `src/lib/components/offcanvas/README.md` — Fullscreen section, API row, gotchas, test list.
- `src/stories/offcanvas.stories.ts` — `fullscreen` arg + binding, `Fullscreen` story.
- `src/gantt/components/gantt/gantt.component.html` — TEMPORARY `[fullscreen]="true"` for the app
  proof, REVERTED (verified: the committed diff carries no fullscreen reference; the gantt ends
  byte-identical to its pre-task state apart from the k2 close-button change).

## Proof (one screenshot per claim)

Page `/models/gantt-model`, 1280x720, dev server already running (reused, never started/stopped).

| Claim | Evidence |
| --- | --- |
| Panel covers the header at full viewport height | `offcanvas-fullscreen-2026-12-12-shots/fs-1-panel-covers-header-full-height.png` — panel from top 0 to bottom 720, right edge 1280, app header overlapped; geometry probe: `top: 0, bottom: 720, height: 720, right: 1280`, `popover="manual"`. Image opened and confirmed. |
| Date picker calendar open and visible above the page | `fs-2-calendar-visible-in-panel.png` — October 2026 calendar fully visible inside the top-layer panel (flatpickr static mode: calendar is part of the panel, paints above the page). Probe: calendar `open`, visible, `calInsidePanel: true`. Confirmed. |
| `fullscreen=false` unchanged | `fs-3-fullscreen-false-unchanged.png` — panel starts below the app header (top 69 = today's behaviour), right edge 1280, no popover attribute. Confirmed. |
| Close leaves no leftover | `fs-4-close-no-leftover.png` — after Escape, panel `inert` + `aria-hidden`, content removed, `document.querySelectorAll('[popover]').length === 0`, chart restored and interactive. Confirmed. |

## Gates (one at a time, after both tasks — union run shared with k2)

| Gate | Command | Result |
| --- | --- | --- |
| 1 | `npm run test:fast -- --include='**/offcanvas.component.spec.ts' --include='**/gantt.component.spec.ts' --include='../tests/gantt/**/*.spec.ts'` | **155/155 pass** (5 spec files) |
| 2 | `npm run lint` (raw re-run to capture the real exit: `rtk proxy npm run lint`) | exit 0 — "All files pass linting" |

Pre-check runs during development (scoped): offcanvas spec 41/41, gantt spec 66/66,
gantt-task-detail 5/5. `npx tsc -p tsconfig.spec.json --noEmit` and
`tsconfig.lib.json --noEmit --sourceMap` clean.

NOT run: `npm run storybook:build` (the stories changed) — a permission-denied command outside
the pages' gate list; not worked around. The story edits are type-checked by nothing in these
gates (tsconfig.app excludes `src/stories`).

## Flagged decisions

1. DECISION FLAGGED FOR REVIEW: technique = Popover API top layer on the positioning ROOT, not
   host-to-body teleport. The teleport hypothesis (body-appended flatpickr painting under the
   panel) does not hold for this kit — the date-picker's flatpickr is `static: true` (inline) —
   while the teleport provably breaks the gantt's `--gantt-*` var styling (the k1 scope could not
   patch the gantt permanently). Trade-off: while a fullscreen panel is OPEN (top layer), OTHER
   body-appended overlays paint below it — including the kit toast/spinner when attached to
   `body`. Documented in the README.
2. DECISION FLAGGED FOR REVIEW: `fullscreen` is IGNORED in `push` mode. A flow panel cannot take
   the viewport without breaking its host layout; the consumer sizes it themselves. Tested.
3. DECISION FLAGGED FOR REVIEW: the deferred hide (320 ms fallback after `transitionend`) keeps
   the slide-out animation intact; a closed panel lingers in the top layer for at most ~300 ms
   (already translated off-screen, `pointer-events-none`).
4. DECISION FLAGGED FOR REVIEW: the "destroy leaves nothing in body" claim of the prompt was
   written for the teleport technique. With the top layer the equivalent cleanup is proven as:
   destroy cancels the pending deferred exit (no stray `hidePopover` later); real browsers close
   a popover by removing its node. TestBed keeps the destroyed host attached, so a
   `document.querySelector` absence assertion cannot prove it in jsdom — the spec proves the
   component's own cleanup instead (observation 0058 in the task-observer log).
5. DECISION FLAGGED FOR REVIEW: hosts without the Popover API silently get today's behaviour
   (no error). The Popover API baseline (Chrome 114+, Safari 17+, Firefox 125+) covers the
   targeted browsers; a degradation warning was deliberately not added.

STATUS: DONE
