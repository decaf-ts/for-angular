# List row mapper checks

Profile: light
Plan: `.specs/features/list-row-mapper/plan.md`

22 checks in 5 slices · 3 one-way doors · 0 open, 0 block

Proof commands run from the repository root. `ng test app` has no `-t`; a named test is selected with
`--include='<spec file>'` plus `--filter '<regex>'`, and every new test is named `LRM-C<n>: <claim>` so
the filter is exact (`LRM-C1:` never matches `LRM-C10:`). Existing spec names (`C2: ...` in the table
spec) are a different namespace and are not touched.

## Checks

Grouped by the plan's slices; numbering runs across the whole feature.

### S1 - the engine builds the row mapper · 4 files · 101 KB · ~25k

**C1** - A property decorated `@uilistprop(name)` with no props, and one decorated `@uilistprop(name, { sequence })` whose name differs from the property key, each give `mapper[name]` equal to the plain string property key, identical to today, for a name equal to the key and for a different name (AC 1, door 1)
Proof: `npx ng test app --watch=false --include='**/list-row-mapper-contract.spec.ts' --filter 'LRM-C1:'`

**C2** - `@uilistprop(name, { valueParserFn })` gives `mapper[name]` as an object whose `valueParserFn` is the declared function (same reference) and whose `property` is the property key (AC 2, door 1)
Proof: `npx ng test app --watch=false --include='**/list-row-mapper-contract.spec.ts' --filter 'LRM-C2:'`

**C3** - `@uitablecol(sequence, valueParserFn)` gives `mapper[propertyKey]` equal to `{ sequence, valueParserFn }` with no `property` key, and `{ sequence }` with no `valueParserFn` key when none was declared (AC 3, door 1)
Proof: `npx ng test app --watch=false --include='**/list-row-mapper-contract.spec.ts' --filter 'LRM-C3:'`

**C4** - A `uilistprop` carrying `class` and `valueParserFn` produces an entry with exactly the keys `property` and `valueParserFn`; `class` is not copied (AC 4)
Proof: `npx ng test app --watch=false --include='**/list-row-mapper-contract.spec.ts' --filter 'LRM-C4:'`

**C5** - A second `toItemDefinition` call for one model returns the cached read: a `@uilistprop` applied imperatively to the model class between the two calls is absent from the second result, and mutating the returned mapper leaves the next call's mapper unchanged (AC 5)
Proof: `npx ng test app --watch=false --include='**/list-row-mapper-contract.spec.ts' --filter 'LRM-C5:'`

### S2 - consumers tolerate an object entry · 4 files · 175 KB · ~44k

**C6** - `mapperProperty('title', 'x')` returns `'title'`; `mapperProperty({ property: 'createdAt' }, 'info')` returns `'createdAt'`; `mapperProperty({ valueParserFn }, 'info')` returns `'info'` (AC 6)
Proof: `npx ng test app --watch=false --include='**/helpers.spec.ts' --filter 'LRM-C6:'`

**C7** - `itemMapper(record, { info: { property: 'createdAt', valueParserFn } })` returns for `info` the same value as `itemMapper(record, { info: 'createdAt' })` and does not throw (AC 7)
Proof: `npx ng test app --watch=false --include='**/helpers.spec.ts' --filter 'LRM-C7:'`

**C8** - A fieldset whose collection child mapper holds an object entry renders each item with the raw property value and never calls the entry's `valueParserFn` (AC 8)
Proof: `npx ng test app --watch=false --include='**/fieldset.component.spec.ts' --filter 'LRM-C8:'`

**C9** - `ModelPage.getItemField(item, 'info')` returns `item[property]` when the list metadata mapper entry for `info` is `{ property: 'createdAt' }` (AC 9)
Proof: `npx ng test app --watch=false --include='**/model.page.spec.ts' --filter 'LRM-C9:'`

### S3 - the list directive formats the row · 4 files · 104 KB · ~26k

**C10** - With a mapper entry `{ property: 'createdAt', valueParserFn }`, a fetch sets the entry slot to the awaited result of `valueParserFn(directive, 'createdAt', record.createdAt, record)`; the spy shows exactly those four arguments (AC 10, door 2)
Proof: `npx ng test app --watch=false --include='**/list.directive.spec.ts' --filter 'LRM-C10:'`

**C11** - When a parser throws, and again when it rejects, the slot is the raw `record[property]`, the other slots keep their mapped values, and the directive logger receives one warning per failing parser call (two failing records give two warnings) (AC 11, door 2)
Proof: `npx ng test app --watch=false --include='**/list.directive.spec.ts' --filter 'LRM-C11:'`

**C12** - With string entries only, `mapResults` output equals today's: raw records for a mapper that comes only from decoration, and the unchanged mapped entries `{ ...itemMapper, pk, model, isModalChild }` for an explicit mapper input, asserted with exact equality (AC 12)
Proof: `npx ng test app --watch=false --include='**/list.directive.spec.ts' --filter 'LRM-C12:'`

**C13** - An explicit `mapper` input wins over the engine-derived mapper when both exist, also when both mappers carry a `valueParserFn` for the same slot (the explicit parser runs, the derived one does not), and the existing spec `keeps explicit mapper and item authoritative` stays green unchanged (AC 13)
Proof: `npx ng test app --watch=false --include='**/list.directive.spec.ts' --filter 'LRM-C13:|keeps explicit mapper and item authoritative'`

**C14** - One fetch of 3 records with 2 parser entries calls the parsers 6 times in total, and a change detection after the fetch calls them 0 more times (AC 14, door 3)
Proof: `npx ng test app --watch=false --include='**/list.directive.spec.ts' --filter 'LRM-C14:'`

