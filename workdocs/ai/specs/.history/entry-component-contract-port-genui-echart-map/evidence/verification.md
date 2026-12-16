# Verification — entry component contract port, gen-ui echart and map

Reviewer run, 2026-12-16. Policy: no screenshots (`POLICY.md`, 2026-12-16); the live check is prose.

## Review head

- Reviewed commits: `d5308ec6` (S1 echart), `20825b7c` (S2 map), `0aca9bae` (S3 README, evidence,
  report). Reviewed head `0aca9bae`, branch `newForAngularMigrations`; base for the delivery diff
  `80f277ee` (commit immediately before S1). The planner base recorded in `REPORT.md` is `0e89d536`.
- The shared checkout advanced during the review with sibling work (commit `c2227867`, gen-ui
  mermaid, then `42970a98`; plus uncommitted `genui-diagram`/`genui-social-post`/`genui-plot/` and a
  sibling paragraph appended to `src/gen-ui/README.md`). That work is not judged and not touched;
  none of the spec's committed files changed after `0aca9bae`.

## Gates at the reviewed head

Run one heavy job at a time, from the repository root.

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 5 passed (5)`, `Tests 39 passed (39)` — echart component 11, map component 8, echart story 3, map story 3, palette 14 | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; `spec types exit 0` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; `lib types exit 0` | 0 |
| Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs` | `check-genui-echart-map-contract: rows 111 and 112 assigned to this spec` | 0 |
| Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-echart-map/check-genui-echart-map-contract.mjs --contract` | `check-genui-echart-map-contract: rows 111 and 112 assigned to this spec, contract green` | 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded` | 0 |
| Parent roadmap contract | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs --contract` | `..., contract green` | 0 |
| Neighbour gates | `check-genui-action-provenance-block-contract.mjs`, `check-genui-fence-node-contract.mjs`, `check-genui-scene3d-svg-contract.mjs`, `check-genui-mermaid-plot-contract.mjs` | each exits 0 (rows 111/112 sit in their `outside` lists and only need a valid status) | 0 |

The 39-test composition matches the implementer table (`REPORT.md`, `evidence/index.md`). The
palette spec carries 12 component table cases + 2 static tests = 14 (the `checks.md` C22 "13" is the
planner-time number; the two in-flight gen-ui rows 102-104/110 landed their rows first — the
implementer deviation note is accurate).

## Checks C1-C23

| Check | Verdict | Proof |
| --- | --- | --- |
| C1 | pass | Folders carry the six artifacts, flat `engines/genui-echart.*` files gone, `index.ts` / `genui-node.component.ts` / palette spec import the folder; contract gate green; no `engines/genui-echart\|genui-map` import under `src` (`grep` 0 matches). |
| C2 | pass | `templateUrl`/`styleUrl`, no inline template/styles; `.html` keeps the failure paragraph, title figcaption and `div#host` with `style.height.px`, `role="img"`, aria label; `.scss` starts `@use "../genui-palette"` + `dark-palette`; palette spec asserts the 12 dark tokens. |
| C3 | pass | `node`, `state`, `host` viewChild, `failed`, `failureText`, `ngOnInit`/`ngOnDestroy`, `data`, `buildOption`, `themeColors`, `themeDefaults`, `withThemeDefaults`, `applyTheme`, `lastNode`, `instance` present; `title`/`height` computeds added; the 4 baseline tests kept verbatim; render spec asserts figcaption `Monthly sessions`, `height: 220px`, `role="img"` in the DOM; no CDS. |
| C4 | pass | `IGenuiEchartTheme`/`genuiEchartTheme` with `root`/`title`/`empty` = `genui-echart`/`genui-echart__title`/`genui-empty`; template binds `theme.*`; spec walks every slot in the DOM keyed by the constant. |
| C5 | pass | Zero hex/functional literals in `.ts/.html/.scss/theme.ts` (`grep` exit 1); `themeColors` reads the three chains ending `--dcf-color-gray-9/6/3`; spec proves host-token precedence, chain fallthrough, and the `var(--dcf-color-*)` expression with no view; no relative `src/lib` import. |
| C6 | pass | `@Dynamic()`, `IDecafComponent` inputs/models (`className`, `uid` `dcf-genui-echart-<random>`, `locale`, `refreshing`, `enableDarkMode`), `elementClass` on the chart host, media-signal dark toggle inside `untracked`; spec drives the dark class on/off and the caller class. |
| C7 | pass | `chart.failed` localized paragraph on loader failure (unit + live Error story); presets/sanitizer/precedence/patch/dispose code unchanged from base; `GENUI_LIMITS` untouched. See note N1 for two presets that fail at runtime (pre-existing `buildOption` defect, code unchanged). |
| C8 | pass | Echart story keeps `Components/Gen UI/Echart`, the six exports ending `Dark mode`, gains the `Default` play asserting the `Monthly sessions` figcaption and the `role="img"` host; the 3-test story spec pins meta, exports, args and the `Default` play (`typeof (Default as any).play).toBe('function')`). |
| C9 | pass | Echart README documents what it is, Consumer API, lazy load/sanitizer, theme-default/patch contract, palette chains, `chart.failed`, slot table, dark mixin, gotchas, spec command. |
| C10 | pass | Map folder with the six artifacts, flat file gone, wiring points at the folder, palette table lists the class; contract gate green; old path absent. |
| C11 | pass | `templateUrl`/`styleUrl`; template keeps figure, title, empty, SVG `viewBox="0 0 100 60"`, markers/routes/list/note, `role="img"` and `aria-label`s; `.scss` palette mixin first. |
| C12 | pass | Public surface intact; `points`/`routes` clamp to `GENUI_LIMITS` and project into 4..96 / 4..56; spec proves projection `[4,56]`/`[96,4]`, the clamps, selection from state and `select()` writing `state.setField(node.id, id)`. |
| C13 | pass | `IGenuiMapTheme`/`genuiMapTheme` with the 11 slots byte for byte; template binds every slot through `theme` (root `elementClass()`), selected marker/item flip with `selected()`; spec walks every slot in the DOM from the constant, including the two selected states and `empty`. |
| C14 | pass | Zero off-palette literals in the four files (`grep` exit 1); stylesheet ends in `--dcf-color-gray-1`, `--dcf-color-secondary`, `--dcf-color-warning`, `--dcf-color-gray-6`; spec reads the moved stylesheet path and asserts the mixin, the four tokens and no literals. See note N2 (doc chain step). |
| C15 | pass | `@Dynamic()`, full `IDecafComponent` surface, `uid` `dcf-genui-map-<random>`, `elementClass` on the root figure, dark toggle inside `untracked`; spec drives dark on/off. |
| C16 | pass | Localized `map.empty` (`No valid locations.`), `map.canvas`/`map.select`/`map.offline` texts, SVG surface/route/marker `<title>` labels, marker and list click selection flipping the selected classes, `selected` reading the state field, no network; live map Default play selects Lisbon, Selection shows Porto. |
| C17 | pass | Map story keeps meta, JSDoc, `Default` play (Lisbon selected), `Selection`, `Empty`, `Dark mode`; the unchanged 3-test story spec pins meta, exports, args and the play. |
| C18 | pass | Map README documents what it is, Consumer API, offline projection/limits, selection contract, `map.*` keys, slot table, dark mixin, gotchas, spec command. |
| C19 | pass | `src/gen-ui/README.md` gains one additive paragraph naming `GenuiEchartComponent` (`components/genui-echart/`) and `GenuiMapComponent` (`components/genui-map/`); theming and security sections untouched. |
| C20 | pass | Evidence index records every gate with its real output; after the S3 README edit only the contract/roadmap gates were re-run (S3 is docs-only); the reviewer re-ran all gates at the head. |
| C21 | pass | Roadmap rows 111/112 read `in spec entry-component-contract-port-genui-echart-map` in `roadmap.md` and inventory; row 101 `excluded`; rows 102-110 keep other specs, 113 belongs to `entry-component-contract-port-genui-mermaid-plot`; roadmap gate green in both modes. |
| C22 | pass | 5 files / 39 tests green; lint green; both typechecks green at the head. |
| C23 | pass | Contract gate green in `--contract` mode (6 artifacts x2, 3 + 11 slots, `@Dynamic`, `IDecafComponent`, palette sources, moves/wiring, title/height, stories, entry README). |

