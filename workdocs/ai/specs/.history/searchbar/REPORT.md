# Searchbar - report

## Open for user

None. The Ionic-input question was settled by the user's 2026-09-22 modal direction
(`ion-searchbar` stays; only `ion-button` was replaced). The two adaptation calls — resolve
indexes with the installed `Model.indexes` instead of upstream's absent
`Model.defaultQueryAttributes`, and declare `indexes` on the component instead of inheriting the
repository-directive chain — are recorded as user-delegated defaults in `plan.md`
`Assumptions`.

## Specification

- Author: orchestrator subagent, spec-lean profile `light` (budget 150k), 2026-09-22
- Artifacts: `plan.md` (15 acceptance criteria, 4 slices + validation slice, 5 one-way doors,
  8 user-delegated defaults, 0 open questions), `checks.md` (15 checks, 10 coverage sets,
  9 swept dimensions, one-builder handoff)
- Validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors /
  0 warnings (direct artifact path)
- Scope: Plan + Checks only — no Build, no Verify, no source edits, no git operations
- Verified during planning: `component.searchbar.*` keys already present in both i18n
  catalogs; `Model.defaultQueryAttributes` absent from the installed `decorator-validation`
  0.20.x while `Model.indexes` is the local precedent (`repository.directive.ts:792`);
  the `searchbarEvent` window event has no existing emitter or listener in `src/`

## Complexity

- Score: 3
- Justification: single presentational component over an Ionic input — no engine changes, no
  overlay lifecycle, no repository chain. The only state is `currentValue` dedupe, the
  placeholder index resolution and one window-event subscription. The one-way-door weight is
  the event contract (door 2) that the later `filter`/`table` specs consume. Handoff
  arithmetic: ~45k of 150k — one builder, no mechanism ask.

## Implementation

Not started.

## Review fixes (2026-09-22)

All six findings from the independent review of commit `f88fbce` were fixed (placeholder now resolved from `Model.defaultQueryAttributes`, consumer placeholder preserved, falsifiable AC2 test, dead `value` override removed, `search()` routed through `emitEvent`, focus timer bound to `DestroyRef`). Full details, flagged decisions and validation results are in `fix-report.md` in this folder. Searchbar spec 14/14 and filter spec (consumer) 22/22 green in the main checkout; `npm run docs` fails on pre-existing errors tracked in `BUG-22-09-2026-01`.

## Placeholder split (2026-09-22)

`placeholder` is now a plain optional consumer input (undefined when unbound); the template renders the new `resolvedPlaceholder` computed - the bound value verbatim (a literal `'Search'` is kept), else the `translatedPlaceholder` signal fed by `ngOnInit` (translated `component.searchbar.search`, replaced by the translated `component.searchbar.search_by` phrase when indexes resolve). The `DEFAULT_PLACEHOLDER` sentinel and every equality check against it are gone; `search()` unchanged (non-deduped by accepted decision); filter untouched. Full details in `placeholder-report.md`.
