# Directive chain, renderer & engine analysis — 2026-09-28

Analysis only; no code was changed in this round. Scope: `DcfPageDirective` → `DcfModelDirective` →
`DcfRepositoryDirective` (plus the sibling `DcfBaseDirective`), the renderer/engine contract they
feed, and the engine findings made in the 2026-09-28 Category CRUD session. Goal: give the next
session enough grounded facts to write a consistent implementation plan (via `spec-lean`).

This document supersedes and absorbs two earlier files (deleted 2026-09-28):
`renderer-upstream-parity-analysis-2026-09-27.md` (now §8; its durable copy lives in the skill at
`workdocs/ai/skills/decaf-angular-renderer/references/renderer-architecture.md`, so this analysis can
be deleted without breaking the skill) and `handoff-2026-09-27-page-directive-crud.md`
(now §9 — page-directive history, still-open items, superseded rules).

Upstream reference: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (read-only).

---

## 1. Hierarchy: local vs upstream

| Upstream (linear)                              | Local (split)                                                                  |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `DecafComponent` (ui-decorators)               | `LoggedClass`                                                                  |
| `→ NgxRepositoryDirective<M>`                  | `→ DcfRepositoryDirective<M>` → `DcfModelDirective<M>` → `DcfPageDirective<M>` |
| `→ NgxComponentDirective` (extends repository) | `→ DcfBaseDirective` (sibling, **not** a repository)                           |
| `→ NgxPageDirective → NgxModelPageDirective`   | `DcfListDirective<M>` extends repository                                       |

Local splits the upstream single chain into two sibling roots (`DcfBaseDirective` and
`DcfRepositoryDirective`, both `extends LoggedClass`). The comment in `model.directive.ts` records
this as deliberate ("extending the presentation base would duplicate the transaction machinery").

**Consequence — duplicated members on both roots** (`comm` of the member lists):
`model`, `modelId`, `operation`, `operations`, `handlers`, `changeDetectorRef`.
Any rename (see §3) must be done on both roots or it diverges further.

`ModelPage` (`src/app/pages/model/model.page.ts`) extends `DcfModelDirective` directly and
re-implements the page-shell logic (`resolveState`, `isList`) that `DcfPageDirective` already
owns — pending item #3 of the 2026-09-27 handoff.

---

## 2. Redundant / overlapping state (page → repository)

| Concern         | Holders today                                                                                 | Finding                                                                                                                                                                                                                                                                                                        | Proposal                                                                                                                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Loaded record   | `repository.model` (ModelSignal `Model \| string`), `repository._data`, `model.modelInstance` | `DcfModelDirective.refresh()` writes the same record to `modelInstance` **and** `_data`. `DcfRepositoryDirective.refresh(model)` already writes a built model to `model` **and** `_data`. Three holders of one thing. `modelInstance` has no upstream counterpart (upstream uses `this.model` + `this._data`). | Drop `modelInstance`; the loaded record lives in `model` (as upstream) and `data`. `model` stays the typed source for repository resolution.                                             |
| Model identity  | `model` (instance or name), `modelName` (string)                                              | Repository getter resolves from `model() ?? modelName()`. Both are also `DecafComponent` contract fields (`model`) — keep both, but document `modelName` as the declaration and `model` as the instance.                                                                                                       | Keep; clarify roles.                                                                                                                                                                     |
| Operation       | `operation` (input), `activeOperation` (protected signal)                                     | `activeOperation` exists because the router writes `undefined`/late into `operation` (L-076). Every consumer repeats `this.operation() \|\| this.activeOperation()`.                                                                                                                                           | One computed `currentOperation = computed(() => this.operation() \|\| this.activeOperation())`, or make `operation` an `input` with a transform and let the page set a signal behind it. |
| Loading state   | page `loading`, model `refreshing`                                                            | Both flag the same refresh cycle; `category.page.html` reads `loading() \|\| refreshing()`.                                                                                                                                                                                                                    | Keep `refreshing` only.                                                                                                                                                                  |
| View mode       | page `isList` (signal)                                                                        | Pure function of the operation (`!knownOp`).                                                                                                                                                                                                                                                                   | `isList = computed(() => !this.currentOperation())`.                                                                                                                                     |
| Renderer inputs | `listProps` (computed), `formGlobals` (computed), `props` (model, set in `resolveState`)      | `props` is a third copy that `resolveState` fills from one of the other two. `props` and `title` are `model()` inputs on a route-bound page → router writes `undefined` into them (L-076).                                                                                                                     | Single `renderProps = computed(...)` keyed on operation; not an input.                                                                                                                   |
| Menu flag       | `hasMenu`                                                                                     | Declared, never read anywhere in `src`.                                                                                                                                                                                                                                                                        | Delete, or wire to the menu if still wanted.                                                                                                                                             |
| Refresh         | `repository.refresh(model?)`, `model.refresh(uid?)`                                           | Same method name, incompatible parameter meaning (a model vs a pk) — an override that breaks substitutability. `page.resolveState` calls `refresh()` then `initialize()`; `initialize()` is a no-op without `filter()`, and when a filter exists it calls `refresh()` again.                                   | Rename one (`load(pk)` for the page read) or unify the signature.                                                                                                                        |
| Query cache     | `_query` (InputSignal `M[]`)                                                                  | 1 reference in `src` (its own declaration). Upstream `_query` is also barely used.                                                                                                                                                                                                                             | Rename to `lastQuery` (user) — or delete if still unused after the plan.                                                                                                                 |

