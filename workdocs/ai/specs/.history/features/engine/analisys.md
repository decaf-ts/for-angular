# Analysis — renderer contract, page state and declarative routes (2026-09-28)

Consolidated result of the 2026-09-28 planning session. Detailed working notes (ground truth,
regression audits, rejected alternatives with reasons) live in
`workdocs/ai/analisys/renderer-contract-part2-analysis-2026-09-28.md`; the broader directive-chain
analysis in `workdocs/ai/analisys/directive-chain-and-engine-analysis-2026-09-28.md`. This file is the
behavior contract the specs/prompts build from.

Non-regression bar for everything below: every current `<ngx-decaf-renderer>` usage and every
behavior the ui-decorators contract / upstream `for-angular` expresses through `globals` keeps
working.

---

## 1. Work split

| Part | Scope | Status |
| ---- | ----- | ------ |
| Part 1 | Page-state cleanup + single renderer (D1) | Done, uncommitted. Report: `report-part1-page-state-cleanup-single-renderer.md`. Live CRUD validated (§5). |
| Part 2 | Renderer: D2 + D3; `provideDecafDbAdapter` → `EnvironmentProviders` | Planned (own prompt) |
| Routes | `@UiRoute` + `provideDecafRoutes` (`.specs/features/uiroutes/`), then `DcfPageComponent`, page reading route data, menu `showMenu`, app migration | Separate spec; first prompt = decorator + provider only |

---

## 2. Renderer contract decisions

| # | Decision |
| - | -------- |
| D1 | `component` + `model` together: **no operation → `component`; CRUD operation → the model** (`renderers[op]`, else `@uimodel`). Lone `component` always renders; lone `model` behaves as today. The model wins over the tag when there is an operation. |
| D2 | Operation source: `[operation]` input, else `globals.operation`. Explicit input wins. Upstream parity (upstream `ModelRendererComponent` reads `globals.operation`; has no `operation` input). |
| D3 | One property precedence for every branch: **decorator props < globals < props**. Renderer normalizes `context = { ...globals, ...props }` once; component sources receive it as root props, model sources as `toFieldDefinition` globals. A lone `model` stops dropping `props`. |
| D4 | `ignoreOperation` never affects the component-vs-model choice; it only skips `renderers[op]` inside the model branch. |

Expected behavior:

| Inputs | No operation | CRUD operation |
| ------ | ------------ | -------------- |
| `component` only | tag | tag |
| `model` only | `@uimodel` (unchanged) | `renderers[op]`, else `@uimodel` |
| `component` + `model` | tag | model (`renderers[op]`, else `@uimodel`) |

- To force a tag for every operation: omit `model`, pass context through `globals`.
- To swap the CRUD root per operation: `renderers[op]` (keeps the model-generated children).
- `globals` only override decorator props **at the root** (`toFieldDefinition`:
  `Object.assign({}, <@uimodel/@uilayout props>, globals, { handlers })`). Fields (`@uielement`)
  are never overridden; only `locale`/`theme`/`context` descend to children, child props win.
- `handlers` from `@uihandlers` are applied last: `globals.handlers` never reaches the form root.
- Model decorators (`@model`, `@uimodel`, `@uilistmodel`, `@uielement`, `@uilayout`, `@hideOn`, ...)
  remain the source of truth for rendering.

Target Category template after part 2:

```html
<ngx-decaf-renderer component="ngx-decaf-list" [model]="model()" [globals]="globals()" (listenEvent)="handleEvent($event)" />
```

Known gaps (tracked, out of scope): upstream `globals.props` / `globals.item` unwrapping on
component sources is not implemented locally; update view re-renders once when `load(pk)`
replaces `model()`.

---

## 3. Part 2 scope

1. Renderer `renderTree`: D2 fallback + D3 single merge (~3 lines); drop `[operation]` from
   `category.page.html`.
2. Renderer spec: operation only in globals → model; globals without operation → tag; explicit
   `[operation]` beats `globals.operation`; lone `model` receives `props`.
3. `provideDecafDbAdapter` returns `EnvironmentProviders` (`makeEnvironmentProviders`), aligned with
   the other `provideDecaf*`; drop the `...` spread in `app.config.ts`; fix Storybook config/spec
   callers; keep call-time instantiation and "already registered" reuse. Upstream divergence noted.
4. Gates: full `ng test app`, lint, tsc, live CRUD (L-079).

---

## 4. Page state after part 1 (reference)

`currentOperation` computed (single source), `isList` computed, `globals` computed (list props or
form globals — never an input, L-076), `title` input with `v ?? ''` transform, `refreshing` only
loading flag, `modelInstance` removed (record lives in `model` + `_data`), `refresh(uid)` renamed
`load(pk)`, `resolveState` runs `initialize()` then `load()`. Known inconsistency: with a `filter`,
`initialize()` writes an array into `_data`, then `load()` writes a record into the same signal
(address with the `_data` → `data` rename).

---

## 5. Part 1 live validation

List, create (toast + redirect + row), update (hydrated, survives hard reload, toast + redirect +
refreshed list), read, delete (trash → `/Categories/delete/:id` confirmation → Delete: toast,
redirect, row gone), back/forward — all PASS. Screenshots `part1-*.png` at repo root.

Findings outside scope:

- `<ion-refresher> must be used inside ion-content.` on every list render (`category.page.html`
  has no `ion-content`).
- Titles show raw i18n keys (`Category.title`).
- `src/app/app.config.ts` modified by an unknown source (`provideDecafPageTransition()`) — confirm
  before committing.

---

## 6. Declarative routes (separate spec)

Moved to `.specs/features/uiroutes/analysis-uiroutes-2026-09-28.md` (own folder so the routes work
does not mix with the engine/renderer work).
