# Unified Dynamic Rendering Engine Plan

**Status:** Draft for implementation
**Branch:** `refs#1_newEngine`
**Scope:** First delivery of the unified renderer, engine-owned property hydration, and faithful list/form test fixtures
**Upstream oracle:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (read-only)
**UI oracle:** `http://localhost:8110/`

---

## Problem Statement

Replace the upstream split between `ComponentRendererComponent` and `ModelRendererComponent` with one public Angular renderer backed by one rendering pipeline.

The unified renderer must support both direct component definitions and decorated Decaf models, including arbitrarily nested child definitions. The current operation may select which component definition is rendered. An explicit override must allow the caller to ignore the operation during that selection while still passing the original operation to every rendered component so the selected component can enter its own CREATE, READ, UPDATE, or DELETE state.

The engine must also become responsible for applying dynamic properties to created components. Property hydration is currently split between `NgxRenderingEngine.setInputs()` and `DcfBaseDirective` property parsing. The completed pipeline must apply the same properties consistently to Decaf components and ordinary registered Angular components.

The first implementation is accepted only when fixtures based on the upstream list and CRUD form reproduce the observable Login and `CategoryModel` flows without regressing the existing local library.

This plan intentionally contains enough source references, contracts, gates, and ordering information for a new implementation model to continue without relying on this conversation.

---

## User Stories

### US-01 — Render from either supported source

As a library consumer, I want one renderer to accept either a decorated Decaf model or a direct Angular component definition so that both cases share resolution, hydration, nesting, events, and teardown.

### US-02 — Select by operation without losing operation state

As a model author, I want the current operation to select an operation-specific component when configured so that CREATE, READ, UPDATE, and DELETE may use different presentations while the selected component still receives the operation.

### US-03 — Force the default renderer

As a library consumer, I want to ignore the operation during component selection so that the model's default renderer is always used while that renderer still enters the correct operation state.

### US-04 — Render nested definitions

As a component author, I want child definitions to run through the same renderer recursively so that layouts, lists, forms, and fields compose at arbitrary depth with consistent context and events.

### US-05 — Preserve functional parity

As a maintainer, I want Login and Category list/form fixtures to reproduce the upstream behavior so that the engine rewrite is accepted by observable compatibility rather than implementation similarity.

---

## 2. Non-negotiable product decisions

### 2.1 One renderer, not two wrappers with duplicated behavior

There will be one real rendering component and one engine path. Do not retain separate model and component pipelines internally.

Recommended public identity:

- Class: `DcfRendererComponent`
- Selector: `ngx-decaf-renderer`
- Location: `src/lib/components/renderer/`

Compatibility wrappers for the old selectors are not part of the first delivery unless an actual local consumer requires them. The two upstream renderer components do not currently exist in this library, so do not introduce obsolete APIs merely to deprecate them later.

### 2.2 The operation has two distinct roles

The operation may participate in selecting a renderer/component, and it also controls the runtime state of the selected component. These roles must never be conflated.

```text
operation
  ├── selection role: may choose component A instead of component B
  └── execution role: is passed to the selected component as its current state
```

The override affects only the selection role.

Normal behavior:

```text
operation READ
  -> resolve READ-specific component when configured
  -> create that component
  -> pass operation READ to it
```

Override behavior:

```text
operation READ + ignoreOperation=true
  -> resolve the default component without consulting READ
  -> create the default component
  -> still pass operation READ to it
```

Do not remove, clear, replace, or set `operation` to `undefined` in the execution context when the override is enabled.

### 2.3 Override API

Use an explicit boolean with one meaning:

```text
ignoreOperation = false (default)
```

| Value   | Component selection           | Operation delivered to component |
| ------- | ----------------------------- | -------------------------------- |
| `false` | Operation-aware               | Original operation               |
| `true`  | Operation-independent default | Original operation               |

Do not introduce `useForm`, `formStrategy`, `renderMode`, `forceForm`, or a similar form-directed override. Forms are components whose own state depends on the operation; the override is about renderer selection, not about whether a form exists.

### 2.4 Direct component input has highest precedence

Resolution precedence:

1. Explicit component/type/tag supplied by the render request.
2. If `ignoreOperation=true`, the model's default render definition.
3. If `ignoreOperation=false`, an operation-specific render definition when one exists.
4. The model's default render definition as fallback.

In every branch, the original operation remains in the execution properties.

### 2.5 Nested rendering is required

The renderer must support nested definitions at arbitrary depth. Every child follows the same engine pipeline as the root:

1. resolve source and component;
2. decide whether the operation participates in selection;
3. build final properties;
4. create and hydrate the component;
5. pass the original operation;
6. recursively render children;
7. connect child events to the root renderer lifecycle.

`ignoreOperation` is a render-session policy and is inherited by every descendant in the first delivery. Per-node overrides are out of scope for this delivery. This avoids a tree in which the root ignores READ but descendants unexpectedly switch to READ-specific renderers.

### 2.6 Structural children and projected content are different

- `children` are dynamic render definitions that the engine recursively materializes.
- projected content is Angular template content passed to `<ng-content>`.

Do not use one ambiguous value for both. The engine must keep structural child definitions separate from `projectableNodes`/`TemplateRef` content.

### 2.7 The engine owns dynamic property hydration

`NgxRenderingEngine` must become the single place that applies render-definition properties to a dynamic instance.

Existing relevant behavior:

- `NgxRenderingEngine.setInputs()` filters Angular inputs and expands `props`: `src/lib/engine/NgxRenderingEngine.ts:481-495`.
- `DcfBaseDirective.setProperties()` and `applyProp()` apply values and writable signals: `src/lib/directives/base.directive.ts:593-621`.
- `DcfBaseDirective.initialize()` invokes property parsing: `src/lib/directives/base.directive.ts:519-543`.

