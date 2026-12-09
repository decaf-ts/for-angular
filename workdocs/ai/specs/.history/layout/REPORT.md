# Layout decomposition - report

## Specification

- Author: orchestrator session (spec-lean, profile `light`), 2026-09-21
- Artifacts: `plan.md` (27 criteria in 5 slices, 5 Landing doors), `checks.md` (27 checks, 10 coverage sets)

## Complexity

- Score: 5
- Justification: ~80k forecast tokens fits one builder, 27 checks, 5 one-way doors (3 component APIs, the resolver signatures, a documented L-006 host-binding exception). The surfaces are isolated, with no concurrency and no data migration. The only regression risk is the existing crud-form rendering, which existing tests and stories cover.

## Implementation

Implemented all five slices:

- Added pure grid/flex width resolvers with reduced-fraction and supported-class fallback behavior.
- Decomposed layout primitives into dynamically registered `ngx-decaf-grid`, `ngx-decaf-flex` and `ngx-decaf-col` standalone components.
- Slimmed `DcfLayoutComponent` to immutable row grouping and grid/flex/plain orchestration; removed accordion state and Ionic dependencies.
- Added `ngx-decaf-empty-state`, public exports and Storybook stories.
- Ported `DashboardLayout` metadata and rendered it through the dashboard demo page.
- Added one `C<n>:` test for every check. Every prescribed proof passed independently.

Decision: dashboard visual QA used the isolated `Pages/Dashboard` Storybook surface because the application shell removes its only router outlet when authenticated. Storybook compilation was then blocked by the pre-existing, untracked `src/stories/container.stories.ts` syntax/type errors. No out-of-scope shell or container-story file was changed.

## Execution

- Harness: codex
- Model: gpt-5.6-sol
- Reasoning effort: low
- Tokens: unavailable; harness exposes no per-run token counter and `caveman-stats` is not installed
- Cost: unavailable; no token or billing counter is exposed
- Duration: 00:40 measured from first implementation write through final validation

### Per-check results

| Check | Result | Implementation/proof |
| --- | --- | --- |
| C1 | PASS | Grid numeric widths reduce and cap. |
| C2 | PASS | Named and fractional strings resolve for grid/flex. |
| C3 | PASS | Defaults and unsupported-width fallback resolve. |
| C4 | PASS | Flex weights resolve against row totals. |
| C5 | PASS | Resolver output stays inside `width.scss` domain. |
| C6 | PASS | Grid base/gap/match classes and direct projection. |
| C7 | PASS | Grid modifiers, child width and gap default. |
| C8 | PASS | Flex modifiers and base-only defaults. |
| C9 | PASS | Col width/breakpoint mapping and empty width. |
| C10 | PASS | Col visibility/first and host `className`. |
| C11 | PASS | Dynamic registration for grid/flex/col. |
| C12 | PASS | Ordered immutable row decomposition. |
| C13 | PASS | Grid orchestration, modifiers and six-column cap. |
| C14 | PASS | Flex orchestration and row-weight widths. |
| C15 | PASS | Plain row fallback without grid/flex. |
| C16 | PASS | Translated full-width row title. |
| C17 | PASS | Breakpoint, first-column and operation visibility. |
| C18 | PASS | Deep-frozen children remain unchanged. |
| C19 | PASS | Layout UID emitted once. |
| C20 | PASS | Empty rows omitted. |
| C21 | PASS | Accordion API and DOM removed. |
| C22 | PASS | Layout primitives contain no Ionic elements/imports. |
| C23 | PASS | Public component/resolver exports. |
| C24 | PASS | Empty-state card projection and registration. |
| C25 | PASS | Dashboard metadata, titles and five fields. |
| C26 | PASS | Dashboard renders three titled grid rows and widths. |
| C27 | PASS | Dashboard title hook and login-page suite. |

### Validation results

| Command | Result |
| --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | PASS |
| `npx tsc -p tsconfig.lib.json --noEmit` | PASS |
| `npx ng lint lib` | PASS; 0 errors, 0 warnings |
| `npx ng test app --no-watch` | BLOCKED by the two declared pre-existing failures (`app.component.spec.ts`, card row layout) plus `DecafFakerRepository` custom-generator module-order failure. The same three failures reproduce at parent commit `HEAD^`; layout checks pass. |
| `npm run docs` | BLOCKED by forbidden attempted installation of `better-docs`/`taffydb`; no dependency installed. |

Manual browser QA: blocked. The real dashboard route is hidden by the pre-existing authenticated app-shell router-outlet behavior. The isolated dashboard story is blocked by unrelated pre-existing errors in untracked `src/stories/container.stories.ts`.
