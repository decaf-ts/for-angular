# Draft Preview Report — DcfFilterComponent mid-build chip preview (2026-09-22)

## Goal

The 2026-09-22 review fixes made the in-progress filter item join `filterValue` only when it
completes at step 3 (commit-only push). That fixed the orphaned-partial-item defect but removed
upstream's mid-build preview: while the user built a filter, no chips showed. This change
restores the preview from the separate draft state without reintroducing partial items in
`filterValue`.

## Design

- `lastFilter` (already the builder's accumulation object) is the draft state; `filterValue`
  continues to hold committed filters only. No state shape changed.
- While `step > 1` the template renders the draft's index chip; while `step > 2` the condition
  chip joins it. Both render after the committed chips, as `ion-chip [outline]="true"` with a
  `ti-x` close icon (matching the port's existing removable value-chip pattern), class
  `dcf-filter-draft` — visually the same outline chip upstream showed mid-build.
- Removing a draft chip calls `cancelDraft()`: `step = 1`, `lastFilter = {}`, options and
  filteredOptions cleared, dropdown closed, input cleared. Committed filters are never read or
  written; nothing is emitted.
- Backspace on an empty input now routes through the draft first:
  `value() === '' && (step > 1 ? cancelDraft() : reset())` — while building it cancels the
  draft; when idle it keeps the RF1 behavior (`reset()` with its submit).

## Files changed

| File | Change |
| --- | --- |
| `src/lib/components/filter/filter.component.html` | Draft index/condition chips added after the committed-chip `@for` block, each with a `cancelDraft()` close icon; Backspace binding extended with the `step > 1` draft-cancel branch. |
| `src/lib/components/filter/filter.component.ts` | New `cancelDraft()` method (placed after `removeFilter`); MIGRATION NOTES entry 11 documents the draft-state design replacing upstream's step-1 push. No state shape, `addFilter`, `removeFilter`, `reset`, `clear` or `submit` logic changed. |
| `src/lib/components/filter/filter.component.spec.ts` | Header note for the DP ids; DP1 (draft chips appear at step 2, condition chip joins at step 3, `filterValue` untouched) and DP2 (draft-chip X cancels the build without touching committed filters or emitting; Backspace on the empty input while building cancels the draft first). RF1–RF5 and C1–C17 untouched. |
| `workdocs/ai/specs/.history/filter/REPORT.md` | Appended the `## Draft preview (2026-09-22)` section summarizing this change. |
| `workdocs/ai/specs/.history/filter/preview-report.md` | This report. |

`src/stories/filter.stories.ts` needed no change: it never referenced the step machine or draft
state.

## Previous fixes kept intact

Positional `removeFilter(index)` via `$index`; the `multiple = false` single-filter guard; the
complete-only, copied `submit()` payload; the step/`lastFilter` reset on committed-chip removal;
the shared translated `ng-template` option label in both dropdown branches; Backspace-on-empty
`reset()` when idle (RF1). MIGRATION NOTES entry 10 (commit-only push) stays accurate; entry 11
extends it.

## Validation

| Command | Result |
| --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | Pass — no errors |
| `npx tsc -p tsconfig.lib.json --noEmit` | Pass — no errors |
| `npx eslint src/lib/components/filter` | Pass — no issues |
| `npx ng test app --no-watch --include 'src/lib/components/filter/**/*.spec.ts'` | Pass — 1 test file, 24/24 tests (22 prior + DP1 + DP2) |

Known pre-existing failures elsewhere in the full suite (login-layout, card row-layout,
DecafFakerRepository flake) are unaffected — the filter suite runs green in isolation per the
task's validation command.

## Token usage

`caveman-stats` is unavailable in this run: the skill fired but its mode-tracker hook did not
inject the session numbers into this background job, so no measured token figure can be
reported.

## Decisions

- DECISION FLAGGED FOR REVIEW: draft chips carry a `ti-x` close icon vs upstream's bare
  mid-build chips (only the value chip had a close icon upstream) — the task requires draft
  chips to be removable ("removing a draft chip cancels the build"), which upstream never
  supported; the icon reuses the port's existing value-chip removal pattern for consistency.
- DECISION FLAGGED FOR REVIEW: either draft chip's close icon cancels the whole build (back to
  step 1) vs stepping back one step per removed chip — the task specifies the cancel semantics
  as `step = 1` with options reset, and a mid-machine step-back would leave the placeholder and
  option list inconsistent with the surviving draft.