The final hydration policy must preserve:

1. Angular declared inputs are applied through `ComponentRef.setInput()`.
2. Writable signals supported by the dynamic contract receive `.set(value)`.
3. Supported public fields receive direct assignment only when allowed by the hydration contract.
4. `handlers` and `events` preserve their current merge semantics.
5. Context properties such as `operation`, `model`, `rendererId`, `parentForm`, and `children` are applied consistently when supported by the target.
6. Unknown properties are skipped safely and reported in development rather than crashing or disappearing without diagnostics.
7. The same rules apply whether the target extends `DcfBaseDirective` or is an ordinary standalone Angular component.

`DcfBaseDirective` remains responsible for common Decaf component behavior, lifecycle, locale, events, repository integration where applicable, and initialization callbacks. It must no longer be a second generic rendering engine.

### 2.8 Per-render state must not be static

The component registry may remain shared. Transient render state must be per session:

- current operation;
- `ignoreOperation`;
- model instance;
- injector;
- current component instance;
- inherited parent properties;
- form registry ID/form context;
- subscriptions;
- created component references.

The current static fields such as `_operation`, `_instance`, `_parentProps`, and captured `_injector` in `src/lib/engine/NgxRenderingEngine.ts` are unsafe for concurrent or nested trees. The implementation must introduce a render-session/context object passed through recursion and prove isolation with tests.

---

## 3. Current implementation baseline

### 3.1 Local engine

Primary file: `src/lib/engine/NgxRenderingEngine.ts`.

Current call path:

```text
render()
  -> toFieldDefinition()
  -> fromFieldDefinition()
  -> createComponent()
  -> createViewComponent() or createHostComponent()
  -> setInputs()
```

Important existing behavior to preserve unless this plan explicitly changes it:

- Dynamic registry lookup by selector.
- `reflectComponentType()` validation.
- Root creation inside the provided `ViewContainerRef`.
- Detached host creation when no view container is supplied.
- `model` injection when the target declares that input.
- `children` injection when the target declares that input.
- `rendererId` propagation.
- hidden/readonly calculation from metadata and operation.
- recursive conversion of child field definitions.
- `NgxFormService` control construction for form definitions.
- errors converted to `InternalError`, while existing `BaseError` instances remain intact.
- form registry cleanup even after exceptions.

Known concerns that the implementation must address:

| Concern                                                      | Evidence                                                                                       | Required mitigation                                                                                                                  |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Transient global state                                       | `src/lib/engine/NgxRenderingEngine.ts:107-138`                                                 | Move transient values into a render session.                                                                                         |
| Mixed responsibilities in recursive conversion               | `src/lib/engine/NgxRenderingEngine.ts:198-271`                                                 | Separate resolution/planning, form preparation, and Angular materialization enough to make each contract testable.                   |
| Ambiguous output `component` carries type and later instance | `src/lib/engine/NgxRenderingEngine.ts:220-233`                                                 | Return separately named component type and instance in the new internal result. Preserve external compatibility only where required. |
| Input hydration duplicated with base directive               | `src/lib/engine/NgxRenderingEngine.ts:481-495`; `src/lib/directives/base.directive.ts:593-621` | Centralize hydration in the engine.                                                                                                  |
| Timestamp-only form IDs                                      | `src/lib/engine/NgxRenderingEngine.ts:501-503`                                                 | Ensure uniqueness for simultaneous renders or isolate registry ownership by session.                                                 |
| No direct engine spec                                        | No `src/lib/engine/NgxRenderingEngine.spec.ts`                                                 | Add comprehensive engine contract tests in the same implementation task.                                                             |

### 3.2 Local shared directives and forms

Relevant files:

- `src/lib/directives/base.directive.ts`
- `src/lib/directives/renderable-component.directive.ts`
- `src/lib/directives/form.directive.ts`
- `src/lib/directives/parent-component.directive.ts`
- `src/lib/services/NgxFormService.ts`

Existing tests that must continue to pass:

- `src/lib/directives/base.directive.spec.ts`
- `src/lib/directives/renderable-component.directive.spec.ts`
- `src/lib/directives/form.directive.spec.ts`
- `src/lib/directives/parent-component.directive.spec.ts`
- `src/lib/services/NgxFormService.spec.ts`

Current test execution must use the Angular builder, never raw Vitest:

```bash
npx ng test app --no-watch
```

### 3.3 Upstream renderer contract

Read-only sources:

- `for-angular/src/lib/components/component-renderer/component-renderer.component.ts`
- `for-angular/src/lib/components/component-renderer/component-renderer.component.html`
- `for-angular/src/lib/components/model-renderer/model-renderer.component.ts`
- `for-angular/src/lib/components/model-renderer/model-renderer.component.html`
- `for-angular/src/lib/engine/NgxRenderingEngine.ts`
- `for-angular/src/lib/engine/NgxRenderableComponentDirective.ts`

The upstream component renderer proves the required nested behavior using `children`, `parent.children`, `ngComponentOutlet`, and recursive renderer instances. The local implementation does not need to copy that split implementation, but its observable output and event behavior must be preserved by the unified engine path.

The upstream model renderer proves the model entry flow:

```text
Model or model name
  -> Model.render(...)
  -> ui-decorators RenderingEngine
  -> NgxRenderingEngine
  -> AngularDynamicOutput
```

### 3.4 ui-decorators contract

Read-only contextual source: `refs/ui-decorators/`.

Relevant contracts:

- `src/model/Renderable.ts`: `render<R>(...args)` contract.
- `src/model/overrides.ts`: model render delegation.
- `src/model/decorators.ts`: default model renderer, list renderer, handlers, and operation-related metadata.
- `src/ui/Rendering.ts`: rendering-engine selection and field-definition generation.
- `src/ui/types.ts`: `FieldDefinition` and field property shapes.