---

## 3. Requested renames — blast radius and constraints

| From → To                                | Hits | Files                                                                                                                                                   | Constraint                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_data` → `data`                         | 46   | 8 (`repository`, `model`, `table`, `fieldset`, `NgxEventHandler`, specs, 1 story)                                                                       | Not in the `DecafComponent` contract; safe local rename. Check no subclass already declares a `data` member (e.g. components with a `data` input) before renaming.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `_query` → `lastQuery`                   | 1    | 1                                                                                                                                                       | Free.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `modelId` → `pkValue`                    | 88   | 20 (directives ×5, `base`, `list`, `form`, interfaces, constants, crud-form/fieldset templates, router service, `app.routes.ts`, pages, stories, specs) | **Contract field**: `modelId` is declared on ui-decorators `DecafComponent` and upstream `BaseComponentProps.MODEL_ID`. Route params are bound to inputs by name (`withComponentInputBinding`), so the route segment `:modelId` and `NgxRouterService.onPageParams` must be renamed in the same change, and the engine `formGlobals`/event payloads that carry `modelId` too. Diverges from upstream permanently — record it as a DECISION in `MIGRATION NOTES`. Must be applied on **both** roots (`DcfBaseDirective.modelId` and `DcfRepositoryDirective.modelId`). |
| `modelInstance` → (removed, use `model`) | 20   | 7                                                                                                                                                       | Templates `category.page.html`, `model.page.html`, 3 specs.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

---

## 4. Target: one renderer for list + all operations

User target for `category.page.html`:

```html
<ngx-decaf-renderer
  component="ngx-decaf-list"
  [model]="modelInstance()"
  [props]="props()"
  (listenEvent)="handleEvent($event)"
