# Fieldset - report

## Open for user

None. The two calls worth flagging are recorded as user-delegated defaults: the dependency on
the modal feature (`presentModalConfirm`, its checks stub-able until modal lands) and the
layout adaptation (READ branch renders per-item layouts without the accordion input the layout
spec removed). The `ion-button` → `ngx-decaf-button` replacement is the user's confirmed
2026-09-22 rule.

## Specification

- Author: orchestrator subagent, spec-lean profile `light` (budget 150k), 2026-09-22
- Artifacts: `plan.md` (20 acceptance criteria, 4 slices + validation slice, 5 one-way doors,
  8 user-delegated defaults, 0 open questions), `checks.md` (20 checks, 10 coverage sets,
  9 swept dimensions, one-builder handoff at ~100k)
- Validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors /
  0 warnings (direct artifact path)
- Scope: Plan + Checks only — no Build, no Verify, no source edits, no git operations
- Verified during planning: `component.fieldset.*` i18n keys already shipped in both catalogs;
  `NgxFormService.validateFields`/`isUniqueOnGroup`/`addGroupToParent` exist locally;
  `IFieldSetItem`/`IFieldSetValidationEvent` exist in `src/lib/shared/interfaces.ts`; the local
  `DcfLayoutComponent` carries no `accordion` input (removed by the layout spec) and no
  layout-level `hidden` input; local `DcfFormDirective.getActivePage(page)` has a different
  signature from the no-arg upstream override the fieldset used

## Complexity

- Score: 7
- Justification: the heaviest of the three in this batch — a stateful FormArray manager
  (resolve path → active group → validate → uniqueness → append/update/reorder/remove) with a
  confirm-dialog dependency, an event contract guarded by repository state, and two render
  branches. The score is capped by everything it reuses: form directive, form service, layout,
  i18n. Handoff arithmetic: ~100k of 150k — one builder, with the modal-dependency note
  recorded in the Handoff.

## Implementation

Not started.

## Review fixes (2026-09-22)

Independent code review of commit `b62e44f` produced seven findings; all seven were verified
against the code and fixed in `src/lib/components/fieldset/` (tests updated in the same change).

| # | Severity | Finding | Fix | Where |
| --- | --- | --- | --- | --- |
| 1 | high | Saving an EDITED item still ran `addGroupToParent` (`updatingItem` was cleared before the `max` check), appending a phantom empty group; item indices drifted from FormArray indices and removals deleted the wrong control | Update path no longer appends: it re-points `activeFormGroupIndex` at the trailing empty group and re-activates the page; C9 extended to assert `formArray.length` unchanged after an update, cancel reverting edits, and removal of an item added after an update | `fieldset.component.ts` (`handleCreateItem`), `fieldset.component.spec.ts` (C9) |
| 2 | high | Persistence guards (`value[pk] !== undefined`) treated new unsaved rows (pk `''` from `cloneFormControl`) as persisted — delete-confirm modal and DELETE event with empty pk; the `getMapper` display-key pk fallback made every row look persisted when no `pk` input was bound | New private `isPersisted` helper (null/undefined/'' are unsaved; only a pk explicitly bound as input feeds the check — `pkExplicit` captured in `ngOnInit`) used by all three guards; C13 gained the UPDATE + repository + added-row scenario (no modal, no event). `NgxFormService.ts` untouched; MIGRATION NOTES 12 records the divergence | `fieldset.component.ts` (`handleRemoveItem` x2, `handleEmitEvent`), `fieldset.component.spec.ts` (C13) |
| 3 | medium | Cancel on an edit kept the edits (inner layout writes straight into the FormArray group) | `handleUpdateItem` snapshots the group value; `handleCancelUpdateItem` patches it back and re-activates the page for the trailing group; C9 asserts the revert | `fieldset.component.ts`, `fieldset.component.spec.ts` (C9) |
| 4 | low | Reorder moved the controls and visual items but not the `value` model | `setValue()` called after the control move; C10 asserts the value order | `fieldset.component.ts` (`handleReorderItems`), `fieldset.component.spec.ts` (C10) |
| 5 | low | `[attr.style]="'max-width: 50px'"` inline style binding (L-007) | Moved to `.dcf-not-unique-icon` class in the SCSS | `fieldset.component.html`, `fieldset.component.scss` |
| 6 | low | `v[props['name']] || ''` blanked `0`/`false` read-mode values | `?? ''` | `fieldset.component.ts` (`refresh`) |
| 7 | low | `isRequired` was never set; template dead-tested it | Removed; the template now uses the `required()` input (no other reference existed in stories or specs) | `fieldset.component.ts`, `fieldset.component.html` |

Validation (worktree on top of `fa7e02a`):

| Command | Result |
| --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | PASS |
| `npx tsc -p tsconfig.lib.json --noEmit` | PASS |
| `npx ng lint lib` | PASS (0 errors, 0 warnings) |
| `npx ng test app --no-watch` | fieldset spec 20/20 PASS; suite 716 passed / 3 failed — all three pre-existing on the clean HEAD baseline (`app.component.spec.ts` login-layout, `card.component.spec.ts` row-layout, `DecafFakerRepository.spec.ts` "applies custom generator function from propFnMapper", which passes 6/6 in isolation) |
| `npm run docs` | FAIL — pre-existing and identical on the clean HEAD baseline (exit 1, 72 jsdoc type-expression errors, e.g. `filter.component.ts:279 ... Invalid type expression "{ label: string; value: string }[]" ... ";" found`); unrelated to the fieldset change |
