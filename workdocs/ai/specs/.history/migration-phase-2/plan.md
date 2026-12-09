# Migration Phase 2 - Structural Engine Directives and Event Handlers

## Problem

The `@decaf-ts/for-angular` library lacks the foundational structural directive layer (`NgxEventHandler`, `NgxParentComponentDirective`, `NgxRenderableComponentDirective`, `NgxFormDirective`) required to drive container layout components (`DcfContainerComponent`, `DcfCardComponent`), dynamic model renderers (`DcfComponentRendererComponent`, `DcfModelRendererComponent`), and declarative CRUD forms (`DcfCrudFormComponent`, `DcfSteppedFormComponent`). Without these core structural directives ported and adapted to Modern Angular 21 (signal-based reactivity, standalone architecture, type safety), higher-level presentation primitives cannot coordinate parent-child form hierarchies, handle event dispatching via `@decaf-ts/ui-decorators`, or dynamically bind reactive `FormGroup` structures. Additionally, legacy commented code in `NgxFormService` remains uncleaned ([`TICKET-18-09-2026-03.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-18-09-2026-03.md)), and unit test coverage for foundational directives needs consolidation ([`TICKET-18-09-2026-01.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-18-09-2026-01.md)).

When this feature lands, library components and downstream applications will consume `NgxEventHandler` for typed Decaf event propagation, extend `NgxParentComponentDirective` for responsive multi-step and paginated child layouts, extend `NgxRenderableComponentDirective` for dynamic template injection with `NgxRenderingEngine`, and extend `NgxFormDirective` for automatic reactive form generation, validation lifecycle management, and CRUD submission handling.

## Flow

This feature builds on top of `NgxBaseDirective` (exists), `NgxRenderingEngine` (exists), `NgxFormService` (exists), `@decaf-ts/ui-decorators` (exists), and `@decaf-ts/db-decorators` (exists).

1. `Decaf custom UI event trigger` -> `NgxEventHandler` (door 1) - routes lifecycle and CRUD actions (`handle`, `process`, `delete`, `batchOperation`, `beforeCreate`, `afterCreate`) with logging and change detection.
2. `Container component layout` -> `NgxParentComponentDirective` (door 2) - inherits signal-based inputs from `NgxBaseDirective`, coordinates `activePage`, `activeIndex`, `pages`, and manages child component rendering matrices.
3. `Dynamic component/model renderer` -> `NgxRenderableComponentDirective` (door 3) - attaches to `ViewContainerRef` (`componentOuter`), dynamically creates component instances via `NgxRenderingEngine`, wires outputs and lifecycle teardown.
4. `Reactive CRUD form container` -> `NgxFormDirective` (door 4) - inherits `NgxParentComponentDirective`, constructs and binds `FormGroup`/`FormArray` using `NgxFormService`, validates schema constraints, manages action buttons and event emission.
5. `Form service dead code removal` -> `NgxFormService` (door 5) - deletes deprecated commented `getParentEl` block, closing [`TICKET-18-09-2026-03.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-18-09-2026-03.md) and verifying [`TICKET-17-09-2026-02.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-17-09-2026-02.md).
6. out: `Exported standalone symbols` published through `src/lib/engine/index.ts`, `src/lib/directives/index.ts`, and `src/lib/public-apis.ts`.

## Impact

| Front       | What changes                                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| domain      | new term: `NgxEventHandler` - abstract Decaf event dispatcher, lives in `src/lib/engine/NgxEventHandler.ts`                                      |
| domain      | new term: `NgxParentComponentDirective` - container & layout coordinator directive, lives in `src/lib/directives/NgxParentComponentDirective.ts` |
| domain      | new term: `NgxRenderableComponentDirective` - dynamic rendering directive base, lives in `src/lib/directives/NgxRenderableComponentDirective.ts` |
| domain      | new term: `NgxFormDirective` - reactive form engine directive, lives in `src/lib/directives/NgxFormDirective.ts`                                 |
| domain      | clean code: removes commented `getParentEl` in `src/lib/services/NgxFormService.ts`                                                              |
| stored data | nothing to migrate - library operates purely in-memory with client-side reactive directives and form state                                       |

## Relations

None - no stored-data shape change

## Surface