/>
```

Gap analysis against the current renderer/engine:

1. **Hard block** — `DcfRendererComponent.renderTree` throws
   `DcfRendererComponent received both a model and a direct component; supply exactly one source.`
   (`src/lib/components/renderer/renderer.component.ts` ~line 274). `component` + `model` together
   is rejected by design today.
2. **Props dropped on model sources** — for `source.kind === 'model'` the engine builds the tree
   from `toFieldDefinition(model, globals)`; the renderer's `props` input is not forwarded (only
   `globals`). The list contract (`operations`, `type`, `createButton`, `route`) would be lost.
3. **Selection precedence already exists** — `resolveRenderDefinition` (engine ~line 145):
   explicit component → `renderers[operation]` (unless `ignoreOperation`) → model default
   (`@uimodel` tag). This is the natural hook for the target.
4. **Upstream does not do this** — upstream `model.page.html` still branches
   `@if(!operation) <ngx-decaf-list> @else <ngx-decaf-model-renderer>`. The single renderer is a new
   local capability, not a parity fix → it is a design decision (one-way door for the renderer
   public contract), to be planned, not patched.

Design options for the plan (to debate before building):

- **A — operation-aware model source.** `[model]` + `[operation]`: empty operation selects the list
  renderer (from `@uilistmodel`/a configured list tag), CRUD operation selects `@uimodel`
  (`ngx-decaf-crud-form`). `props` merged into the root definition for both. No `component` input
  needed on the page. Closest to "the engine decides".
- **B — component as the empty-operation renderer.** Allow `component` + `model` together:
  `component` is used when there is no operation, the model's `@uimodel` when there is one; `props`
  forwarded to whichever root is chosen. Matches the user's exact template, but gives `component`
  two meanings (explicit override vs list fallback) — conflicts with rule 3's "explicit component
  wins".
- **C — `renderers` map from the page.** Page passes `renderers: { '': 'ngx-decaf-list' }` (or a
  `list` key) with `[model]`. Reuses the existing precedence; needs a key for "no operation".

Recommendation to evaluate: A or C (keep "explicit component always wins" intact). Whatever wins,
the page also needs: error state (`errorMessage`) and loading state rendered by the tree or the
card, since the target template has no `@if` branches left.

---

## 5. Engine & persistence findings from the 2026-09-28 session (ground truth)

All verified live in the browser (create/update/delete, redirect, toast, form hydration, list
refresh) unless stated.

1. **Dates / `SessionRamAdapter`.** `@date`/`@timestamp` (`bindDateToString`, decorator-validation)
   rebinds each value's `toISOString`/`toString` to the model display format
   (`dd/MM/yyyy HH:mm:ss:S`). Plain `JSON.stringify` persists that string; the `@date` setter parses
   it back on rebuild (same path as the HTTP adapter). The local `$date` replacer/reviver revived
   formatted strings with `new Date()` → Invalid Date → UPDATE 422 `Timestamp is Mandatory`.
   Fix: `SessionRamAdapter.ts` is now a verbatim upstream copy. Upstream's demo app does not boot it
   (plain `RamAdapter`), this app does. Old snapshots with `$date` objects must be cleared.
2. **`CategoryModel`.** `createdAt` uses `@createdAt()` (core; equals `timestamp([CREATE])`), label +
   readonly only, `@hideOn(CREATE, UPDATE)`; constructor is `super(args)` only; no `Model.register`
   (user rule — `@model()` registers, pages instantiate). `sets` now has no default on CREATE.
3. **`getFormData` readonly skip removed.** Local-only branch (upstream has it as a commented TODO).
   It dropped readonly controls, including the pk, from UPDATE data.
4. **pk resolution in `buildTransactionModel`.** Readonly pk renders **no** form control on UPDATE
   (engine: `hidden` includes CREATE + UPDATE operation ⇒ readonly ⇒ `addControlFromProps`
   skipped — same in upstream), so the form never carries the pk. The pk now comes first from the
   loaded record (`_data()[pk]`, non-CREATE), route `modelId` only as fallback coerced with
   `parsePkValue` (RAM keys are typed; route strings missed with 404). Upstream never hit this
   because its demo routes use string pks and HTTP servers coerce.
5. **`NgxTransactionHandler`** (local improvement, swappable handler — keep). Removed
   `drawNextPk` (empty pk on CREATE is fine; the repository/sequence owns it) and `parsePk`.
6. **`withComponentInputBinding` writes `undefined`** into every input of a routed component the
   route does not carry — including `model()` inputs (verified: `model(true)` read `undefined`).
   `notification` is now `input(true, { transform: v => v ?? true })`. Same hazard applies to
   page-level `props`, `title`, `operation`, `transactionHandler`, `indexes` (L-076).
7. **Toast.** Required both the `notification` fix and `providers: [DcfToastComponent]` on
   `DcfModelDirective` (user rule: dynamic components used by a directive/component are declared
   in its providers). The toast host is a `div` (created with `hostElement`), not the
   `ngx-decaf-toast` tag — probe it by `[role=status]`.
8. **List refresh after a CRUD redirect** is driven by the repository observer, not a re-query:
   `ion-router-outlet` keeps the list page cached (hidden) in the stack; the form is a new page
   instance; the RAM adapter's `updateObservers` → `handleRepositoryRefresh` →
   `DcfListDirective.handleObserveEvent` patches `items()` in place (create/delete immediate,
   update debounced 100 ms). Confirmed by the user as the correct behavior.
9. **`designType` removed from the engine.** `annotateDesignTypes` stamped a `designType` prop on
   every field (causing `Unmapped input ... designType` warnings everywhere). Checkbox coercion now
   resolves the type at submit time: `getFormData(formGroup, model?)` with
   `Metadata.type(model.constructor, key)?.name`, nested groups get the nested model; callers
   (`crud-form`, `form.directive`, `crud-wizard`) pass `this.model()`. Still a documented
   divergence from upstream (MIGRATION NOTES item 4 of the engine). Not verified live — no active
   route renders a checkbox model (generic model routes are commented out in `app.routes.ts`).
10. **`NgxFormService` is off the Angular reactive-forms pattern** (user assessment): static
    `WeakMap` props registry parallel to controls, manual type coercion in `getFormData`, manual
    enable/disable of group controls. Candidate for a rewrite — needs its own spec/plan.

---

## 6. Open decisions for the plan

1. ~~Single-renderer design: option A / B / C (§4).~~ Resolved: option B — see §6.1.
2. `modelId` → `pkValue`: accept the permanent contract divergence from ui-decorators/upstream, or
   keep `modelId` as the input name and expose `pkValue` as an alias.
3. Collapse the sibling roots (`DcfBaseDirective` vs `DcfRepositoryDirective`) back into a linear
   chain like upstream, or keep them split and dedupe the six shared members another way.
4. `NgxFormService` rewrite scope and order relative to the renderer work.
5. `ModelPage` migration onto `DcfPageDirective`.

### 6.1 Renderer contract decisions — moved

Single source of truth for renderer-contract decisions (D1 option B kept, D2 operation from
`globals`, D3 one property precedence), rejected alternatives, examples and the part 2 scope:
[renderer-contract-part2-analysis-2026-09-28.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/analisys/renderer-contract-part2-analysis-2026-09-28.md).
Do not duplicate them here. Decision 1 above is resolved there (option B).

## 7. Suggested plan order (for `spec-lean`)

1. Page-state cleanup with no public-contract change: `isList`/`loading`/`props`/`hasMenu`,
   single `currentOperation`, drop `modelInstance` in favour of `model`, unify `refresh` naming.
2. Renames `_data` → `data`, `_query` → `lastQuery` (local-only, low risk).
3. `modelId` → `pkValue` (after decision 2), on both roots + route segment + router service +
   engine globals, in one change.
4. Renderer/engine single-source design (decision 1), then collapse `category.page.html`.
5. `NgxFormService` rewrite (separate spec).

Validation bar for every step: specs green plus the live CRUD script (create/update/delete with
toast, redirect, form hydration after reload, list refresh) — see L-079.

---

## 8. Renderer & engine architecture (from the 2026-09-27 upstream-parity analysis)

Line anchors below were taken on 2026-09-27; code has moved since — re-verify before relying on an
exact line. Updates from 2026-09-28 are marked **[updated]**.

### 8.1 Summary

The local implementation consolidates the two upstream public rendering entry points
(`ModelRendererComponent` and `ComponentRendererComponent`) into `DcfRendererComponent`. It accepts
a decorated model (instance or registered name), a direct component selector/type, or a
pre-resolved definition, and routes all three through the unified `NgxRenderingEngine`
request/node pipeline ([renderer.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts), [rendering.types.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/types.ts)).

The consolidation does **not** move page responsibilities into the renderer. The page keeps route
interpretation, model/repository resolution, list/read state, CRUD orchestration, navigation and
page-level side effects; the renderer only renders and bubbles events.

Principal architectural improvement: explicit per-render-tree ownership. Upstream relies on
engine-wide mutable state (`_model`, `_operation`, `_instance`, `_parentProps`); local uses a
`RenderSession` shared only by one root and its descendants, while the component registry stays
static/shared.

### 8.2 Upstream end-to-end flow

```text
route
  -> page / NgxModelPageDirective
  -> Model and Repository resolution
  -> read / Model.build
  -> ModelRendererComponent
  -> model.render(...)
  -> NgxRenderingEngine.toFieldDefinition
  -> NgxRenderingEngine.fromFieldDefinition
  -> static component registry lookup
  -> dynamic Angular component creation
  -> output subscriptions/events
  -> page handleEvent / CRUD submit / repository operation / navigation
