# Session Change Report — 2026-09-27

> Scope: renderer/engine unification work on `refs#1_newEngine` (uncommitted at report time).
> Parallel-session WIP present in the working tree (builder-dashboard, lang-toggle, tooltip,
> dropdown, select, imenu, loading, header, READMEs, stories) is NOT part of this report.

## Changed files and rationale

| File | Change | Why |
|---|---|---|
| `src/app/pages/alfred/category.page.ts` | List now renders through `DcfRendererComponent` direct source (`component="ngx-decaf-list"`) with a `computed` props bag; CRUD keeps model-source rendering; the base directive's `activeOperation()`/`modelId()` signals drive the form (no duplicated page-local state); list create/delete events routed through one renderer sink handler; `CPTKN` provider registers `DcfListComponent` for the lazy route. | User direction: minimal page, direct-component scenario preferred, pk never hand-managed, no duplicated state — reuse the base signals. |
| `src/app/pages/alfred/category.page.html` | List branch replaced `<ngx-decaf-list>` with `<ngx-decaf-renderer component="ngx-decaf-list" [props]="listProps()">`; form branch binds `currentOperation()`/`formGlobals()`. | Single rendering primitive per branch; navigation/feedback stay page-owned. |
| `src/app/pages/alfred/category.page.spec.ts` (new) | Covers: direct list source + derived list metadata, create navigation via renderer sink event, model-driven CRUD form tree, unknown-operation fallback. | Guards the page contract the user asked to simplify. |
| `src/lib/components/list/list.component.ts` | Derives `@uilistmodel`/`@uilistprop` metadata through a reactive `effect` when the caller omits `item`/`mapper` (explicit values win; functional/`null` mappers untouched); `resolvedEmpty` derives the create link from `route()` for model-backed lists with CREATE (upstream `enableCreationByModelRoute` parity). | Removes per-page list plumbing; empty state gains the create action; upstream parity. |
| `src/lib/components/list/list.component.html` | (net zero) — the actions-row `[hidden]` change was reverted on user request; empty-state create comes from the empty block. | User correction honored. |
| `src/lib/components/list/list.component.spec.ts` | New decorated fixture + tests: metadata derivation, explicit-input precedence, functional-mapper precedence, empty-state create visibility/emission, CREATE-less omission. | Locks the new derivation behavior. |
| `src/lib/engine/NgxRenderingEngine.ts` | `materializeDefinition`: `inputs['model'] = session.model` now only when the session actually holds a model. | Direct component sources were having the caller-supplied `model` prop wiped with `undefined`, silently emptying hydrated lists (root cause of the "invisible list"). |
| `src/lib/components/renderer/renderer.component.spec.ts` + `testing/fixture-components.ts` | Engine-hydration guard specs: direct source keeps caller `model` prop; model source still injects `session.model`. Fixtures gained `model` inputs. | Locks the fixed engine rule at the public renderer level. |
| `src/lib/components/searchbar/searchbar.component.ts` | `window.setTimeout` pins the DOM overload. | Pre-existing `TS2322` (`Timeout` vs `DebounceReturnType`) broke the whole unit-test builder. |
| `src/lib/components/crud-form/crud-form.component.html` | READ/DELETE branch now renders a danger DELETE button wired to `handleDelete()` when the operation is `delete` and a `modelId` exists. | Upstream parity (`enableCreationByModelRoute`-era template): the delete page must offer delete. |
| `src/app/app.component.ts` / `.html` | `MENU_PREVIEW_ITEMS` removed; imenu mounts without `[items]`, so the sidebar builds from route `menu` metadata (`buildMenuFromRoutes`). | User direction: menu must read from routes. Live result: Dashboard Builder, Model Builder, Categories → `/Categories`. |
| `src/app/app.component.spec.ts` | Menu-tree test rewritten to the route-driven contract. | Old assertions matched the removed constant. |
| `src/assets/i18n/{en,pt}.json`, `src/lib/i18n/data/{en,pt}.json` | Added `common.delete`, `component.list.empty.create`, `component.list.operations.{create,read,update,delete}`. | Delete button and list-item actions surfaced untranslated keys. |
| `src/app/app.config.ts` | `DcfToastComponent` passed to `provideDecafDynamicComponents(...)`. | The toast singleton mounts `DcfToastComponent` via `NgxRenderingEngine.createComponent`; its selector must be registered at boot or submits render no toast. |
| `src/lib/directives/page.directive.ts` (new) | **`AppPageDirective` promoted into the library as `DcfPageDirective`** (constructor-arg free: `locale`/`modelKey`/`basePath`/`hasMenu`/`allowedOperations` are overridable properties, per Angular's constructor-DI complaint). It now owns the common page logic previously duplicated in `CategoryPage`: pinned-model resolution + `paramMap` subscription, list/form `resolveState` switching, `listProps`/`formGlobals` computed bags, the renderer event contract (`handleEvent`: create navigation, back, submit → persistence → notification toast → redirect on success) and a public constructor (the logged base chain carries a protected one, which `loadComponent` rejects). | User direction: common page logic belongs to the lib page directive; pages only override what differs. |
| `src/app/directives/app-page.directive.ts` (removed) | Superseded by the promoted lib directive. | Single source of truth. |
| `src/app/models/CategoryModel.ts` | Constructor defaults `createdAt` to `new Date()` when not supplied (mirrors the seeds' explicit-date contract). | Construction validates the mandatory `@timestamp`; a form-driven CREATE must never build without a valid audit date. |
| `src/lib/engine/SessionRamAdapter.ts` | `dateReplacer` degrades invalid `Date` values to `null` instead of throwing. | An invalid date aborted the whole snapshot write with `Invalid time value`, failing otherwise-successful creates. |
| `src/lib/components/toast/toast.component.ts` | `create()` falls back to `getDbAdapterEnvInjector()` when the engine's static injector is unset. | `NgxRenderingEngine._injector` is never assigned, so every toast creation threw `requires an EnvironmentInjector` and the directive's `.catch` silently dropped the toast. |
| `workdocs/ai/skills/decaf-angular-renderer/SKILL.md` + `references/renderer-examples.md` + `skills/index.md` (new) | Project skill for `DcfRendererComponent`/engine usage: source selection, session ownership, CPTKN, page boundaries, gotchas. | User-requested skill built from this session's analysis. |
| `workdocs/ai/analisys/renderer-upstream-parity-analysis-2026-09-27.md` (new) | Upstream-vs-local renderer/engine parity analysis. | Session analysis record. |
| `workdocs/ai/artifacts/BUG-27-09-2026-01-...md` (new) | Documents the original `createdAt - Timestamp is Mandatory` / `pkOnCreate` failure chain with full evidence. | Required bug artifact before the pk-prefill fix unblocked create. |

## Known open items

- Intermittent decaf-ts sequence/date warnings (`Failed to parse date: ... Invalid Date ...`) still
  log during creates; non-fatal — the create completes, persists and navigates.
- `lang-toggle`/`builder-dashboard`/`header` WIP from a parallel session was landing in the same
  tree; its specs fail in full-suite runs and are outside this report's scope.
