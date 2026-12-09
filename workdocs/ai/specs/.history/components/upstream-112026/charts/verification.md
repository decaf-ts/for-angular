# Charts verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at cc83649 (66 pass, 0 fail as written; the `validate_verification.py` staleness errors are expected) - unit run rerun by the Verifier at cc83649: 5 files, 91 tests green
**Verifier**: independent sub-agent (author != verifier) - round 2 (re-verification)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | shell proof on the five component files, `theme.ts`, `public-api.ts` | yes |
| C2 | shell proof (`ls` of the folder, `templateUrl`/`styleUrl`, no `host:` or decorator API) | yes |
| C3 | `chart.component.spec.ts` `exposes config as a model and dataset, datasetQuery, data, height, configChanged and chartError as signals`, `extends DcfFormDirective and joins the theme root classes with the caller className` | yes |
| C4 | shell proof (no relative import into `src/lib`) | yes |
| C5 | the 16 named upstream tests plus the `it(` count and exclusion shell proof | yes |
| C6 | `data loading` (4 tests) | yes |
| C7 | `editing` `writes the applied configuration back to the config model` | yes |
| C8 | `disconnects the resize observer on destroy`, `chart wrappers` `renders line, bar, pie and scatter from the matching wrapper` | yes |
| C9 | `i18n` `labels the canvas with the translated type name...`, `labels the canvas with the configuration title when it is set` and the node catalog check | yes |
| C10 | `data table` (5 tests) | yes - caption, `scope="col"`, 200-row cap with `Showing 200 of 205 rows.` in the caption, `aria-details` resolves to the table, no tabindex; `TODO(AD-017)` at `theme.ts:22` |
| C11 | `receives the dark palette class from NgxMediaService...`, `ignores the media service color scheme when enableDarkMode is false` | yes - the token path is now proven by the C24 stylesheet test |
| C12 | `renders every theme slot`, `chart wrappers` `renders every theme slot through the bar wrapper` | yes |
| C13 | `accessibility contract` `names the img canvas and resolves every id reference`, `gives the table a caption and column headers with scope col`, `disables chart animation under prefers-reduced-motion` | yes |
| C14 | shell proof on `chart.stories.ts` | yes |
| C15 | README shell proof | yes |
| C16 | full suite and `dist/lib` export check | not rerun - full suite avoided by instruction |
| C17 | grep for `TODO(AD-017)` | yes - `theme.ts:22`, above `CHART_TABLE_ROW_LIMIT` |
| C18 | grep for native `<button|select|input|textarea>` | yes - the template has none; the empty state is the lib component (C23) |
| C19 | `palette` `keeps dark series at 3:1 against the background and distinguishable between neighbours`, `draws split lines with the grid colour and never the text colour` | no - the neighbour assertion is `colorContrast >= 3 \|\| symbol differs \|\| dash differs`, so it passes on the dash alone and says nothing about colour; the real dark colours are unchanged and 1.04 to 1.18 apart; nothing covers a pie (finding 11) |
| C20 | `palette` `gives every series a distinct dash and symbol in forced-colors mode` | yes for line/bar/scatter series; a pie has one series, so its slices are not covered (finding 11) |
| C21 | `keeps the upstream legend selection enabled` and the `selectedMode: false` grep | yes - `not.toBe(false)` also accepts any other value, harmless because the code never sets one |
| C22 | `status` `announces loading during the first load and no data only after an empty result`, `keeps the status live region in the DOM before its text changes` | yes - the second test keeps the same node and the text goes to empty when rows land; a failed load announces nothing (finding 13) |
| C23 | `lib components` `renders ngx-decaf-empty-state when a load returns no row` | yes - reads the translated title inside `ngx-decaf-card-title` |
| C24 | `palette` `reads the palette tokens from the stylesheet and converts oklch values for ECharts`, `accessibility contract` `keeps chart animation on without the reduced-motion preference`, `i18n` `renders translated labels and placeholders for every configuration control` | yes for reduced motion and the form (all four wrappers, every label and placeholder); the oklch test asserts only a `#rrggbb` shape and a value different from the fallback, not the converted value (finding 15) |
| C25 | `applies a numeric height as pixels` | yes - `320px` by default, `480px` after the input changes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| 1. High - dark palette makes series indistinguishable and merges them with the grid (round 1). Re-probed at HEAD: series are still the five `--dcf-color-*-tint` tokens (`#f0eaff #dbeafe #cffafe #ffe0e5 #f9fafb`, 14.4 to 17:1 against `#111827`, 1.04 to 1.18 between neighbours), but lines now carry a distinct dash and symbol per series, bars a decal, and split lines use `--dcf-border-color` (`#374151`, not the text colour). AC 19 accepts the style branch | `chart.component.ts:352,363-366,371-390` | split line colour fixed; series closed under the AC 19 style branch, the remaining gaps are findings 11 and 12 | 7422ad6 |
| 2. Medium - forced colours painted every series `CanvasText` with no pattern. Now `lineStyle.type` dash, `symbol`, `decal` per series and `aria.decal.show`; the spec asserts distinct dash, symbol and decal for three series | `chart.component.ts:363-364,371-397` | - | 7422ad6 |
| 3. Medium - legend selection disabled. `selectedMode: false` is gone (grep empty), the option has no `selectedMode`, AD-018 and the plan difference row record the accepted loss | `chart.component.ts:398` | - | 7422ad6 |
| 4. Medium - false "No data" on first render. `loaded` signal gates `showEmptyState`; the `role="status"` span is always rendered and `statusKey` goes loading, empty or empty string; both tests prove the order and the persistent node | `chart.component.html:21-29`, `chart.component.ts:177-182` | - | 7422ad6 |
| 5. Medium - hand-made empty `<p>`. The template renders `ngx-decaf-empty-state` with the translated title; the C23 test reads the card title | `chart.component.html:66-73` | - | 7422ad6 |
| 6. Low - no `TODO(AD-017)` | `theme.ts:22` carries it above the constant | - | 7422ad6 |
| 7. Low - palette path never exercised. A spec with a `.dcf-palette-dark` stylesheet now drives the text, background, grid and series tokens, including `oklch()` (see finding 15 for the strength of the assertion) | spec `palette` block | - | 7422ad6 |
| 8. Low - reduced motion asserted one way. `keeps chart animation on without the reduced-motion preference` asserts `animation === true` | spec `accessibility contract` | - | 7422ad6 |
| 9. Low - numeric `height` dropped. `chartHeight` computed appends `px`; the test checks `320px` and `480px` | `chart.component.ts:173-176`, `chart.component.html:3` | - | 7422ad6 |
| 10. Low - translated form asserted by title only. The test now renders CREATE for the four wrappers and asserts every label in the form text and every placeholder attribute, and the absence of `component.chart.form.` | spec `i18n` | - | 7422ad6 |
| 11. Medium - a dark or forced-colors pie cannot be read by colour or pattern: the pattern code maps the single pie series, so every slice gets the same decal and dash, the slice colours are the near-white tints (1.04 to 1.18 apart) and in forced colors all slices are `CanvasText`; adjacent slices fail WCAG 1.4.11 and only the outside labels and the hidden table tell them apart. No test renders a pie in dark or forced colors | `chart.component.ts:363-390` (one decal per series, no per-slice style), spec `palette` (line series only) | for a pie give each slice its own decal (ECharts `data[].itemStyle.decal`) or a slice border in the background colour, and add a dark and a forced-colors pie test | |
| 12. Low - the decal colour is left to the ECharts default (`rgba(0,0,0,0.2)`): on near-white dark-mode bars the pattern is about 1.3:1 and nearly invisible, so bars in dark mode are still told apart by almost nothing; the spec asserts only that `decal.symbol` exists | `chart.component.ts:382-388`, spec `palette` forced-colors test | set `decal.color` to the background colour (or to `text`) per mode and assert it | |
| 13. Low - a failed load is silent: `chartError` emits, but `statusKey` is empty and `showEmptyState` needs `loaded`, so a screen reader hears nothing and a sighted user sees a blank chart with no table | `chart.component.ts:177-182,290-292`, `chart.component.html:66` | announce a translated error text in the status region (new key in both catalogs) and test it | |
| 14. Low - in forced colors the grid colour is `CanvasText`, the same as text and every series, so split lines are as strong as the data; AC 19 only names dark mode and the forced-colors test never reads the split line | `chart.component.ts:352` | use `GrayText` (or `ButtonBorder`) for the grid in forced colors and assert it | |
| 15. Low - assertions looser than the claim: the C19 neighbour check passes on the dash alone (`\|\|`), the oklch test checks only `#rrggbb` shape and not-equal to the fallback (a constant `#000000` conversion passes), and the legend check is `not.toBe(false)` | `chart.component.spec.ts` `palette` block, `keeps the upstream legend selection enabled` | assert the converted value of one known `oklch()` input, assert colour OR style separately per pair, assert `selectedMode` is undefined or true | |
| 16. Low (lib) - the focus fix of 531d31a left `focus:outline-hidden` on the input-field clear button, which renders in the chart form for every non-required text field with a value (title, x, y, series): keyboard focus on it is invisible (WCAG 2.4.7) and its `text-gray-400` icon is under 3:1 on white (1.4.11). The field itself now has the outline: `focus-visible:outline-2 ... outline-primary-shade dark:...-tint` is compiled in `core.css`. I could not look at the rendered form (no server allowed); this is from the classes and the compiled rules. The same class sits on the password, text-area, select, date, time and multi-select buttons | `src/lib/components/form-elements/input-field/theme.ts:49` (also `password-field/theme.ts:53,55`, `select/theme.ts:48`, `multi-select/theme.ts:107`) | give those buttons the same `focus-visible` outline as the fields and a 3:1 icon colour | |

Probed by hand: the real dark token values and their contrast against `#111827` and each other (python), the lib empty-state template and its `ngx-decaf-card-title`, the compiled focus-visible, dark and peer rules in `src/assets/core.css`, the `aria-details` and caption markup, the 200/201 cap, the list of `✓` proof lines against the verbose run (every one selects a test that ran), `git status` clean.
