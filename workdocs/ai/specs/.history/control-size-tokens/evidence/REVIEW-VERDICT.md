# Reviewer verdict — control size and font tokens

- Date: 2026-12-21 (UTC-3)
- Branch: `DECAF-26_control-size-tokens` (in place, never pushed)
- Task base: `622199a52c7611d41f1d67ed995186465fb5b329`
- Head under review: `79c04003a...` (slice 5) + reviewer doc-fix commit `8ddc5d61` (`DECAF-26 docs(button): document token heights and round shape box`)
- Diff reviewed: `git diff 622199a5..79c04003` (6 commits including the unreviewed first pass `d47eeced`) plus untracked files: only `workdocs/ai/reports/control-tokens-planner-report.md` (planner report, not part of the code delivery).
- Scope of this run: 60 non-spec files changed by the feature + 14 spec/flow files; reviewer wrote only `evidence/review-head-*`, git-ignored `workdocs/ai/reports/control-tokens-shots/review-head-*.png`, and one docs-only commit.

## Sensitive data scan

No secrets, credentials, tokens, keys, connection strings, infrastructure details or PII found in added lines of `622199a5..79c04003` (grep over `+` lines for `api_key|secret|password|token=|bearer|private key|aws_|ghp_|sk-|AKIA|BEGIN`; only match was the file path `password-field.stories.ts`). `secret-allowlist.md` not needed.

## Gates at the head under review

| Gate | Command | Result |
| --- | --- | --- |
| tsc spec | `rtk proxy npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| tsc lib | `rtk proxy npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| generated CSS | `npm run check:lib-css` | `All committed generated CSS matches its sources.`, exit 0 |
| DESIGN lint | `npx @google/design.md lint DESIGN.md` | 0 errors, 0 warnings, 1 info, exit 0 |
| DESIGN export | `npx @google/design.md export --format css-tailwind DESIGN.md` | exit 0 |
| scoped unit (`Run unit`) | `npm run test:fast -- --include='lib/tokens.spec.ts' ...` (11 globs) | `Test Files 31 passed (31)`, `Tests 896 passed (896)`, exit 0 |
| full suite (`Run full`) | `npm run test:fast` | `Test Files 607 passed (607)`, `Tests 8671 passed | 1 skipped | 1 todo (8673)`, exit 0 |
| Storybook | `npm run storybook:build` | `Storybook build completed successfully`, exit 0 |
| screenshots check | `test -z "$(git ls-files ...)" && echo "no tracked screenshots"` | `no tracked screenshots` |

Note: plain `npx tsc ...` is intercepted by the machine's rtk hook and fails with `tsconfig.spec.json(3,3): error TS5103: Invalid value for '--ignoreDeprecations'`; `rtk proxy npx tsc ...` exits 0 (same finding as the implementer recorded; harness interception, not code).

After the docs-only commit `8ddc5d61`: tsc spec/lib and `rtk proxy npm run lint` rerun, all exit 0.

## Live scenario rerun at head (Playwright, dev server `npm start` port 8110)

Evidence: `evidence/review-head-measurements.json`, `review-head-overrides.json`, `review-head-keyboard.json`, `review-head-axe.json`, `review-head-extra.json`, `review-head-stories.json`; screenshots `workdocs/ai/reports/control-tokens-shots/review-head-*.png` (12 shots; git-ignored, none committed).

