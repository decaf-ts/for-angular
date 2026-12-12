# Grid directive change — review 2026-12-12

Reviewer run for the uncommitted diff: `src/lib/directives/grid/**` plus the two demo pages
(`feature-flags`, `form-elements`). `AGENTS.md` (owner) and `PERMISSION-ALLOW-CANDIDATES.md`
(orchestrator) are excluded from the reviewed diff, as stated in the request.

## Scope against the owner request

Owner asked to: apply `DcfGridDirective` on two demo pages (one hosting a static `.dcf-grid`
class, one hosting the `dcf-grid` attribute), then make the attribute add the class when the
element does not already carry it — nothing else.

`git diff --check` clean. The diff contains exactly:

- `src/lib/directives/grid/constants.ts` — new `GRID_CLASS = 'dcf-grid'`, JSDoc and module summary.
- `src/lib/directives/grid/grid.directive.ts` — `host.classList.add(GRID_CLASS)` after the skip
  guard and before observing; import/re-export and JSDoc updated.
- `src/lib/directives/grid/grid.directive.spec.ts` — attribute-form and class-form cases plus the
  `GRID_CLASS` parity assertion.
- `src/lib/directives/grid/README.md` — base-class contract documented.
- `src/app/pages/feature-flags/*` — class-form host (two grids converted from Tailwind grid
  utilities to `dcf-grid` + child-width utilities), directive added to `imports`.
- `src/app/pages/form-elements/*` — attribute-form host wrapping the three form sections in
  `<section class="min-w-0">`, directive added to `imports`.

No unrelated behavior, no invented API, no public barrel change needed (`grid.directive` already
re-exports the constants). The flagged decision from the implementer report ("attribute form
relies on `dcf-flex dcf-flex-wrap`") is resolved in the right layer: the directive now guarantees
the class `grid.scss` styles.

## Verification performed

| Check | Result |
| --- | --- |
| `npm run test:fast -- --include='**/grid.directive.spec.ts'` (reviewer run) | PASS — 1 file, 13 tests |
| `npm run test:app` (run on this tree) | PASS — 58 files, 366 tests |
| `rtk proxy npm run lint` (reviewer run) | PASS — "All files pass linting." |
| Browser, `/features/form-elements`, 1280 px (Playwright MCP, dev server 8110 reused) | PASS — attribute host class list ends with `dcf-grid`, exactly one occurrence; `display:flex`, `flex-wrap:wrap`; children tops `160 / 160 / 2003`; `dcf-first-column` on 0 and 2; `dcf-grid-margin` on 2 |
| Browser, `/features/feature-flags`, 1280 px | PASS — both class-form grids keep exactly one `dcf-grid`; `display:flex`; 4 visual rows each; margin/first-column counts match the row split |
| `npm run format:check` (not in the requested gates) | FAIL on 4 changed files, see nit 1 |

No build was run, per the run rules.

## Findings

| Severity | Finding | File | Type | Evidence | Recommendation |
| --- | --- | --- | --- | --- | --- |
| nit | Prettier drift in changed files. `form-elements.page.ts` is introduced by this change: the `imports` line grew to ~129 chars against the TS `printWidth: 120`. The other three files also fail `prettier --check`. | `src/app/pages/form-elements/form-elements.page.ts:30`, `src/app/pages/form-elements/form-elements.page.html`, `src/app/pages/feature-flags/feature-flags.page.html`, `src/lib/directives/grid/grid.directive.spec.ts` | refactor | `npx prettier --check` on the changed files lists all four; HEAD `imports` line was 111 chars | Run `npm run format` before commit. Not blocking the logic. |
| nit | The plain `dcf-child-width-1-1` class has no explicit rule. It works only through the `[class*="dcf-child-width"] > * { width: 100% }` wildcard, so the single-column base is implicit and breaks silently if that wildcard is ever narrowed. | `src/assets/theme/utils/width.scss:4`, used in both pages | doc | `grep` finds `1-2 … 1-6` and the `@s/@m/@l/@xl` variants, no plain `1-1` selector | Acceptable as-is; add an explicit `.dcf-child-width-1-1` rule or a comment if the wildcard is ever touched. |
| note | Breakpoint shifts are inherent to the dcf utilities and were only visually checked at 1280/390: `@s`=480 (Tailwind `sm`=640), `@m`=640 (Tailwind `md`=768), `@l`=992 (Tailwind `lg`=1024). So the feature-flags section grid is two-up from 640 instead of 768, and the toggle grid two-up from 480 and three-up from 992. | `src/assets/theme/breakpoints.scss:14-23`, page templates | doc | breakpoint mapping vs the replaced Tailwind classes | No action required for a proving page; the implementer report already states the measured viewports. |
| note | The class is added once in `ngAfterViewInit`. A consumer using `[class]`/`[ngClass]` on the same host would lose it on a later change detection (the observer watches `childList` only, not `attributes`). The current pages use static `class`, so nothing to fix now. | `src/lib/directives/grid/grid.directive.ts:62-72` | doc | code read | Optional README gotcha if a consumer reports it; no change requested. |

No correctness, security, async, resource or contract regressions found. The guard runs before the
class add, so `GRID_SKIP_SELECTORS` hosts keep receiving nothing; `classList.add` is idempotent for
the class-form host, proven by the spec and by the live DOM.

APPROVED

STATUS: DONE
