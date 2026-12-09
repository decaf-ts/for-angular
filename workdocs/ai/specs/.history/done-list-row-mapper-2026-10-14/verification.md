# List row mapper verification

**Verdict**: PASS
**Profile**: light
**Diff range**: 73b8b46..cfc1766 (round 2 fix diff: 7fa749a..cfc1766)
**Round**: 2 - scoped
**Verifier**: independent sub-agent (author != verifier)

Verified at cfc1766 (worktree `wt-verify2`); proofs re-run in full at the new HEAD. Sections are marked `verified at cfc1766` or `carried from 7fa749a` (round 1). The fix diff touched `NgxRenderingEngine.ts` (1 line), `list-row-mapper-contract.spec.ts`, `list.directive.spec.ts`, `plan.md`, `checks.md`.

Round 1 ran at detached HEAD 7fa749a (worktree `wt-verify`). Batched proof run (round 2, cfc1766, same method): 7 spec files, one `--filter` alternation
`LRM-C[0-9]+:|keeps explicit mapper and item authoritative|C2: resolves sequenced columns|C3: rows preserve the raw record`:
`7 passed (7)` files, `24 passed | 114 skipped`. The 24 named tests exist (rg hit list: 5 contract, 4 helpers, 1 model.page,
1 fieldset, 1 list-item, 7 list.directive incl. the existing one, 5 table incl. existing C2/C3 = 24), so every one ran. The vitest
reporter of this builder prints totals only (no `--reporter`), so "ran individually" is established by name count = pass count.

## Binding sources

(carried from 7fa749a; plan wording re-read at cfc1766: AC 1, AC 11 and door 1 now match code and tests)

Light profile: step 1 (`ui`) does not run. Sources opened anyway: the plan's Landing/Criteria (all three doors read against the diff),
`instructions.md` Decisions row (decoration-derived decisions are engine statics: `table.component.ts` no longer imports the readers, C19).
| Source | Opened | Contradiction | Uncovered |
| --- | --- | --- | --- |
| plan.md doors 1-3 | yes | none | - |
| instructions.md Decisions | yes | none | - |

## Checks

