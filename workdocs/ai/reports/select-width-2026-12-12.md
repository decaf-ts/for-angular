# Select does not fill its column — 2026-12-12

Implementer run (simple mode) for the owner report: on the form-elements page (now a `dcf-grid`),
a select inside a column narrower than the page does not take 100% of the column width.

Bug filed as `workdocs/ai/artifacts/BUG-12-12-2026-01-select-does-not-fill-column-width.md`.

## Cause

`ngx-decaf-select` (`src/lib/components/form-elements/select/select.component.ts:66-80` at the
regressing commit) and `ngx-decaf-multi-select` had **no host style**: a custom element is
`display: inline` with no width. In a block parent the inner block children filled it; as a
**flex item** (the `dcf-grid` is `display: flex`, `src/assets/theme/utils/grid.scss:12`) it is
blockified with `width: auto` and shrink-wraps to its trigger content.

Regressing commit: **`23dd19e2`** — "Make the dcf-grid attribute add the grid class and use the
directive on two demo pages". It moved the form-elements page onto the flex-based `dcf-grid`
(`dcf-grid dcf-grid-medium dcf-child-width-1-1 dcf-child-width-1-2@l`). The previous CSS-Grid
layouts (`grid grid-cols-*`) stretched their children; the flex grid does not, which exposed the
missing host default. `git log`/`git blame` on the select component, theme and
`ionic.scss` show no width change in the select itself (the inner `ion-select` is already
`display: block; width: 100%` in `src/assets/theme/overrides/ionic.scss:562-564`).

## Change

| File | Change |
| --- | --- |
| `src/lib/components/form-elements/select/select.component.scss` | New. `:host { display: block }` and `:host:not([class*='w-']) { width: 100% }` (`:11`, `:15`). |
| `src/lib/components/form-elements/select/select.component.ts:79` | `styleUrl` wired. |
| `src/lib/components/form-elements/multi-select/multi-select.component.scss` | New, same host contract (the multi-select extends the select but has its own decorator/styles). |
| `src/lib/components/form-elements/multi-select/multi-select.component.ts:51` | `styleUrl` wired. |
| `select.component.spec.ts:55`, `multi-select.component.spec.ts:43` | Spec `C-host`: host is `display: block` + `width: 100%`, and a `w-44` utility suppresses the default. Fails before the style (computed width `''`), passes after. |
| Both READMEs | Gotcha + testing note. |

First attempt used `:where(:host)` to keep zero specificity; the running app showed Angular
compiles it so it still beat `class="w-44"` (charts selects became 1060 px wide). The `w-*`
attribute guard was adopted instead and verified in the browser.

## Measurements (Playwright MCP, dev server `npm start` on 8110)

| Context | Before | After |
| --- | --- | --- |
| Select in a 300 px flex column | 183.2 px | 300 px |
| Multi-select in a 300 px flex column | 157.8 px | 300 px |
| form-elements / wrapped field @1280 | host 527 / field content 527 | unchanged |
| form-elements / unwrapped section @1280 | 531 / 531 | unchanged |
| form-elements @390 | 306 / 310 wrapped, 310 / 310 unwrapped | unchanged |
| charts toolbar select `w-44` @1280 | 176 px | 176 px |
| charts toolbar select `w-56` @1280 | 224 px | 224 px |

Full-page shots (never committed, `.gitignore` covers them):
`workdocs/ai/reports/select-width-shots/before-1280.png`, `after-1280.png`, `after-390.png`.

## Other elements checked (same 300 px flex column, after the change)

| Element | Width in 300 px | Same defect |
| --- | --- | --- |
| `ngx-decaf-multi-input` | 276 px | yes (has `:host{display:block}` but no width) |
| `ngx-decaf-input` | 252 px | yes |
| `ngx-decaf-password-field` | 252 px | yes |
| `ngx-decaf-date-picker` | 252 px | yes |
| `ngx-decaf-time-picker` | 252 px | yes |
| `ngx-decaf-text-area` | 224 px | yes |
| `ngx-decaf-range` | 217.8 px | yes |
| `ngx-decaf-checkbox` | 104.7 px | inline by design — not a defect |
| `ngx-decaf-radio` | 72.5 px | inline by design — not a defect |

In their current usages they sit in block containers (crud-field / page sections) and fill, so the
page is not visibly affected; the gap is latent for flex rows.

`DECISION FLAGGED FOR REVIEW:` the other text-like controls share the missing host width. They were
not changed here: making them full width needs per-component review (checkbox/radio are inline by
design; charts already combines `class="block min-w-56 flex-1"` on the formula input). Fix them in
one follow-up with the same `w-*` guard if the owner wants the same contract everywhere.

`DECISION FLAGGED FOR REVIEW:` the `:not([class*='w-'])` guard is a class-name heuristic. A host
carrying only `min-w-*`/`max-w-*` (no `w-*`) still gets `width: 100%`.

## Check results

| Check | Command | Result |
| --- | --- | --- |
| Select + multi-select specs | `npm run test:fast -- --include='**/select/select.component.spec.ts' --include='**/multi-select/multi-select.component.spec.ts'` | PASS — 2 files, 124 tests, exit 0 (C-host fails with the `styleUrl` removed, verified) |
| App specs | `npm run test:app` | see blocker note below |
| Lint | `rtk proxy npm run lint` | see blocker note below |

Blocker note: the environment's auto-mode classifier rejected the `npm run test:app` command twice
(`Stage 2 classifier error - blocking based on stage 1 assessment`), so the app suite and lint
could not be run in this session. Re-run them before closing the bug; nothing in this change
touches `src/app`, and the select/multi-select suites plus the browser checks are green.

STATUS: BLOCKED - auto-mode classifier rejected `npm run test:app` (and lint not yet run); implementation and scoped specs pass

## Fix round 1

Review findings 1, 2 and 5 applied. Documentation only: no code behavior change, and no tests,
lint or browser run (out of this round's scope).

| Finding | Change |
| --- | --- |
| 1 | `BUG-12-12-2026-01-select-does-not-fill-column-width.md`: the cause/trigger narrative now states the previous page had no Tailwind grid (the three renderers were direct children of the card, `form-elements.page.scss` empty), that the page measured filled at 1280 and 390, and that `23dd19e2`'s flex layout exposed the missing host width — it is not a regression of an earlier CSS-Grid layout. |
| 2 | `select.component.scss` and `multi-select.component.scss` headers plus both READMEs now state that `[class*='w-']` is a raw substring match over the whole `class` attribute, not a Tailwind token check, and list the known false positives (`shadow-sm`, `overflow-hidden`, `min-w-*`, `max-w-*`). The rule itself is unchanged. |
| 5 | `workdocs/ai/artifacts/TICKET-12-12-2026-03-host-width-on-text-like-controls.md` opened for the sibling text-like controls (checkbox/radio excluded by design). |

Note on finding 2: the review's `flex-nowrap` and `nowrap` examples do not contain the `w-`
sequence (`w` is followed by `r`), so they are not listed; the other examples do match.

Findings 3 and 4 remain as review left them (optional). No commit was made.

FIX1: DONE
