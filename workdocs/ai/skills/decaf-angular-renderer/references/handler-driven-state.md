# Handler-driven component state (model routes)

A model route has no page template, so nothing binds `[loading]`, `[filter]` or `[content]` to signals the
way a hand-written page does. State that a page used to own lives in a **handler class with static
members** wired through `@uionrender` / `@uionclick`. Reference implementation:
[`KanbanHandler.ts`](file:///home/demerson/development/saaskit/angular/src/app/handlers/KanbanHandler.ts)
with its model [`KanbanPageModel.ts`](file:///home/demerson/development/saaskit/angular/src/app/models/KanbanPageModel.ts)
and spec `KanbanHandler.spec.ts` (kanban toolbar: search, state radio, status badge, reset).
`ew-frontend` uses the same shape (`EwBaseHandler.instance`, `LeafletResolverHandler.listComponent`).

## The recipe

1. Declare `@uionrender(() => Handler)` on every property whose component the handler must capture, and
   `@uionclick(() => Handler)` on buttons. Each property takes ONE `@uion*` decorator (stacking overwrites `events`).
2. The handler class extends `NgxEventHandler`. Its `render(component)` stores the instance in a `static`,
   subscribes ONCE to the outputs it needs (`component.searchEvent.subscribe(...)`, guard with a `WeakSet`), and
   writes the shared state. `handleClick(component, event, prop)` receives the property name as `prop`.
3. Apply state by calling `.set()` on the captured component's `model()` signals.

## Rules that cost rework

- **The engine calls handler members unbound** (`resolveHandler`/`resolveEvent` return the member; callers bind it
  to the rendered COMPONENT). `this` inside `render`/`handleClick` is the component, never the handler: reach
  shared state through the class name (`KanbanHandler.board`).
- **Never name a static `apply`, `call` or `bind`**: `Function.prototype.apply` collides (TS4114 "needs override").
  The kanban handler uses `sync`.
- **A render hook only fires for components that carry `handlers`/`events` registries.**
  `bindRegistries` writes the resolved callbacks into `target.handlers`/`target.events` and `runRenderHooks` reads
  them back; a component without those members (board, badge are not `DcfBaseDirective`) silently never runs its
  hook. Give such a component `readonly handlers = model<Record<string, UIFunctionLike>>({})` and the same for
  `events`.
- **A handler can only write what is writable.** `input()` signals are read-only from outside (the engine writes
  them once through `ComponentRef.setInput` in `hydrate`); a handler holds the instance, not the `ComponentRef`.
  A property a handler must drive (`items`, `filter`, `readOnly`, `loading`, `error`, `content`) is a `model()`.
  Template bindings keep working on a `model()`; with an alias use `model(false, { alias: 'readonly' })`.
- **`propsMapperFn` is not a subscription.** `DcfBaseDirective.parseProps` evaluates it once at initialization,
  skips `input()` signals (no `.set`) and keys on the instance property name, not the input alias. It cannot keep a
  property in sync with a handler.
- **Component outputs do not reach handlers by name.** The session sink (`renderable-component.directive.ts`
  `subscribeEvents`) forwards `{ component, name, ...event }` into `handleEvent`; only submit, or an event carrying
  `handler` and `role`, finds a handler. Every other event is re-emitted on `listenEvent`. The spread also turns a
  string payload (`searchEvent`) into `{0:'a',1:'b'}`. Subscribe to the output in the render hook instead; the
  value arrives raw.
- **Identify captured components by shape**, not by name: `render` also receives the component name, but the
  property name is not guaranteed to equal it. The kanban handler tells board, searchbar, radio and badge apart by
  `taskMoved`, `searchEvent`, `handleSelectOption` and a writable `content`.
- **Reactive filtering without `setInput`**: a predicate passed as an input and read inside the component's
  `computed` stays reactive if it reads a signal, so a handler can also expose state as a signal read by the
  predicate. The kanban handler instead calls `board.filter.set(...)` because `filter` is a `model()`.
- Reset every static on the first render of the owning component: statics survive route re-entry, the new
  component instances start empty.

## Proof

- Spec the handler with fake components (plain objects with `signal`/`Subject`), calling members with
  `handler.render.call(component, component)` to mirror the engine binding. Cover each output, the reset click, the
  single-subscription guard and the badge/board state per option.
- Then probe the real route: type in the search, pick each radio option, press reset (the unit spec cannot prove
  the engine fires the hooks).