- Root tokens: 1280px `--dcf-control-height: 2.25rem`, `--dcf-font-size: 0.875rem`; 390px `2.75rem` / `1rem`. Computed text scale probes: 12/14/16/17/21px + `text-2xl` 24px desktop; 14/16/18/19/23px + 24px narrow.
- Fields on `/features/form-elements` (all 12 states: 3 pages x 2 widths x 2 palettes): 7 inputs, 2 password, 2 select triggers, 2 multi-select triggers, 1 visible date altInput, 1 time input, 2 file inputs, 1 multi-input row all 36px desktop / 44px narrow.
- Buttons: page action buttons 36px/44px (28px/36px small); header round toggles 36x36/44x44 in the shell; inline clear/chevron icon affordances stay 24-26px (out of scope per plan).
- List rows: `ion-item.dcf-list-item` host `--min-height: calc(2.25rem + 0.5rem)` desktop / `calc(2.75rem + 0.5rem)` narrow; `.item-native` computed `min-height` 44px / 52px; rendered row box 66px / 86.34px (content-driven above the floor, as documented).
- Searchbar alignment: `/demos/categories` 1280 shell 122.5..158.5 vs create 123..159 (0.5px offset); `/model/CategoryModel` 1280 shell 189.5..225.5 vs create 190..226 (0.5px offset); at 390 both pages host 43px, shell 127..171 (demos) / 194..238 (model), create 183..227 / 250..294 (stacked, 12px gap, no clipping). Same in dark.
- Horizontal overflow: `scrollWidth === clientWidth` in all 12 states.
- Overrides: root `--dcf-control-height: 3rem` + `--dcf-font-size: 1rem` -> input 48px, `text-sm` 16px; scoped ancestor `--dcf-control-height: 3rem` -> inside 48px, outside 36px; scoped `--text-sm: 1.25rem` -> inside 20px, outside 14px; scoped `--dcf-font-size: 1.5rem` leaves `--text-sm` at 0.875rem (14px) — matches the documented contract in `DESIGN.md` and `variables.scss`.
- Keyboard walk (`/features/form-elements`, 34 Tab stops from first field): one visible indicator per control kind — text/password/date/time/file inputs: `focus:outline-hidden` + primary border + 3px ring; select and multi-select combobox triggers: border + ring; buttons: 2px white + 2px primary ring; checkbox/radio/range/password toggle/multi-select toggle: solid outline.
- Axe (`@axe-core/playwright`): `/features/form-elements` 0 critical/serious in all 4 states; list pages carry the same pre-existing serious findings in untouched markup (`aria-prohibited-attr` on `.dcf-menu-separator-collapsed`, `nested-interactive` on `ion-item` list rows); no new violation.
- Storybook static build probes: Approval buttons 36/44 with chip/term 12px/14px; Question input and buttons 36/44; Progress inner label 12px/14px; Input Field Sizes 36/28/48 and 44/36/56; Empty State Sizes 28/36/48 and 36/44/56; Modal lightbox Close 36x36 / 44x44 with `h-(--dcf-control-height)! w-(--dcf-control-height)!`.

## Checks.md results

- C1-C3, C5, C7, C9(class maps), C11(css), C14: `tokens.spec.ts` green (68 tests) and live probes confirm the computed values and unlayered placement (no `@layer` in `variables.scss`, `core.css` `.text-xs..xl{font-size:var(--text-*)}`, `text-2xl` stays 24px).
- C4: override experiment above + `DESIGN.md` walk (front matter `control-height: 2.25rem`, `control-height-touch: 2.75rem`, prose derivation and override contract).
- C6: DESIGN.md lint/export green.
- C7/C8/C9/C10/C12/C13/C16/C17: component and theme-contract specs green; DOM assertions verified for button round/size, toggles, empty-state action button, modal close, picker `control` slot (both branches + visible altInput), terminal controls, list default/override height; `searchbarHeight` absent from `src/app`, JSDoc/comment/README point at `--dcf-control-height`.
- C14: walk of fixed `font-size`/`text-[..px]` declarations under `src/lib`, `src/terminal`, `src/assets/theme` leaves only `filter.component.scss:223` `ion-icon` 1.25rem and commented-out modal CSS; terminal chip/term/itemKind and progress innerLabel `text-xs`; apexcharts tooltip `var(--text-xs)`.
- C15: READMEs/JSDoc updated (button, input-field, searchbar theme, multi-input, multi-select, empty-state, theme-toggle, lang-toggle, list, pickers `control` `@property` after the complete `inputWrap` description); one stale spot fixed by the reviewer (below).
- C18-C19: measurements, keyboard and axe above.
- C20: storybook build exit 0; input-field/password-field arg descriptions describe the token formulas; stories measured.
- C21-C22: all gates green; no tracked screenshots.