Do not duplicate ui-decorators metadata semantics locally. The Angular engine adapts those definitions into Angular components.

---

## 4. Proposed internal architecture

The exact names may change during implementation if existing package contracts require it, but responsibilities must remain separated.

```text
DcfRendererComponent
  -> create RenderRequest
  -> NgxRenderingEngine.renderRequest()
       -> normalize source
       -> resolve default or operation-specific definition
       -> build RenderSession
       -> prepare definition tree
       -> prepare form state when demanded by the selected definition/component
       -> materialize root and descendants
       -> hydrate every instance
       -> subscribe to outputs
       -> return RenderResult
```

### 4.1 Render request

Required information:

```text
source:
  - model/model name, or
  - component type/tag with props and children
operation: optional original operation
ignoreOperation: boolean, default false
globals: inherited render properties
viewContainer: Angular insertion point
injector: current Angular injector
projectable template/nodes: optional
parentForm: optional
```

The public component may expose ergonomic Angular inputs, but must normalize them into one unambiguous request before calling the engine.

Invalid source combinations must fail with a clear error. A request must not silently choose between unrelated `model` and explicit `component` inputs.

### 4.2 Render session

A session owns one rendered tree and its teardown:

```text
operation (original)
ignoreOperation
model
injector
form ID and form context, if produced
parent/inherited properties
created ComponentRef values
subscriptions created by this session
root/child results
destroy state
```

The session is passed through recursion. Destroying one session must not modify another active tree.

### 4.3 Resolution context versus execution context

Resolution context:

```text
operation = ignoreOperation ? undefined : originalOperation
```

Execution context:

```text
operation = originalOperation
```

The implementation must use distinct variables/types for these contexts so a later refactor cannot accidentally erase the operation from the selected component.

### 4.4 Render result

The internal result must distinguish at least:

```text
componentType
instance/componentRef
final inputs/properties
children results
operation
form/form ID when applicable
session/teardown handle
```

If existing external contracts require `AngularDynamicOutput`, add an adapter rather than retaining internal type/instance ambiguity.

### 4.5 Recursion and child ownership

Each child definition is resolved and materialized through the same engine method. The implementation must not divide descendants between engine recursion, `ngComponentOutlet`, and a second renderer template without an explicit reason and equivalent lifecycle guarantees.

A parent may receive child definitions as an input when that is part of its contract, but ownership of created child instances and subscriptions remains with the render session.

### 4.6 Event propagation

The engine/session may discover and subscribe to dynamic outputs, but the Angular renderer host owns the public event sink and lifecycle.

Required event behavior:

- descendant events reach the root renderer output;
- the event retains component/event name and payload semantics compatible with existing Decaf behavior;
- events emitted after session destruction are ignored;
- teardown unsubscribes only subscriptions created by the session;
- never call `unsubscribe()` on the component's `EventEmitter` itself, because that can invalidate unrelated consumers.

---

## 5. Fixture strategy

The local library does not yet have the complete upstream list/form component set. Tests must therefore introduce faithful fixtures based on the upstream `ListComponent` and `CrudFormComponent`, not generic toy components that only prove `ViewContainerRef.createComponent()` works.

Fixtures are test infrastructure, not public library components. Keep them under a test-support path or co-located test fixture directory, do not export them from `src/lib/components/index.ts`, and do not include them in `public-apis.ts`.

Suggested location:

```text
src/lib/components/renderer/testing/
  fixture-models.ts
  fixture-components.ts
  fixture-repository.ts
  fixture-rendering.ts
```

If the Angular build excludes a `testing/` subdirectory, co-locate them in `renderer.component.spec.ts` or a `renderer.fixtures.ts` file included by `tsconfig.spec.json`. Verify discovery before settling on the path.

### 5.1 Form fixture based on upstream CRUD form

Upstream sources:

- `for-angular/src/lib/components/crud-form/crud-form.component.ts`
- `for-angular/src/lib/components/crud-form/crud-form.component.html`
- `for-angular/src/lib/components/crud-form/crud-form.component.spec.ts`
- `for-angular/src/lib/engine/NgxFormDirective.ts`
- `for-angular/src/lib/services/NgxFormService.ts`

The fixture must represent the actual responsibilities of the upstream form rather than its exact Ionic styling:

- root form component selected by `@uimodel`;
- child layout/container definition;
- recursively rendered field definitions;
- active `FormGroup` for editable operations;
- READ and DELETE state controlled by the original operation;
- submit, back/reset, and delete actions as applicable;
- required and minimum-length validation;
- radio/options support;
- textarea support;
- readonly and `hideOn` behavior;
- form data extraction;
- nested `childOf` path support;
- `multiple`/`pages` FormArray support at engine/service contract level;
- event propagation to the root renderer.

The fixture must expose stable test markers and accessible labels. It must not simplify children into static HTML; fields must be produced through dynamic child definitions so recursion and hydration are genuinely exercised.

### 5.2 List fixture based on upstream ListComponent

Upstream sources:

- `for-angular/src/lib/components/list/list.component.ts`
- `for-angular/src/lib/components/list/list.component.html`
- `for-angular/src/lib/components/list/list.component.spec.ts`
- `for-angular/src/lib/components/list/list.pagination-normal.spec.ts`
- `for-angular/src/lib/components/list/list.pagination-bookmark.spec.ts`
- `for-angular/src/lib/components/list/list.modal-selection.spec.ts`
- `for-angular/src/lib/components/list-item/list-item.component.ts`
- `for-angular/src/lib/components/list-item/list-item.component.html`

The first-delivery fixture must exercise the parts used by `/model/CategoryModel`:

- model/list metadata chooses a list item renderer;
- repository-backed data loading;
- mapper transforms model fields into `uid`, `title`, `description`, and `info`;
- list item components are rendered as dynamic children;
- empty state when no data exists;
- create action;
- item event/navigation contract;
- operations passed into item children;
- loading state while repository data is pending;
- repository error becomes the same observable state as upstream;
- create/update/delete observation updates rendered items when included in the fixture repository.

Normal pagination, bookmark pagination, filtering, and infinite scrolling remain part of the upstream list contract. They must either be covered by the first fixture when implementation touches those paths or be listed as deferred acceptance for a later list-component migration. They must not be claimed as passing merely because the Category baseline currently contains no records.

### 5.3 Category fixture model

Base the fixture on:

- `for-angular/src/app/models/CategoryModel.ts`

Required metadata and observable mapping:

```text
model renderer: ngx-decaf-crud-form
list item renderer: ngx-decaf-list-item
list icon: ti-cup
```

Fields:

| Field         | Required fixture behavior                                                                |
| ------------- | ---------------------------------------------------------------------------------------- |
| `id`          | Numeric primary key; list mapping to `uid`; readonly; hidden on CREATE.                  |
| `name`        | Required text input; list mapping to `title`; layout metadata.                           |
| `sets`        | Radio/select-like field with `all`, `fifteen`, `month`, and `year`; default `all`.       |
| `description` | Optional textarea; list mapping to `description`.                                        |
| `createdAt`   | List mapping to `info`; hidden on CREATE; readonly/display behavior in other operations. |

The fixture must prove that the same model metadata can drive a list item context and a CRUD form context.

### 5.4 Login fixture model

Base the fixture on:

- `for-angular/src/app/forms/LoginForm.ts`
- `for-angular/src/app/pages/login/login.page.ts`
- `for-angular/src/app/pages/login/login.page.html`
- `for-angular/src/app/handlers/LoginHandler.ts`

Required metadata and behavior:

- default model renderer is the form fixture;
- username starts as `User` in the baseline;
- password starts as `Passd-123` in the upstream source/browser baseline;
- username is required and has minimum length 4;
- password is required and uses password input behavior;
- action/event key is `login`;
- valid submit emits username/password data and invokes the mock handler path;
- invalid submit does not invoke successful login behavior.

The fixture handler should spy on observable effects rather than implementing real authentication:

- successful login state set;
- navigation to `/dashboard` requested;
- success toast requested;
- invalid input prevents those success effects.

---

## 6. Browser-recorded upstream oracle

The running upstream app was inspected on 2026-09-19 at `http://localhost:8110/`. These observations are acceptance baselines, not assumptions.

### 6.1 Login baseline

URL after initial load:

```text
http://localhost:8110/login
```

Observed form:

- visible labels: `Username`, `Password`;
- username input type `text`;
- username initial value `User`;
- username placeholder `Type your username`;
- password input type `password`;
- password initial value `Passd-123`;
- password placeholder `Type your password`;
- visible action text `LOGIN`.

Clicking LOGIN with the prefilled mock values navigated to:

```text
http://localhost:8110/dashboard
```

This proves the full upstream smoke path from model metadata through dynamic form rendering, validation/submit handling, and navigation.

### 6.2 Category list baseline

URL:

```text
http://localhost:8110/model/CategoryModel
```

Observed title:

```text
Categories - For Angular
```

Observed content with the current mock data state:

```text
CategoryModel List
Categories
No data found
CREATE
```

The page contains the list structure and exposes the create action even with no records. The first acceptance comparison must support this exact empty-state path; populated list behavior remains covered by deterministic fixture data.

### 6.3 Category CREATE baseline

Clicking Create navigated to:

```text
http://localhost:8110/model/CategoryModel/create/
```

Observed content:

```text
Create CategoryModel create
Categories
Category name
Período
Tudo
15 Dias
30 Dias
Ano
Category Description
BACK
CREATE
```

Observed controls:

- text input placeholder `Type the category`;
- hidden/default radio value `all` for the period selection;
- textarea placeholder `Describe the category (optional)`;
- no visible `id` field;
- no visible `createdAt` field;
- BACK and CREATE actions.

These observations are the first Category form oracle.

### 6.4 Browser oracle protocol during implementation

Before changing local behavior, capture stable upstream assertions for Login and Category using roles, labels, placeholders, route, and user-visible state. Do not compare screenshots pixel-for-pixel or entire HTML; Ionic generates volatile attributes and internal markup.

After local implementation, run equivalent interactions against the local demo/story route. Compare:

- selected component role and tree depth;
- visible labels and actions;
- input types/placeholders/initial values;
- operation-specific visibility;
- validation behavior;
- emitted event payloads;
- resulting route/navigation request;
- loading, populated, and empty list states;
- browser console errors.

---

## 7. Required acceptance contracts

### RENDER-01 — Unified public renderer

The library exposes one standalone `DcfRendererComponent` decorated with `@Dynamic()` and selector `ngx-decaf-renderer`. It accepts either a model source or direct component source and normalizes both into one engine request.

### RENDER-02 — Operation-aware selection

When an operation-specific render definition exists and `ignoreOperation=false`, the engine selects it. When none exists, the engine falls back to the default definition.

### RENDER-03 — Ignore-operation override

When `ignoreOperation=true`, the engine selects the default render definition without consulting the operation. The selected component and every descendant still receive the original operation.

Mandatory discrimination test:

```text
READ + ignoreOperation=false -> READ-specific fixture component
READ + ignoreOperation=true  -> default fixture component
both components receive operation=READ
```

A test that only checks which component was selected is insufficient; it must also assert operation delivery.

### RENDER-04 — Direct component precedence

An explicitly supplied component/type/tag is rendered regardless of operation-specific model metadata and receives the original operation and supplied properties.

