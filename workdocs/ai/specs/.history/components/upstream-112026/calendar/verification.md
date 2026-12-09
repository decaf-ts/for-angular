# Calendar verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at e74e7fe
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | shell proof on `calendar.component.ts`, `calendar.utils.ts`, `theme.ts`, `public-api.ts` | yes - greps declarations; export of the 11 helpers is by `export *` of the utils file |
| C2 | shell proof (`ls` of the folder, `templateUrl`/`styleUrl`, no `host:`/`@Input`) | yes - but "root template element carries the theme root class" is only `grep elementClass` in the html |
| C3 | `calendar.component.spec.ts` `exposes the upstream inputs and outputs and the IDecafComponent members as signals` | partly - `isSignal` on 16 members is real; outputs only `typeof === 'object'`, which any object passes |
| C3 | `calendar.component.spec.ts` `joins the theme root classes with the caller className in elementClass` | yes |
| C3 | `calendar.component.spec.ts` `prefixes template ids with instanceId when set and with uid otherwise` | yes |
| C4 | shell proof (no relative import into `src/lib`, one `@decaf-ts/for-angular` import) | yes |
| C5 | the 12 component tests, names and assertions identical to `b61c10d` (compared line by line; only formatting and `CalendarComponent` -> `DcfCalendarComponent` changed) | yes |
| C5 | the 22 `calendar.utils.spec.ts` tests, identical to upstream except the type import path and the class name in the header | yes |
| C5 | lone proof counting `it(` (>=12, >=22) and the exclusion grep | no - the component spec now has 32 `it(`, so `>=12` cannot fail if one of the 12 upstream tests is dropped; only 7 of the 22 helper tests are selected by name |
| C6 | `month boundary examples` `rolls month 13 into January ...` | yes - asserts `view()` and the exact title for 13 and 0 |
| C6 | `month boundary examples` `shows three markers and a +1 overflow ...` | yes |
| C7 | `controlled behaviour` `keeps the rendered month until the host changes year and month` | yes |
| C7 | `controlled behaviour` `emits monthChange with direction previous, next and today` | yes |
| C8 | `keyboard navigation` `moves focus by day and week and to the week edges` | yes - but it is a strict subset of the upstream roving test (no ArrowUp/ArrowLeft, no cross-month); the upstream test remains under C5 |
| C8 | `keyboard navigation` `ignores events with an invalid date` | yes |
| C9 | `shows the translated default labels` | yes - the mock returns the English text for the key, so it also passes for a hardcoded English label; it does not prove the key is the one translated |
| C9 | `lets a label input override its translation` | no - asserts `section[aria-label]` only; the section also carries `aria-labelledby` (finding 3) so the asserted attribute is not the accessible name |
| C9 | node catalog check (4 keys in `en`, `pt`) | yes |
| C10 | `locale` `follows the app language when empty` / `updates month and weekday names when the language changes` / `uses the set locale over the app language` | yes for a change AFTER mount; language already `pt` BEFORE mount is not tested (my throwaway probe passes: `março de 2024`) |
| C11 | `receives the dark palette class from NgxMediaService` | yes |
| C11 | `ignores the media service color scheme when enableDarkMode is false` | yes |
| C12 | `renders every theme slot` | no - checks only that SOME element carries all the slot's class tokens; it cannot see that the Tailwind cascade drops the intent (finding 1) |
| C12 | `renders the day variants outside, today and selected from the theme` | no - same: token presence, not effect; passes while outside/today/selected are visually lost |
| C13 | `accessibility contract` `names every control and exposes the grid roles` | yes |
| C13 | `accessibility contract` `has no dangling id references` | no - it passes while `aria-labelledby` silently replaces the `label` input as the name (finding 3) |
| C14 | shell proof on `src/stories/calendar.stories.ts` | no - greps story names and one `fn()`; does not prove `Default` is controlled or that outputs are wired (they are, read by hand); FirstDayOfWeek and Locales are not controlled (finding 6) |
| C15 | shell proof (README 77 lines, new names) | yes |
| C16 | full `ng test app` and the dist check | yes |
| C17 | `day states > applies exactly one border, background and text colour utility per state` and the base-slot grep (added after the Verifier) | yes |
| C18 | `css intent > keeps white markers on the selected day` plus the forced-colors/motion/offset greps | yes |
| C19 | `accessibility contract > names the region with the label input and the translated default` and the `aria-labelledby` grep | yes |
| C20 | `shows the translated default labels from a catalog that differs from the literals`, `locale > follows pt ...`, `falls back to en ...` | yes |
| C21 | story `render:` count (>= 6) | yes |
| C22 | README grep for the follow-the-app-language and two-way notes | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| 1. Three visual states are lost to Tailwind class order and no test sees it. `day` carries `border-transparent bg-transparent text-gray-900` and the variants add `border-primary-500`, `bg-primary-500`, `text-gray-400` on the same element; Tailwind v4 sorts same-property utilities alphabetically and the later one wins. I compiled `theme.ts` with the repo's Tailwind and the output order is `border-primary-500` before `border-transparent`, `bg-primary-500` before `bg-transparent`, `text-gray-400` before `text-gray-900` (and `dark:text-gray-500` before `dark:text-white`). Result: today has no border, selected has white text on a transparent background in light mode, outside-month days are not dimmed in either palette. Upstream `.scss` had all three (`--today`, `--selected`, `--outside`). | `theme.ts` `day`, `dayOutside`, `dayToday`, `daySelected`; C12 tests `renders every theme slot` and `renders the day variants ...` assert only `classList.contains` | move the base color/border/background out of `day` into non-conflicting slots, or apply the variant slots with the base ones removed (a computed that picks one class set per state); add a spec asserting the base token is absent when the variant is applied | 192428a - C17 |
| 2. Marker contrast and other upstream states were dropped. Upstream forced `.day--selected .marker { background:#fff !important; opacity:.9 }`; now the default marker is `bg-primary-500` on a `bg-primary-500` selected cell (invisible when finding 1 is fixed) and a coloured marker keeps its colour on any background. Also dropped without an entry in `## Differences from the source`: the `forced-colors: active` rules (Highlight/HighlightText, CanvasText border), `prefers-reduced-motion`, the `max-width:640px` sizes (title 1rem, day 2.5rem, weekday .65rem) and `outline-offset: 2px` on focus | upstream `calendar.component.scss` (`b61c10d`) lines for `.dcf-calendar__day--selected .dcf-calendar__marker`, `@media (forced-colors: active)`, `@media (max-width: 640px)`; new `calendar.component.scss` is 4 lines | give the selected variant a marker colour (e.g. `[&_.dcf-calendar__marker]:bg-white` in `daySelected`), restore forced-colors in the scss (Tailwind has `forced-colors:` variants), or list each loss in the plan as a confirmed difference | 192428a - C18 |
| 3. Accessible name regression: the template added `[attr.aria-labelledby]="resolvedInstanceId() + '-title'"` on the `section` next to `aria-label`. `aria-labelledby` wins, so the `label` input (and the translated `component.calendar.label`) is no longer the region's name; the name becomes the month title. Upstream had only `aria-label="label()"`. Also new `id`s on `h2` and the grid. AC 13 and the series "same roles/aria as upstream" are not met | `calendar.component.html` lines 1-5; test `lets a label input override its translation` still passes because it reads `aria-label` | drop `aria-labelledby` (keep `aria-label`), or drop the `label` default and document the change as a confirmed difference | 192428a - C19 |
| 4. Test strength: C5's count proof is vacuous (`>=12` on a 32-test file) and selects 7 of 22 helper tests by name; C3's output check is `typeof === 'object'`; C9's default-label test cannot distinguish the translated key from a hardcoded English label because the mock returns English text | `calendar.component.spec.ts` (`exposes the upstream inputs ...`, `shows the translated default labels`), `checks.md` C5 lone proof | make the mock return a distinct value per key (for example the key wrapped), and list the 22 helper tests by name in C5 | 192428a - C20 |
| 5. Locale: no test for the language being `pt` before mount, nor for an undefined `currentLang` (both behave correctly in my probes), and `locale` is a `model` whose empty string is the only "follow the app" signal: a host that two-way binds `[(locale)]` and gets a value written back would stop following the language (not covered, not documented in the README) | `calendar.component.ts` `effectiveLocale`, `appLanguage` read once at construction | add the two tests; one README line on the empty-means-follow contract | 192428a - C20, C22 |
| 6. Stories: `FirstDayOfWeek` and `Locales` pass fixed `year`/`month` and wire `dateSelected`/`monthChange` to the args, so navigation, Today and selection do nothing in them (not controlled); `WithEvents`, `SelectedDate` and `CallerClasses` have no render and are likewise inert. Default and Dark mode are controlled and the outputs use `fn()` (verified by reading) | `src/stories/calendar.stories.ts` lines 74-116 | reuse `controlledRender` (or a small controlled host) in every story that shows navigation | 192428a - C21 |
| 7. Series contract: the outputs `dateSelected` and `monthChange` are not suffixed `Event` (rule 2 exempts only an upstream `model` pair). The plan keeps the upstream names without listing it under `## Differences from the source` | series README item 2; `calendar.component.ts` lines 113-115 | owner decision: keep (add to the confirmed differences) or rename | 192428a - decided AD-008: names kept (owner) |

Probed with throwaway tests (deleted): `firstDayOfWeek 0` on September 2024 starts on `2024-09-01` (Monday-first starts `2024-08-26`); `2024-02-29` selected and `previousDate` emitted; invalid `today` and `month` NaN fall back to the clock; 5 coloured events render 3 markers with the third coloured `blue`; invalid locale falls back; Home on a Sunday in a Sunday-first grid stays put. Helper module `calendar.utils.ts` differs from upstream only by formatting and the type import path; component logic is identical to upstream apart from AD-005/006/007 (verified by diff).
