---
author: claude/sonnet-5.5
session: 019gU7beaPL21K2vpAUm7LzS
date: 2026-10-14
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-05"
resolution: "wontfix"
resolution_note: "Owner decision: no screen needs it; an async valueParserFn covers the case."
---

# TICKET-14-10-2026-02 — Declarative related-model field for list rows

## Context

Deferred from spec `list-row-mapper` (TICKET-14-10-2026-01, closed; commits `7fa749a` and `cfc1766`; spec archived under `workdocs/ai/specs/.history/done-list-row-mapper-2026-10-14`). That work lets a list row format a value with `@uilistprop(slot, { valueParserFn })`, a function `(component, propName, value, record) => value` run by `DcfListDirective.mapResults` ([list.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/list/list.directive.ts)) once per record and slot.

## What is missing

A declarative way for a list row to show a property of a RELATED model. Example: the description of the categories linked from `FieldSetModel.category`, a `@oneToMany` array of `CategoryModel`.

Today the row only receives the stored primary keys. A repository query does not populate relations (the core `afterQueryHandlers` flag is false; only `read(pk)` populates), so the row for `FieldSetModel` shows the keys joined by commas.

Current workaround: the consumer writes an async `valueParserFn` that reads the related repository itself (for example through `getModelAndRepository`). This costs one repository read per record and per slot, has no cache, and falls back to the raw value on failure.

## Blocked / deferred

- No declarative form such as `{ field: 'description' }` plus the related class. The class could be derived from the `oneToMany` metadata or given explicitly.
- No resolution of distinct keys once per fetch.
- No cache by primary key.
- No decision on what a missing key renders (the key or empty), or how an array-valued field is joined.

Constraints for any solution: the engine ([NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts), `toItemDefinition`) must remain the only decoration reader and must not do I/O. The list directive is already asynchronous and has the record, so it is the layer that would read the repository.

## Where to start

1. Read the plan and checks of the archived spec for the row mapper contract: entry shape `{ property?, sequence?, valueParserFn? }`, and doors 1/2/3.
2. Read `NgxRenderingEngine.toItemDefinition` and `DcfListDirective.mapResults`.
3. Read the ew-frontend precedent: render handlers that read a related repository when the relation is not populated (`ProductHandler`).
4. Use `spec-lean` for the plan. Decide the entry shape first (it is a one-way door), then the cache scope (per fetch or per directive), then the not-found rule.
5. Verify first that nothing equivalent exists by then.

**"The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it."**