### RENDER-05 — Nested tree parity

A fixture tree of at least three levels is created in the correct parent/child order. Each node receives its own props plus allowed inherited context. Destroying the root destroys all engine-owned descendants and subscriptions.

### RENDER-06 — Override inheritance

`ignoreOperation=true` on the root applies to all descendants. No descendant selects an operation-specific component unless a later, separately approved per-node feature explicitly introduces that capability.

### RENDER-07 — Engine-owned hydration

The engine applies declared Angular inputs, supported writable signals, supported fields, and merged handlers/events consistently. A fixture not extending `DcfBaseDirective` must receive the same declared render inputs as a Decaf fixture.

### RENDER-08 — Unknown property diagnostics

Unknown/unmapped properties do not break rendering. Development mode reports their names and target component. Production behavior remains non-fatal.

### RENDER-09 — Event bubbling and teardown

An event emitted by a grandchild reaches the renderer's public output once with compatible component/name/payload information. After destroy, the same child emitter produces no root event. Other external subscribers to that emitter remain valid.

### RENDER-10 — Session isolation

Two trees rendered concurrently with different operations, models, injectors, parent props, and override values do not share state. Destroying one leaves the other functional.

### FORM-01 — Login tree

The Login fixture dynamically renders the form root and both field children through the unified engine, preserving input types, placeholders, initial values, and action text recorded from upstream.

### FORM-02 — Login validation and submit

Required/minimum-length failures block successful submit effects. Valid values emit the expected data and request dashboard navigation/success feedback through the fixture handler.

### FORM-03 — Category CREATE form

CREATE renders the Category form fixture with name, period options, description, BACK, and CREATE. `id` and `createdAt` are not shown. The default period value is `all`.

### FORM-04 — Operation remains available under override

When Category READ is rendered with `ignoreOperation=true`, the default form component is selected and still receives READ, allowing the form fixture to enter its READ state. The test must prove that no form-directed override exists.

### FORM-05 — Form service compatibility

Existing `NgxFormService` behavior for controls, validators, nested groups, arrays/pages, extraction, and registry cleanup remains passing. Intentional local divergences already fixed by existing tests must not be reverted merely to copy upstream internals.

### LIST-01 — Category empty list

With an empty repository, the list fixture renders its list container, `No data found`, and CREATE action, matching the upstream observed flow.

### LIST-02 — Category populated list

With deterministic records, the engine recursively creates list item fixtures and maps:

```text
id -> uid
name -> title
description -> description
createdAt -> info
```

Operations and route/event context reach each item.

### LIST-03 — Loading and repository failure

While data is pending, the list exposes its loading state. A repository failure follows the upstream observable error/empty behavior and does not leave `refreshing` stuck.

### LIST-04 — Repository events

CREATE inserts or refreshes according to upstream behavior, UPDATE replaces the matching UID without corrupting siblings, and DELETE removes the matching item. Deleting the final item produces the empty state.

### COMPAT-01 — Existing suite

All pre-existing local tests pass unchanged unless a test encoded the property-hydration responsibility being intentionally moved. Any updated test must assert equivalent or stronger observable behavior; deleting or weakening tests is forbidden.

### COMPAT-02 — Public API and build

The renderer is exported through `src/lib/components/index.ts` and reaches `src/lib/public-apis.ts` through the top-level barrel. Test fixtures remain private. Library build, application build, lint, docs, and Storybook build pass.

---

## 8. Implementation sequence

Tests are co-located with each implementation step. Do not defer tests into a final “testing task.” Each stage must pass its gate before the next begins.

### Phase 0 — Freeze the oracle and baseline

1. Run and record the complete local baseline before edits.
2. Confirm which specs are discovered by `npx ng test app --no-watch`.
3. Record the number of passing tests; later gates must not silently reduce it.
4. Capture the upstream Login and Category DOM/interaction assertions described in section 6.
5. Confirm the current branch is `refs#1_newEngine` and do not touch unrelated working-tree files.

**Pass gate:** all current local validation commands pass, or every pre-existing failure is recorded verbatim before implementation and remains distinguishable from new failures.

### Phase 1 — Define render contracts and operation resolution

1. Introduce internal request/session/result types in the existing shared/engine type structure; do not create duplicate equivalents if `src/lib/shared/types.ts` or engine interfaces already contain compatible shapes.
2. Add a pure operation-resolution function or method with explicit resolution versus execution operation values.
3. Add engine unit tests for selection precedence, fallback, explicit component precedence, and `ignoreOperation` discrimination.
4. Add concurrent-session tests before removing static transient state so the current failure is measurable.

**Pass gate:** operation selection tests pass and prove both component choice and original operation delivery.

### Phase 2 — Sessionize the engine and centralize hydration

1. Replace transient static render state with one render session per tree.
2. Keep shared component registration separate from session state.
3. Centralize input/signal/field hydration in the engine.
4. Preserve current handlers/events merge behavior.
5. Return unmapped property diagnostics in development.
6. Add tests for ordinary standalone fixture components and `DcfBaseDirective` fixture components.
7. Add tests for simultaneous operations/injectors and independent destruction.

**Pass gate:** hydration, diagnostics, concurrent isolation, exception cleanup, and all existing directive/form-service tests pass.

### Phase 3 — Implement the unified renderer and recursive materialization

1. Create `DcfRendererComponent` with external HTML and SCSS files, standalone Angular configuration, `@Dynamic()`, and `OnPush` change detection.
2. Normalize model versus direct-component inputs into the engine request.
3. Render all descendants through one recursive engine path.
4. Keep structural children separate from projected content.
5. Bubble descendant events to the renderer output.
6. Ensure renderer destroy tears down only its own session.
7. Add a three-level neutral recursive fixture test before list/form fixtures.
8. Export only the production renderer through the components barrel.

