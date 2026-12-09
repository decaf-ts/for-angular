---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "orphan list-item popover removed on destroy plus harness guard; eight green full runs"
---

# BUG-23-11-2026-07 — Full-suite focus assertions are flaky: `document.activeElement` is an `ion-item` of another component

## What was being done

On 2026-11-23 `npx ng test app --no-watch` (the mandatory validation chain) was run several times after the code editor model route work. This flakiness was found there; no spec of the changed code is involved.

## Symptom and evidence

In some full-suite runs, specs that assert focus after a keyboard action fail with `expected <ion-item …> to be <textarea>`, `<input>` or `<button>`; the same specs pass when run alone and in other full runs.

Five full runs that day:

| Run | Result | Failing assertions |
|---|---|---|
| 1 | 1 failure | Model-builder spec, line 253: expected a `<button>`, received an `<ion-item>`. |
| 2, 3 and 4 | All green (336 files, 5009 tests) | None. |
| 5 (machine load average around 8) | 4 failures | Chat-composer spec, lines 167, 324 and 358: each expected a `<textarea>` or `<input>` and received an `<ion-item>`; plus the model-builder spec, line 253. |
| Right after 5 | Pass | The two files alone (2 files, 40 tests), then a full rerun (336 files, 5009 tests). |

- Model-builder spec: `src/lib/components/builders/model/model-builder.component.spec.ts`, test "reorder keyboard: ArrowUp/ArrowDown on a focused handle moves the item and focus follows" (line 253).
- Chat-composer spec: `src/agent/components/chat-composer/chat-composer.component.spec.ts`, tests "sends on Enter, clears the draft, and refocuses the textarea" (line 167), "accepts a slash command into the draft" (line 324) and "does not refocus after a send when refocusOnSend is false" (line 358).
- A global focus reset already exists and was active in those runs: `src/test-setup.ts` blurs the active element in a global `beforeEach` and `afterEach` (since commit `fe587f99` of 2026-11-12), and the `app` test target loads that file through `setupFiles` (`angular.json`).

Reproduce: run `npx ng test app --no-watch` several times in a row; the failures appear only in some full runs.

## Analysis (hypothesis, not verified)

Every failing assertion reads `document.activeElement` and finds an element of another component, so focus is leaking between spec files. The unit-test builder (`@angular/build:unit-test`) bundles every spec into one esbuild bundle sharing one document, and focus is global state that the testing-module reset does not restore; which spec leaks depends on order and timing, which is why it shows up under load.

The existing global blur runs only at test boundaries and did not prevent the failures, so the stray focus most likely arrives during the failing test, after the `beforeEach` blur: some earlier spec still has an `ion-item` in the shared document and focuses it asynchronously.

## Suggested fix / starting point

Resetting focus globally after each test is already in place (see the evidence), so the work is on the specs: make these two specs assert focus inside their own fixture (for example `fixture.nativeElement.contains(document.activeElement)`) or focus the control right before the keyboard action, and find the spec that leaves a focusable `ion-item` behind; then run the full suite several times in a row, including under load.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Root cause (implementer agent, 2026-11-23, demonstrated with a temporary probe since removed): `DcfListItemComponent` declares its actions `ion-popover` inline; Ionic moves a presented popover to `document.body`, outside the component DOM. The spec 'opens the popover action menu when actions is popover' (list-item.component.spec.ts) opened it and never closed it, so an orphan overlay with an active focus trap stayed in the shared document, and every later `.focus()` or global blur on the same runner thread was reverted to its `ion-item`. A fourth victim was reproduced the same way (chat-suggestion-dialog.component.spec.ts).

Fix: src/lib/components/list/list-item/list-item.component.ts dismisses and removes the actions popover when the item is destroyed with it open (and neutralises the deferred `present`, because Ionic completes a presentation on the next animation frame and would re-attach a removed overlay); theme and README updated; two specs added that fail without the fix. src/test-setup.ts gained a global afterEach that dismisses and removes leftover overlays, because a second leak source exists (NgxRenderingEngine.spec.ts leaves an `ion-modal`; `DcfModalComponent` does not clean up its overlay when its host is detached while presented — to be filed). The victim specs were not changed.
