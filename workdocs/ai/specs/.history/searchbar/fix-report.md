# Searchbar review fixes — fix report (2026-09-22)

Fixes the six findings from the independent code review of commit `f88fbce`
(`DcfSearchbarComponent`). All line numbers below refer to the files as left by this run.

Work location: this run edited a git worktree at
`.claude/worktrees/searchbar-fixes/` (branched from `fa7e02a`) because the task
forbids git writes, so the changes are **uncommitted** in that worktree. Nothing in
`src/lib/components/{fieldset,file-upload,filter,pagination}/` was touched.

## Per-finding result

| # | Severity | Verdict | Evidence and changes |
| --- | --- | --- | --- |
| 1 | HIGH | FIXED | `Model.defaultQueryAttributes` verified present in the installed packages: runtime at `node_modules/@decaf-ts/core/lib/esm/overrides/overrides.js:107` (assigns it onto decorator-validation's `Model`), typing at `node_modules/@decaf-ts/core/lib/types/overrides/Model.d.mts:46` (module augmentation — the review's `decorator-validation/.../overrides/Model.d.mts` path does not exist; core is where the augmentation lives). The `@defaultQueryAttr()` property decorator is exported from `@decaf-ts/core` root. `ngOnInit` now resolves indexes with `Model.defaultQueryAttributes(...)` for both the repository path (`searchbar.component.ts:401`) and the instance path (`searchbar.component.ts:405`), matching upstream `for-angular` line-for-line; a model without `@defaultQueryAttr` resolves to `[]`, so no search-by placeholder. MIGRATION NOTE 1 rewritten (false premise removed; keeps the `modelName` → base `name` mapping) and the block renumbered 1-6 (old note 6 deleted with the cast). `plan.md` amended: Flow step 2, door 3 (literal shape + rejected alternative), the `Model.defaultQueryAttributes` assumption row (now marked verified `y`), and Sources. Spec: `SearchbarFixtureModel` gained `@pk({ type: Number }) id` (not decorated) plus `@defaultQueryAttr()` on `name`/`email`; C11 (`searchbar.component.spec.ts:402`) asserts `indexes` equals `['name', 'email']`, `not.toContain('id')` (pk excluded) and the joined placeholder; C12 (`searchbar.component.spec.ts:416`) gained the `IndexedOnlyFixtureModel` case — `@index()` fields without `@defaultQueryAttr` keep the default placeholder |
| 2 | MEDIUM | FIXED | Smaller correct change chosen: sentinel guard, not input/computed split. `ngOnInit` translates `component.searchbar.search` only while `placeholder()` still equals the model default (`searchbar.component.ts:395-397`); the default is now the module constant `DEFAULT_PLACEHOLDER = 'Search'` (`searchbar.component.ts:66`) used as both the model default and the sentinel. A consumer-bound placeholder of any other value survives initialization untouched; C2 (`searchbar.component.spec.ts:278`) proves both halves: with `component.searchbar.search` overridden to `Pesquisar` the rendered placeholder is `Pesquisar` (falsifiable — the default equals the en catalog value, the old blind spot), and a bound `Custom search text` is kept. Storybook: no story edit needed — the `[placeholder]="placeholder"` binding already existed; the control was ineffective only because `ngOnInit` overwrote the value, which the sentinel fix removes |
| 3 | MEDIUM | FIXED | Folded into the rewritten C2 (`searchbar.component.spec.ts:278`): seeds `translationOverrides['component.searchbar.search'] = 'Pesquisar'` and asserts the rendered placeholder equals it, so the test now fails if translation stops happening or the override is clobbered |
| 4 | LOW | FIXED | The `override readonly value = ngModel<null \| string \| undefined>('') as unknown as ModelSignal<unknown>` override deleted along with its JSDoc and MIGRATION NOTE 6. Verified nothing needs it: the template never binds `value`, the spec never touches it, the stories never bind it, and the filter consumer (`filter.component.html:2`) only binds `[model]` and `(searchEvent)`. Imports `model as ngModel` and `type ModelSignal` dropped |
| 5 | LOW | FIXED | `search()` now syncs `currentValue` and routes through `emitEvent` (`searchbar.component.ts:470-476`), so the `searchbarEvent` window channel fires consistently with typing/clearing. Kept deliberately non-deduped: an explicit `search()` is a deliberate re-query trigger (Ionic's own `ionChange` suppresses same-value events, so `search()` is the only way to force one) — DECISION FLAGGED FOR REVIEW below. C10 (`searchbar.component.spec.ts:384`) extended: asserts one output emission, exactly one window event with `detail.value`, and `currentValue === 'term'` |
| 6 | LOW | FIXED | The 125 ms focus deferral is now `timer(125).pipe(takeUntilDestroyed(this.destroyRef))` (`searchbar.component.ts:454-457`) with `destroyRef = inject(DestroyRef)` (`searchbar.component.ts:365`), so a pending focus cannot touch a destroyed component. C13 (`searchbar.component.spec.ts:431`) extended: a third toggle re-shows the searchbar, `fixture.destroy()` runs before the 125 ms elapse, and `setFocus` is still called exactly once |

Every finding was verified against the current code before editing; none was skipped.

## DECISION FLAGGED FOR REVIEW

- `DECISION FLAGGED FOR REVIEW: placeholder override detected by sentinel equality against the model default ('Search') vs splitting a consumer input from a computed resolved placeholder — the sentinel is the smaller correct change and matches AC 2's "while not overridden" wording; the trade-off is that a consumer binding the literal string `Search` is treated as "not overridden" and gets the translated catalog value (identical to `Search` in the en catalog, `Pesquisar` in pt). The split version distinguishes every case but adds an input plus an async resolution path for no observed consumer need.`
- `DECISION FLAGGED FOR REVIEW: search() emits without the currentValue dedupe gate vs gating it like handleInput/handleChange — the finding text asks for the currentValue update plus consistent channels, not dedupe; deduping an explicit programmatic search would swallow legitimate forced re-queries (same value, new search), which typing cannot trigger because Ionic suppresses same-value ionChange.`

## Files changed

| File | How |
| --- | --- |
| `src/lib/components/searchbar/searchbar.component.ts` | Findings 1, 2, 4, 5, 6: `defaultQueryAttributes` resolution, placeholder sentinel guard, `value` override + note 6 removed, notes renumbered, `search()` routed through `emitEvent`, focus timer bound to `DestroyRef`; JSDoc for `ngOnInit`, `indexes` and `placeholder` kept accurate |
| `src/lib/components/searchbar/searchbar.component.spec.ts` | Findings 1, 2, 3, 5, 6: fixture models rebuilt around `@pk`/`@defaultQueryAttr` (+ new `IndexedOnlyFixtureModel`), C2/C10/C11/C12/C13 rewritten or extended, one pre-existing unparseable JSDoc type fixed (`{(string \| undefined)[]}` → `{Array.<(string\|undefined)>}`, `searchbar.component.spec.ts:227`) that was failing `npm run docs` on this file |
| `src/stories/searchbar.stories.ts` | Unchanged — see finding 2 |
| `workdocs/ai/specs/features/phase-3/searchbar/plan.md` | Finding 1 only: Flow step 2, door 3, assumption row, Sources |

Environment-only, gitignored, not part of the change: `node_modules` symlink
(worktree lacks the sibling `node_modules` the tsconfig `paths` mapping expects —
without it every `tsc` run fails on `@decaf-ts/core/types/index.mjs` with TS2307)
and copies of gitignored `workdocs/readme-md.json`, `workdocs/Readme.md` and
included markdown needed by `npm run docs`.

## Validation results

| Command | Result | Detail |
| --- | --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | PASS | 0 errors (after the node_modules symlink noted above) |
| `npx tsc -p tsconfig.lib.json --noEmit` | PASS | 0 errors |
| `npx ng lint lib` | PASS | "All files pass linting." |
| `npx ng test app --no-watch` | PASS with 3 pre-existing failures | 716 passed / 3 failed / 1 skipped — identical failure set on the main checkout without my changes: `app.component.spec.ts` login-layout and `card.component.spec.ts` row-layout (both in the known-exclusions list) and `DecafFakerRepository.spec.ts > applies custom generator function from propFnMapper`, which is NOT in the known list: it fails only in the full-suite run (`TypeError: Class extends value undefined is not a constructor or null` at `src/lib/utils/DecafFakerRepository.spec.ts:60`) and passes when the file runs alone, in both the worktree and the main checkout — a suite-order/isolation flake (cf. lesson candidate L-004), outside this task's write scope, reported here with the exact line instead of fixed |
| `npm run docs` | FAIL, pre-existing | exit 1 with 66 JSDoc parse errors, all from other files: `modal.component.ts` (`{CustomEvent & IBaseCustomEvent}`, committed at HEAD), `fieldset`/`file-upload` specs (`ReturnType<typeof vi.fn>`, files under concurrent edit by other agents), plus engine/button JSDoc — reproducible on clean HEAD per `workdocs/ai/artifacts/BUG-22-09-2026-01.md` (filed today with 72 errors on `fa7e02a`). Zero errors originate from the searchbar after the JSDoc type fix above |
| searchbar spec alone | PASS | `--include 'src/lib/components/searchbar/**/*.spec.ts'`: 14/14 (C1-C14) |
| filter spec (searchbar consumer) | PASS | `--include 'src/lib/components/filter/**/*.spec.ts'`: 17/17 |

## Token usage and cost

caveman-stats unavailable: the numbers are produced by the caveman mode-tracker
hook when the user runs `/caveman-stats`, and no such output was injected into
this background session. Not estimated by hand.