## Reviewer focus items

- Theme slots through the DOM, palette-only sources, folder moves reconciled (`index.ts`,
  `genui-node.component.ts`, palette table, stories): verified in the code and in the live DOM.
- `host` viewChild kept; public `title`/`height` computeds restored and proven through the rendered
  figcaption, `aria-label` and `style.height.px`.
- Flagged decisions: `hostRef` inject name (kept `host` public), map `[ngClass]` merge (rendered
  classes identical: base slot + selected state), palette spec count 14 (accurate: 12 + 2).
- `src/gen-ui/genui.module.ts` unchanged (no diff); `src/gen-ui/components/genui-node/genui-node.component.html`
  unchanged (tags untouched); no `ChangeDetectionStrategy` added.
- code-reviewer skill: `pr_analyzer.py --base 80f277ee --head 0aca9bae` — complexity 7/10; its one
  "critical" is `graphify-out/graph.json` SQL-injection (generated JSON, false positive); its
  commit-format items do not apply (project rule: Conventional Commits after `DECAF-26`).
  `code_quality_checker.py` — echart folder B 84 (test-heuristic false positives: arrow-constant
  line counts, hex strings as magic numbers), map folder A 98.7, zero SOLID violations. Manual
  checklist: no secrets, no `innerHTML`/`eval`, no floating promises beyond the intentional
  `void this.render(...)`, observer disconnected and instance disposed on destroy, no `any`, no
  `!` assertions in product code, `===` used.

