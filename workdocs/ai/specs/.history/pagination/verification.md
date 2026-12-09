# Pagination verification

**Verdict**: PASS
**Profile**: light
**Diff range**: `f88fbce..4d8b74a` (feature build d9035d2 + fix round 4d8b74a)
**Round**: 2 - scoped (Round 1 full at d9035d2 returned one gap; this round verifies the fix and carries the rest)
**Verifier**: independent sub-agent (author != verifier)

## Method

- Round 1 (at d9035d2, full): every proof re-run fresh via `npx ng test app --no-watch --include 'src/lib/components/pagination/**/*.spec.ts' --filter "C<n>:"` — each exited 0 with exactly 1 test selected (`1 passed | 18 skipped (19)`); every test body judged against its frozen claim in `checks.md` (passing-but-weaker = FAIL). One gap found: C3.
- Round 2 (at 4d8b74a, scoped to the fix): fix-commit diff audited, C3 proof re-run fresh, whole pagination target re-run in full, C19 chain re-run per command. Sections below mark what is `verified at 4d8b74a` vs `carried from d9035d2` (the fix commit touches only the C3 block of the spec file, so Round 1 verdicts for C1-C2, C4-C18 carry).
- Tests only via `npx ng test app --no-watch`; `npm run docs` never run (orchestrator directive); no production or test file modified by this verification; no git writes.

## Round 2 - scoped re-verification (verified at 4d8b74a)

**Fix commit audit.** `git show 4d8b74a`: exactly one file, `src/lib/components/pagination/pagination.component.spec.ts` (12+/7-), one hunk whose context starts at the end of the C2 block and covers only the C3 `it()` — test-only, inside the declared boundary, no other check's assertions touched, no production code touched.

**New C3 assertions** (`pagination.component.spec.ts:184-195`). For `current` 1 and 2: exact `index` array `[1, 2, null, 9, 10]` (`:186`), exact texts `['01','02','...','09','10']` (`:187`), exact classes `['button','button','separator','button','button']` (`:188`) — the lone `null` is the trailing separator ellipsis. For `current` 9 and 10: the same exact indices (`:192`) and texts (`:193`), with classes `['button','button','button','button','button']` (`:194`) — the lone `null` is the leading button ellipsis.

**Mutant kill, re-checked against the Round 1 trace.** The lead-ellipsis mutant (`current > 1`) yields `[1,2,null,null,9,10]` at current 2 and dies on the `:186` equality; the trail-ellipsis mutant (`current < total`) yields `[1,2,null,null,9,10]` at current 9 and dies on the `:192` equality; a direction/class-flip mutant dies on the `:188`/`:194` class arrays. The extra entries that made Round 1's mutants invisible are now unrepresentable: any 6-entry array fails all three `toEqual` assertions. The proof now asserts the claim's substance — absence of the edge ellipsis — and asserts it maximally (whole-array equality per case).

**Fresh proofs at 4d8b74a.** `<specs> --filter "C3:"` → exit 0, `1 passed | 18 skipped (19)`. Whole-target run `<specs>` (no filter) → exit 0, `19 passed (19)` — confirming the 7 deleted lines damaged no sibling test. C19 chain re-run per command (table below): tsc spec exit 0, tsc lib exit 0, `ng lint lib` exit 0, full suite 662 passed / 3 failed — the same three documented pre-existing exclusions (`src/app/app.component.spec.ts` login-layout; `card.component.spec.ts:83` row-layout; `DecafFakerRepository.spec.ts` flake, re-confirmed green alone at this HEAD: exit 0, 6/6 passed). Pagination green inside the full run.

**Scope statement.** The C1-C2 and C4-C18 verdicts are carried from d9035d2: the fix diff does not touch their test bodies, the component, or any shared helper. The whole-target 19/19 run at 4d8b74a additionally shows every carried proof still green at the new commit.

## Checks