**Pass gate:** root/direct/nested render tests, override inheritance, event bubbling, projection, and teardown pass without changing existing public component behavior.

### Phase 4 — Build the faithful form fixture and Login contract

1. Implement the private CRUD form fixture based on upstream `CrudFormComponent` and `NgxFormDirective` behavior.
2. Implement dynamic field/layout child fixtures; do not hardcode the Login fields in the form template.
3. Implement the decorated Login fixture model and handler spies.
4. Verify the dynamic tree from model metadata to field components.
5. Verify validation, valid submit data, handler invocation, feedback request, and dashboard navigation request.
6. Add a local story/demo host only if needed for browser-level parity; the fixture itself remains private.

**Pass gate:** FORM-01 and FORM-02 pass in unit/integration tests, and local browser behavior matches the upstream Login oracle by roles, labels, placeholders, values, action, and navigation outcome.

### Phase 5 — Build the faithful list fixture and Category contract

1. Implement the private repository and list/list-item fixtures based on upstream behavior.
2. Implement the decorated Category fixture model with both form and list metadata.
3. Verify empty, loading, populated, failure, and repository-event states.
4. Verify recursive list item creation and field mapping.
5. Verify CREATE navigation/event opens the Category form path.
6. Reuse the form fixture to validate Category CREATE fields and hidden properties.
7. Add deterministic data for populated-list tests; do not depend on the upstream mock database being populated.

**Pass gate:** LIST-01 through LIST-04 and FORM-03 pass, and local browser behavior matches both Category browser oracles in section 6.

### Phase 6 — Operation override through real fixtures

1. Configure a fixture model with a default form renderer and an operation-specific alternate renderer.
2. Prove normal READ selects the READ-specific fixture.
3. Prove READ with `ignoreOperation=true` selects the default form fixture.
4. Prove that the default form fixture still receives READ and enters its readonly/display state.
5. Repeat the assertion for a nested descendant to prove inheritance.

**Pass gate:** RENDER-02, RENDER-03, RENDER-06, and FORM-04 all pass. Any implementation that disables form state when ignoring selection fails this phase.

### Phase 7 — Full regression and package verification

1. Run the complete repository validation chain.
2. Build Storybook.
3. Re-run browser smoke tests for Login and Category.
4. Confirm no browser console errors.
5. Confirm test count did not decrease.
6. Confirm no fixtures entered the public API.
7. Review diff for accidental modifications outside the feature.
8. Run an independent verifier against this plan and its acceptance contracts.

**Pass gate:** every command and observable gate in section 9 passes.

---

## 9. Validation gates

### 9.1 Quick gate after each source change

```bash
npx tsc -p tsconfig.spec.json --noEmit && \
npx tsc -p tsconfig.lib.json --noEmit && \
npx ng test app --no-watch
```

Requirements:

- exit code 0;
- no silently skipped fixture specs;
- total passing test count is not lower than the Phase 0 baseline;
- no focused/skipped tests (`fit`, `fdescribe`, `.only`, or equivalent).

### 9.2 Mandatory full repository gate

Use the repository-mandated chain exactly:

```bash
npx tsc -p tsconfig.spec.json --noEmit && \
npx tsc -p tsconfig.lib.json --noEmit && \
npx ng lint lib && \
npx ng test app --no-watch && \
npm run docs
```

Additionally for this UI component change:

```bash
npm run build:lib && \
npm run build:app && \
npm run build:app:prod && \
npm run format:check && \
npm run storybook:build
```

Every command must exit with code 0. Do not report the task complete if one was skipped.

### 9.3 Engine contract gate

Required automated proofs:

- dynamic component registration and lookup;
- default and operation-specific resolution;
- `ignoreOperation` behavior;
- explicit component precedence;
- original operation propagation;
- three-level recursive rendering;
- root policy inheritance by descendants;
- Angular input hydration;
- writable signal hydration;
- supported plain-field hydration;
- handlers/events merging;
- unknown-property diagnostics;
- descendant event propagation;
- projection separate from children;
- render exception cleanup;
- two simultaneous isolated sessions;
- independent teardown.

### 9.4 Form contract gate

Required automated proofs:

- Login dynamic form tree;
- initial values and placeholders;
- username required/minlength;
- password required/type;
- invalid submit blocks successful effects;
- valid submit payload;
- Category CREATE visible/hidden fields;
- radio/default period value;
- textarea property hydration;
- READ state remains active when component selection ignores operation;
- existing nested group, FormArray/pages, extraction, and registry tests pass.

### 9.5 List contract gate

Required automated proofs:

- initial loading state;
- empty state and CREATE action;
- deterministic populated state;
- dynamic list-item children;
- Category mapper outputs;
- item operation/route/event context;
- repository error completion;
- CREATE/UPDATE/DELETE observation behavior;
- final-item deletion returns to empty state.

### 9.6 Differential browser gate

Use the upstream app as the oracle and the local app/story as the candidate.

#### Login

1. Open login.
2. Assert Username and Password controls.
3. Assert input types, placeholders, and initial values.
4. Assert LOGIN action.
5. Submit valid mock credentials.
6. Assert dashboard navigation or equivalent router request in the local test host.
7. Assert no console error.

#### Category empty/list

1. Open `/model/CategoryModel` or the equivalent local fixture route/story.
2. Assert Categories heading/list context.
3. With empty data, assert `No data found` and CREATE.
4. With deterministic data, assert mapped item fields and operations.
5. Assert no console error.

#### Category CREATE

1. Trigger CREATE.
2. Assert create route/state.
3. Assert Category name input and placeholder.
4. Assert period options and default `all`.
5. Assert description textarea and placeholder.
6. Assert `id` and `createdAt` are absent.
7. Assert BACK and CREATE actions.
8. Assert no console error.

