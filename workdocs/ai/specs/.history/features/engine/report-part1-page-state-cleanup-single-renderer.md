# Part 1 report — page-state cleanup + single renderer for the Category page

Date: 2026-09-28. Status: implemented, uncommitted (local commit NOT wanted). Scope:
`workdocs/ai/analisys/directive-chain-and-engine-analysis-2026-09-28.md` §2, §4 (option B), §5,
§8 — plan order step 1 + the renderer/engine gap of §4.

## Files changed and how

### Directive chain (`src/lib/directives/`)

- **model.directive.ts**
  - `modelInstance` signal DELETED. The loaded record lives in `model` (as upstream) plus
    `_data`: `load()` writes both for READ/UPDATE/DELETE; CREATE writes `model` only (upstream
    parity — `NgxModelPageDirective` sets `this.model = new constructor()`).
  - `currentOperation = computed(() => this.operation() || this.activeOperation())` added —
    the single source of truth for the operation; every `operation() || activeOperation()`
    repetition replaced (pageTitle, formGlobals, `load`, `submit`).
  - `refresh(uid?)` renamed to `load(uid?)`, no longer an `override`: the parameter meanings
    diverge from `DcfRepositoryDirective.refresh(model?)` (a pk vs a model payload) — an
    override that broke substitutability.
- **page.directive.ts**
  - `hasMenu` DELETED (verified zero readers in src/).
  - page `loading` signal DELETED; `refreshing` (inherited) is the only loading flag.
  - `props = model<KeyValue>({})` DELETED. Replaced by
    `globals = computed(() => this.currentOperation() ? this.formGlobals() : this.listProps())`
    — list props when there is no operation, form globals when there is. Deliberately a
    computed, NOT an input/model: `withComponentInputBinding` writes `undefined` into routed
    inputs the route does not carry (L-076).
  - `isList = computed(() => !this.currentOperation())` — zero `.set` calls remain.
  - `title` changed from `model<string>('')` to `input('', { transform: (v?: string) => v ?? '' })`
    — same default, now immune to the router's `undefined` write (L-076).
  - `resolveState` (CRUD branch) runs `initialize()` BEFORE `load()`: kills the double refresh
    (previously `initialize()` re-invoked the model-level `refresh()` through polymorphism when
    a `filter` was configured) while still loading the record in both filtered and unfiltered
    pages. List branch unchanged (no `isList.set`/`props.set` anymore).

### Renderer (`src/lib/components/renderer/`)

- **renderer.component.ts** — the `model` + `component` together `InternalError` throw removed
  (analysis §4, option B, minimal):
  - NO operation → renders the explicit `component` (the list), receiving globals+props as
    inputs (engine's component branch already merges globals+props).
  - CRUD operation present → renders the model through its `@uimodel` exactly like a model-only
    source; `props` are merged into the `globals` handed to the request so they reach the model
    root (the engine forwards only `globals` into `toFieldDefinition` for model sources; only
    `locale`/`theme`/`context` propagate to descendants, so props stay root-local).
  - Single-source behavior unchanged: lone `component` always wins selection; lone `model`
    ignores `props`.
  - JSDoc of `model`/`component`/`props` inputs updated to the new contract.
- **README.md** — dual-source contract documented in Behavior contracts + Gotchas ("dual source
  is operation-keyed, not a fallback chain") + Testing section.
- **renderer.component.spec.ts** — two new contract tests: dual source on empty operation
  renders the component with props and never the model branch; dual source with an operation
  renders the model `@uimodel` (session model injected, operation delivered, props reaching the
  model root through a declared fixture input).
- **testing/fixture-components.ts** — `FixtureNodeComponent` gained a declared `label` input so
  the props-merge is assertable (the engine filters props that do not map to declared inputs).
- **renderer SKILL** (`workdocs/ai/skills/decaf-angular-renderer/SKILL.md`) — both
  "mutually exclusive" statements replaced with the operation-keyed dual-source contract.

### Pages (`src/app/pages/`)

- **alfred/category.page.html** — the exact target template: one
  `<ngx-decaf-renderer data-testid="list-container" component="ngx-decaf-list"
  [model]="model()" [operation]="currentOperation()" [globals]="globals()"
  (listenEvent)="handleEvent($event)">` inside container/card. No `@if` branches left.
- **alfred/category.page.ts** — CPTKN providers now register `DcfCrudFormComponent` too
  (`CategoryModel` is `@uimodel('ngx-decaf-crud-form')`; page declares what it hosts).
- **alfred/category.page.spec.ts** — updated to the single-renderer template: queries go through
  `data-testid="list-container"`; CRUD test mocks `load` (was `refresh`), seeds `model` (was
  `modelInstance`), asserts the rendered root is `DcfCrudFormComponent`. NOTE: this spec was
  ALREADY failing 2/4 before this task (stale `list-view`/`form-view` testids from an older
  template) — the rewrite fixes it.
- **model/model.page.ts + .html** — `modelInstance()` → `model()`; page-local `currentOperation`
  renamed `pageOperation` (it shadowed the new inherited computed — TS error otherwise);
  `refresh()` → `load()`; globals binding uses `pageOperation`.

## Gates (all run in foreground)

- `npx ng test app --watch=false` — **1279/1279 passed** (100 files), including the previously
  failing category.page.spec.
- `npx ng lint lib` — all files pass.
- `npx tsc -p tsconfig.spec.json --noEmit` / `tsconfig.lib.json` / `tsconfig.app.json` — zero
  errors.
- Grep proofs: `modelInstance` 0 (remaining hits in modal-helpers.spec are a local variable, not
  the directive member); `hasMenu` 0; page `loading` 0; page `this.props()` 0 (the remaining
  `this.props()` in renderer.component.ts is the renderer's own input read, legit).

## Decisions flagged for review

1. **`resolveState` CRUD order: `initialize()` → `load()`** vs keeping `load()` →
   `initialize()`. With a configured `filter`, the old path re-loaded the record twice
   (`initialize()`'s internal `this.refresh()` used to dispatch to the model-level loader); the
   new order settles the filter query first and loads the record exactly once for both filtered
   and unfiltered pages.
2. **`title` from `model()` to `input` + transform** vs keeping a model input. Nobody called
   `title.set` anywhere in src/, so no consumer impact; the transform is the L-076-safe shape.
3. **Dual-source selection is operation-keyed even with `ignoreOperation`** — with both sources
   set, a truthy `operation` selects the model branch regardless of the override policy (the
   check reads the operation, not the policy). Alternative: consult `ignoreOperation` and fall
   back to the component. Kept simple; flagged for debate.

## Difficulties / notes

- `toFieldDefinition(model, globalProps)` (ui-decorators base) merges globalProps into the ROOT
  definition props only — that is why dual-source props travel as merged globals, and why the
  props-merge test needed a declared input on the fixture (unmapped props are filtered out by
  the engine and never reach the instance).
- `model.page.ts` keeps its own local `loading`/`isList` signals (it extends
  `DcfModelDirective`, not `DcfPageDirective`); migrating `ModelPage` onto `DcfPageDirective`
  is the separate follow-up already listed in the analysis (§6.5).
- `workdocs/ai/analisys/directive-chain-and-engine-analysis-2026-09-28.md` shows as modified in
  git without this task touching it (parallel session) — left alone.
- Not verified live in the browser this round (out of scope for part 1: specs + gates only).
  The live CRUD script (create/update/delete with toast, redirect, hydration, list refresh —
  L-079 bar) is the recommended next check before committing.
