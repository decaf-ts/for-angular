# Layout verification

**Verdict**: PASS
**Profile**: light
**Diff range**: 07458ad..HEAD (build commit `b78e7f0`; layout/empty-state/dashboard sources verified unchanged since `b78e7f0` — `git diff --stat b78e7f0..HEAD` over those paths is empty)
**Round**: 1 - full
**Verifier**: independent sub-agent (author != verifier)

## Run

All proofs re-run at `HEAD` (2026-09-22), never `npx vitest` directly (L-002):

- `npx ng test app --no-watch --include 'src/lib/components/layout/**/*.spec.ts'` — exit 0, Test Files 5 passed (5), Tests 23 passed (23); C1–C23 titles present individually in the verbose output
- `npx ng test app --no-watch --include 'src/lib/components/empty-state/**/*.spec.ts'` — exit 0, 1 passed (C24)
- `npx ng test app --no-watch --include 'src/app/engine-demo/dashboard.page.spec.ts' --include 'src/app/layouts/**/*.spec.ts'` — exit 0, 3 passed (C25, C26, C27)
- `npx ng test app --no-watch --include 'src/app/pages/login/login.page.spec.ts'` — exit 0, 6 passed (C27 second proof)
- `npx tsc -p tsconfig.spec.json --noEmit` — exit 0
- `npx tsc -p tsconfig.lib.json --noEmit` — exit 0
- `npx ng lint lib` — exit 0, no errors/warnings
- `npm run docs` — exit 0 (docs lifecycle manages better-docs/taffydb itself; judged by exit code, per L-015)

## Checks

