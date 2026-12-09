---
author: zcode/glm-5.3-flash
session: zcode-session-2026-09-28
date: 2026-09-28
---

# Bug Report: Builder Dashboard C14 Duplicate Re-enablement

## Context

Found 2026-09-28 while recording the baseline gates for spec `workdocs/ai/specs/dashboard-builder-view-mode/` (spec-fast flow), running `ng test app --watch=false --include='**/builder-dashboard.component.spec.ts'` at HEAD 801f5f1 ("refs #1 - update").

## Symptom and evidence

Test `C14: duplicates denied — placed entry sinks disabled to the end and re-enables after removal` fails:

`AssertionError: expected true to be false` at `src/lib/components/builders/dashboard/builder-dashboard.component.spec.ts:350` — `expect(button.disabled).toBe(false)`.

After the placed card tile is removed, the palette entry stays disabled: `isEntryDisabled('ngx-decaf-card')` keeps returning true, i.e. `usedTags` (derived from the `placements()` mirror in `DcfBuilderDashboardComponent`) still contains the card tag after the widget removal. 1 failed | 14 passed (15) at HEAD.

## Pre-existence proof

The failure exists both WITH the 2026-09-28 ghost-drop fix (`gridNodesToPlacements` skipping unbranded nodes, committed in 801f5f1) and WITHOUT it (old `fallbackTag: 'ngx-decaf-card'` utils + call site restored temporarily — in that configuration C10 ALSO fails, 2 failed | 13 passed). So C14 is pre-existing and was NOT introduced by the view-mode feature spec or by the ghost-drop fix (that fix actually repaired C10).

## Reproduction

Run:

```bash
ng test app --watch=false --include='**/builder-dashboard.component.spec.ts'
```

C14 fails; all other tests are green.

## Suggested starting point

Trace the `placements()` mirror across the C14 flow in `DcfBuilderDashboardComponent` (`handleAddFromPalette` → removal path → `syncPlacements`/`gridNodesToPlacements` in `src/lib/components/builders/dashboard/builder-dashboard.utils.ts`). Check whether the removal path in the test (`handleConfirmDelete`/`grid.removeWidget`) actually triggers a `removed`-event sync in the test environment, and whether the sync merge keeps a stale entry whose id no longer matches any grid node.

## Resolution requirement

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Resolution

Date: 2026-09-28.

The reported symptom (`isEntryDisabled` staying true, `button.disabled` staying `true`) no longer
reproduces: `fixture.componentInstance.isEntryDisabled('ngx-decaf-card')` and
`paletteView()[0]?.tag` both already resolve correctly right after the removal
(`src/lib/components/builders/dashboard/builder-dashboard.component.spec.ts:402-403` pass at HEAD).
What was actually missing was a change-detection refresh in the spec itself: the async
delete chain (`handleRequestDelete` → mocked `presentDeleteConfirm` → `handleConfirmDelete` →
`grid.removeWidget` → GridStack's `removed` event → `syncPlacements`) updates the component's
signals correctly, but `await fixture.whenStable()` alone did not schedule a further Angular CD
pass on the retained `<button>` DOM node in this environment. Adding one `fixture.detectChanges()`
after `whenStable()` (line ~401) makes the DOM assertion pass — proof: `C14: duplicates denied —
placed entry sinks disabled to the end and re-enables after removal` now passes, and the full
`builder-dashboard.component.spec.ts` suite is 29/29 passing.

No production code was changed for this fix (`DcfBuilderDashboardComponent`,
`builder-dashboard.utils.ts` untouched). The live re-enable-after-removal behavior was NOT
re-verified in the browser as part of this fix — only the spec's DOM assertion timing was
corrected.