| Check | Claim (abridged from checks.md) | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | `getPages(5)`/`getPages(3)`: one entry per page, zero-padded texts, class `button` | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:160-164` — exact index array, exact padded texts, every class `button` | PASS |
| C2 | `getPages(10, 5)` = indices `[1,2,null,5,null,9,10]`, texts `[01,02,...,05,...,09,10]`, ellipsis classes `button`/`separator` | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:172-175` — two exact-array assertions plus both class assertions | PASS |
| C3 | `getPages(10, 1 / 2 / 9 / 10)` produce no ellipsis adjacent to their edge: no leading `null` at current 1/2, no trailing `null` at current 9/10 | Round 2 fresh at 4d8b74a: filter exit 0, 1 selected; also green in the 19/19 whole-target run | `pagination.component.spec.ts:186-188` and `:192-194` — whole-array equality on indices, texts and classes per case | PASS |
| C4 | `truncatePages = false`: `getPages(8)` returns all of 1..8 | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:201` — exact array `[1..8]` | PASS |
| C5 | `getPages(0, NaN, undefined)` each return `[]`; no pager row rendered for them | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:207-209` (three empty-model assertions), `:211-215` (no `.dcf-pagination` for 0 and NaN) | PASS |
| C6 | No duplicated index in any produced set, incl. ellipsis `null` entries (settled reading) and the head-pair/current overlap | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:230-231` (single `2` in `getPages(6,2)`), `:233-239` (numeric uniqueness over six shapes; at most one `null` per class) | PASS |
| C7 | Click page 4 from current 1: exactly one `clickEvent`, `{name: Click, data: {direction: 'next', page: 4}, component}`, `getCurrent()` 4; re-click silent; keydown.enter parity | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:253-257` (count + full payload), `:259-260` (re-click silence), `:266-269` (keyboard activation) | PASS |
| C8 | `next()` from 5 emits `{next, 6}`; from 10 emits nothing; truncation on (7 buttons < 10) `next()` from 7 still advances — bound is `last`, not `pages.length` | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:276-280`, `:282-285` (boundary silence), `:287-292` (advance at `current`=7 with `pages().length`=7 asserted) | PASS |
| C9 | `previous()` from 3 emits `{previous, 2}`; from 1 emits nothing | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:299-302`, `:304-307` | PASS |
| C10 | With `table` bound, every accepted navigation focuses `table.nativeElement`; unset → no throw | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:311-320` (focus spy: 1 then 3 calls; no-throw, `getCurrent()` 2) | PASS |
| C11 | Entry with `index` = `current` carries `dcf-active`; `dcf-disabled` on previous at 1 and on next at `last` | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:329-330` (active text `05`), `:332-338` (both ends, with negative assertions) | PASS |
| C12 | Bookmark mode: row carries `dcf-bookmark-pagination`, no number entries, resume absent, prev/next remain | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:344-348` | PASS |
| C13 | Bookmark + `nextBookmark` `'nil'` → previous `dcf-hidden`; non-empty → `next()` increments and emits `{next}`; empty → next `dcf-disabled`, `next()` silent | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:352-353`, `:355-360`, `:362-367` (all three states, incl. no-increment) | PASS |
| C14 | Bookmark off + `'nil'` → previous never `dcf-hidden` | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:371-373` | PASS |
| C15 | `totalPages` 3→12, `current` 1→6 re-derives entries and resume numbers within one `detectChanges()` — no stale tick | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:383-390` — both `setInput` calls then a single `detectChanges()`, then exact entries array and resume numbers | PASS |
| C16 | `disablePages = true`: entries hidden, controls carry `dcf-nav dcf-nav-prev`/`dcf-nav-next` with translated catalog labels, 10 pages stay truncated | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:396-397` (0 entries, `pages().length` 7), `:399-407` (classes + `catalogPagination()` labels) | PASS |
| C17 | Resume line = `component.pagination.resume` with `{0}`=current, `{1}`=last | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:418-420` — exact normalized text vs catalog interpolation, plus `Showing page 2 of 10` | PASS |
| C18 | `NgxRenderingEngine.components('ngx-decaf-pagination')` resolves via `@Dynamic()`; `public-apis` exposes `DcfPaginationComponent` | Round 1: filter exit 0, 1 selected (carried) | `pagination.component.spec.ts:423-426` — registry identity + barrel identity | PASS |
| C19 | End-of-task validation chain passes, excluding documented pre-existing failures | Round 2 fresh at 4d8b74a: chain re-run per command (table below); mount/render/unmount smoke green in the 19/19 whole-target run | chain table below; smoke at `pagination.component.spec.ts:429-434` | PASS |

## C3 gap history (Round 1 finding, closed by 4d8b74a)

Round 1 (at d9035d2) returned the feature's single gap: the then-proof (`pagination.component.spec.ts:181-190` of that revision) asserted only that the first two / last two entries are non-null, and both edge-ellipsis mutants survived it — traced against the verbatim `getPages` algorithm (`pagination.component.ts:343-359`, leading condition `current > 3` at `:348`, trailing `current < total - 2` at `:354`):

```text
correct       current=2  [1,2,null,9,10]
lead mutant   current=2  [1,2,null,null,9,10]   <- violates AC 3 (a leading null at current 2)
C3 lead assertions (old) pass under lead mutant: true
trail mutant  current=9  [1,2,null,null,9,10]   <- violates AC 3 (a trailing null at current 9)
C3 trail assertions (old) pass under trail mutant: true
C2 exact-array assertion kills lead mutant: false   (C2 exercises current=5, unaffected)
C6 assertions kill lead mutant: false               (per-class null counts still at most 1)
```

The implementation itself was correct at Round 1 and is unchanged: all four shapes return `[1,2,null,9,10]`, matching upstream semantics. The fix strengthened the proof only, exactly as the Round 1 ranked gap prescribed. Closed — see the Round 2 section above for the fresh kill evidence.

## C19 validation chain (per command, fresh at 4d8b74a)

