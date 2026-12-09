---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "modal dismisses and removes its overlay on destroy; specs C23 and C24"
---

# BUG-24-11-2026-01 — `DcfModalComponent` leaves its overlay behind when its host is detached while the modal is presented

## What was being done

On 2026-11-23, while resolving BUG-23-11-2026-07 (focus assertions flaky in the full suite: an orphan overlay keeps its focus trap active), the leaked overlays of every spec were traced with a temporary probe in the test setup. The reported failures came from the list item actions popover. The same trace showed a second source, the modal, which this report records.

## Symptom and evidence

A presented modal stays in the document after the component that owns it is gone, and its focus trap keeps pulling focus into it during later specs.

- `src/lib/components/modal/modal.component.html` lines 1-20: the modal is an inline `<ion-modal #component [isOpen]="isOpen()" (didDismiss)="handleDidDismiss()">`. Ionic moves a presented inline overlay to `document.body`, outside the DOM of the component, so it is not removed with it.
- `src/lib/components/modal/modal.component.ts` lines 461-463: `handleDidDismiss()` only calls `NgxRenderingEngine.destroyHostComponent(this)`. `src/lib/engine/NgxRenderingEngine.ts` lines 1035-1043 then removes the host element and destroys the component; nothing dismisses or removes the overlay itself. The component has no destroy handling.
- `src/lib/engine/NgxRenderingEngine.spec.ts` lines 1231-1252 ("review-leak: dismissing an engine-created modal removes its host element and detaches its view from ApplicationRef") calls `modal.handleDidDismiss()` directly, while the overlay is still presented. The test passes and leaves the `ion-modal` in the document.
- Trace of a full run (2026-11-23, before the harness guard neutralized it): the next spec file on the same runner thread started with `bodyOverlays=[#1<ion-modal by=src/lib/engine/NgxRenderingEngine.spec.ts :: NgxRenderingEngine.getModal (modal checks) > review-leak: ...>]`, and the orphan moved focus to the `ion-modal` host seven times while that file loaded. The unit-test runner shares one document between all the spec files of a thread.
- Tests of `src/lib/components/modal/modal.component.spec.ts` (C4 to C9) also end with a presented `ion-modal` under the document body; Angular's teardown destroys the component and leaves the overlay there until the harness removes it.
- Today only the global guard in `src/test-setup.ts` lines 25-33 hides the leak: after each test it dismisses and removes the overlays attached to the document root. A guard without its `present` neutralization let the orphan reappear in 3 of 4 full runs, because Ionic completes a presentation on a deferred animation frame and re-attaches a removed overlay.

Impact outside the tests: an application that destroys a modal's host while the modal is open (route change, engine-created modal whose host is detached without a real dismissal) keeps a visible, focus-trapping `ion-modal` on screen. `DcfModalConfirmComponent` shares the same base and template shape.

Reproduce: run `npx ng test app --no-watch` with a probe that lists the overlays under `document.body` at the start of each spec file; the file that follows `NgxRenderingEngine.spec.ts` on its thread starts with an `ion-modal` created by the `review-leak` test.

## Suggested fix / starting point

Same shape and same fix as the list item popover (BUG-23-11-2026-07): on destroy, when the modal is still open, dismiss the overlay, replace `present` on the dead element (the deferred presentation frame would re-attach it) and remove the element from the DOM. Add a spec that fails without the fix (present, destroy the fixture, assert no `body > ion-modal` remains and focus is free) and update the modal README. Decide separately whether the `review-leak` test should dismiss the overlay for real before calling `handleDidDismiss()`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (implementer agent, 2026-11-24): src/lib/components/modal/modal.component.ts dismisses its inline `ion-modal` when the component is destroyed with it presented, neutralises the deferred `present` and removes the element on the next frame (an immediate removal makes Ionic reject with 'framework delegate is missing'); element type added to the modal theme; two specs added (C23, C24) that fail without the fix; README updated. With the list-item fix this removes the two known sources of leaked overlays; the harness guard in src/test-setup.ts stays as a safety net.

Verification (orchestrator, 2026-11-24): `npx ng test app --no-watch` run twice -> Test Files 338 passed (338); Tests 5109 passed | 1 skipped | 1 todo, both runs (includes the modal and rendering-engine specs). Not verified in a browser: the demo pages do not present a modal that is destroyed while open.
