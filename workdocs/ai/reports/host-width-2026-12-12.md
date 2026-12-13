# Host width for text-like controls — 2026-12-12

Implementer run (simple mode) for the owner request: check in the browser, and if the other
controls really shrink, apply the full-width host contract as ONE global rule.

Ticket: `workdocs/ai/artifacts/TICKET-12-12-2026-03-host-width-on-text-like-controls.md`.

## Measurements (Playwright MCP, dev server `npm start` on 8110)

Current usage (form-elements page at 1280, 17:53 BRT) and the same hosts made direct items of a
300 px flex column (`display: flex; flex-direction: column; align-items: flex-start; width: 300px`
on the host's parent — no source change).

| Control | Today on page @1280 | Flex item 300 px, before | Flex item 300 px, after |
| --- | --- | --- | --- |
| `ngx-decaf-multi-input` | 531 | 276 | 300 |
| `ngx-decaf-input` | 527 | 252 | 296 |
| `ngx-decaf-password-field` | 527 | 252 | 296 |
| `ngx-decaf-date-picker` | 531 | 252 | 300 |
| `ngx-decaf-time-picker` | 531 | 252 | 300 |
| `ngx-decaf-text-area` | 527 | 224 | 296 |
| `ngx-decaf-range` | 531 | 217.84 | 300 |
| `ngx-decaf-select` | 527 | 296 | 296 |
| `ngx-decaf-multi-select` | 527 | 296 | 296 |
| `ngx-decaf-checkbox` (excluded) | 527 | 104.73 | 104.73 |
| `ngx-decaf-radio` (excluded) | 527 | 72.48 | 72.48 |

296 vs 300 is the parent's own 4 px inline padding; the host fills the column's content box.
At 390 px every host fills (306 of a 310 parent). Charts toolbar selects keep their explicit
width: `class="w-44"` = 176 px, `class="w-56"` = 224 px, both before and after.

The defect is real for the seven controls named in the ticket; the page itself was not visibly
affected because their current usages sit in block containers, where inline hosts still paint
full-size (`ngx-decaf-input` and siblings compute `display: inline` / `width: auto`).

## Change

| File | Change |
| --- | --- |
| `src/assets/main.scss` | ONE grouped rule: the nine text-like hosts (`select`, `multi-select`, `multi-input`, `input`, `password-field`, `date-picker`, `time-picker`, `text-area`, `range`) are `display: block` and `width: 100%` unless the host `class` carries the `w-` sequence. Checkbox/radio excluded (inline by design). |
| `select.component.scss`, `multi-select.component.scss` | Deleted; the `styleUrl` lines removed from both components. Their contract now comes from the same global rule. |
| `select.component.spec.ts`, `multi-select.component.spec.ts` | Removed the two `C-host` cases (they read component-scoped CSS, which no longer exists). |
| `src/lib/components/form-elements/host-width.spec.ts` | New. Locks the global rule: all nine tags present with the guard, one block + `width: 100%`, checkbox/radio absent. |
| Both READMEs | Host-width gotcha and Testing sections now point at `src/assets/main.scss` and the shared spec. |

### Why `src/assets/main.scss`

It is the library's global entry: documented for consumers in
`workdocs/tutorials/For Developers.md:310`, the first stylesheet of every `angular.json` styles
array here, and shipped as `assets/main.scss` in the package. `assets/theme/overrides/ionic.scss`
reaches a consumer only when the consumer adds it to its own `angular.json` (the consumer-styles
gotcha) and is the single home for `ion-*` overrides, not for library host geometry. Putting the
rule in `main.scss` means every consumer of the library gets it without extra wiring.

## Screenshots

Never committed (`.gitignore` covers `workdocs/ai/reports/**/*.png`).

| Claim | Shot |
| --- | --- |
| The form-elements page is unchanged (hosts still fill their cells) | `workdocs/ai/reports/host-width-shots/form-elements-page-1280.png` |
| Every text-like host fills a 300 px flex column after the rule | `workdocs/ai/reports/host-width-shots/flex-column-300-after.png` |
| An explicit width utility still wins (`w-44` / `w-56`) | `workdocs/ai/reports/host-width-shots/charts-toolbar-explicit-wins.png` |

## Check results

| Check | Command | Result |
| --- | --- | --- |
| Scoped specs | `npm run test:fast -- --include='**/select/select.component.spec.ts' --include='**/multi-select/multi-select.component.spec.ts' --include='**/host-width.spec.ts'` | PASS — 3 files, 125 tests, exit 0 |
| App specs | `npm run test:app` | PASS — 58 files, 366 tests, exit 0 |
| Lint | `rtk proxy npm run lint` | PASS — all files pass |

No build was run (owner rule: build only when the change is caught only by packaging). No commit,
no push, no install.

## DECISION FLAGGED FOR REVIEW

1. The `[class*='w-']` guard is a raw substring match over the whole `class` attribute, now on
   nine tags: `shadow-sm`, `overflow-hidden`, `min-w-*` and `max-w-*` also suppress the default.
   Kept because it is the contract already proven for the select and because the rule is
   unlayered, so it beats Tailwind utilities regardless of specificity (no `:where()` escape).
   A token-aware check needs consumer tooling; if the owner prefers, the contract can move to
   `align-self: stretch` inside flex parents only.
2. `display: block` is gated only by nothing: a host with `w-*` still becomes a block, exactly as
   the previous select rule did. No host in the app uses an inline display utility.
3. The rule is one CSS rule for nine tags; adding a new text-like control must extend this
   selector list and `host-width.spec.ts` together.

STATUS: DONE

## Fix round 1

Review: `workdocs/ai/reports/host-width-review-2026-12-12.md` (three high, two low). The two low
findings were taken too: the nine READMEs now carry the gotcha, and the ticket file stays for the
orchestrator to archive (it still sits under `workdocs/ai/artifacts/`, content corrected).

### High findings

| # | Finding | Fix |
| --- | --- | --- |
| 1 | The rule lived in `main.scss`, which Tailwind consumers never load (they register `main.no-core.scss` + their own Tailwind entry). | Rule moved to `src/assets/main.no-core.scss`, which `main.scss` @uses AND Tailwind consumers register directly — one source, both documented paths. |
| 2 | `display: block` was gated by the `w-*` guard, so a guarded host became `inline` in a block parent and the width utility was inert. | `display: block` is unconditional for the nine tags; only the width is the rule's declaration. |
| 3 | The unlayered rule beat `display` utilities — `class="hidden"` did not hide. | The rule now sits inside `@layer base`. `.hidden` and `w-*` live in the utilities layer (`src/assets/core.css`: layers declared `properties, theme, base, components, utilities`) and win by layer order. The `[class*='w-']` heuristic is gone with it, so its false positives (`shadow-sm`, `overflow-hidden`, `min-w-*`, `max-w-*`) are gone too. |

Follow-on found while verifying `hidden`: `multi-input.component.scss` still carried an unlayered
`:host { display: block }`, so `class="hidden"` on `ngx-decaf-multi-input` computed `block`
(component styles are unlayered and beat utilities). Removed — the global rule already covers that
tag — and `host-width.spec.ts` now fails if any `*.component.scss` in `form-elements/` declares a
`:host` display rule again.

`host-width.spec.ts` updated: reads `src/assets/main.no-core.scss`, asserts the rule is the
`@layer base` block, that all nine tags are listed without a `:not(` guard, `display: block` and
`width: 100%`, checkbox/radio absent, and no unlayered `:host` display rule.

### Browser re-verification (Playwright MCP, dev server on 8110)

| Claim | Before (review) | After |
| --- | --- | --- |
| Flex column 300 px: select / multi-select / input / password-field / text-area | 252–296 | 296 (fills the 300 px parent's 296 px content box) |
| Flex column 300 px: multi-input / date-picker / time-picker / range | 224–276 | 300 |
| `class="hidden"` on every host (block parents) | `display: block` for seven; multi-input also `block` | `display: none`, rect 0 for all nine |
| `class="w-44"` in a **block** parent (was `inline`, rect 0) | 0 px | `display: block`, 176 px |
| charts toolbar `w-44` / `w-56` | 176 / 224 px | 176 / 224 px |
| charts `block w-32` inputs, `min-w-56 flex-1` input | 128 / 706.84 px | 128 / 706.84 px (unchanged) |
| gantt `w-44` select | 176 px | 176 px |
| barcode text-area / select in a 320 px flex column | 286 px | 286 px (unchanged) |

The `@layer base` copy was confirmed in the served CSS
(`CSSLayerBlockRule` named `base` carrying the grouped selector with `display: block; width: 100%`).

Screenshots (never committed, `.gitignore` covers them):

| Claim | Shot |
| --- | --- |
| The form-elements page is unchanged | `workdocs/ai/reports/host-width-shots/form-elements-page-1280.png` |
| Every text-like host fills a 300 px flex column | `workdocs/ai/reports/host-width-shots/flex-column-300-after.png` |
| `hidden` hides every host | `workdocs/ai/reports/host-width-shots/hidden-hides-every-host.png` |
| `w-44` wins in a block parent (all nine; 176 px) | `workdocs/ai/reports/host-width-shots/w44-wins-in-block-parent.png` |
| Explicit widths in the charts toolbar are unchanged | `workdocs/ai/reports/host-width-shots/charts-toolbar-explicit-wins.png` |

Unrelated, seen while checking barcode: a dev-server `504 (Outdated Optimize Dep)` for
`@bwip-js_browser.js` (stale Vite optimize cache, clears on restart); no layout impact.

### Check results

| Check | Command | Result |
| --- | --- | --- |
| Scoped specs | `npm run test:fast -- --include='**/select/select.component.spec.ts' --include='**/multi-select/multi-select.component.spec.ts' --include='**/multi-input/multi-input.component.spec.ts' --include='**/host-width.spec.ts'` | PASS — 4 files, 154 tests, exit 0 |
| App specs | `npm run test:app` | PASS — 58 files, 366 tests, exit 0 |
| Lint | `rtk proxy npm run lint` | PASS — all files pass |

No build (nothing packaging-only changed). No commit, push or install.

### DECISION FLAGGED FOR REVIEW

1. Utility precedence is now the only override mechanism: any `w-*`, `hidden`, `flex` utility on a
   host wins over the base rule. That is the intended contract, but it means a consumer compiling
   a Tailwind build that omits `.w-44` would get the full width; the shipped `core.css` includes
   the utilities the library's own pages use.
2. Removing `multi-input`'s `:host { display: block }` makes that component depend on the global
   sheet for its host box, exactly like the other eight. Anything that loads component styles
   without any global stylesheet would see `inline` there.
3. The `hidden` defect existed for `select`/`multi-select` before this task (their component
   `:host` rules were unlayered) and for `multi-input` as well; the review found it, the fix
   removes all three at once.

FIX1: DONE