## Live scenario (prose only, no PNG)

Storybook dev server already up on port 6006 (reused; a second server was never started). The
shared Storybook tab was contended by another session; each walk ran on an isolated iframe page.

- Echart `Default`: `Monthly sessions` figcaption above a `role="img"` host at `height: 220px`,
  one ECharts canvas, no failure paragraph.
- Echart `Presets`: 14 galleries; 12 render a canvas, `heatmap` and `wordCloud` show the localized
  failure paragraph (note N1).
- Echart `Options`: `Authored raw option` title, `role="img"` host, canvas, no failure.
- Echart `Error`: localized `Chart could not be rendered`, no chart host.
- Echart `Dispose`: after the play click, 0 chart components remain.
- Echart `Dark mode`: `<html>` carries `dcf-palette-dark`; canvas renders; `themeColors` resolves
  primary 16.98:1 and secondary 8.22:1 on the dark card surface (gray-900), border 1.72:1
  (decorative axis/grid line, note N3).
- Map `Default`: title, 3 markers, 1 route, 3 list buttons, offline note, `0 0 100 60` viewBox;
  the story play selected Lisbon in both the marker and the list.
- Map `Selection`: Porto marker carries the selected hook. `Empty`: localized
  `No valid locations.` and no SVG.
- Map `Dark mode`: `<html>` dark; surface resolves gray-900; marker 7.62:1, route 7.62:1, selected
  marker (warning) 8.94:1, note 8.22:1, title 17.75:1 on their surfaces — all >= 4.5:1.

## Notes (non-blocking)

- **N1 — pre-existing preset defect surfaced by the restored render (recommend BUG/TICKET).**
  The echart `Presets` story renders `heatmap` and `wordCloud` as the localized failure state.
  Reproduced in the live DOM and in an isolated instance:
  `comp.buildOption({preset:'heatmap', ...})` produces a cartesian `bar` series with no
  `xAxis`/`yAxis`; `instance.setOption(...)` throws `xAxis "0" not found`. The `buildOption` code is
  unchanged from the base (diff shows only `themeColors` changed); at the base the component threw
  on every render (missing `title`/`height`), so the defect was masked. Behavior preservation (AC 7,
  out-of-scope: types/sanitize/limits/i18n) forbids fixing it in this slice. Out-of-scope for this
  delivery; recommend a `BUG-*.md` against `GenuiEchartComponent.buildOption` (bar fallback needs
  axes, or a real heatmap/wordcloud mapping).
- **N2 — doc chain overstatement (map).** The map class/theme/README JSDoc name the
  `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` chain, but the stylesheet chains do not include a
  `--dsw-alias-*` step (they go `--dsl-g-*` → `--decaf-*` → `--dcf-color-*`), matching the
  `genui-visual` analog and the plan's explicit per-token chains. No runtime claim is broken; the
  echart border chain likewise omits `--dsw-alias-*` per the plan.
- **N3 — dark grid/border contrast.** Echart border (axis/grid lines) resolves to gray-700 on the
  dark surface (1.72:1). It is not text/ink; light mode had a similarly low-contrast grid line. The
  reviewer-focus text and ink colours all pass (>= 8.2:1).
- **N4 — `themeColors` fallback change.** The baseline's second fallback for `primary` read the
  element's computed `color`; the delivered chain goes `--dsw-alias-label-primary` →
  `--decaf-text-color` → `--dcf-color-gray-9`, per the plan/AC; the library global theme supplies
  the final token, and the README states that requirement.
- **N5 — `0aca9bae` also commits the planner artifacts** (`plan.md`, `checks.md`,
  `prompt-frontend.md`, contract gate) with the S3 docs commit. Harmless; noted only.
- **N6 — `checks.md` C22 says a 13-test palette spec**; delivery runs 14 because the in-flight
  gen-ui rows landed first. The implementer documented the deviation; `checks.md` is planner-owned
  and was not edited, per the rules.

## Decisions flagged during this review

DECISION FLAGGED FOR REVIEW: the review evidence was written to `evidence/verification.md` (and the
reviewer tokens reported in the verdict) instead of editing `REPORT.md`'s `## Tokens` block — the
orchestrator's task scoped the reviewer to write only under `evidence/`; the verdict carries the
token line.

DECISION FLAGGED FOR REVIEW: N1 (heatmap/wordCloud) is reported as an out-of-scope note with a
recommended BUG artifact instead of a blocking finding — the defect pre-exists in the base, the
diff does not copy it (only `themeColors` changed in the class), and the spec's behavior-preservation
contract puts the `buildOption` fix outside this slice.

## Tokens

- reviewer: not available (the harness exposes no token counter to this run)

## Verdict

APPROVED — 0 blocking findings, 6 notes (see `REPORT.md`/above).