| Command | Outcome |
| --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit` | exit 0 |
| `npx ng lint lib` | exit 0 — "All files pass linting." |
| `npx ng test app --no-watch` | 662 passed / 3 failed / 1 skipped (76 files: 3 failed / 73 passed). All 3 are the documented pre-existing excluded set, none pagination: `src/app/app.component.spec.ts` (login-layout), `src/lib/components/primitives/card/card.component.spec.ts:83` (row-layout), `src/lib/utils/DecafFakerRepository.spec.ts` (ordering flake — green alone at this HEAD: exit 0, 6/6 passed). Pagination spec green inside the full run. |
| `npm run docs` | EXCLUDED per orchestrator directive (BUG-21-09-2026-01/02) — not run, not gated |

C19: PASS.

## Story gate (carried from d9035d2 — the fix commit touches no story file)

| Step | Outcome |
| --- | --- |
| `npm run storybook:build` | Fails, but every error line is attributable to `src/stories/container.stories.ts` (TS2353 at `:11`, TS7031 at `:12`, TS1005 at `:13`, plus "Unable to index ./src/stories/container.stories.ts" → "Failed to build the preview"). Zero errors reference `src/stories/pagination.stories.ts`. That file is untracked parallel user WIP — untouched by this feature and by this verification. |
| `npx tsc --noEmit --strict --noImplicitOverride --noImplicitReturns --noFallthroughCasesInSwitch --experimentalDecorators --isolatedModules --skipLibCheck --importHelpers --target es2022 --module preserve src/stories/pagination.stories.ts` | exit 0 — clean |

Gate definition met (zero errors attributable to `pagination.stories.ts` + standalone strict `tsc --noEmit` clean). The story matches the Handoff declaration: init, middlePage, lastPage, fewPages, noTruncate, disabledPages, bookmarked + nil-cursor variant (`src/stories/pagination.stories.ts:55-128`), plain `Meta`, `clickEvent` via template handler (`:59-72`). Story: accepted.

## Boundary audit (`git diff f88fbce..4d8b74a`)

- Feature commit d9035d2: exactly 6 files — 4 added under `src/lib/components/pagination/`, 1 added `src/stories/pagination.stories.ts`, 1 line added to `src/lib/components/index.ts`. No engine, base-directive, i18n or `src/app/` touches. Within the declared boundary.
- `src/lib/components/index.ts` at HEAD: the single added line `export * from './pagination/pagination.component';` sits between `./modal/modal.component` and `./primitives/badge/badge.component` (the required alphabetical slot); `git show HEAD:src/lib/components/index.ts` contains no `./container/container.component` line (the working-tree line is untracked WIP outside the range); the diff is one `+` line with no reordering of pre-existing lines.
- Fix commit 4d8b74a: only `src/lib/components/pagination/pagination.component.spec.ts` — already inside the boundary.
- `src/lib/public-apis.ts:21` (`export * from './components'`) carries the barrel, so the one-line addition propagates to the public API as C18 claims.
- Note (documentation only): the Handoff "Boundary actual" line in `checks.md` says the export landed "after `./searchbar`, before `./toast`" — stale; the committed slot is the modal/primitives slot above. The committed boundary itself satisfies the declared boundary exactly.

## Contract-decision judgements (carried from d9035d2 — untouched by the fix)

**(a) C6 read together with C2's double-ellipsis contract — ACCEPTED.** The literal "never two entries with the same `index`" is unsatisfiable beside C2's frozen `[1,2,null,5,null,9,10]`; the settled reading (numeric entries dedupe by `index`; the two `null` ellipses dedupe by `class`) is the only consistent one, is recorded in three places (`pagination.component.spec.ts:12-15` header note, `pagination.component.ts:38-42` MIGRATION NOTES 6, `checks.md` Handoff "Settled mid-build"), and is what the code implements (`pagination.component.ts:326-335`). C2's proof genuinely asserts its claim (exact arrays plus both distinct ellipsis classes). C6's proof asserts the settled claim maximally: numeric-index uniqueness over six shapes, at most one `null` per class, and a single `2` in the `getPages(6, 2)` overlap. Caveat recorded: the dedupe predicate is defensive — the head/tail pairs can never collide with the current-page guard (`current > 2` / `current < total - 1`) and the two ellipses always differ in class — so C6 would not detect removal of the dedupe predicate itself; the discriminating assertion for the ellipsis contract is C2's exact array. Both proofs hold as written under this reading.

**(b) C15's corrected test expectation — VERIFIED, not weakened.** The final assertion is the exact correct re-derivation for `totalPages` 12 / `current` 6: `[01,02,...,06,...,11,12]` (tail pair `total-1,total` = 11/12, leading ellipsis at 6 > 3, current entry at 2 < 6 < 11, trailing at 6 < 10). It follows both `setInput` calls within a single `detectChanges()` and also asserts the re-derived resume numbers — an upstream-style await-then-recompute would render the stale `['01','02','03']` at that first `detectChanges()` and fail. The correction fixed a wrong expected value, not the assertion's strength.

## Overall verdict

PASS — 19 of 19 checks proven with fresh runs and located assertions. Round 1's single gap (C3 proof strength) is closed by commit 4d8b74a with whole-array equality per case that kills both edge-ellipsis mutants and the class-flip mutant; the fix is test-only and boundary-confined; the C19 chain is green at the new HEAD modulo the documented pre-existing exclusions; the story gate holds; the boundary audit is clean.