None - internal library engine and directive symbols consumed by presentation components and applications

## Landing

| One-way door                           | Literal shape                                                                                                                                      | Alternative rejected                                                                                                  |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Directive inheritance and placement    | `NgxParentComponentDirective`, `NgxRenderableComponentDirective`, `NgxFormDirective` reside in `src/lib/directives/` and extend `NgxBaseDirective` | Placing structural directives in `src/lib/engine/`, which splits directive barrel exports and complicates discovery   |
| Signal inputs on structural directives | Use Angular 21 `input()` signals (`page = input<number>(1)`, `multiple = input<boolean>(false)`) alongside existing `NgxBaseDirective` signals     | Retaining legacy `@Input()` decorators, which violates the Modern Angular 21 architecture constraint                  |
| Event handling dispatch signature      | `NgxEventHandler` extends `DecafEventHandler` with type-safe arguments and `EnvironmentInjector` support                                           | Creating an Angular-isolated event bus, which breaks compatibility with `@decaf-ts/ui-decorators` handler definitions |
| Form service cleanup                   | Purge commented `getParentEl` dead code from `NgxFormService.ts` and close `TICKET-18-09-2026-03.md`                                               | Retaining dead code blocks "for reference", which clutters maintenance and creates false ticket assumptions           |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Event Handling Bridge (P1)

Abstract event dispatcher bridging Decaf UI decorators and Angular runtime execution.

**Acceptance Criteria**

1. The `NgxEventHandler` class SHALL extend `DecafEventHandler` from `@decaf-ts/ui-decorators`.
2. WHEN `handle(event, data, instance, ...args)` is called THEN `NgxEventHandler` SHALL execute without error and log the dispatch parameters.
3. WHEN lifecycle hooks (`beforeCreate`, `afterCreate`, `beforeUpdate`, `afterUpdate`, `delete`, `batchOperation`, `process`) are invoked THEN `NgxEventHandler` SHALL log and return resolved promises.
4. WHEN `from(...args)` is called THEN `NgxEventHandler` SHALL return the current instance fluent context.
5. The `src/lib/engine/index.ts` barrel SHALL export `NgxEventHandler`.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/engine/NgxEventHandler.spec.ts`.

### S2: Container & Layout Directive Base (P2)

Directive base coordinating hierarchical child layouts, pagination, and multi-step progression.

**Acceptance Criteria**

6. The `NgxParentComponentDirective` SHALL extend `NgxBaseDirective`.
7. The `NgxParentComponentDirective` SHALL expose signal inputs for `page` (default 1), `pages` (default 1), and `parentForm`.
8. WHEN `setChildren(children)` or page navigation occurs THEN `NgxParentComponentDirective` SHALL resolve and update `activePage` and `activeIndex` according to the active step metadata.
9. WHEN `children` input is updated THEN `NgxParentComponentDirective` SHALL compute the child layout structure and trigger change detection.
10. The `src/lib/directives/index.ts` barrel SHALL export `NgxParentComponentDirective`.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/directives/NgxParentComponentDirective.spec.ts`.

### S3: Dynamic Renderable Directive Base (P3)

Directive base powering dynamic model and component instantiations via `NgxRenderingEngine`.

**Acceptance Criteria**

11. The `NgxRenderableComponentDirective` SHALL extend `NgxBaseDirective`.
12. The `NgxRenderableComponentDirective` SHALL bind to container `ViewContainerRef` and coordinate dynamic component rendering via `NgxRenderingEngine`.
13. WHEN `ngOnDestroy()` is invoked THEN `NgxRenderableComponentDirective` SHALL unsubscribe from all event listeners and destroy the active component instance.
14. WHEN global configuration properties are passed via `globals` signal THEN `NgxRenderableComponentDirective` SHALL propagate matching inputs to the rendered dynamic instance.
15. The `src/lib/directives/index.ts` barrel SHALL export `NgxRenderableComponentDirective`.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/directives/NgxRenderableComponentDirective.spec.ts`.

### S4: Reactive Form Directive Base & Form Service Integration (P1)

Core directive driving reactive CRUD forms, action buttons, and form state lifecycles.

**Acceptance Criteria**

16. The `NgxFormDirective` SHALL extend `NgxParentComponentDirective`.
17. The `NgxFormDirective` SHALL inject `NgxFormService` and initialize a reactive `FormGroup` or `FormArray` based on the bound model schema.
18. WHEN form values change or are submitted THEN `NgxFormDirective` SHALL validate fields, trigger error bindings, and emit the corresponding CRUD event.
19. WHEN action buttons are configured (`buttons` input) THEN `NgxFormDirective` SHALL compute button roles, labels, and disabled states.
20. The `src/lib/services/NgxFormService.ts` file SHALL NOT contain commented dead code for `getParentEl`.
21. The `src/lib/directives/index.ts` barrel SHALL export `NgxFormDirective`.
22. The `src/lib/public-apis.ts` barrel SHALL export all Phase 2 directives and engine symbols.
23. WHEN all Phase 2 files are compiled and tested THEN the validation pipeline `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch` SHALL exit with code 0.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/directives/NgxFormDirective.spec.ts` and `src/lib/directives/NgxBaseDirective.spec.ts`.