| Check | Claim | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | resolver numeric table | layout suite, `C1:` passed | `src/lib/components/layout/layout.helpers.spec.ts:14` — `toEqual(['1-3','1-2','1-3','1-2','2-3','1-1','1-1','1-1'])` over `(1,3),(2,4),(2,6),(3,6),(4,6),(3,3),(5,3),(1,1)` | PASS |
| C2 | string widths both resolvers | layout suite, `C2:` passed | `layout.helpers.spec.ts:19` — `['half','full','3-6','2-4','auto','expand']` → `['1-2','1-1','1-2','1-2','auto','expand']`, iterated over both resolvers | PASS |
| C3 | defaults and expand fallbacks | layout suite, `C3:` passed | `layout.helpers.spec.ts:37` — `undefined→1-1`, `0→1-1`, `'abc'→expand`, `'5-7'→expand`, `(1,8)→expand` | PASS |
| C4 | flex weights | layout suite, `C4:` passed | `layout.helpers.spec.ts:47` — `(1,2)→1-2`, `(2,3)→2-3`, `(2,6)→1-3`, `(1,7)→expand`, `'full'→1-1` | PASS |
| C5 | output domain over 1..12 x 1..12 | layout suite, `C5:` passed | `layout.helpers.spec.ts:50` — loop 1..12 x 1..12, `supported.has(...)` for both resolvers (144 pairs x 2) | PASS |
| C6 | grid classes + direct projected col | layout suite, `C6:` passed | `grid.component.spec.ts:18-22` — `dcf-grid`, `dcf-grid-small`, `dcf-grid-match` on host; `:22` `:scope > ngx-decaf-col` truthy | PASS |
| C7 | grid modifiers, gap="" | layout suite, `C7:` passed | `grid.component.spec.ts:31-37` — `dcf-grid-divider`, `dcf-grid-bordered`, `dcf-child-width-1-3`; `:37` after `gap=''` the class string matches no `dcf-grid-` gap variant (regex over small/collapse/medium/large) | PASS |
| C8 | flex classes, only-set-inputs | layout suite, `C8:` passed | `flex.component.spec.ts:8` — default host class string is exactly `dcf-flex`; `:10-16` all five classes present when inputs set | PASS |
| C9 | col width@breakpoint map | layout suite, `C9:` passed | `col.component.spec.ts:12` — `dcf-width-1-2@l`; `:13-17` loop `small→s, medium→m, large→l, xlarge→xl`; `:19-20` empty width adds no `dcf-width-` | PASS |
| C10 | hidden/first/className | layout suite, `C10:` passed | `col.component.spec.ts:29-31` — `dcf-hidden`, `dcf-first-column`, and `x y` on col, grid and flex hosts | PASS |
| C11 | engine registration | layout suite, `C11:` passed | `grid.component.spec.ts:41-43` — `NgxRenderingEngine.components(selector).constructor` is `DcfGridComponent` / `DcfFlexComponent` / `DcfColComponent` | PASS |
| C12 | row grouping, renderer per col | layout suite, `C12:` passed | `layout.component.spec.ts:34-42` — 2 rows in order, `:scope > ngx-decaf-col` counts 2/1, every col wraps exactly one `ngx-decaf-renderer` | PASS |
| C13 | grid widths, modifiers, cap | layout suite, `C13:` passed | `layout.component.spec.ts:55-64` — `dcf-grid-small`, `custom-row`, `dcf-grid-bordered`; widths `1-3`, `2-3`, `1-1` `@m`; cols=9 capped → `dcf-width-1-6@m` | PASS |
| C14 | flex widths from row weight | layout suite, `C14:` passed | `layout.component.spec.ts:69-75` — `ngx-decaf-flex` present, `ngx-decaf-grid` null; widths `1-6`, `1-3`, `1-2` `@m` | PASS |
| C15 | plain row block | layout suite, `C15:` passed | `layout.component.spec.ts:80-81` — 2 x `div.dcf-layout-row`, no grid/flex element | PASS |
| C16 | translated title col | layout suite, `C16:` passed | `layout.component.spec.ts:87-89` — `dcf-grid-title`, `dcf-width-1-1@m`, `<h3>` `Personal` | PASS |
| C17 | breakpoint/first/operation-hidden | layout suite, `C17:` passed | `layout.component.spec.ts:94-98` — `dcf-width-1-1@l`, `dcf-first-column`, `dcf-hidden` under `read`, absent under `create` | PASS |
| C18 | no input mutation | layout suite, `C18:` passed | `layout.component.spec.ts:101-108` — deep-frozen input renders via `resolves.toBeTruthy()`, deep-equal to `structuredClone` | PASS |
| C19 | uid once | layout suite, `C19:` passed | `layout.component.spec.ts:113` — `querySelectorAll('#L1').length === 1` | PASS |
| C20 | empty row omitted | layout suite, `C20:` passed | `layout.component.spec.ts:118` — 3 rows with children in rows 1 and 3 → 2 grids | PASS |
| C21 | accordion surface removed | layout suite, `C21:` passed | `layout.component.spec.ts:123-127` — none of `accordion/collapsed/toggleCollapse/rowCard` `in` the instance; `.dcf-accordion`/`.dcf-button-toggle-visibility` null in DOM | PASS |
| C22 | no Ionic in layout DOM | layout suite, `C22:` passed | `layout.component.spec.ts:132` — no element tag starts with `ION-` in rendered grid+flex+col+layout DOM. Verifier grep: no `ionic`/`ion-` match in any `.ts`/`.html`/`.scss` under `src/lib/components/layout/` or `empty-state/` — imports-metadata clause holds in sources | PASS |
| C23 | public API exports | layout suite, `C23:` passed | `layout.component.spec.ts:136-143` — typed tuple `typeof import('../../public-apis')` for the 5 exports (type-level proven by `tsc -p tsconfig.spec.json`, exit 0) with values defined; barrel chain `src/lib/components/index.ts:25-29` → `src/lib/public-apis.ts:21` `export * from './components'` | PASS |
| C24 | empty-state in card, ordered | empty-state suite, `C24:` passed | `empty-state.component.spec.ts:25` — tag order `NGX-DECAF-ICON`, `NGX-DECAF-CARD-TITLE`, `NGX-DECAF-CARD-SUBTITLE`; `:27-28` translated title/subtitle inside; `:30-32` card `title()`/`description()` empty, `className()='x'`; `:33` engine resolves | PASS |
| C25 | DashboardLayout metadata | app-demo suite, `C25:` passed | `DashboardLayout.spec.ts:7-16` — tag `ngx-decaf-layout`, 3 upstream titles, 5 children with `[col,row]` = `['full',1],[3,2],[1,3],[1,3],[1,3]` | PASS |
| C26 | dashboard 3 grid rows | app-demo suite, `C26:` passed | `dashboard.page.spec.ts:18-38` — 3 grids, title col each (`[1,1,1]`), row 1/2 single `dcf-width-1-1@m`, row 3 three `dcf-width-1-3@m` | PASS |
| C27 | dashboard-title hook + login suite | app-demo + login runs, `C27:` passed | `dashboard.page.spec.ts:42` — `[data-testid="dashboard-title"]` truthy; login suite exit 0, 6 passed | PASS |

## Landing doors 1-5, checked literally in code

| Door | Literal shape (plan) | In code | Result |
| --- | --- | --- | --- |
| 1. Grid | selector `ngx-decaf-grid`, `DcfGridComponent`, inputs gap `'small'`/match/divider/bordered/childWidth/className; host classes `dcf-grid`, `dcf-grid-{gap}`, `dcf-grid-match/divider/bordered`, `dcf-child-width-{childWidth}`; `<ng-content/>` | `grid.component.ts:13-36` | held |
| 2. Flex | selector `ngx-decaf-flex`, `DcfFlexComponent`, justify/align/direction/wrap/gap `''`/className; `dcf-flex` + `dcf-flex-{x}` + `dcf-grid-{gap}` | `flex.component.ts:13-34` | held |
| 3. Col | selector `ngx-decaf-col`, `DcfColComponent`, width/breakpoint/hidden/first/className; `dcf-width-{w}@{bp}` with `small→s, medium→m, large→l, xlarge→xl`, `dcf-first-column`, `dcf-hidden` | `col.component.ts:15-49` (`BREAKPOINT_SUFFIX` `:15-20`) | held |
| 4. Resolvers | `export function resolveGridWidth(col, colsLength): string`, `resolveFlexWidth(col, rowWeight): string` in `layout.helpers.ts`; GCD reduction; reduced denominator > 6 → `expand` | `layout.helpers.ts:56-62`; GCD `:28-37`; `>6` guard `:42` | held |
| 5. Host-class exception | `host: { '[class]': 'hostClass()' }` on the three, documented in each file header as L-006 exception | `grid.component.ts:21`, `flex.component.ts:22`, `col.component.ts:38`; documented in each `@summary` | held |