| Check | Claim | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | no-props `uilistprop` -> plain string | batched filter `LRM-C1:` exit 0 | verified at cfc1766: `src/lib/engine/contract/list-row-mapper-contract.spec.ts:68-70` - `toBe('title')`, `expect(mapper['alias']).toBe('aliasValue')`, `expect(mapper['sequencedAlias']).toBe('sequenceValue')`; code `src/lib/engine/NgxRenderingEngine.ts:515` the condition is a declared valueParserFn, or a declared sequence on a slot name equal to the property key | PASS |
| C2 | parser entry `{ property, valueParserFn }` same ref | `LRM-C2:` | `list-row-mapper-contract.spec.ts:73` - `expect(mapper['info']).toEqual({ property: 'createdAt', valueParserFn })` | PASS |
| C3 | `uitablecol` -> `{ sequence, valueParserFn }`, no `property`; `{ sequence }` without parser | `LRM-C3:` | `list-row-mapper-contract.spec.ts:78-81` - `toEqual({ sequence: UIKeys.FIRST, valueParserFn: columnParserFn })`, `not.toHaveProperty('property')`, `toEqual({ sequence: 2 })` | PASS |
| C4 | extra props not copied | `LRM-C4:` | `list-row-mapper-contract.spec.ts:88` - `expect(Object.keys(entry).sort()).toEqual(['property','valueParserFn'])` | PASS |
| C5 | cache reuse + copy safety | `LRM-C5:` | `list-row-mapper-contract.spec.ts:119-120` - `expect(second.mapper).toEqual(originalMapper)` and `late` undefined after imperative decoration; anti-vacuity control at `:97` (`late` present when decorated before the first read). A shallow `{...mapper}` copy would fail `:113` because entry objects are mutated at `:109` | PASS |
| C6 | `mapperProperty` three inputs | `LRM-C6:` (2 tests) | `src/lib/shared/helpers.spec.ts:53-55` - `toBe('title')`, `toBe('createdAt')`, `toBe('info')` | PASS |
| C7 | `itemMapper` object == string entry | `LRM-C7:` (2 tests) | `helpers.spec.ts:70` - `expect(objectEntry['info']).toBe(stringEntry['info'])`; `:76` legacy null/''/undefined | PASS |
| C8 | fieldset `getItems` raw value, parser not run | `LRM-C8:` | `src/lib/components/fieldset/fieldset.component.spec.ts:265-266` - `toContain('1. 2026-10-14')`, `expect(valueParserFn).not.toHaveBeenCalled()` | PASS |
| C9 | `getItemField` via `mapperProperty` | `LRM-C9:` | `src/app/pages/model/model.page.spec.ts:43` - `expect(page.getItemField(item, 'info')).toBe('2026-10-14')`; code `model.page.ts:211-213` | PASS |
| C10 | parser called `(directive, property, raw, record)`, result awaited | `LRM-C10:` | `src/lib/directives/list/list.directive.spec.ts:150-151` - `toBe('day:2026-10-14')`, `toHaveBeenCalledExactlyOnceWith(component,'createdAt',record.createdAt,record)` | PASS |
| C11 | throw and reject -> raw, other slots kept, warning | `LRM-C11:` | verified at cfc1766: `list.directive.spec.ts:168-171` - one `mapResults` call over two records (one throws, one rejects): `info` `toEqual(['throw-date','reject-date'])`, `title` `toEqual(['Throw name','Reject name'])`, `valueParserFn toHaveBeenCalledTimes(2)`, `expect(warn).toHaveBeenCalledTimes(2)`; matches the new C11/AC 11 wording (one warning per failing parser call) | PASS |
| C12 | string-only lists keep today's path | `LRM-C12:` | verified at cfc1766: `list.directive.spec.ts:181` - `toEqual([record])`, and `:183-193` - exact `toEqual({ operations, tag, mapper, title, description, pk: '', model: record, isModalChild: false })` (extra keys now fail) | PASS |
| C13 | explicit input beats derived; existing spec green | `LRM-C13:` + existing | verified at cfc1766: `list.directive.spec.ts:208-210` - both mappers carry a parser for `title`: `toBe('explicit:same-slot')`, `explicitParser toHaveBeenCalledExactlyOnceWith(component,'title',record.title,record)`, `derivedParser not.toHaveBeenCalled()`; existing `keeps explicit mapper and item authoritative` ran (24 count) | PASS |
| C14 | N records x P parsers = N calls each, 0 on CD | `LRM-C14:` | `list.directive.spec.ts:229-230` - both parsers `toHaveBeenCalledTimes(3)` after `detectChanges()` at `:205` | PASS |
| C15 | list item renders `entry[slot]` for object entry | `LRM-C15:` | `src/lib/components/list/list-item/list-item.component.spec.ts:105` - `textContent toContain('formatted date')` | PASS |
| C16 | table columns from `toItemDefinition`, called once | `LRM-C16:` | `src/lib/components/table/table.component.spec.ts:295-301` - `definition toHaveBeenCalledTimes(1)`, `mapper() toEqual({ last:{sequence}, middle:{...}, first:{...} })` | PASS |
| C17 | order FIRST/numeric/LAST and parsed cells == old output | `LRM-C17:` | `table.component.spec.ts:315-322` - `cols() toEqual(['first','middle','last'])`, row `toEqual({... '0': value 'first:A' ...})` (exact). Golden "captured on HEAD" not independently re-captured at 73b8b46 by me (carried from 7fa749a, table untouched by the fix) | PASS (info F5) |
| C18 | explicit mapper used, engine not called; old C2/C3 green | `LRM-C18:` + existing C2, C3 | `table.component.spec.ts:334-335` - `mapper() toBe(SEQUENCED_MAPPER)`, `definition not.toHaveBeenCalled()`; existing `C2: resolves sequenced columns` (`:203`) and `C3: rows preserve the raw record` (`:228`) ran | PASS |
| C19 | table has no `uiPropertiesOf`/`uiDecorationOf` | the C19 grep from checks.md, exit 0 | grep printed nothing (no match for uiPropertiesOf or uiDecorationOf in src/lib/components/table/table.component.ts) | PASS |
| C20 | route probe before/after identical | evidence reviewed, not re-executed; compare re-run: `node bin/route-probe-compare.mjs probe-base.json probe-lrm.json` -> 55 OK, 7 DIFF | `probe-lrm.json` vs `probe-base.json`: only 7 `/handlers/*` routes differ, only in `ngx-decaf-icon` (+/-1..3) and `ngx-decaf-button` (+/-1..3) counts; all `errors: []`. Same tree vs itself (`probe-base.json` vs `probe-base2.json`) differs on the same routes with the same tags (e.g. `/handlers/property` icon 22 vs 20), and `probe-base2` vs `probe-lrm2` shows a mix (read/1 equal, others differ): the 7 routes are nondeterministic timing noise, not a regression | PASS (evidence; unchanged from 7fa749a). The round-2 fix only narrows the rule that creates an object entry (sequence on a differently named slot is a plain string again, the pre-feature shape), so it cannot add a difference to the probe result; it moves entries back toward the baseline. |
| C21 | docs mention `mapperProperty` and `valueParserFn` | checks.md loop run verbatim, exit 0 | four files each hold both strings (list README, table README, decorators-engine-contract.md, instructions.md) | PASS |
| C22 | first fetch through real `refresh` with decoration-only mapper | `LRM-C22:` | `list.directive.spec.ts:241-242` - `items().map(i=>i['info']) toEqual(['formatted:raw-first-fetch'])`, parser `toHaveBeenCalledExactlyOnceWith(component,'createdAt',...)`; fetch stubbed at `page`, so `refresh -> parseResult -> mapResults` is real | PASS |

