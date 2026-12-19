# Handler-driven component state (model routes)

> Where the handler fits in a page model (model file, route, i18n, order of work): [`page-types.md` → Type A](../../decaf-angular-pages/references/page-types.md).

Model route has no page template, so nothing binds `[loading]`, `[filter]` or `[content]` to signals as hand-written page does. State page used to own lives in a **handler class with static members** wired through `@uionrender` / `@uionclick`. Reference implementation: `KanbanHandler.ts` with model `KanbanPageModel.ts` and spec `KanbanHandler.spec.ts` (kanban toolbar: search, state radio, status badge, reset). `ew-frontend` uses same shape (`EwBaseHandler.instance`, `LeafletResolverHandler.listComponent`).

## The recipe

1. Declare `@uionrender(() => Handler)` on every property whose component handler must capture, and
`@uionclick(() => Handler)` on buttons. Each property takes ONE `@uion*` decorator (stacking overwrites `events`).
2. Handler class extends `NgxEventHandler`. Its `render(component)` stores instance in a `static`, subscribes ONCE
to outputs it needs (`component.searchEvent.subscribe(...)`, guard with a `WeakSet`), writes shared state. `handleClick(component, event, prop)` receives property name as `prop`.
3. Apply state by calling `.set()` on captured component's `model()` signals.

## Rules that cost rework

- **Engine calls handler members unbound** (`resolveHandler`/`resolveEvent` return member; callers bind it to
rendered COMPONENT). `this` inside `render`/`handleClick` is component, never handler: reach shared state through class name (`KanbanHandler.board`).
- **Never name a static `apply`, `call` or `bind`**: `Function.prototype.apply` collides (TS4114 "needs override").
Kanban handler uses `sync`.
- **Render hook only fires for components that carry `handlers`/`events` registries.**
`bindRegistries` writes resolved callbacks into `target.handlers`/`target.events` and `runRenderHooks` reads them back; component without those members (board, badge are not `DcfBaseDirective`) silently never runs its hook. Give such component `readonly handlers = model<Record<string, UIFunctionLike>>({})` and same for `events`.
- **Handler can only write what is writable.** `input()` signals are read-only from outside (engine writes
them once through `ComponentRef.setInput` in `hydrate`); handler holds instance, not `ComponentRef`. Property handler must drive (`items`, `filter`, `readOnly`, `loading`, `error`, `content`) is a `model()`. Template bindings keep working on a `model()`; with alias use `model(false, { alias: 'readonly' })`.
- **Need a field's `ComponentRef` and control together? Use the field's OWN render hook**, not an ancestor's.
At that point the ref is tracked and the control registered: ref `c.session().componentRefs.find(r => r.instance === c)`,
control `c.session()?.formGroup?.get(c.path() || c.name())` (crud-field `formControl()` is unset until `ngOnInit`). An
ancestor hook only has the control (`session.formGroup.get(name)`); hidden nodes never fire a hook. Details and line
proofs: `src/lib/components/crud-field/README.md`, "Reaching a field's ref and control from a handler".
- **`propsMapperFn` is not a subscription.** `DcfBaseDirective.parseProps` evaluates it once at initialization,
skips `input()` signals (no `.set`) and keys on instance property name, not input alias. Cannot keep property in sync with handler.
- **Component outputs do not reach handlers by name.** Session sink (`renderable-component.directive.ts`
`subscribeEvents`) forwards `{ component, name, ...event }` into `handleEvent`; only submit, or event carrying `handler` and `role`, finds a handler. Every other event is re-emitted on `listenEvent`. Spread also turns string payload (`searchEvent`) into `{0:'a',1:'b'}`. Subscribe to output in render hook instead; value arrives raw.
- **Identify captured components by shape**, not by name: `render` also receives component name, but
property name not guaranteed to equal it. Kanban handler tells board, searchbar, radio and badge apart by `taskMoved`, `searchEvent`, `handleSelectOption` and a writable `content`.
- **Reactive filtering without `setInput`**: predicate passed as input and read inside component's
`computed` stays reactive if it reads signal, so handler can also expose state as signal read by predicate. Kanban handler instead calls `board.filter.set(...)` because `filter` is a `model()`.
- Reset every static on first render of owning component: statics survive route re-entry, new
component instances start empty.
- A timer or subscription the handler starts must stop with the component: register the cleanup on the
component's `DestroyRef` (`host.destroyRef.onDestroy(() => clearTimeout(timer))`), or a scheduled redirect fires
after the user left the page.

## Proof

- Spec handler with fake components (plain objects with `signal`/`Subject`), calling members with
`handler.render.call(component, component)` to mirror engine binding. Cover each output, reset click, single-subscription guard and badge/board state per option.
- Then probe real route: type in search, pick each radio option, press reset (unit spec cannot prove
engine fires hooks).