## Conventions

| Convention | Result | Evidence |
| --- | --- | --- |
| `ngx-decaf-` selector | held | `grid/flex/col.component.ts` selectors |
| `Dcf` prefix | held | `DcfGridComponent`, `DcfFlexComponent`, `DcfColComponent`, `DcfEmptyStateComponent` |
| `@Dynamic()` above `@Component` | held | `grid.component.ts:19-20`, `flex.component.ts:20-21`, `col.component.ts:36-37`, `empty-state.component.ts` (C24 proof) |
| `IDecafComponent` | held | implemented by all three layout components |
| No host bindings except door-5 exception | held | only `[class]` binding, documented in each file header |
| `styleUrl` scss, no inline styles (L-007) | held | each component `styleUrl` to its `.scss` |
| Explicit return types | held | `resolveGridWidth/resolveFlexWidth(...): string` (`layout.helpers.ts:56-62`); components expose only signal inputs and a `computed` |
| JSDoc kept | held | `@module`/`@description`/`@summary` headers on all sources; `MIGRATION NOTES` in `DashboardLayout.ts` per plan AC 25 |

## Swept (existing) re-read

| Row | Constraint cited | Present in code |
| --- | --- | --- |
| validation | C3 | yes — `resolveWidth` unparsable/out-of-range → `expand` (`layout.helpers.ts:44-49`) |
| failure modes | C3 | yes — degrades to `expand`, never throws |
| idempotency | C18 | yes — children never written; rendering pure function of inputs |
| state transitions | C21 | yes — accordion members and DOM gone |
| authorization / concurrency / data lifecycle / dependency failure / observability | n/a rows | policy rows, nothing to re-read |

## Coverage

Not recomputed (profile `light`); read as written. All 10 coverage rows in `checks.md` map to
members whose proofs are C1–C27 above, each individually run and green. The 5 Landing doors each
carry a check (C6, C8, C9, C1, C6) plus the literal-code walk in this report. No set member named
in `checks.md` prose was left without a proof.

## Pre-existing failures (not layout's)

Reported per BUG-21-09-2026-01 and the orchestrator brief; not re-run here because the working
tree carries unrelated uncommitted user work (container component, container.stories.ts,
prompts-specs.txt) that must not be touched: `app.component` login-layout, card row-layout,
DecafFakerRepository order-dependent. None of the three lives in layout/empty-state/dashboard
paths. `login.page.spec.ts` itself passes (6/6), so C27 is unaffected.

## Faults injected

None. Profile is `light` — fault injection does not run (stated explicitly per skill rule 6).

## Level and sampling judgment

- C5 sweeps all 144 pairs per resolver, not a sample — full domain proof.
- DOM claims are proven at class-string level against the rendered DOM; no compiled-CSS or browser
  proof exists (same accepted level gap as menu C37/C29). Accepted under `light`.
- C22's imports-metadata clause is proven by source grep, not by a test assertion (finding V1).

## Findings

| # | Severity | Finding | Location | Caught by a check |
| --- | --- | --- | --- | --- |
| V1 | low | C22's second clause ("none of the four components' `imports` metadata references `@ionic/angular`") has no test assertion — the check's proof is DOM-only. Sources are clean today (verifier grep, no `ionic`/`ion-` match under `src/lib/components/layout/` and `empty-state/`), so this is a proof gap, not a defect | `layout.component.spec.ts:130-133` | partially (DOM half only) |
| V2 | info | C27's dashboard-title proof queries rows through an intermediate `.dcf-layout-container` div not named in the plan's DOM contract (`.dcf-grid` rows as direct structure); harmless wrapper, contract assertions all pass | `dashboard.page.spec.ts:17` | n/a |
| V3 | info | Stories `grid.stories.ts` / `flex.stories.ts` exist (plan independent test); not a gate — not rendered in a browser here | `src/stories/grid.stories.ts`, `src/stories/flex.stories.ts` | n/a |

## Gate

Scoped proofs: layout 23 passed, empty-state 1 passed, app-demo 3 passed, login 6 passed —
0 failed, all exits 0. tsc spec+lib 0 errors, lint 0, `npm run docs` exit 0. 27/27 checks PASS.

## Ranked gaps

None blocking. V1 (low, C22 imports clause unasserted by any test) is the only proof gap.