Browser comparisons must use accessibility roles, labels, placeholders, routes, visible text, events, and state. Do not gate on exact Ionic internal DOM or pixel equality.

### 9.7 No-regression gate

A change fails the gate if any of the following occurs:

- an existing test is removed, skipped, weakened, or made less discriminating;
- a pre-existing public export disappears;
- a component stops receiving a property it currently receives;
- a form control path, validator, or submitted value changes without an explicit requirement;
- list empty/loading/event behavior changes from the upstream oracle;
- `ignoreOperation` removes the operation from the component;
- nested children are flattened, reordered, or not destroyed;
- one render leaks operation/model/props/form state into another;
- engine teardown unsubscribes external subscribers;
- a fixture is exported as production API;
- build, lint, tests, docs, formatting check, or Storybook build fails.

---

## 10. Test organization

Recommended production and test locations:

```text
src/lib/components/renderer/
  renderer.component.ts
  renderer.component.html
  renderer.component.scss
  renderer.component.spec.ts
  renderer.fixtures.ts             # test-only if included only by specs

src/lib/engine/
  NgxRenderingEngine.ts
  NgxRenderingEngine.spec.ts
  rendering.types.ts               # only if existing shared/engine types cannot hold contracts cleanly

src/lib/services/
  NgxFormService.spec.ts            # expanded only where the engine change touches form behavior
```

If fixture size makes one spec unreadable, split by behavior while keeping fixtures private:

```text
renderer.operation.spec.ts
renderer.nested.spec.ts
renderer.login-fixture.spec.ts
renderer.category-list-fixture.spec.ts
renderer.category-form-fixture.spec.ts
```

Follow local testing conventions:

- Angular TestBed through `npx ng test app --no-watch`;
- Vitest spies (`vi.spyOn`, `vi.fn`) under the Angular builder;
- colocated specs;
- explicit return types in production and fixture methods;
- no raw `npx vitest`;
- reset shared registries between tests;
- do not depend on test declaration order.

Because component and form registries are mutable shared state, renderer integration specs should be treated as sequential unless the implementation provides per-test registry isolation. Use unique selectors for fixture components even when registry reset exists.

---

## 11. Source map for the implementing model

### Local source of truth

- `AGENTS.md`
- `workdocs/ai/project/instructions.md`
- `workdocs/ai/LESSONS.md` — apply Confirmed entries only
- `src/lib/engine/NgxRenderingEngine.ts`
- `src/lib/engine/decorators.ts`
- `src/lib/engine/interfaces.ts`
- `src/lib/engine/types.ts`
- `src/lib/directives/base.directive.ts`
- `src/lib/directives/renderable-component.directive.ts`
- `src/lib/directives/form.directive.ts`
- `src/lib/directives/parent-component.directive.ts`
- `src/lib/services/NgxFormService.ts`
- `src/lib/shared/constants.ts`
- `src/lib/shared/types.ts`
- `src/lib/components/index.ts`
- `src/lib/public-apis.ts`
- `angular.json`
- `package.json`
- `tsconfig.spec.json`

### Upstream read-only implementation oracle

Root:

```text
/home/demerson/development/pdm/decaf/decaf-ts/for-angular
```

Read these before implementing:

- `src/lib/components/component-renderer/component-renderer.component.ts`
- `src/lib/components/component-renderer/component-renderer.component.html`
- `src/lib/components/component-renderer/component-renderer.component.spec.ts`
- `src/lib/components/model-renderer/model-renderer.component.ts`
- `src/lib/components/model-renderer/model-renderer.component.html`
- `src/lib/components/model-renderer/model-renderer.component.spec.ts`
- `src/lib/components/list/list.component.ts`
- `src/lib/components/list/list.component.html`
- `src/lib/components/list/list.component.spec.ts`
- `src/lib/components/list/list.pagination-normal.spec.ts`
- `src/lib/components/list/list.pagination-bookmark.spec.ts`
- `src/lib/components/list/list.modal-selection.spec.ts`
- `src/lib/components/list-item/list-item.component.ts`
- `src/lib/components/list-item/list-item.component.html`
- `src/lib/components/crud-form/crud-form.component.ts`
- `src/lib/components/crud-form/crud-form.component.html`
- `src/lib/components/crud-form/crud-form.component.spec.ts`
- `src/lib/engine/NgxRenderingEngine.ts`
- `src/lib/engine/NgxRenderableComponentDirective.ts`
- `src/lib/engine/NgxComponentDirective.ts`
- `src/lib/engine/NgxFormDirective.ts`
- `src/lib/services/NgxFormService.ts`
- `src/app/forms/LoginForm.ts`
- `src/app/handlers/LoginHandler.ts`
- `src/app/pages/login/login.page.ts`
- `src/app/pages/login/login.page.html`
- `src/app/models/CategoryModel.ts`
- `src/app/pages/model/model.page.ts`
- `src/app/pages/model/model.page.html`

Never modify the upstream repository.

### ui-decorators contextual oracle

Root:

```text
/home/demerson/development/saaskit/angular/refs/ui-decorators
```

Relevant files:

- `src/model/Renderable.ts`
- `src/model/model.ts`
- `src/model/overrides.ts`
- `src/model/decorators.ts`
- `src/ui/Rendering.ts`
- `src/ui/decorators.ts`
- `src/ui/types.ts`
- `src/ui/constants.ts`

The refs directory is read-only contextual source. Do not modify or reimplement it.

---

## Out of Scope

