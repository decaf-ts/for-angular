# Searchbar placeholder split — report (2026-09-22)

Splits the searchbar placeholder into a plain consumer input and a resolved computed,
replacing the sentinel-equality design from the review fixes (fix-report.md, finding 2).
The sentinel treated a consumer-bound literal `'Search'` as "not overridden" and translated
it away; the split keeps every bound value verbatim.

## Files changed

| File | How |
| --- | --- |
| `src/lib/components/searchbar/searchbar.component.ts` | `placeholder` changed from `model<string>(DEFAULT_PLACEHOLDER)` to `input<string \| undefined>(undefined)` (public input name kept, so stories and callers stay compatible). New public `translatedPlaceholder = signal<string \| undefined>(undefined)` fed by `ngOnInit` - first the translated `component.searchbar.search`, replaced by the translated `component.searchbar.search_by` phrase with `{0}` when indexes resolve, preserving AC 2 + AC 11 precedence. New public `resolvedPlaceholder = computed(() => this.placeholder() ?? this.translatedPlaceholder())` — the value the template binds, consumer input wins when bound. `DEFAULT_PLACEHOLDER` constant and the sentinel equality in `ngOnInit` removed (the fallback translation now always resolves; the computed ignores it when a consumer value is bound). `search()` untouched — emits without dedupe per the accepted decision. MIGRATION NOTE 2 rewritten: `isVisible` stays a writable model, the placeholder split is recorded as a deliberate deviation from upstream's defaulted `@Input()`. JSDoc updated for the input, both new signals and `ngOnInit` |
| `src/lib/components/searchbar/searchbar.component.html` | `[placeholder]="placeholder()"` becomes `[placeholder]="resolvedPlaceholder()"` |
| `src/lib/components/searchbar/searchbar.component.spec.ts` | C2 extended: unbound still resolves the translated `component.searchbar.search` (`Pesquisar` override, falsifiable), bound `Custom search text` kept, and a new bound-literal case asserts `placeholder: 'Search'` renders verbatim — the case the sentinel design got wrong. C1/C11/C12 pass unchanged (unbound paths go through the fallback). Test-file header still accurate |
| `src/stories/searchbar.stories.ts` | `args.placeholder` changed from `'Search'` to `undefined` with a comment, so the default story demonstrates the translated fallback and the control still exercises the consumer path. Template binding untouched |
| `workdocs/ai/specs/.history/searchbar/plan.md` | AC 2 amended: "not overridden" now "not bound", with the bound-literal-`Search`-is-verbatim clause and the 2026-09-22 amendment note. Door 1 component-identity row: `placeholder = 'Search'` replaced by the optional input plus the `resolvedPlaceholder`/`translatedPlaceholder` description |
| `workdocs/ai/specs/.history/searchbar/REPORT.md` | Appended "## Placeholder split (2026-09-22)" summary |

Precedence (confirmed against the code before editing): consumer input, else translated
`component.searchbar.search_by` when `Model.defaultQueryAttributes` resolves non-empty, else
translated `component.searchbar.search`. Identical to the pre-split behavior except that a
bound literal `'Search'` (or any bound value) now always wins.

## Decisions

- `DECISION FLAGGED FOR REVIEW: fallback translation resolved unconditionally in `ngOnInit` vs guarding it behind "no consumer placeholder bound" — unconditional is branchless and the computed discards the result when a value is bound; the guard would save one translation call per bound-placeholder instance, which is not worth the extra conditional path.
- `DECISION FLAGGED FOR REVIEW: story `args.placeholder` set to `undefined` vs keeping `'Search'` — with the plain input, keeping `'Search'` permanently binds the literal and makes the translated fallback invisible in the default story; `undefined` shows the fallback and the Storybook control still exercises the consumer path. Task authorized story edits "only if needed"; judged needed for the story to demonstrate the new default.

## Validation results

| Command | Result | Detail |
| --- | --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | PASS | 0 errors |
| `npx tsc -p tsconfig.lib.json --noEmit` | PASS | 0 errors |
| `npx eslint src/lib/components/searchbar` | PASS | No issues |
| `npx ng test app --no-watch --include 'src/lib/components/searchbar/**/*.spec.ts' --include 'src/lib/components/filter/**/*.spec.ts'` | PASS | Test Files 2 passed (2), Tests 36 passed (36) — searchbar 14/14 (C1-C14) plus filter 22/22; filter untouched, its spec never asserts the searchbar placeholder |

Known pre-existing failures: none surfaced in this scope; the app-level pre-existing failures listed in `fix-report.md` (app/card specs, `DecafFakerRepository.spec.ts` suite-order flake, `npm run docs` JSDoc errors tracked in `BUG-22-09-2026-01`) are outside this task's includes and were not rerun.

## Token usage

caveman-stats unavailable: the numbers are produced by the caveman mode-tracker hook when
the user runs `/caveman-stats`, and no such output was injected into this background
session. Not estimated by hand.