**C15** - `DcfListItemComponent` renders the text in `entry[slot]` when the mapper entry for that slot is an object (AC 15, door 3)
Proof: `npx ng test app --watch=false --include='**/list-item.component.spec.ts' --filter 'LRM-C15:'`

**C22** - With no explicit `mapper` input, a model decorated `@uilistprop('info', { valueParserFn })` fed through the directive's own fetch path (`refresh` over a stub data source, not a direct `mapResults` call) yields rows whose `info` slot holds the parser output, on the FIRST fetch (AC 10, door 3)
Proof: `npx ng test app --watch=false --include='**/list.directive.spec.ts' --filter 'LRM-C22:'`

### S4 - the table reads its columns from the engine · 2 files · 50 KB · ~12k

**C16** - A table without a `mapper` input and a model with `@uitablecol` columns builds its columns from the `toItemDefinition` entries that declare `sequence` (spy on `toItemDefinition` is called once with the model) (AC 16)
Proof: `npx ng test app --watch=false --include='**/table.component.spec.ts' --filter 'LRM-C16:'`

**C17** - Derived columns come out in `FIRST`, numeric, `LAST` order and each cell runs its declared `valueParserFn`, equal to the output of the same model with today's `deriveColumnsFromModel` (golden literal captured on HEAD before the change) (AC 17)
Proof: `npx ng test app --watch=false --include='**/table.component.spec.ts' --filter 'LRM-C17:'`

**C18** - With a `mapper` input the table uses it and does not call `toItemDefinition`; the existing sequenced-mapper tests `C2:` and `C3:` of the table spec stay green unchanged (AC 18)
Proof: `npx ng test app --watch=false --include='**/table.component.spec.ts' --filter 'LRM-C18:|^.*C2: resolves sequenced columns|^.*C3: rows preserve the raw record'`

**C19** - `src/lib/components/table/table.component.ts` contains no `uiPropertiesOf` and no `uiDecorationOf` (AC 19)
Proof: `! grep -nE "uiPropertiesOf|uiDecorationOf" src/lib/components/table/table.component.ts`

### S5 - no regression on routes, docs and decisions · 3 files · 31 KB · ~8k

**C20** - The structural route probe on the commit before the change and on the commit after it reports identical tags and console errors for every probed route (AC 20)
Proof: `npm run probe:routes` against a worktree at the baseline commit and one at the change commit, each on its own port, then `npm run probe:compare` exits 0

**C21** - The `list` and `table` READMEs, the renderer decorators-engine-contract reference and the Decisions of `instructions.md` each mention the unified mapper entry and the `valueParserFn` contract (AC 21)
Proof: `for f in src/lib/components/list/README.md src/lib/components/table/README.md workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md workdocs/ai/project/instructions.md; do grep -q "mapperProperty" "$f" && grep -q "valueParserFn" "$f" || { echo "missing in $f"; exit 1; }; done`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| mapper entry forms (5) | plain string C1 · `{ property, valueParserFn }` C2 · `{ sequence, valueParserFn }` C3 · `{ sequence }` C3 · props other than the two read keys dropped C4 | - |
| `mapperProperty` inputs (3) | string C6 · object with `property` C6 · object without `property` C6 | - |
| readers of a mapper entry (6) | `itemMapper` C7 · fieldset `getItems` C8 · `model.page` `getItemField` C9 · list directive `mapResults` C10 · list item `resolved` C15 · table columns C16 | - |
| parser outcome in a list (3) | resolves C10 · throws C11 · rejects C11 | - |
| mapper source in the list directive (2) | explicit input C13 · engine-derived C12 · C22 | - |
| mapper source in the table (2) | explicit input C18 · engine-derived C16 | - |
| column order in a derived table (3) | `FIRST` C17 · numeric C17 · `LAST` C17 | - |
| one-way doors (3) | door 1 entry shape C1 · C2 · C3 · door 2 parser contract C10 · C11 · door 3 where parsers run C14 · C15 | - |
| decoration forms present in app and alfred models (1) | string-only `uilistprop`, 20+ models, unchanged C12 · C20 | - |

- Claims naming a boundary or an external shape: none. The change adds no route, command or file format.
- No other check claims more than the single case its proof exercises.

## Swept

- validation: C4 (props outside the contract are not copied), C6 (every accepted entry form)
- failure modes: C11
- idempotency: C14 (parsers run once per record and slot per fetch, not on change detection)
- authorization: n/a - no route, guard or permission is touched
- concurrency: n/a - `mapResults` keeps no state shared between fetches; the only shared structure is the engine cache, which hands out a copy (C5)
- data lifecycle: n/a - nothing is persisted or archived
- dependency failure: C11 (a parser that reads a repository and fails falls back to the raw value)
- state transitions: n/a - no state machine; the only precedence rule, explicit input over derived mapper, is C13
- observability: C11 (one warning through the directive logger)

## Handoff

Size, with the arithmetic, written before any code. Budget 150k tokens, estimate from `wc -c / 4` of the files each slice touches.

- S1 = 25k (engine 72 KB + types 4 KB + list theme 1 KB + shared types 24 KB); S2 enters helpers, fieldset and model.page at 69k total; S3 = 26k (list directive 49 KB, list item 20 KB and their specs 35 KB) at 95k total; S4 = 12k at 107k; S5 = 8k at 115k total, under the 150k budget - one builder, no ask
- Implementer: Codex `gpt-6-luna`, reasoning high, detached worktree at HEAD, no commit; the orchestrator reviews, applies and commits
- Mechanism: one builder
