# List row mapper

## Problem

A list row can only show a property verbatim. `@uilistprop(name, props)` stores `props`, but `NgxRenderingEngine.toItemDefinition` reads only `listProp.name` and builds `mapper[name] = propertyKey`, so a `valueParserFn` declared on a property is dropped and a row cannot format a value (for example the day of `createdAt`) or show data derived from a related model. A table row (a list row with several cells) already runs `valueParserFn` per cell, but it reads the decorations itself in `deriveColumnsFromModel` instead of receiving them from the engine, which breaks the recorded Decision that every decoration-derived decision is a `NgxRenderingEngine` static.

The owner pays for it twice: a model cannot decorate its list row, and the list and the table keep two different, partly duplicated readings of the same `UILISTPROP` metadata. The source gives no figures; the evidence is the code: `src/lib/engine/NgxRenderingEngine.ts:501-517`, `src/lib/directives/list/list.directive.ts:293-310,757-793`, `src/lib/components/table/table.component.ts:413-437`.

After this ships, `@uilistprop('info', { valueParserFn })` on a model renders the formatted value in its list row, the table row reads its columns from the same engine mapper, and no existing model changes behaviour.

## Flow

Reuses `toItemDefinition` as the single decoration reader, the shared `itemMapper` for string entries, and the table's existing `valueParserFn(this, column, raw, record)` call shape.

1. model decoration (`@uilistprop`, `@uitablecol`) -> `NgxRenderingEngine.toItemDefinition` (exists) - builds the row mapper in one pass, cached per constructor: a plain string entry unless the decoration carries `valueParserFn` or `sequence` (door 1)
2. `DcfListDirective.deriveListMetadata` (exists), `model.page` (exists) and the engine collection-child branch (exists) - take that mapper; an explicit `mapper` input still wins
3. `DcfListDirective.mapResults` (exists) - resolves one effective mapper (explicit input, else the derived one), splits string entries from parser entries, runs each parser once per record (door 3) and maps the rest through `itemMapper`
4. `itemMapper` / `getItems` of the fieldset / `getItemField` of `model.page` (exist) - read an object entry through the shared `mapperProperty` helper in `src/lib/shared/helpers.ts` (exists) instead of assuming a string
5. out: `DcfListItemComponent.resolved` (exists, unchanged) renders `entry[slot]`; `DcfTableComponent` (exists) overrides only cells and column order and takes its derived columns from step 1

## Impact