```

- `NgxModelPageDirective` derives the model name from `modelName` or the model constructor,
  resolves the registered constructor, creates a repository via `Repository.forModel`, establishes
  the pk and creates a model instance. For read/update/delete `refresh()` → `handleRead()` reads by
  pk. The same directive owns submit and maps create/update/delete to repository calls.
- The upstream model page renders a list when no operation exists, otherwise
  `ngx-decaf-model-renderer` with globals `{ operation, operations, modelId, allowClear }` —
  page and renderer are adjacent but distinct.
- `ModelRendererComponent.render()` builds a model from a name, calls `model.render()`, stores the
  result and subscribes to events. Upstream `render()` stores the active model, calls
  `toFieldDefinition`, creates a form registry, recursively calls `fromFieldDefinition`, then
  destroys engine state.
- `fromFieldDefinition()` resolves the component through the registry, reflects inputs, applies
  hidden/read-only rules, injects model/children inputs, creates the component, registers child
  controls and recurses.
- `NgxRenderableComponentDirective` scans the dynamic instance for `EventEmitter`s and routes them
  to `handleEvent`; submit returns to the model-page directive, which runs repository CRUD and
  optionally navigates back.

Upstream `ModelRendererComponent` vs `ComponentRendererComponent`:

| Concern    | `ModelRendererComponent`                                                | `ComponentRendererComponent`                                               |
| ---------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Source     | Model instance or registered model name                                 | Explicit registered `tag`                                                  |
| Resolution | Builds/parses the model, then `model.render()`                          | Looks up tag, reflects inputs, filters unmapped props, `createComponent()` |
| Metadata   | Model decorators become a field-definition tree                         | Caller/global props and explicit children are the definition               |
| Operation  | Read from globals after rendering; visibility uses mutable `_operation` | No model-derived selection                                                 |
| Children   | Produced by `toFieldDefinition`/`fromFieldDefinition`                   | Passed as `children` or projected content                                  |
| Events     | Inherited subscription and page/CRUD handling                           | Own subscription and parent handling                                       |

### 8.3 Local end-to-end flow

```text
DcfRendererComponent inputs
  -> RenderRequest (model or component source)
  -> NgxRenderingEngine.renderRequest()
  -> RenderSession creation
  -> model name -> buildModelInstance, or direct component/definition
  -> toFieldDefinition / prepared RenderDefinition
  -> operation renderer selection (unless ignored)
  -> form creation/parent-form alias
  -> materializeDefinition()
  -> input application and component creation
  -> child preparation and recursive <ngx-decaf-renderer [definition] [session]>
  -> hydration + event binding
  -> root listenEvent sink
  -> session-owned teardown
