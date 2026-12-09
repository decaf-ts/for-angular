# Filter review fixes — final report (2026-09-22)

Task: fix the 10 code-review findings on `DcfFilterComponent` (review of commit b434f36). All 10 findings were independently verified against the current code before editing; none was wrong, none skipped. Work landed in the isolated worktree `.claude/worktrees/filter-review-fixes` (branch `worktree-filter-review-fixes`, based on fa7e02a content) because the session is a background job; **no git writes were performed** (the task forbids them), so the changes are uncommitted working-tree files inside the worktree.

## Per-finding result

| # | Severity | Verdict | What was done | file:line (final) |
| --- | --- | --- | --- | --- |
| 1 | HIGH | fixed | Backspace binding now `value() === '' && reset()` — no wipe with text present, routes through the emitting `reset()` | `filter.component.html:28`, spec RF1 (`filter.component.spec.ts:675`) |
| 2 | HIGH | fixed | Root cause fix: the in-progress item is only pushed into `filterValue` at step-3 commit (upstream pushed the partial at step 1, which is what left orphaned partials and stale state after mid-build chip removal), and `removeFilter` always resets `step = 1` / `lastFilter = {}`. RF2 proves the A/C scenario exactly (A and C committed, start B, remove A, finish new filter, C survives intact) | `filter.component.ts:635-680`, `733-744`, spec RF2 (`:702`) |
| 3 | HIGH | fixed | Guard at the top of `addFilter`: `!multiple() && filterValue.length > 0` rejects the call, resetting `step = 1` and `options = []` so state stays coherent; with the commit-only push, `filterValue.length > 0` is exactly "one complete filter exists" | `filter.component.ts:640-644`, spec C4 rewritten (selects twice, second rejected) |
| 4 | MEDIUM | fixed | `submit()` emits only complete items (index, condition and value present) | `filter.component.ts:791-796`, spec RF3 |
| 5 | MEDIUM | fixed | `submit()` emits `[...query]`, a defensive copy | `filter.component.ts:798`, spec RF4 |
| 6 | MEDIUM | fixed | RF1–RF5 added; C4 extended per the finding; C12 rewritten (positional removal) | `filter.component.spec.ts:675-757`, C4 `:334`, C12 `:532` |
| 7 | LOW | fixed | Split the two statements that shared line 602 | `filter.component.ts:637-638` |
| 8 | LOW | fixed | Both dropdown branches render a shared translated `ng-template` `#filterOptionLabel` via `NgTemplateOutlet` (imported from `@angular/common`) | `filter.component.html:44, 89, 135-141`, `filter.component.ts` imports |
| 9 | LOW | fixed | Positional removal: template passes `$index`, `removeFilter(index: number)` drops exactly one item | `filter.component.html:19`, `filter.component.ts:733`, spec RF5 + rewritten C12 |
| 10 | LOW | fixed | Dead guard dropped; direction flip + submit unconditional | `filter.component.ts:815-818` |

## Files changed

| File | Change |
| --- | --- |
| `src/lib/components/filter/filter.component.ts` | `addFilter` (split line, single-mode guard, commit-only push), `removeFilter` (positional + always reset), `submit` (complete-only + copy), `handleSortDirectionChange` (dead guard dropped), JSDoc adjusted for the changed contracts (never stripped), `NgTemplateOutlet` import, MIGRATION NOTES 10 documenting every deliberate upstream deviation |
| `src/lib/components/filter/filter.component.html` | Backspace binding, positional chip removal, shared translated option-label template for both dropdown branches |
| `src/lib/components/filter/filter.component.spec.ts` | C4 and C12 rewritten for the fixed behavior; RF1–RF5 added (22 tests total, all green) |
| `workdocs/ai/specs/features/phase-3/filter/REPORT.md` | Appended "## Review fixes (2026-09-22)" section |
| `workdocs/ai/specs/features/phase-3/filter/fix-report.md` | This report |

Stories (`src/stories/filter.stories.ts`) untouched — the component's public inputs/outputs are unchanged, so the story needed nothing.

## Validation results

| Command | Result | Detail |
| --- | --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | PASS | No errors |
| `npx tsc -p tsconfig.lib.json --noEmit` | PASS | No errors |
| `npx ng lint lib` | PASS | "All files pass linting." |
| `npx ng test app --no-watch` | PASS with 3 known failures | 721 passed / 3 failed / 1 skipped; the 3 are exactly the known pre-existing ones recorded by the builder (login-layout, card row-layout, DecafFakerRepository flake — green alone, verified by running it in isolation: 6/6). Filter suite alone: 22/22 green |
| `npm run docs` | FAIL (pre-existing, out of scope) | Fails on JSDoc parse errors in files this fix never touched: `modal.component.ts:741` and `:750` (`CustomEvent & IBaseCustomEvent`), `searchbar.component.spec.ts:195` and `:199` (`(string | undefined)[]`). checks.md C17 already excludes the docs step from gating. Flagged below for the orchestrator |

## Decision flags

- `DECISION FLAGGED FOR REVIEW: commit-only push of the filter item (upstream pushed the in-progress item into filterValue at step 1, rendering index/condition chips mid-build) vs preserving upstream's mid-build chip rendering with a filtered submit — chose commit-only push because finding 2 demanded a consistent state machine, positional chip removal (finding 9) makes orphaned partial items permanent, and the spec's flow says "Chips render per committed filter"; the cost is that the index/condition chips no longer preview while building.`
- `DECISION FLAGGED FOR REVIEW: removeFilter(filter: string) → removeFilter(index: number) vs keeping the door-1 method list literal — finding 9 explicitly mandates positional removal; door 1's method list is updated by this deviation, recorded in MIGRATION NOTES 10.`
- `DECISION FLAGGED FOR REVIEW: treating the DecafFakerRepository full-run failure as the builder's third known pre-existing failure vs a new regression — verified green alone (6/6) in this worktree and orthogonal to the filter diff (no import relationship); checks.md's builder note says "3 known pre-existing failures, flake green alone".`

## Environment notes (not repo changes)

- The EnterWorktree checkout was stale (origin/main, commit 0ee6c0b — filter did not exist in it). The worktree content was synced from the main checkout (HEAD fa7e02a) with `rsync` (no git writes). `node_modules`, `.angular` and `.agents` are symlinks into the main checkout so validation can run; `.agents-synced-bak` was moved to the job tmp dir. The `npm run docs` JSDoc errors above are content-based and would fail in the main checkout identically.
- Token usage: caveman-stats unavailable in this session (hook-injected command, not exposed to this run); rough estimate for this run: ~120k input / ~22k output tokens (estimate only, not measured).
