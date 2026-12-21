# REPORT — TICKET-21-12-2026-02 (searchbar does not translate a bound placeholder)

**Base commit:** 12f5f5e297f3dce155174fabac22b98bdd5a61ff
**Playbook:** `bug-fix` (`~/.claude/skills/skt-teams/references/playbooks/bug-fix.md`)
**Route:** ticket (open `workdocs/ai/artifacts/TICKET-21-12-2026-02-searchbar-placeholder-translation.md` is the source, not rewritten)
**Work runs:** in place on branch `DECAF-26_control-size-tokens`, sequential (one implementer, then one reviewer); no parallel batches.
**Base note:** HEAD moved to `412df4b3` during the planner run from other lanes in the same checkout
(`f9770117`/`5fc6bf37` model-builder, `d133998c` gantt, `412df4b3` component skill). None touches
searchbar files. Baseline gates were run at `412df4b3`; the task's own commits are the ones named in
`## Resolution` below.

## Hypotheses

- **H1 — surviving (confirmed).** `resolvedPlaceholder = computed(() => this.placeholder() ??
  this.translatedPlaceholder())` (`src/lib/components/searchbar/searchbar.component.ts:383`) returns
  the consumer-bound `placeholder` value verbatim. Only the unbound fallback (`translatedPlaceholder`,
  fed asynchronously by `resolvePlaceholder()` through `this.translate()`, `:528-556`) is translated.
  The template binds `resolvedPlaceholder()` straight to `[placeholder]` and `[attr.aria-label]`
  (`src/lib/components/searchbar/searchbar.component.html:9-16`).
  Evidence: Storybook run (`evidence/REPRO.md`, `evidence/repro-run1.log`,
  `evidence/repro-run2.log`): bound `component.searchbar.search` renders raw in both `placeholder` and
  `aria-label`, 2/2 runs; unbound renders `Search`; bound literal `Find records...` renders verbatim.
- **H2 — dropped.** Catalog missing or translation service not loaded in the rendered story.
  Dropped: in the same run the unbound fallback rendered `Search`; the bundled `en.json:988-989`
  carries `component.searchbar.search = "Search"` (`pt.json:988` = `"Buscar"`).
- **H3 — dropped.** Bound input not reaching the component. Dropped: bound literal `Find records...`
  rendered in both attributes, and the bound key rendered raw, so `placeholder()` receives the value;
  only translation is missing.
- **Upstream comparison.** Upstream `for-angular` had a defaulted `@Input() placeholder = 'Search'`
  and a sentinel check; the local placeholder split (`MIGRATION NOTES` item 2,
  `searchbar.component.ts:11-22`) kept the bound value verbatim on purpose. The verbatim rule is
  documented at `searchbar.component.ts:237-250`, `:376-383` and
  `src/lib/components/searchbar/README.md:57-61, 83-85`; it is not a competing mechanism.

## Decision

**Chosen: P1 (minimal and local) from `evidence/PROPOSALS.md`.** The wrong behaviour is owned at the
template's render boundary: bind the consumer-bound `placeholder()` branch through the already-imported
ngx `TranslatePipe`, gated by the inherited `translatable()` input (`DcfBaseDirective`,
`src/lib/directives/base/base.directive.ts:105-117`, default `true`), for both `[placeholder]` and
`[attr.aria-label]`. Keep the unbound fallback (`translatedPlaceholder()`) untouched so it is never
run through the pipe a second time. A missing key passes through the ngx pipe unchanged, satisfying
"literals stay as-is" without a catalog lookup; `translatable=false` keeps the raw value. Update the
now-false JSDoc (`placeholder` input, `resolvedPlaceholder`), README contract/gotcha, spec and the
story's stale comment.

Why P1: it is the narrowest layer that owns the rendered text and mirrors the owner-shipped analogue
`src/lib/components/alert/alert.component.html:44-47` (`translatable() ? (header() | translate) :
header()`) with its docs `alert.component.ts:96-99, 115-118` and proofs `alert.component.spec.ts:123-145`
(plus `empty-state.component.html:28-44` and `select.component.ts:279-286`); no new state, effect or
async ordering; blast radius is the searchbar component only.

Rejected: **P2** (resolve the bound value inside the async `resolvePlaceholder()` pipeline) needs a
new signal, reactive input/`translatable` effects, async ordering and destroy guards; **P3**
(library-wide bound-text resolver on the base directive) is a broad refactor outside this ticket and
would be tracked separately if the owner wants it.