## Regression test decision

`REPORT.md` says `required`. `src/lib/tokens.spec.ts` exists (68 tests) and locks the tokens, media query, derived scale, unlayered placement, size maps, ionic overrides and absence of fixed font-size declarations; component specs cover the changed classes; full suite green at head. The decision is valid.

## Code-reviewer scripts (supporting evidence)

- `pr_analyzer.py` + `code_quality_checker.py` + `review_report_generator.py` -> score 75/100, script verdict BLOCK on one critical item: `sql_concatenation` in `src/assets/core.css`. Verified false positive: the heuristic `(SELECT|INSERT|UPDATE|DELETE).*\+.*['"]` matches CSS keywords (`select`, `+` combinator, quotes) inside the single minified Tailwind line; the file is generated CSS and holds no SQL. Medium `csharp_null_forgiving` is `close!.classList` in `modal.component.spec.ts` after `expect(close).toBeTruthy()`; harmless test code.
- `code_quality_checker.py` directory runs: `src/lib` 383 files, average 90.5, grade A; `src/terminal` 12 files, average 92.1, grade A. Structural heuristic smells on `tokens.spec.ts` (magic numbers, long describe) are notes only.
- Full report saved at `evidence/review-head-code-reviewer-report.md`.

## Documentation fixed by the reviewer

Committed in `8ddc5d61` (`DECAF-26 docs(button): document token heights and round shape box`, no push, no attribution):

- `DOC FIXED: src/lib/components/button/button.component.ts:64-77` — `size` JSDoc now names the `--dcf-control-height` height formulas (base, -0.5rem small, +0.75rem large) and that a `round` button ignores `size`; `shape` JSDoc says `round` renders the icon-only circle as a `--dcf-control-height` square and ignores `size`.
- `DOC FIXED: src/lib/components/button/theme.ts:61-66` — `IButtonTheme` `size` and `shape` `@property` lines describe the token height formulas and the round slot owning its box.

## Notes (non-refusing)

- `DECISION FLAGGED FOR REVIEW: out-of-scope file src/agent/components/agent-chat/agent-chat.component.spec.ts touched (regex widened to accept h-(--dcf-control-height) / min-h-(--dcf-control-height)) vs leaving the full suite red — owner out-of-scope list names src/agent/**; the shared button now emits the token classes and the assertion became red; the wider regex still enforces a >= 24px target (token is 36/44). Owner to confirm the tolerance.`
- `DECISION FLAGGED FOR REVIEW: inputFieldTheme.size small/large keys are locked by string assertions in tokens.spec.ts (C7) and live rendering (Sizes story 28/36/48 and 36/44/56; dev page 36/44) but have no DOM assertion in input-field.component.spec.ts (pre-existing: no spec sets size on DcfInputFieldComponent; default size is DOM-proven by expectThemeOverrideRendered) vs adding a size-loop DOM case to input-field.component.spec.ts — not refused because no gate fails and checks.md C7 proof is tokens.spec; adding the case would complete the 2026-09-24 theme-contract rule.`
- `ion-select.dcf-select` outer box measures 38px/46px (Ionic internal `.select-wrapper` is 36/44 with 1px border); the CSS contract (`min-height: var(--dcf-control-height)`, zero vertical padding) holds.
- List rows render 66px/86.34px box (above the 44/52 floor) because Category rows carry two lines plus actions; the `--min-height` contract holds.
- Untracked planner artifact `workdocs/ai/reports/control-tokens-planner-report.md` left untouched (planner output, not part of the code diff).
- `npm run docs` baseline red in untouched `src/harness-ui/**` is pre-existing (`git diff 622199a5..HEAD -- src/harness-ui` empty); not a feature gate.
- No `Status: done` in implementer commits; no co-author lines; commits follow `DECAF-26 <type>(<scope>): ...` with `Status: in progress`/`in review`.

## Refusing findings

None.

## Notes on tokens

- reviewer: not available (this harness exposes no per-role input/output token counters to the reviewer)

APPROVED
STATUS: APPROVED
