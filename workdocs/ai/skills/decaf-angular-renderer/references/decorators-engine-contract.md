# Decorators → engine contract (verified, with proofs)

> How to USE each decorator, with examples by model shape: [`model-decorators.md`](./model-decorators.md). Using these decorators to build a screen (page model, sections, handler): [`page-types.md`](../../decaf-angular-pages/references/page-types.md). Route keys: [`route-declaration-variants.md`](../../decaf-angular-pages/references/route-declaration-variants.md#writing-a-route-in-approutests).

Everything here read in `@decaf-ts/ui-decorators` (`src/ui/Rendering.ts`, `src/ui/decorators.ts`), upstream `for-angular`, `ew-frontend` and local engine, then pinned by learning specs under `src/lib/engine/contract/*.spec.ts` (2026-10-07). Re-run them after touching engine:

```bash
npx ng test for-angular-app --watch=false --include='**/engine/contract/*.spec.ts'
```

Read spec named in right column before arguing with row. Rows marked **DIVERGENCE** differ from upstream and tracked as bugs; do not "fix" spec, fix code with owner.

## 1. What `getDecorators` (ui-decorators `toFieldDefinition`) produces

| Rule | Proof |
| --- | --- |
| Result = `{ tag, item, props, children, rendererId }`. Root `props` = `Object.assign({}, classProps, globals, { handlers })`. | `ui-decorators-contract.spec.ts` |
| `@uimodel`, `@uilayout` and `@uisteppedmodel` write SAME metadata key (`@uilayout`/`@uisteppedmodel` call `uimodel`). Two on one class: one applied LAST (written FIRST) replaces `tag` and `props` wholesale. | `ui-decorators-contract.spec.ts`, `ui-decorators-modes-contract.spec.ts` |
| `@uilayout(tag, colsMode, rows, props)`: `colsMode` boolean → `{ flexMode, cols: 1 }`, number → `{ flexMode: false, cols }`; adds `breakpoint: 'large'` by default. | `ui-decorators-fields-contract.spec.ts`, `layout.decorator.spec.ts` |
| Globals override class props at root; `globals.tag` becomes prop (never tag); `@uihandlers` always beat `globals.handlers`. | `ui-decorators-contract.spec.ts` |
| `globals.operation` filters `@hideOn` (`props.hidden = true` when denied; legacy `CrudOperationKeys[]` otherwise); `globals.namespace(s)` drive `@hideFor`/`@showFor` (`@hideFor` sets `props.hidden = true` on fields; `@showFor` removes denied fields, sets `renderSatisfied: false` on denied classes); children sort by `@uiorder` (unordered first). | `ui-decorators-contract.spec.ts` |
| Any class-level ui decorator enough for `getDecorators` (`@uilistmodel` alone works); with NONE it throws `No ui definitions set for model X`. | `ui-decorators-child-instance-contract.spec.ts` |
| `@uiprop` + `@uielement` on one property throws `Only one type of decoration is allowed`. | `ui-decorators-modes-contract.spec.ts` |
| Validators become props: `required`, `minlength`, `maxlength`, `pattern`, `min`, `max`; `type` from `@email`/`@url`/`@password`/`@date`(+`format`) or design type (`text`, `number`, `checkbox`). | `ui-decorators-fields-contract.spec.ts` |
| String `validationMessage` is the failure message of the field's OWN type validation only: with `subType` it rides that custom validator; WITHOUT `subType` it reaches the validator resolved from the declared type (email/url/password, generic TypeValidator, customTypes). It never leaks into required/min/max/minlength/maxlength/pattern/comparison/date validators, and a non-string message is ignored on the own-type path (`ValidatorFactory.spawn`). | `ValidatorFactory.spec.ts` ("validationMessage" describe), `form-field.directive.spec.ts` |
| `@uilayoutprop(col, row)` has LOWEST precedence: props declared on element/child win (`col: 3` on `@uielement` beats `@uilayoutprop(1, 2)`). FIRST ARG IS COL. | `ui-decorators-fields-contract.spec.ts` |
| `@uipageprop(n)` → `props.page`; `@uionrender(h)` → `props.events.render` (`@uionclick(h)` → `props.events.handleClick`; stacking two `@uion*` on ONE property overwrites whole `events` entry: use separate properties or object form `@uion({ render, handleClick })`); array `@uichild` → `multiple: true, customTypes: ['Array']`. | `ui-decorators-fields-contract.spec.ts` |
| `@uitablecol(n)` → mapper entries `{ sequence }`; `@uiprop(name, stringify)` → `item[<prop>] = { name, stringify }`. QUIRK: after first list-prop field, `mapper`/`icon`/`sequence` leak into later fields. `definition.item.tag` exists only when `@uilistprop`/`@uitablecol` exists. | `ui-decorators-modes-contract.spec.ts` |

## 2. `@uichild`: a model rendered as a child

| Rule | Proof |
| --- | --- |
| Child built by recursive `toFieldDefinition` with `inheritProps = { tag, serialize, props: { ...declared, name, multiple } }`; class metadata merged by SHALLOW `Object.assign({}, ...classDecorators, inheritProps)`. | `ui-decorators-contract.spec.ts` |
| So child's class `tag` and `props` (including own `@uilayout` `flexMode/cols/rows/breakpoint`) are REPLACED by `@uichild` ones. Class metadata `item` (`@uilistmodel`) and linked-model `@uihandlers` survive; declared `@uichild` `handlers` replace whole handlers object (shallow props merge, not per key). | `ui-decorators-contract.spec.ts` |
| Rendered as PRIMARY (page renders model), every class decoration of model applies. | `ui-decorators-contract.spec.ts` |
| `@uichild` props also beat incoming globals (`operation` declared on child stays). | `child-model-contract.spec.ts` |
| A `@uichild` prop reaches a child component only when that component declares a matching input; `flexMode` is an input on `DcfFormDirective` (crud-form, crud-wizard, fieldset, section) resolved as input → model's `flexMode` prop → `false`, so a `@uichild` `flexMode` overrides the linked model's `@uilayout`. | `child-model-contract.spec.ts` (grid child + `flexMode: true`, flex child + `flexMode: false`), `crud-form.component.spec.ts`, `section.component.spec.ts` |
| Empty child property → `props.model` is fresh child instance; property already holding object → `props.model` is `undefined` and definition built from that object. Nested children have dotted `childOf`/`path`. `@uichild` over non-model throws `must be a model`. | `ui-decorators-child-instance-contract.spec.ts` |
| Child models consumed through `@uichild` need class ui metadata (empty-tag `@uimodel('', {})` is fixture shape). | `ui-decorators-child-instance-contract.spec.ts` |

## 3. Engine statics (the only readers of class decoration)

For list and table rows, `NgxRenderingEngine.toItemDefinition` is only decoration reader and returns unified mapper: legacy string paths or objects carrying optional `property`, `sequence`, and `valueParserFn`. `mapperProperty(entry, key)` resolves source property. List parsers run once per record and slot in list directive's `mapResults`, with signature `(component, propName, value, record)`; table parsers use that signature once per cell.

`modelSupport(model)` is single answer to "what does this model support": `{ form, list }` (`form` = `@uimodel` exists, `list` = `@uilistmodel` exists), `undefined` only when decoration unreadable (unregistered name, lazy loader). `resolveOperation` (form-only -> CREATE), `getDecoratedOperation` (`@uimodel` props.operation), `toItemDefinition` (item tag + mapper, copies). `resolveModelComponent` uses explicit tag when supplied; otherwise selects `@uimodel` for CRUD, fixed `ngx-decaf-list` container for list mode, or declared form tag. Model with `@uilistmodel` and no `@uimodel` resolves CRUD/READ to `NgxRenderingEngine.FORM_FALLBACK_TAG` (`ngx-decaf-crud-form`). Its list gets `effectiveOperations = [READ]` (no create button); route kind comes from `modelSupport`. Proof: `engine-selection-contract.spec.ts`, `model-support-contract.spec.ts`.

## 4. Runtime (renderer, engine, page)

| Rule | Proof |
| --- | --- |
| `ngx-decaf-layout` and `ngx-decaf-crud-form` both work as root tag; crud-form embeds layout and gives same columns. | `root-tag-contract.spec.ts` |
| `session` is declared once on `DcfBaseDirective`; the engine writes the owning session into every node that declares it, so a leaf gets it too. `findElement(name \| instance)` resolves a rendered node's host element from `session.componentRefs` (a string matches the instance `name()` signal, any other target matches identity) and returns `undefined` without a session or match; synchronous, so a render hook calls it once the tree is populated. `findComponent(name)` resolves the sibling's `ComponentRef` from the same walk by node `name()` (for `setInput` as well as instance access); `visibility` is a writable `model()` (engine still writes it at build time through `setInput`). | `base-directive-findelement-contract.spec.ts`, `base.directive.spec.ts`, `node-change-dispatch-contract.spec.ts` |
| Operation and visibility shape fields: `renderSatisfied === false` or `props.hidden === true` without `includeHidden` skips component/control creation, layout columns, validation, submit, and hooks; with `includeHidden: true`, `props.hidden === true` creates component visually hidden (`hidden`/`dcf-hidden` on host and layout column), inherits `hidden`/`includeHidden` through subtrees, preserves `0`/`false` initial values in `NgxFormService`, and still skips `render` hooks (deliberate divergence from upstream; other event wiring remains). Legacy `@hideOn(CREATE)` array keeps read-only text on non-`CREATE` operations; READ/DELETE make fields read-only; every field gets operation. Child nodes inherit linked-model class handlers; declared `@uichild` `handlers` replace whole handlers object (shallow props merge, not per key); parent handlers do not propagate. Model-route list roots receive model `@uihandlers`; explicit list tags use direct-component path and do not apply model handlers. Route handlers replace matching keys on model-driven roots. | `operation-visibility-contract.spec.ts`, `list-model-handlers-contract.spec.ts`, `visibility.spec.ts` |
| `@uihandlers({ render: Class })` runs on model-route list roots and CRUD roots; linked-model child handlers inherited, while parent handlers do not propagate. | `render-hook-contract.spec.ts`, `list-model-handlers-contract.spec.ts` |
| `@uionrender(() => Class)` and `async () => Class` both resolve class (`resolveEvent`: class -> its member named like key; any other result keeps ORIGINAL function, so inline arrow receives hook args; parse-time call without args also happens, like upstream). DIVERGENCE vs upstream only for async class form (owner decision 2026-10-07). BUG-07-10-2026-02 fixed. | `render-hook-contract.spec.ts`, `DecafComponent.spec.ts` |
| Handlers and events resolved by ENGINE (`NgxRenderingEngine.bindRegistries`), not by component: props bag + node inputs + instance registry merged, handler class becomes member named like key or `handle` (unbound, render hook and consumers bind it to COMPONENT), callbacks written back into instance `handlers`/`events` registries, and `render` hooks run (handlers then events, not awaited by `initialize`). Handlers only enter through `@uihandlers`/`@uion*`; nobody binds `[handlers]` in template. Browser Back/popstate reruns remain as they are. Library does not rerun render hooks when cached Ionic page re-entered through menu; closed as wontfix on 2026-10-13 (TICKET-07-10-2026-02). Cached page keeps its state, while upstream only refreshes model in `ionViewWillEnter`. | `render-hook-contract.spec.ts`, `DecafComponent.spec.ts` |
| `@uionclick` (event key `handleClick`): engine replaces instance `handleClick` with handler, called bound to component as `(component, event, prop, uid, model)` (`uid` is `''` for engine nodes, `model` is session model). Handler owns click: calls `component.clickEvent.emit()` itself if it wants default. NEW vs upstream (owner decision 2026-10-07); table keeps own cell dispatch. | `NgxRenderingEngine.bindRegistries` (no contract spec yet) |
| Node change dispatch (`NgxRenderingEngine.bindEvents`): an emitted output key with a resolved callback in the node's own `events`/`handlers` registries runs bound to the node as `(node, event, name)` and consumes the emission. Candidate keys: the raw output key first; only the `'changeEvent'` output also falls back to `ComponentEventNames.Change` (`'ChangeEvent'`) — focus/blur and other outputs never match the change key through that fallback. Submit keys (`ComponentEventNames.Submit`, raw `'submitEvent'`) are never node-dispatched (submit stays root-owned). Without a matching callback the emission bubbles to the session sink unchanged. A handler on the controlling field writes the sibling's `visibility` model and disables/enables its `FormControl`; `findComponent(name)` returns the sibling's `ComponentRef`. | `node-change-dispatch-contract.spec.ts` |
| Child keeps own `model` and explicit `operation`; missing values inherit from root session. Readonly propagation does not replace declared child operation. | `child-model-contract.spec.ts`, BUG-07-10-2026-03 |
| Default page selects active route view and forwards its tag, model and globals to independent renderer. View props override page defaults; CRUD view model selects renderer repository. | `views-route-contract.spec.ts`, `route-data-precedence-contract.spec.ts` |
| Route data write order: caller `data` < generated (`model`/`views`) < `page` inputs (default-page routes only). | `route-data-precedence-contract.spec.ts` |
| Route views accept `views: { list, crud }` and top-level `list`/`crud` shorthands. Shorthands win by key; nested props merge. Transformer emits only merged `views` data key. | `route-data-precedence-contract.spec.ts`, `views-route-contract.spec.ts` |

## 5. Spec tips learned while writing these

- Fieldset content opens asynchronously (async `ngOnInit` awaiting translations; `activatePage` then assigns child list once, with no timer, so node inside fieldset runs its `render` hook once): wait on rendered condition with `vi.waitFor(...)` (calling `detectChanges()` as needed) instead of fixed sleeps before asserting anything inside fieldset; child needs `required: true` (or `multiple` false) to open without interaction.
- `By.directive(DcfXComponent)` also matches PAGE element when host still lists `DcfXComponent` in its `providers`
(legacy eager form; provider tokens matched): query dynamic components with `By.css('ngx-decaf-x')` in page/route specs.
- Probe spec that throws `new Error('OUT ' + JSON.stringify(...))` is reliable way to read values (runner
swallows `console.log`); delete it afterwards.
- `registerProductionRendererComponents()` + `provideTestEngine({ withDbAdapter: true })` is minimum to render
decorated model through `ngx-decaf-renderer`.
- ui-decorators fills `props.type` of EVERY `@uielement` from TypeScript type of property when decoration
declares none (`string` -> `'text'`). Component with own `type` input receives it: `DcfButtonComponent` normalizes it through `buttonType` (only `button` or `submit` reach native element; invalid value would act as `submit` inside form). Declare `type` in `@uielement` props when component needs specific one.
- Component created directly in spec with `setInput('handlers', { x: Class })` does not resolve class any more
(engine does it): pass resolved function (`Class.prototype.handle`) or render through engine.