DECISION FLAGGED FOR REVIEW: Option 1 (translate a bound placeholder when it resolves to a catalog
key; keep unmatched literals verbatim; opt out via inherited `translatable=false`) vs Option 2 (keep
bound placeholders verbatim and document the consumer duty) — the ticket says Option 1 changes a
deliberate documented contract (`searchbar.component.ts:237-250, 376-383`, README `:57-61, 83-85`).
The library-wide i18n rule ("EVERY user-visible string including placeholders goes through the
translate pipe") and the alert/empty-state/select analogues make Option 1 the consistent behaviour;
existing bound literals and pre-translated strings render identically because missing keys pass
through unchanged.

DECISION FLAGGED FOR REVIEW: P1 (template `TranslatePipe`) vs P2 (async `resolvePlaceholder`) — P2
waits for the catalog to load like the fallback does (no momentary raw-key flash on first render),
but P1 matches the alert/empty-state analogue, needs no new state and fixes the reported symptom at
the layer that renders it. P1 was chosen; P2 is the alternative if the owner wants the no-flash
guarantee.

## Files to change

- src/lib/components/searchbar/searchbar.component.html
- src/lib/components/searchbar/searchbar.component.ts
- src/lib/components/searchbar/searchbar.component.spec.ts
- src/lib/components/searchbar/README.md
- src/stories/searchbar.stories.ts

## Complexity

Score: 4/10 — one component's template-level behaviour change plus JSDoc/README/spec/story
comment; no schema, dependency, shared helper or cross-package change, but the public input's
documented semantics change (flagged for owner review) and the searchbar is composed by `header`,
`list`, `table`, `filter` and `editable-table`, so regression risk is contained but real.

## Regression test

required: extend `src/lib/components/searchbar/searchbar.component.spec.ts` so the spec guards the
changed behaviour: (a) a bound catalog key renders translated in BOTH the input `placeholder` and its
`aria-label` (seed an independent override, e.g. `translationOverrides['app.search.placeholder'] =
'Translated placeholder'` and bind `placeholder: 'app.search.placeholder'`, expect
`'Translated placeholder'`); (b) a bound unmatched literal stays verbatim (existing C2 `'Custom
search text'` and `'Search'` assertions); (c) the unbound fallback still renders the
`component.searchbar.search` translation (existing C2 assertion); (d) with inherited
`translatable: false` the bound key renders raw (mirror `alert.component.spec.ts:142`); (e) a runtime
language change re-resolves a bound key (mirror `alert.component.spec.ts:130`). Committed alone first
(`test(<scope>): reproduce <symptom>`) and seen failing for the intended reason before the fix commit.

## Baseline gates (touched area)

Run at `412df4b3` (see base note), on the repository's own scripts:

- Affected + consumer specs, one call:
  `npm run test:fast -- --include='**/searchbar.component.spec.ts' --include='**/header.component.spec.ts' --include='**/table.component.spec.ts' --include='**/list.component.spec.ts' --include='**/filter.component.spec.ts'`
  → `Test Files 5 passed (5)`, `Tests 142 passed (142)` (searchbar alone: 24 passed).
- App specs (relevant consumer `ScrumPageModel`): `npm run test:app -- --include='**/ScrumPageModel.spec.ts'`
  (the script ran the full app spec set) → `Test Files 66 passed (66)`, `Tests 389 passed (389)`.
- Typecheck (repo-local TypeScript 6.0.3; no `typecheck` package script exists, bare `npx tsc`
  resolves an unrelated global 5.8.3 that rejects `ignoreDeprecations`):
  `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0;
  `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0.
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- Format check: `npm run format:check` is red at base (`308` pre-existing files) — not a gate.
- Full suite: not run at baseline (about 6 min, not a few minutes). Searchbar is a shared library
  component composed by `header`, `list`, `table`, `filter` and `editable-table`; per the flow's
  "Gates" item 3 a full suite at the final head after the affected gates pass is warranted
  (detached, not in the delegate's foreground gates).

## Evidence

- `evidence/REPRO.md` — Storybook reproduction steps, correct/broken state, 2/2 runs, cross-checks.
- `evidence/repro-run1.log`, `evidence/repro-run2.log`, `evidence/storybook.log`,
  `evidence/before-bound-key.png`.
- `evidence/PROPOSALS.md` — P1/P2/P3 written by the planner's one proposals subagent.

## Tokens

- planner: not available (harness exposes no per-run token count; the proposals subagent's own
  count is not the planner's run)
- implementer: not available (harness exposes no per-run token count)

## Implementation

Executed P1 (the planner's `## Decision`) in two commits on `DECAF-26_control-size-tokens`:

1. `3d367f1` — `DECAF-26 test(searchbar): reproduce untranslated bound placeholder` — extends
   `src/lib/components/searchbar/searchbar.component.spec.ts` with a
   `TICKET-21-12-2026-02 bound placeholder translation` block: bound catalog key translates in
   both `placeholder` and `aria-label` (independent override `'Translated placeholder'`),
   unmatched literal stays verbatim, `translatable: false` renders the raw key, runtime
   `onLangChange` re-resolves the bound key. The translate mock also implements
   `getParsedResult` (the ngx `TranslatePipe` calls it when an `onLangChange` event carries
   translations). Seen failing before the fix: 2 failed / 26 passed, both failures asserting
   `expected 'app.search.placeholder' to be 'Translated placeholder'`.
2. `eb88a5a` — `DECAF-26 fix(searchbar): translate bound placeholder keys` —
   - `searchbar.component.html`: both `[placeholder]` and `[attr.aria-label]` bind
     `translatable() && placeholder() ? (placeholder() | translate) : resolvedPlaceholder()`;
     the unbound fallback (`resolvedPlaceholder()` → `translatedPlaceholder()`, already
     translated) is never run through the pipe a second time. Mirrors the alert ternary.
   - `searchbar.component.ts`: updated JSDoc on `placeholder` and `resolvedPlaceholder`, and
     MIGRATION NOTES item 2 (the bound value is no longer rendered verbatim).
   - `README.md`: placeholder resolution contract, gotcha and spec summary updated.
   - `searchbar.stories.ts`: stale "renders verbatim" comment updated.

Why: the bound branch is the only place the defect exists; a missing key passes through the
ngx pipe unchanged, so literals stay verbatim without a catalog lookup; `translatable=false`
keeps the raw value; existing readers (`alert`, `empty-state`) use the same pattern.

## Files changed

- `src/lib/components/searchbar/searchbar.component.spec.ts` (commit `3d367f1`)
- `src/lib/components/searchbar/searchbar.component.html` (commit `eb88a5a`)
- `src/lib/components/searchbar/searchbar.component.ts` (commit `eb88a5a`)
- `src/lib/components/searchbar/README.md` (commit `eb88a5a`)
- `src/stories/searchbar.stories.ts` (commit `eb88a5a`)

No file outside `## Files to change` was modified. Other lanes' uncommitted files were left
untouched; no push.

## Documented symbols (common rule 1)

- `DcfSearchbarComponent.placeholder` (`searchbar.component.ts`) — JSDoc rewritten for the new
  bound-value contract.
- `DcfSearchbarComponent.resolvedPlaceholder` (`searchbar.component.ts`) — JSDoc updated: the
  value before the template's translation step.
- Module `MIGRATION NOTES` item 2 (`searchbar.component.ts`) — updated (not a symbol, kept
  accurate).
- README contract/gotcha and story comment updated in the same change.

## Deviations / flagged decisions

- `DECISION FLAGGED FOR REVIEW: src/lib/components/searchbar/searchbar.component.spec.ts —
  added getParsedResult to the translate mock` (file is in the list, not a scope deviation):
  the ngx `TranslatePipe` calls `getParsedResult(key, params)` when `onLangChange` fires with a
  translations payload; without it the language-change test threw. It resolves through the
  same override/catalog helper as `instant`/`get`.
- Template expression uses `translatable() && placeholder()` (truthiness) with
  `resolvedPlaceholder()` as the else branch instead of an explicit two-level ternary over
  `translatedPlaceholder()`: equivalent because `resolvedPlaceholder()` is
  `placeholder() ?? translatedPlaceholder()` and the guard is false whenever `placeholder()`
  is unset; an empty bound string still renders empty and aria-label still falls back as
  before.
- No deviation from the analog beyond the bound-vs-fallback guard the analog does not need.

## Reference Map (before the first edit)

- Target: `src/lib/components/searchbar/searchbar.component.html:9-16` (input `placeholder`
  and `aria-label` bindings); `src/lib/components/searchbar/searchbar.component.ts:237-250`
  (`placeholder` input), `:376-383` (`resolvedPlaceholder`).
- Analog: `src/lib/components/alert/alert.component.html:44-47`
  (`translatable() ? (header() | translate) : header()`); docs
  `src/lib/components/alert/alert.component.ts:94-99,113-119`; proof
  `src/lib/components/alert/alert.component.spec.ts:123-156` (default, lang change,
  `translatable: false`, literal).
- Secondary analog: `src/lib/components/empty-state/empty-state.component.html:28-44`.
- Inherited input: `src/lib/directives/base/base.directive.ts:106-115` (`translatable`).
- Kit primitives: none new; ngx `TranslatePipe` already imported and in `imports` at
  `searchbar.component.ts:53,92`; clear-button label already uses it at
  `searchbar.component.html:40-41`.
- Styles/tokens: none changed; placeholder palette untouched (`README.md:43-47`).
- Repo rules applied: `decaf-angular-component` (contract, README, JSDoc updated together),
  `decaf-angular-testing` (DOM assertions, independent override, no tautology),
  `decaf-angular-storybook` (comment only; no story surface change).
- Gotchas checked: `gotchas/translate-pipe-spec-stubs-must-match-runtime-service-contract.md`,
  `gotchas/translation-test-doubles-must-preserve-missing-key-fallback.md`.
- Gaps: none.

## Proofs — gates (at the fix head, foreground)

- Affected + consumers (one call):
  `npm run test:fast -- --include='**/searchbar.component.spec.ts' --include='**/header.component.spec.ts' --include='**/table.component.spec.ts' --include='**/list.component.spec.ts' --include='**/filter.component.spec.ts'`
  → `Test Files 5 passed (5)`, `Tests 146 passed (146)` (real 31.1 s).
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0 (real 11.8 s).
- `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0 (real 5.1 s).
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (real 12.2 s).
- Searchbar alone at final head after formatting-only template rewrap:
  `npm run test:fast -- --include='**/searchbar.component.spec.ts'` → `Test Files 1 passed (1)`,
  `Tests 28 passed (28)` (real 26.7 s).
- Full suite: not run (delegated scope; planner noted it runs detached).
- Prettier on changed files: our lines match prettier output; remaining warnings are
  pre-existing (e.g. `searchbar.component.ts:109`, spec closing `})`) and left untouched.

## Proofs — REPRO before/after (verbatim)

Before (`evidence/repro-run1.log`, `evidence/repro-run2.log`):

```
## Run 1 (broken) - bound key placeholder
### Result
"{\"placeholder\":\"component.searchbar.search\",\"ariaLabel\":\"component.searchbar.search\"}"
## Cross-check - unbound fallback after reload
### Result
"{\"placeholder\":\"Search\",\"ariaLabel\":\"Search\"}"
## Cross-check - bound literal placeholder
### Result
"{\"placeholder\":\"Find records...\",\"ariaLabel\":\"Find records...\"}"
```

After (`evidence/after-repro.log`, Storybook on 6006, stopped by PID afterwards):

```
## AFTER Run 1 - bound key placeholder (en)
### Result
"{\"placeholder\":\"Search\",\"ariaLabel\":\"Search\"}"
## AFTER Run 2 (fresh reload) - bound key placeholder (en)
### Result
"{\"placeholder\":\"Search\",\"ariaLabel\":\"Search\"}"
## AFTER Cross-check - unbound fallback after reload
### Result
"{\"placeholder\":\"Search\",\"ariaLabel\":\"Search\"}"
## AFTER Cross-check - bound literal placeholder
### Result
"{\"placeholder\":\"Find records...\",\"ariaLabel\":\"Find records...\"}"
## AFTER Keyboard walk - Tab reaches the input (light, bound key)
### Result
"{\"tag\":\"INPUT\",\"type\":\"search\",\"placeholder\":\"Search\",\"ariaLabel\":\"Search\"}"
```

## Frontend report

- **Screenshots** in `evidence/` (git-ignored):
  - BEFORE (planner): `before-bound-key.png`.
  - AFTER bound key `component.searchbar.search`: `after-bound-key-1280-light.png`,
    `after-bound-key-1280-dark.png`, `after-bound-key-390-light.png`,
    `after-bound-key-390-dark.png`.
  - AFTER unbound fallback: `after-unbound-1280-light.png`, `after-unbound-1280-dark.png`,
    `after-unbound-390-light.png`, `after-unbound-390-dark.png`.
  - AFTER bound literal `Find records...`: `after-literal-1280-light.png`,
    `after-literal-1280-dark.png`, `after-literal-390-light.png`,
    `after-literal-390-dark.png`.
  - Keyboard focus evidence: `after-keyboard-focus.png`.
  - Dark shots verified dark (`dcf-palette-dark` on preview `<html>`, `colorScheme` dark; opened
    `after-bound-key-1280-dark.png` and `after-literal-390-light.png` to confirm).
- **Quality checklist** (WCAG 2.2 AA):
  - decoration: `verified` (no styling change).
  - states/feedback: `verified` (bound key, literal, unbound fallback, `translatable=false`,
    runtime language change covered by specs; browser re-run on the story).
  - accessibility: `verified` (`aria-label` translated with `placeholder`; Tab reaches the
    input; accessible name exposed).
  - responsive: `verified` at 1280 px and 390 px; light and dark.
  - localization: `verified` (uses the consumer's key; bundled catalogs already carry
    `component.searchbar.search`; no new key).
- **Kit findings worth a ticket**: none.
- **Not visually verified**: nothing — verified in Storybook.