```

- The renderer reads all render inputs in one `effect` and re-renders through `renderTree`,
  clearing only its own previous session and view container.
- `renderRequest()` creates the session, builds a model instance from a registered name when
  needed, converts metadata to a field definition, merges globals/direct props, selects
  operation-specific renderers, preserves the original operation as component state,
  creates/aliases the form registry and materializes the root. `renderNode()` materializes a
  prepared definition with a supplied or new session.
- `prepareChildren()` carries handlers, read-only state, pages, inheritable globals and form
  controls into descendants. `materializeDefinition()` resolves a node's operation renderer,
  applies visibility/read-only, reflects metadata, injects model/children/form inputs and returns
  pending child definitions.
- Layout is the concrete recursive use: each column renders a child definition through
  `DcfRendererComponent`, passing the owning session, operation, form id and parent form, and
  bubbles child events back.

### 8.4 Parity matrix

| Capability                   | Upstream                                              | Local                                                                         | Assessment                                                                                 |
| ---------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Model instance rendering     | `ModelRendererComponent.render(model)`                | `[model]` → `renderRequest`                                                   | Full parity; explicit and typed                                                            |
| Model name rendering         | `Model.build({}, name)`                               | `buildModelInstance(name)` → `Model.get` → `new`                              | Equivalent; clearer failure                                                                |
| Direct component rendering   | `ComponentRendererComponent.tag`                      | `[component]` selector or `Type`                                              | Full parity, plus type input                                                               |
| Pre-resolved definition      | Internal `fromFieldDefinition` recursion              | Public `[definition]` → `renderNode`                                          | Local more explicit/reusable                                                               |
| Decorator metadata           | `toFieldDefinition`                                   | Same conversion                                                               | Full parity. **[updated]** the local `designType` annotation was removed 2026-09-28 (§5.9) |
| Dynamic registry             | Static `_components`                                  | Static map; provider/decorator registration                                   | Same lookup; provider-friendly registration                                                |
| Operation visibility         | Hidden arrays in `fromFieldDefinition`                | Hidden arrays in `materializeDefinition`                                      | Full parity                                                                                |
| Operation renderer selection | Model/decorator/engine operation state                | Root and each definition can carry renderer maps; `ignoreOperation` inherited | Broader; selection separated from execution                                                |
| Forms                        | Registry form per render; static cleanup              | Session form id; parent-form alias; teardown cleanup                          | Parity with safer ownership                                                                |
| Recursive children           | `fromFieldDefinition` recursion                       | `prepareChildren` + nested renderer sharing session                           | Parity; better lifecycle isolation                                                         |
| Projected content            | `TemplateRef`/nodes passed to creation                | Renderer wraps projected content; engine tracks embedded-view teardown        | Improved ownership                                                                         |
| Events                       | `EventEmitter` scans + inherited handlers             | Generic subscribable/output scan + session sink                               | Equivalent intent; payload stays component-defined                                         |
| Concurrent trees             | Mutable singleton state can collide                   | Session isolates operation/model/injector/refs/subscriptions                  | Improvement                                                                                |
| Teardown                     | Global engine destroy                                 | Root owns idempotent session destroy                                          | Improvement                                                                                |
| Page CRUD                    | Page/directive owns repository/read/submit/navigation | Same                                                                          | Preserved by design                                                                        |

### 8.5 Usage patterns

```html
<!-- model instance, or registered model name -->
<ngx-decaf-renderer
  [model]="model"
  [operation]="'update'"
  [globals]="{ operation: 'update', modelId: id, allowClear: false }"
  (listenEvent)="onRendererEvent($event)"