| Front | What changes |
| --- | --- |
| domain | existing term: `valueParserFn` in a LIST now formats a value with the table's signature; upstream `for-angular` list `getMapper` uses it as a slot resolver `(list, key) -> slot`; no model in this repository, in ew-frontend or in the toolkit passes it to `uilistprop`, so nobody branches on the upstream meaning today |
| domain | new term: mapper entry - `'property'` or `{ property?, sequence?, valueParserFn? }`; consumers that read an entry as a string today: `itemMapper` (`helpers.ts:478`), fieldset `getItems` (`fieldset.component.ts:1107`), `model.page` `getItemField` (`model.page.ts:208`), `list-item` `resolved` (`list-item.component.ts:327`, already guarded by `typeof === 'string'`) |
| code | `DcfTableComponent.deriveColumnsFromModel` stops reading decorations; table output for `@uitablecol` models and for a consumer-provided mapper stays identical |
| code | `FieldSetModel.category` (owner's uncommitted edit) already carries the object form and starts formatting once this lands; the file is not touched by this change |
| stored data | nothing to migrate |

## Relations

None - no stored-data shape change

## Surface

None - nothing consumed outside

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Mapper entry shape, shared by list and table | `type MapperEntry = string \| { property?: string; sequence?: number \| 'first' \| 'last'; valueParserFn?: UIFunctionLike }`; `property` defaults to the entry key and is emitted only when the slot name differs from the property key; an object entry is produced only when a `valueParserFn` is declared, or when `sequence` is declared on a name equal to the property key (a table column); every other decoration, including `sequence` on a slot name that differs from the property key, stays the plain string, byte for byte | a separate `columns` field or a `toColumnsDefinition` static: a second reader of the same `UILISTPROP` metadata, and the table is only a list whose row has several cells; upstream `{ sequence, valueParserFn }` keyed by property for the list too: cannot express a slot different from the property |
| 2. `valueParserFn` contract in lists and tables | `(component, propName, value, record) => unknown \| Promise<unknown>`; the result replaces the value; a throw or rejection falls back to the raw value | upstream list `getMapper` meaning `(list, key) -> slot name`: it receives no value, so it cannot format, and no consumer uses it |
| 3. Where a parser runs | `DcfListDirective.mapResults`, once per record and parser slot per fetch; the item stays a synchronous `computed` | in `DcfListItemComponent.resolved`: async work per row inside a computed, flicker and one promise per change detection |

- Nothing else in this change is hard to reverse

## Criteria

### S1: the engine builds the row mapper (P1)

One pass over the decoration yields the entries the list and the table consume.

**Acceptance Criteria**

1. WHEN a property is decorated `@uilistprop(name)` with no props, or with props carrying neither `valueParserFn` nor a `sequence` on a name equal to the property key, THEN `toItemDefinition(model).mapper[name]` SHALL be the plain string property key, identical to today, whether or not `name` equals the key.
2. WHEN a property is decorated `@uilistprop(name, { valueParserFn })` THEN `toItemDefinition(model).mapper[name]` SHALL be an object whose `valueParserFn` is the declared function (same reference) and whose `property` is the property key.
3. WHEN a property is decorated `@uitablecol(sequence, valueParserFn)` THEN `toItemDefinition(model).mapper[propertyKey]` SHALL be `{ sequence, valueParserFn }` (no `property`, because the name is the key) and `valueParserFn` SHALL be omitted when none was declared.
4. IF a `uilistprop` carries props other than `sequence` and `valueParserFn` THEN the engine SHALL NOT copy them into the mapper entry.
5. WHEN `toItemDefinition` is called twice for one model THEN the second call SHALL reuse the cached read and SHALL return a mapper object whose mutation does not change the next call.

**Independent test:** call `toItemDefinition` on a fixture model with the three decoration forms and compare the returned mapper literal.

### S2: consumers tolerate an object entry (P1)

Every reader of a mapper entry resolves the property through one helper.

**Acceptance Criteria**

6. WHEN `mapperProperty(entry, key)` receives a string THEN it SHALL return that string, and WHEN it receives an object THEN it SHALL return `entry.property` or, if absent, `key`.
7. WHEN `itemMapper` receives a mapper with an object entry THEN it SHALL return for that slot the same value it returns for the equivalent string entry, without throwing.
8. WHEN a fieldset collection child has a mapper with an object entry THEN `getItems` SHALL render the item with the raw property value and SHALL NOT run the parser.
9. WHEN `model.page.getItemField` resolves a position whose mapper entry is an object THEN it SHALL read the record through `mapperProperty`.

**Independent test:** run `itemMapper` over the same record with a string and an object mapper and compare.

### S3: the list directive formats the row (P1)

The directive owns the effective mapper and the parsers.

**Acceptance Criteria**

10. WHERE the effective mapper has an entry with `valueParserFn`, WHEN records are fetched THEN `mapResults` SHALL set the entry slot to `await valueParserFn(directive, property, record[property], record)`.
11. IF a parser throws or rejects THEN `mapResults` SHALL set the slot to the raw `record[property]`, SHALL keep the other slots, and SHALL log one warning per failing parser call.
12. WHERE no entry has a `valueParserFn` THEN `mapResults` SHALL return exactly what it returns today, including raw records for a list whose mapper comes only from decoration.
13. WHEN an explicit `mapper` input is set THEN it SHALL win over the engine-derived mapper.
14. WHEN one fetch returns N records and the mapper has P parser entries THEN each parser SHALL run N times in that fetch and SHALL NOT run again on change detection.
15. WHEN an entry holds a parser result in its slot THEN `DcfListItemComponent` SHALL render that value.

**Independent test:** a fixture model with `@uilistprop('info', { valueParserFn })` listed through `ngx-decaf-list` shows the formatted text in the row.

### S4: the table reads its columns from the engine (P2)

The table keeps its own cells and ordering, and stops reading decorations.

**Acceptance Criteria**

16. WHEN a table has no `mapper` input and its model has `@uitablecol` columns THEN it SHALL take its columns from the entries of `toItemDefinition(model).mapper` that declare `sequence`.
17. WHEN columns are derived THEN their order (`FIRST`, numeric, `LAST`) and each `valueParserFn` SHALL equal today's output.
18. WHEN a `mapper` input is set THEN the table SHALL use it and SHALL NOT derive columns.
19. The table component SHALL NOT import `uiPropertiesOf` or `uiDecorationOf`.

**Independent test:** the existing sequenced-mapper table spec plus a `@uitablecol` fixture without a mapper input.

### S5: no regression on routes, docs and decisions (P2)

The change is invisible to every model that uses only string `uilistprop`.

**Acceptance Criteria**

20. WHEN the structural route probe runs on the commit before and after THEN the rendered tags and console errors of every probed route SHALL be identical.
21. The READMEs of `list` and `table`, the renderer skill contract reference and the Decisions of `instructions.md` SHALL describe the unified mapper entry and the `valueParserFn` contract of door 2.

**Independent test:** `npm run probe:routes` against two worktrees, then `npm run probe:compare`.

## Out of scope

| Excluded | Why |
| --- | --- |
| Declarative `field` that reads a related model through its repository, with a cache by primary key | the related data is resolved inside an async `valueParserFn` for now (owner decision 2026-10-14); a declarative form waits for a second real case |
| Shorthand `uilistprop('info', fn)` | lives in `@decaf-ts/ui-decorators`, tracked by its own ticket there; this change uses the object form |
| Running parsers in the fieldset collection and in `model.page` | they read raw values; only the list directive formats |
| Making the list item asynchronous | rejected in door 3 |
| Renaming `toItemDefinition` | a rename is reversible and not worth a diff here |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Which `uilistprop` props reach the mapper entry | only `valueParserFn` and `sequence` | other props are component properties; a component that does not declare them discards them (owner statement) | n |
| First argument of a list parser | the list directive instance (`this`) | the table already passes `this`; same signature in both | n |
| Failure logging | one `warn` through the directive logger per failing parser and fetch | observability dimension; silent fallback would hide a broken parser | n |
| Spec fixtures | local `@model()` fixtures, never models from `src/app` | recorded Decision on `src/lib` specs | y |
| Owner's uncommitted edits | `src/app/models/FieldSetModel.ts` and `src/app/AppRoutes.ts` stay untouched and uncommitted | owner rule for this branch | y |
| Table entries from `uitablecol` | stay `{ sequence, valueParserFn }` without `property` | name equals the key; keeps the table spec mapper valid unchanged | n |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `list row` | empty, loading and error state | existing - unchanged by this change (`list.component` empty state) |
| screen `list row` | formatted value when a parser fails | AC 11 |
| screen `table row` | empty, loading and error state | existing - unchanged (`table.component` empty state) |
| screen `table row` | density and ordering of cells | AC 17 |
| screen `list row`, `table row` | destructive action confirms | n/a - this change adds no action |
| API, command, document | all decisions | n/a - no API, command or document is added |

## Sources

- TICKET-14-10-2026-01 (`workdocs/ai/artifacts/`) - the settled contract of 2026-10-14
- `workdocs/ai/project/instructions.md` Decisions - decoration-derived decisions are `NgxRenderingEngine` statics
