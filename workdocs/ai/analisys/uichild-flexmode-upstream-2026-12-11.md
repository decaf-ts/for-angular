# `@uichild` `flexMode` → `ngx-decaf-crud-form`: upstream vs local

Analysis only. No source file was changed in either repository.

## Scope and evidence base

- LOCAL: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_newForAngular`, HEAD `a9292c03`.
- UPSTREAM: `/home/demerson/development/_outros/for-angular`, branch **`master`** (there is no `main`; `git rev-parse --verify main` exits 128), HEAD `dc0af142`.
  Its working tree is clean for `src/lib` — the only modified files are `package.json` and `src/app/forms/FieldsetForm.ts`, so every `src/lib` read below equals HEAD.
- Installed `@decaf-ts/ui-decorators` is `1.5.0` in both repositories and the two `lib/esm/ui/Rendering.js` builds are byte-identical (md5 `6a09c3ea…`). The definition merge below is therefore the same code in both.
- Open bug under test: `workdocs/ai/artifacts/BUG-11-12-2026-01-uichild-flexmode-never-reaches-crud-form.md`.

## Part 1 — hop-by-hop trace

### H1. Decorator metadata

`@uichild` writes its metadata on the **parent property only**; the linked model class is untouched.

- `node_modules/@decaf-ts/ui-decorators/lib/esm/ui/decorators.js:338-351` — `uichild(clazz, tag, props, …)` stores `{ tag, props: { ...props, name: clazz } }` under the parent key. Nothing is written onto the child class.
- Consequence: the child's own `@uimodel` / `@uilayout` props remain exactly what the child class declares.

### H2. `toFieldDefinition` (same package in both repos)

- `Rendering.js:282` — `classDecorator = Object.assign({}, ...classDecorators, inheritProps)`, where `inheritProps` is the `@uichild` metadata: the `@uichild` **replaces** the child's class `tag` and `props`.
- `Rendering.js:396-412` — `@uichild` children are built with `childrenGlobalProps = { …, model: Clazz, inheritProps: dec.props, childOf }`; the emitted child definition gets `props = { ...childDefinition.props, ...(inheritProps.props || {}) }`.
- `Rendering.js:531-548` — the emitted definition is `{ tag, props: globalProps, children }`.

Result for `@uichild('x', 'ngx-decaf-crud-form', ChildModel, { flexMode: true })`: the **definition** child props contain `flexMode: true`, together with `name: 'ChildModel'`, `model: <ChildModel instance>`, `childOf` and `handlers`.

### H3. Definition props → component inputs (upstream)

- `src/lib/engine/NgxRenderingEngine.ts:234` — `const inputs = { ...fieldDef.props }`.
- `src/lib/engine/NgxRenderingEngine.ts:633-655` (`setInputs`) — only keys found in `metadata.inputs` are applied; any other key is silently ignored (`if (prop) …`).
- `src/lib/components/component-renderer/component-renderer.component.ts:166-187` — the wrapper `{ props: child.props }` is unwrapped into a flat bag and keys without a matching input are **deleted** before creation.
- `src/lib/components/layout/layout.component.html:82-96` — non-crud-form children are rendered exactly that way: `[globals]="{ props: child.props }"`.
- `src/lib/components/component-renderer/component-renderer.component.spec.ts:106-115` — pins that the literal `props` wrapper key is **not** leaked onto the instance; `props` is only a real `@Input` on `NgxComponentDirective` components, not a channel for the definition bag.

### H4. How upstream crud-form receives props

- `src/lib/engine/NgxComponentDirective.ts:434-435` — `@Input() override props: Record<string, unknown> = {}`.
- `src/lib/engine/NgxComponentDirective.ts:702-707` — the `model` input triggers `getModel(currentValue)`.
- `src/lib/engine/NgxComponentDirective.ts:872-890` (`setModelDefinitions`) — `this.props = Object.assign(engine.getDecorators(model, {}).props, { children }, this.props, { handlers })`, i.e. the **model's own class decoration**, with the `props` input as an override.
- No code path feeds the definition bag into the `props` input: no `setInput('props'` exists in `src/lib` (only `modal.component.ts:475`, which edits its own `globals`), and `NgxRenderingEngine.ts:234` spreads the bag flat.

### H5. Upstream crud-form template

- `src/lib/components/crud-form/crud-form.component.html:27` and `:94` — `[flexMode]="props.flexMode || false"` on `ngx-decaf-layout`.
- The same model-decoration source is used by `fieldset.component.html:60` and `stepped-form.component.html:78,159`.

### H6. The path a `@uichild`-tagged crud-form actually takes upstream

- `src/lib/components/layout/layout.component.html:61-75` — when `child.tag === 'ngx-decaf-crud-form'`, the layout does **not** render the child definition; it renders a fresh `<ngx-decaf-model-renderer [model]="child.props.name" [pk]="pk">`.
  `child.props.name` is the linked model name from the `@uichild` metadata (H1). Every other `@uichild` prop — `flexMode` included — is discarded at this branch, and the nested renderer rebuilds the definition from the child model's own decoration.
- `flexMode` is not an input anywhere on the crud-form chain: grep over upstream `src` finds `flexMode` only in `layout.component.ts:94-95` (`@Input() flexMode`) and the four templates above. All other base inputs are listed at `NgxComponentDirective.ts:105-448` (no `flexMode`).

**UPSTREAM VERDICT: DOES NOT REACH.**
A `flexMode` declared on a `@uichild` whose tag is `ngx-decaf-crud-form` never reaches the upstream crud-form, so it never reaches the layout the crud-form renders. Two independent reasons: (a) for a crud-form-tagged child the layout re-renders the child model by name and drops the declared props; (b) even on the generic component-renderer path, `flexMode` has no matching input and is filtered out (H3), while `props` is only filled from the model decoration (H4).

### LOCAL trace

- `src/lib/components/crud-form/crud-form.component.ts:68` — `DcfCrudFormComponent extends DcfFormDirective` (→ `DcfParentComponentDirective` → `DcfBaseDirective`).
- Declared inputs on that chain: `base.directive.ts:216` (`props`), `:308` (`borders`); `parent-component.directive.ts:54,59,74,79` (`cols`, `rows`, `breakpoint`, `match`); `form.directive.ts:45-110`; `crud-form.component.ts:97,113,129,144,149` (`gap`, `showCancelButton`, `helperText`, `session`, `isModalChild`). **No `flexMode` input anywhere.**
- `src/lib/components/crud-form/crud-form.component.html:41` and `:108` — `[flexMode]="modelProps()['flexMode'] || false"` on `ngx-decaf-layout`; `gap` by contrast is `gap() ?? modelProps()['gap']` (`crud-form.component.ts:101-103`).
- `src/lib/directives/base/base.directive.ts:318-322` — `modelProps = Object.assign({}, engine.getDecorators(model, {}).props, this.props())`.
- `src/lib/engine/NgxRenderingEngine.ts:1140-1142` → `toFieldDefinition` (inherited ui-decorators implementation, `:1157-1173` adds only the `@hideOn` stamp) — `getDecorators` reads the **model's own class decoration**; `@uichild` props are not part of it (H1).
- Local layout has no crud-form special case: `src/lib/components/layout/layout.component.html:43-70` materializes every child through `[definition]`.
- `src/lib/components/renderer/renderer.component.ts:141-161` → `NgxRenderingEngine.renderNode` (`:739-781`) → `materializeDefinition` (`:878-991`).
- `NgxRenderingEngine.ts:884` — `inputs = { ...fieldDef.props }`; so the `@uichild` `flexMode: true` **does** enter the input bag for the child node.
- `NgxRenderingEngine.ts:923-927` — the node's explicit `model` (the child `ChildModel` instance placed in the definition props by ui-decorators, H2) is kept over the session model.
- `NgxRenderingEngine.ts:974` → `hydrate` (`:1348-1394`): `flexMode` is not in `metadata.inputs` (`:1369`), `applyToInstance` (`:1437-1455`) returns `false` because `!(key in instance)`, so it lands in `unmapped` and is only debug-logged (`:1391-1394`).
- `NgxRenderingEngine.ts:1365-1368` and `:1383-1389` — the `props` input is only populated from a `props` key inside the definition; the definition has none, so `this.props()` stays `{}`.
- Therefore `modelProps()` = the child model's class decoration only; the template sees `flexMode` as `undefined` and forces `false`.

**LOCAL VERDICT: DOES NOT REACH — the bug claim is CONFIRMED.**
Exact shape: the value arrives at the engine, is dropped at hydration because `crud-form` declares no `flexMode` input, and the component's fallback (`modelProps`, model decoration only) has no access to `@uichild` props.

Relevant nuance (same code, proven): a `@uichild` prop **does** reach a child component whenever that component declares a matching input — `src/lib/engine/contract/child-model-contract.spec.ts:244-249` pins this for `borders`. `gap`, `rows`, `cols`, `borders`, `breakpoint` and `match` declared on a `@uichild` reach the local crud-form today for that reason; `flexMode` does not, because it has no input.

## Part 2 — differences

Not produced: it is conditional on an UPSTREAM verdict of REACHES, and upstream does **not** reach (H6). The net behaviour is the same in both repositories; only the mechanism differs (upstream additionally drops every `@uichild` prop for a crud-form-tagged child via the layout branch at `layout.component.html:61-75`, whereas local forwards the bag and loses only the keys crud-form has no input for). Per the repository convention, "not done here" is therefore not a port regression by itself.

Optional note (not Part 2, nothing applied): if the owner wants the value to reach, the smallest local change is a `flexMode` input on `DcfCrudFormComponent` (next to `gap` at `crud-form.component.ts:97`) bound in both template branches as `flexMode() ?? modelProps()['flexMode'] || false`, which then lets the existing engine hydration deliver the `@uichild` value like it already does for `gap`.

## HYPOTHESIS / not proven

- A consumer could bind `[props]` or `[flexMode]` directly on `ngx-decaf-crud-form` upstream (`props` is a real `@Input`), which would reach the template; that is outside the `@uichild` pipeline traced here and was not found in either repository's sources.
- Whether the upstream layout branch (`layout.component.html:61-75`) is intentional or an unrelated leftover was not determined; only its behaviour was traced.

STATUS: DONE