## Out of scope

Product capabilities only. Process and harness rules live in AGENTS.md or as Observable `n/a`.

| Excluded                                                                             | Why                                                                        |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Visual presentation components (`DcfCardComponent`, `DcfContainerComponent`)         | Belongs to Phase 3 (Presentation Primitives)                               |
| Dynamic UI components (`DcfComponentRendererComponent`, `DcfModelRendererComponent`) | Belongs to Phase 4 (Renderers and Modal)                                   |
| `DecafAxiosHttpAdapter` (`engine/overrides.ts`)                                      | Permanently excluded by architecture decision; decoupled HTTP transport    |
| Storybook stories for pure abstract directives                                       | Directives are non-visual abstract base classes; stories belong to Phase 3 |

## Assumptions

Defaults that are not already a numbered criterion. Drop a row once it is.

| Assumption                       | Chosen default                                                                   | Rationale                                                                                  | Confirmed? |
| -------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------- |
| Structural directive placement   | Place under `src/lib/directives/` instead of `src/lib/engine/`                   | Unifies all directive exports under `directives/index.ts` and conforms to CLI schematics   | y          |
| Signal inputs on base directives | Migrate inputs to Angular 21 `input()` signals while preserving getter accessors | Standardizes reactivity and prevents backward-compatibility breakage with child components | y          |
| `NgxEventHandler` placement      | Place under `src/lib/engine/`                                                    | Represents an abstract domain handler rather than an Angular DOM directive                 | y          |

**Open questions:** none - all resolved or logged above.

## Observable

Worksheet, not the review. `n/a` needs its reason. One row may group the same decision across several routes.

| Surface                                     | Decision                              | Landing                                                                            |
| ------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------- |
| engine `NgxEventHandler`                    | event dispatch & logging lifecycle    | AC 1, AC 2, AC 3, AC 4                                                             |
| directive `NgxParentComponentDirective`     | pagination & multi-step coordination  | AC 6, AC 7, AC 8, AC 9                                                             |
| directive `NgxRenderableComponentDirective` | dynamic instance lifecycle            | AC 11, AC 12, AC 13, AC 14                                                         |
| directive `NgxFormDirective`                | reactive form state & CRUD submission | AC 16, AC 17, AC 18, AC 19                                                         |
| service `NgxFormService`                    | dead code removal                     | AC 20                                                                              |
| library public exports                      | re-export in folder barrels           | AC 5, AC 10, AC 15, AC 21, AC 22                                                   |
| build pipeline                              | exit status on validation gate        | AC 23                                                                              |
| document or visual screens                  | density, loading, empty states        | n/a - no standalone visual screen in Phase 2; abstract directives and event engine |

## Sources

- `workdocs/ai/ROADMAP.md` - Phase 2 scope definition, items F2.1 to F2.4
- `for-angular/src/lib/engine/` - upstream implementation reference for `NgxEventHandler`, `NgxParentComponentDirective`, `NgxRenderableComponentDirective`, and `NgxFormDirective`
- `workdocs/ai/artifacts/TICKET-18-09-2026-01.md` - unit test baseline hook for `NgxBaseDirective`
- `workdocs/ai/artifacts/TICKET-18-09-2026-03.md` - `getParentEl` dead code cleanup in `NgxFormService`