- Porting the complete production `ListComponent`, `ListItemComponent`, `CrudFormComponent`, or every upstream child component.
- Publicly exporting test fixtures.
- Pixel-perfect visual parity with upstream Ionic markup.
- Modal rendering; local `NgxRenderingEngine.getModal()` remains a separately tracked migration concern.
- Per-node `ignoreOperation` overrides.
- Rewriting the ui-decorators metadata system.
- Aligning this repository's Angular/Ionic dependency versions to upstream.
- Claiming full list pagination/bookmark/filter parity before those behaviors receive dedicated fixture tests or the production list is ported.
- Removing `DcfBaseDirective`; only generic dynamic property hydration moves to the engine.
- Creating compatibility selectors that have never been published locally.

---

## Assumptions & Open Questions

| Item                                              | Current decision                                                                       | Status                                                              |
| ------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Production list/form components are not yet local | Use private faithful fixtures; do not export them                                      | Confirmed by user                                                   |
| Override scope                                    | `ignoreOperation` is inherited by the entire render session/tree                       | Assumed for first delivery; revise only with explicit user decision |
| Direct component resolution                       | Explicit component/type/tag has highest precedence                                     | Confirmed by architecture                                           |
| Operation execution state                         | Original operation is always delivered after selection                                 | Confirmed by user correction                                        |
| Compatibility selectors                           | Do not add old selectors unless a real local consumer requires them                    | Open only if implementation discovers a consumer                    |
| Local browser host for differential checks        | Add the smallest demo route/story needed to exercise fixtures                          | Implementation discretion, but browser gate is mandatory            |
| Full list pagination/filter scope                 | Do not claim it until separately exercised; first part covers Category-critical states | Confirmed by scoped completion boundary                             |

**Implementation research checks (resolved by repository evidence during Phase 0/1; they do not change the approved semantics):**

1. Identify the exact ui-decorators API that exposes operation-specific renderer metadata in the installed dependency version. Verify from `refs/ui-decorators` and installed typings; do not invent an API.
2. Determine whether the existing `AngularDynamicOutput` can evolve compatibly. If not, use an internal `RenderResult` plus adapter rather than leaking an incompatible dependency-contract change.
3. Confirm which test-support path is included by `tsconfig.spec.json` without entering the library package before creating fixture files.

**Open questions:** none. The checks above are evidence-gathering steps with defined fallback decisions, not product decisions awaiting clarification.

---

## Requirement Traceability

| Requirement | User story   | Automated proof                                                   | Browser/oracle proof                                       |
| ----------- | ------------ | ----------------------------------------------------------------- | ---------------------------------------------------------- |
| RENDER-01   | US-01        | Renderer component spec; barrel/export checks                     | Local renderer host loads without console errors           |
| RENDER-02   | US-02        | Operation resolution unit/integration tests                       | Category operation route selects expected presentation     |
| RENDER-03   | US-03        | READ discrimination test asserts selection and operation delivery | READ override host shows default form in READ state        |
| RENDER-04   | US-01        | Explicit component precedence test                                | Direct fixture renders independently of operation metadata |
| RENDER-05   | US-04        | Three-level recursive tree test                                   | Nested list/form host exposes descendants                  |
| RENDER-06   | US-03, US-04 | Descendant override-inheritance test                              | Nested default renderers remain selected                   |
| RENDER-07   | US-01        | Decaf and ordinary Angular hydration tests                        | Fixture properties visible in DOM                          |
| RENDER-08   | US-01        | Development diagnostic spy                                        | No fatal browser error                                     |
| RENDER-09   | US-04        | Grandchild event and teardown test                                | Interaction reaches host once                              |
| RENDER-10   | US-01        | Concurrent session isolation test                                 | Two fixture trees remain independently interactive         |
| FORM-01     | US-05        | Login dynamic tree test                                           | Login labels/types/placeholders/values match upstream      |
| FORM-02     | US-05        | Login validation/submit tests                                     | Valid mock login requests dashboard navigation             |
| FORM-03     | US-05        | Category CREATE form test                                         | Category CREATE fields/actions match upstream              |
| FORM-04     | US-03, US-05 | READ + ignoreOperation form-state test                            | Default form remains visibly READ-only                     |
| FORM-05     | US-05        | Existing and expanded NgxFormService suite                        | No form regression in fixture flows                        |
| LIST-01     | US-05        | Empty repository test                                             | `No data found` and CREATE match upstream                  |
| LIST-02     | US-04, US-05 | Populated recursive item/mapping test                             | Populated fixture list shows mapped fields                 |
| LIST-03     | US-05        | Pending/failure repository tests                                  | Loading/error state completes without console errors       |
| LIST-04     | US-05        | CREATE/UPDATE/DELETE observation tests                            | UI reflects mutations                                      |
| COMPAT-01   | US-05        | Full pre-existing suite and test-count comparison                 | Existing demo surfaces remain usable                       |
| COMPAT-02   | US-01, US-05 | Typecheck/build/lint/docs/Storybook/public API gates              | Story/demo renderer loads successfully                     |

---

## 13. First-part completion boundary

The first part is complete only when all of the following are true:

1. One unified renderer exists and is publicly exported.
2. Model and direct component requests use the same engine pipeline.
3. Operation-specific selection works.
4. `ignoreOperation` selects the default renderer while preserving the original operation in the selected component.
5. Nested children render recursively through the same pipeline.
6. Property hydration is engine-owned and works for Decaf and ordinary standalone fixtures.
7. Login form fixture passes automated and browser-equivalent gates.
8. Category list empty/populated fixture passes automated gates.
9. Category CREATE form passes automated and browser-equivalent gates.
10. Concurrent render sessions are isolated.
11. Existing local tests and all mandatory quality commands pass without regression.
12. An independent verifier confirms each acceptance contract with `file:line` and command evidence.

Passing only component-creation unit tests is not sufficient. Passing only Login is not sufficient. Passing only the empty Category screen is not sufficient. The boundary requires the unified selection semantics, nested rendering, form fixture, list fixture, and zero-regression gates together.
