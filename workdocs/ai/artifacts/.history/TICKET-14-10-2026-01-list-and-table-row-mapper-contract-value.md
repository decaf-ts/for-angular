---
author: claude/sonnet-5.5
session: 019gU7beaPL21K2vpAUm7LzS
date: 2026-10-14
resolved_by: "claude/sonnet-5.5"
resolved_session: "019gU7beaPL21K2vpAUm7LzS"
resolved_at: "2026-10-14"
resolution: "fixed"
resolution_note: "implemented spec list-row-mapper by a delegated run (gpt-6-luna), commits 7fa749a and cfc1766; independent Verifier PASS on 22 checks (round 2)"
---

# TICKET — Shared row mapper contract: list and table rows take a value parser

## Context

While investigating how a list row (FieldSet list) shows data of a related model through
`@uilistprop` props, and what a table row (a list whose row has several cells) shares with it, the
gap below was found. The `props` of `@uilistprop` are accepted by the decorator but never reach
the engine's mapper, so a row cannot format or resolve a value. The owner settled the contract on
2026-10-14 (see "Settled contract").

## What is missing / what stands in its place

1. **The engine drops the props.** `NgxRenderingEngine.toItemDefinition`
   (`src/lib/engine/NgxRenderingEngine.ts:501-517`) reads only `listProp.name` and builds
   `mapper[name] = propertyKey`. The `props` of `uilistprop(name, props)` (for example
   `valueParserFn`, `sequence`) are discarded.

2. **The list directive only understands string entries.**
   - `DcfListDirective.mapResults` (`src/lib/directives/list/list.directive.ts:757-793`) handles
     string mapper entries only, through the shared `itemMapper`
     (`src/lib/shared/helpers.ts:478`), which calls `prop.split` and throws on an object entry. It
     reads `this.mapper()`.
   - `deriveListMetadata` (`src/lib/directives/list/list.directive.ts:293-310`) writes the decorated
     mapper only into `item.mapper`, never into the `mapper` model signal. For a list whose mapper
     comes only from decoration, `mapResults` therefore returns the raw records, and the list item
     resolves the slots itself (`src/lib/components/list/list-item/list-item.component.ts:327-361`,
     string entries only, via `typeof mappedField === 'string'`).

3. **The table reads decorations itself.** `DcfTableComponent.deriveColumnsFromModel`
   (`src/lib/components/table/table.component.ts:413-437`) reads decorations through
   `uiPropertiesOf` / `uiDecorationOf`. This breaks the recorded Decision that every
   decoration-derived decision is a `NgxRenderingEngine` static. Its `mapResults`
   (`src/lib/components/table/table.component.ts:212-235`) already runs
   `valueParserFn(this, column, raw, record)` per cell, so the table already has the parser
   behavior the list lacks.

4. **Upstream differs on purpose.** The upstream list `getMapper` (for-angular `list.component.ts`)
   uses `valueParserFn(listComponent, key)` as a slot resolver (the returned string becomes the
   slot), not as a formatter. The owner decided on 2026-10-14 that upstream is a reference, not a
   rule, so the local contract below differs on purpose. Do not "fix" this toward upstream.

5. **Other consumers assume string entries and must tolerate objects:**
   - `getItems` in `src/lib/components/fieldset/fieldset.component.ts:1107-1130`, fed with the child
     mapper by `src/lib/engine/NgxRenderingEngine.ts:596`.
   - `getItemField` in `src/app/pages/model/model.page.ts:208-212`.

## Settled contract (owner decisions, 2026-10-14)

- A list row and a table row share ONE mapper: the row definition.
- Entry shape: `name -> 'property'` or `name -> { property, sequence?, valueParserFn? }`.
  With no props the entry stays the plain string, byte for byte. No existing model uses props;
  the only exception is the owner's uncommitted edit in `src/app/models/FieldSetModel.ts`.
- `valueParserFn(component, propName, value, record)` FORMATS the value. It has the same signature
  in list and table, may be async, and falls back to the raw value on error.
- The related-model data is resolved inside the function for now (repository read). A declarative
  `field` is deferred.
- Responsibilities:
  - The engine is the only decoration reader: one pass, cached, returns the unified mapper.
  - The list directive keeps one effective mapper (explicit input, else the engine-derived one),
    normalizes it once and runs the parsers in `mapResults`.
  - The list item stays synchronous.
  - The table overrides only what is its own (`sequence` ordering, cells) and stops reading
    decorations.
  - A shared helper `mapperProperty(entry, key)` makes `itemMapper`, the fieldset and `model.page`
    tolerant to object entries.
- Regression guard rails:
  - The parser path in `mapResults` runs only when the effective mapper has at least one parser
    entry. Every existing list stays on today's path.
  - The table spec mapper and the `@uitablecol` derived columns keep the same output.
- Companion work in the ui-decorators repository: shorthand `uilistprop('info', fn)`, tracked by
  its own ticket there.

## Where to start

Spec first, from the contract above. Use spec-lean (plan and checks under `workdocs/ai/specs`).
Specs to extend:

- `src/lib/engine/NgxRenderingEngine.spec.ts` (`toItemDefinition`, around lines 349-380)
- `src/lib/engine/contract/engine-selection-contract.spec.ts` (around line 113)
- `src/lib/directives/list/list.directive.spec.ts` (around lines 104-120)
- `src/lib/components/table/table.component.spec.ts` (`SEQUENCED_MAPPER`)

Validation also needs:

- `npm run probe:routes` run against two commits, one baseline and one after the change (L-228).
- `storybook:build` (stories are excluded from the app tsconfig, L-215).

## Closing

**"The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it."**