Wrong-implementation judgment (re-judged at cfc1766, no mutation run): C1 now fails an impl that emits an object for a differently named slot without props or with sequence only (`list-row-mapper-contract.spec.ts:69-70`). C11 fails a once-per-fetch warning (two records, two warnings). C12 fails any extra key. C13 fails a derived-wins impl because both mappers carry a parser. Residual: C11 does not assert the warning text; acceptable.

## Coverage

Light profile: recompute not required. Members read from the code anyway: readers of a mapper entry in `src/lib` (rg `toItemDefinition|itemMapper(|.mapper`) are `itemMapper` (C7), fieldset `getItems` through `itemMapper` (C8), `model.page.getItemField` (C9), `mapResults` (C10), list-item `resolved` (C15, code `list-item.component.ts:349-354` only accepts string entries, object entries fall back to `entry[position]`), table (C16). No unlisted reader found.

| Set (size) | Recomputed from | Member -> proof | Unproven |
| --- | --- | --- | --- |
| readers of a mapper entry (6) | rg over `src/lib`, `src/app` | C7, C8, C9, C10, C15, C16 | - |

## Test policy rows

`checks.md` carries no `Test policy` section: nothing to judge.

## Faults injected

Light profile: fault injection does not run (not injected).

## Swept existing

`Swept` rows resolving to existing behavior re-read against code: idempotency (parsers once per record and slot, `list.directive.ts` mapResults parser loop runs inside the single `Promise.all`, no state kept) holds; concurrency n/a claim holds (engine copy: `NgxRenderingEngine.ts` reduce copy of each entry, C5 proves it); dependency failure (`try/catch` around the awaited parser) holds.

## Findings

| Id | Status at cfc1766 | Location | Finding |
| --- | --- | --- | --- |
| F1 | resolved | `list-row-mapper-contract.spec.ts:69-70` | name != key cases added (`alias`, `sequencedAlias`). |
| F2 | resolved | `list.directive.spec.ts:171`; plan AC 11 and checks C11 reworded to one warning per failing parser call | tests and wording now agree with the code. |
| F3 | resolved | `list.directive.spec.ts:183` | exact `toEqual`. |
| F4 | resolved | `list.directive.spec.ts:195-210` | parsers on both mappers, explicit wins. |
| F5 | info, unchanged | `table.component.spec.ts:316` | C17 golden not re-captured at 73b8b46 (carried from 7fa749a). |
| F6 | resolved | `NgxRenderingEngine.ts:515` | object entry only when a parser is declared or `sequence` sits on a slot named like the property; `@uilistprop('info', { sequence: 2 })` on another property stays a plain string (`list-row-mapper-contract.spec.ts:70`). By design a differently named slot WITH a parser stays an object; `mapResults` serves it. |
| F7 | resolved (no failure this round) | full suite | round 2 full run: 135 files passed, 1814 passed, 1 todo. The round-1 failures were load flakes (each file passed alone). |

No new finding in the fix diff. Wording check: AC 1/C1, AC 11/C11, C12 (exact) and C13 (parser on both) each match what the tests assert; door 1 text is consistent with `NgxRenderingEngine.ts:515-519`.

Behavior for a model using only plain `@uilistprop('slot')`: unchanged. `toItemDefinition` returns the same string entries (cache copy per call), `mapResults` takes the early-return/legacy path (`hasValueParser` false), `itemMapper` resolves strings as before, `model.page.getItemField` and `list-item` read strings as before. Models carrying `@uitablecol` valueParserFn now also format in a plain list (intended by door 2).

## Gate

verified at cfc1766: `npx ng test app --watch=false --include=<7 spec globs> --filter '<LRM alternation>'` - 24 passed, 0 failed (114 skipped by filter). Full suite `npx ng test app --watch=false` - 135 files passed, 1814 passed, 1 todo, 0 failed.