/>
<ngx-decaf-renderer [model]="'UserModel'" [operation]="'create'" />

<!-- direct selector (or a Type in TS); merges globals+props, bypasses operation selection -->
<ngx-decaf-renderer
  [component]="'ngx-decaf-crud-form'"
  [props]="{ showCancelButton: true }"
  [children]="fieldDefinitions"
  [ignoreOperation]="true"
/>

<!-- pre-resolved definition inside a composite: reuse the owning session/form -->
<ngx-decaf-renderer
  [definition]="child.definition"
  [session]="session()"
  [operation]="operation()"
  [formId]="formId()"
  [parentForm]="parentForm()"
  (listenEvent)="handleEvent($event)"
/>

<!-- operation renderers; ignoreOperation keeps the operation but skips selection -->
<ngx-decaf-renderer
  [model]="model"
  [operation]="'read'"
  [renderers]="{ read: 'ngx-decaf-read-form', update: 'ngx-decaf-edit-form' }"
/>

<!-- globals: only locale/theme/context propagate to descendants; child props win -->
<ngx-decaf-renderer
  [model]="model"
  [globals]="{ locale: 'en', theme: 'dark', context: 'admin', operation: 'create' }"
/>
```

Runtime model builder: `DcfModelBuilderComponent` decorates a generated class, builds and
instantiates it, and previews it through the same unified renderer; its provider registers the
dynamic form/field catalog through `CPTKN` before preview rendering.

### 8.6 Dynamic registry and CPTKN

The registry is a static engine lookup keyed by selector/tag — not a module loader, DI session or
repository registry. `CPTKN` is the declarative registration mechanism: a component/page provides
constructors via `provideDecafDynamicComponents(...)`, which boots the engine and registers them.
Sequence: Angular evaluates providers/decorators → registry receives constructors → later metadata
(tag, model decorator, definition) does a static lookup. Project Decision: page declares what it
hosts, component declares what it renders, never imperative engine calls. Same rule for overlay
helpers used by a directive (e.g. `providers: [DcfToastComponent]` on `DcfModelDirective`, §5.7).

### 8.7 Improvements over upstream

1. One public renderer contract instead of two components with different lifecycles.
2. Source vs execution separation: resolution picks a component; execution still receives the
   original operation (`ignoreOperation` never erases it).
3. Per-tree isolation through `RenderSession` (model, operation policy, injector, form id, refs,
   subscriptions, sink, teardown).
4. Safe nested rendering: descendants share exactly the root session.
5. Deterministic, idempotent teardown (subscriptions, refs child-first, embedded views, callbacks,
   form registry).
6. Injector-scoped routing: event dispatch tracks the originating session, so `router()` resolves
   from that tree's injector.
7. Signals-aware re-rendering: inputs are effect dependencies; teardown/materialization untracked.
8. Public definition recursion for layouts/composites.
9. Provider-friendly registration via `CPTKN`.

### 8.8 Gaps and caveats

1. **Definition branch has narrower propagation.** Model/component requests carry `globals`,
   `renderers`, `parentForm` and the projected template; the definition branch only carries the
   definition plus operation/ignore policy/model/form id unless a parent `session` is supplied.
2. **`session` is not an effect dependency.** Changing only the session reference does not
   re-render a nested renderer.
3. **Direct component sources bypass operation selection** — `renderers` are not consulted.
4. **Root `multiple`/`pages` ⇒ FormArray root.** Nested definition renderers must share the root
   session and parent form; one root renderer per child/page splits form ownership (see L-056).
5. **Event semantics stay component-defined.** The engine forwards `{ component, name, event }`;
   pages interpret submit/login/back/custom actions.
6. **[updated] `model` + `component` together throws; `props` are dropped on model sources** — the
   blockers for the single-renderer page target (§4).

### 8.9 RenderSession

A per-render-tree transient ownership/context object: one root render and all its descendants. Not
a browser/login session, persistence object, repository transaction or navigation state.

| Field                             | Meaning                                                            |
| --------------------------------- | ------------------------------------------------------------------ |
| `operation`                       | Original operation for execution, inherited by descendants         |
| `ignoreOperation`                 | Whether operation-specific renderer selection is skipped           |
| `injector`                        | Injector for component creation and scoped service lookup          |
| `model`                           | Model of a model-backed tree                                       |
| `formId`                          | Registry id of the tree's form                                     |
| `parentProps`                     | Transient inherited parent props (page/layout context)             |
| `globals`                         | Root globals; only the allowed subset flows down, child props win  |
| `sink`                            | Root event sink receiving all descendant outputs                   |
| `componentRefs` / `subscriptions` | Created refs (destroyed in reverse order) and output subscriptions |
| `destroyed`                       | Idempotent lifecycle flag                                          |

`track`/`untrack` manage refs, `addSubscription`/`addTeardown` record cleanup, `destroy()` tears
everything down and removes the form registry. The root renderer creates and owns the session
(`ownedSession`), attaches the sink and destroys it on `ngOnDestroy` or before re-render.
Descendants share it and never destroy it. `[session]` exists for nested definition rendering;
pages almost never pass it.

### 8.10 Gotchas and recommended usage

- Supply exactly one of `model` / `component` (today; see §4 for the planned change).
- Register every selector used by decorator metadata before materialization.
- Treat `operation` and `ignoreOperation` separately.
- Do not expect a direct component to be replaced by an operation renderer.
- For nested definitions reuse the parent `session` and `parentForm`.
- `globals` inheritance is limited to `locale`, `theme`, `context`.
- Destroying a renderer tears down only its own session.
- Recommended: `DcfRendererComponent` is the sole public dynamic-rendering entry point; `[model]`
  for model-driven forms, `[component]` for an explicit component; route/repository/CRUD/navigation
  stay in the page/directive; pass the original operation even when forcing a default component;
  let the root create the session; register the full catalog before model-builder previews; verify
  event contracts at the page boundary.

### 8.11 Evidence index

Local: [rendering.types.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/types.ts) (RenderSession contract) ·
[NgxRenderingEngine.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts) (`RenderSession`, `renderRequest`, `renderNode`, `prepareChildren`, `materializeDefinition`, event binding) ·
[renderer.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/renderer/renderer.component.ts) ·
[layout.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.html) ·
[model.page.ts](file:///home/demerson/development/saaskit/angular/src/app/pages/model/model.page.ts) ·
[login.page.ts](file:///home/demerson/development/saaskit/angular/src/app/pages/login/login.page.ts) ·
[model-builder.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/builders/model/model-builder.component.ts) ·
[providers.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/providers.ts).

Upstream: [model-renderer.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/model-renderer/model-renderer.component.ts) ·
[component-renderer.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/component-renderer/component-renderer.component.ts) ·
[NgxModelPageDirective.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxModelPageDirective.ts) ·
[NgxRenderableComponentDirective.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxRenderableComponentDirective.ts) ·
[NgxRenderingEngine.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxRenderingEngine.ts) ·
[NgxPageDirective.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/engine/NgxPageDirective.ts) ·
[model.page.html](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/app/pages/model/model.page.html).

---

## 9. Page-directive history (from the 2026-09-27 handoff)

What landed on 2026-09-27 (still true unless noted):

- `DcfPageDirective` promoted to the lib (`src/lib/directives/page.directive.ts`): no constructor
  arguments — `locale`, `modelName`, `basePath`, `hasMenu`, `allowedOperations` are declarative
  overrides; common logic inside (`ngOnInit` → `initialize()` + `NgxRouterService.onPageParams`,
  `resolveState`, `listProps`/`formGlobals`, `handleEvent` create/back/submit, `navigateToCreate`/
  `navigateBack` with `resolveBasePath()` fallback). Explicit public constructor (the LoggedClass
  chain inherits a protected one; `loadComponent` rejects it — L-071).
- Menu is route-driven (`MENU_PREVIEW_ITEMS` removed); `/Categories` route carries
  `data: { modelName: ... }` (L-074).
- Toast on 2026-09-27: root cause was `NgxRenderingEngine._injector` never assigned plus
  `DcfToastComponent.create` requiring an injector → fallback `getDbAdapterEnvInjector()` in
  `toast.component.ts` and registration via `provideDecafDynamicComponents(DcfToastComponent)` in
  `app.config.ts`. **[updated 2026-09-28]** still needed the `notification` transform (§5.6) and
  `providers: [DcfToastComponent]` on `DcfModelDirective` (§5.7).

Still-open items carried over:

1. `DemoModel` / `UserModel` still call `Model.register` manually — must be removed under the
   2026-09-28 rule (no `Model.register`; `@model()` registers, pages instantiate).
2. `ModelPage` should migrate onto `DcfPageDirective` (§1, decision 5 in §6).
3. `category.page.spec.ts` should cover submit + toast (spy on `NgxToast`).
4. Record the "pages via `DcfPageDirective`" convention in `workdocs/ai/project/instructions.md`.

Rules from 2026-09-27 and their current status:

| Rule (2026-09-27)                                                                            | Status 2026-09-28                                                                                                                                               |
| -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No constructor args; declarative overrides                                                   | Holds                                                                                                                                                           |
| `notification` is an `input` (default true), not `model()`                                   | Holds — now `input(true, { transform: v => v ?? true })`                                                                                                        |
| Menu 100% route-driven; never recreate menu constants                                        | Holds                                                                                                                                                           |
| Minimal page: list via `ngx-decaf-renderer [component]="ngx-decaf-list"`, CRUD via `[model]` | **Superseded by the user's target**: a single renderer for list + all operations (§4). Needs the renderer/engine design decision before the template collapses. |
