# Recipe — the consumer base page

One class adapts the library page directive to the consumer's conventions. Fixing it well
unblocks every page that extends it (~15+ files in a typical consumer). Keep the constructor
signature so downstream pages keep calling `super(localeRoot, disabledOperations, role)`.

## The pattern

```ts
const ALL_OPERATIONS: CrudOperations[] = [
  OperationKeys.CREATE,
  OperationKeys.READ,
  OperationKeys.UPDATE,
  OperationKeys.DELETE,
];

@Directive({ standalone: true })
export class ConsumerBasePage<M extends Model = Model>
  extends DcfPageDirective<M>
  implements OnChanges, OnDestroy
{
  hasMenu = signal<boolean>(false); // legacy base member — re-declared
  routeService = inject(NgxRouterService);

  override allowedOperations: CrudOperations[] = [...ALL_OPERATIONS]; // now mutable

  constructor(
    @Inject(CPTKN) protected localeRoot: string = '',
    protected disabledOperations: OperationKeys[] = [OperationKeys.DELETE],
    public accessControlRole: IAccessControlRole = defaultRole
  ) {
    super(); // zero args in the new chain
  }

  override async initialize(): Promise<void> {
    this.locale.set(this.localeRoot); // pageTitle getter resolves keys from this
    const allowed = await this.authService.isAllowed(this.accessControlRole);
    const disabled = allowed
      ? this.disabledOperations
      : [OperationKeys.CREATE, OperationKeys.UPDATE, OperationKeys.DELETE];
    this.allowedOperations = ALL_OPERATIONS.filter((op) => !disabled.includes(op));
    await super.initialize();
    this.changeDetectorRef.detectChanges();
  }

  async ngOnChanges(changes: SimpleChanges): Promise<void> {
    // plain — base has none
    if (changes[ModelKeys.MODEL]?.currentValue) await this.initialize();
  }

  override async ngOnDestroy(): Promise<void> {
    // base unobserves the repository
    await super.ngOnDestroy();
  }

  private _replayed = false;

  /** Replays the state the URL describes. The page directive is passive — its
   *  route-param subscription is inactive and its `ionViewWillEnter` is commented out —
   *  so the consumer triggers `resolveState`. Runs on bootstrap AND on Ionic re-entry. */
  async replayUrlState(): Promise<void> {
    const parts = this.router.url.split('?')[0].split('#')[0].split('/').filter(Boolean);
    const base = (this.route() || '').split('/').filter(Boolean);
    let start = base.length ? -1 : 0;
    if (base.length) {
      for (let i = parts.length - base.length; i >= 0; i--) {
        if (base.every((seg, j) => parts[i + j] === seg)) { start = i + base.length; break; }
      }
    }
    const rel = start >= 0 ? parts.slice(start) : parts;
    await this.resolveState(rel[0] ?? '', rel[1]);
  }

  override async initialize(): Promise<void> {
    /* ... access-control + locale setup ... */
    await super.initialize();
    this.changeDetectorRef.detectChanges();
    if (!this._replayed) {
      this._replayed = true;
      await this.replayUrlState(); // first load: url subscriptions do not emit yet
    }
  }

  async ionViewWillEnter(): Promise<void> {
    await this.replayUrlState(); // Ionic re-entry (back button, stacked pages)
  }
}
```

## Why each piece

- **`locale.set()` replaces `this.title = ...`**: `title` is a readonly input; the `pageTitle`
  getter already resolves `${locale()}.${operation()}` / `${locale()}.title`. Deleting the title
  assignments is the fix, not a workaround.
- **`allowedOperations` replaces `enableCrudOperations`**: override it with a mutable array and
  reassign it during `initialize()`. The page exposes `list`, `crud` and `view` computeds with per-view
  `globals`; `allowedOperations` feeds `list.globals.operations` and `crud.globals.operations`.
- **`ngOnDestroy`**: the legacy consumer version threw `Method not implemented` — the base now
  owns observer teardown; a consumer override only resets local mirrors and calls super.
- **`ionViewWillEnter` READ fallback**: the legacy hack built a wrapper model from `_data`
  manually; `refresh()` is the supported path (reads by `modelId`, sets `model` and `_data`).
- **Access-control gating**: preserve the legacy semantics exactly — when the role check fails
  the enabled set was `all - [CREATE, UPDATE, DELETE]` (READ stayed enabled), not "everything
  disabled".

## Pages that extend the chain DIRECTLY (no consumer base)

Every legacy ctor arg disappears; the page sets `locale` in `ngOnInit`:

```ts
export class SomePage extends DcfPageDirective<Model> implements OnInit {
  hasMenu = signal<boolean>(false); // if the template toggles the menu

  constructor() {
    super();
  }

  async ngOnInit(): Promise<void> {
    this.locale.set('some.page');
    /* ... page init ... */
    await super.initialize();
  }
}
```

Error signatures that identify this situation:

- `TS2554: Expected 0 arguments, but got 1` on `super(...)` → drop args, set locale.
- `locale`, `route`, `title` and `translate()` are inherited from `DcfBaseDirective` by the
  model/page chain. `pageTitle` is page-specific. If inherited members appear missing, check
  the actual imported class/version and the extends clause before declaring replacements.
- `TS2339: Property 'log' does not exist` / spurious `TS4112` overrides → the extends clause is
  missing its type argument (`DcfPageDirective<Model>`); `log` comes back once the base resolves.
- `TS2339: Property 'hasMenu'` on a direct-extend page → declare the signal locally.

## Login-style pages

- `initialized` is now a writable `ModelSignal` on the chain — `initialized.set(true)`.
- Templates that branched on the legacy base's never-set `initialized` field flip semantics when
  the chain provides a live one: gate on the page's own state (`authenticated`) instead of
  `initialized`, or the page gets stuck in its loading branch forever.
- `DcfSvgDirective` replaced `NgxSvgDirective` and declares no `src`/`alt` host bindings — the
  image passes through the directive input itself (`[ngx-decaf-svg]="image"`); delete dead
  `[src]`/`alt` attributes on the host div.
- `strictTemplates` will also surface pipes used without being imported (`NG8004
translate`) — add `TranslatePipe` to the component `imports`.

## List views — the `model()` trap and the stable list model

`resolveState('')` clears `model()` on list views BY DESIGN (a stale record re-renders the list
as a form). Consequences:

- never gate list content with `@if(model())` — it never renders;
- bind the table/list to a stable page-owned instance: `readonly listModel = new Product()` (or a
  signal filled by the page's `getModel`), and `[modelName]="'TheWrapper'"` for layout wrappers;
- per-page loads: `activatedRoute.url` subscriptions do NOT emit on first load — extract
  `loadRows()` and call it in `ngOnInit` after `super.initialize()` (keep the subscription for
  re-entries);
- tables derive columns from the model's `@uitablecol` metadata automatically
  (`deriveColumnsFromModel`, TICKET-05-10-2026-02, now fed by `NgxRenderingEngine.toItemDefinition`
  per TICKET-14-10-2026-01) — a consumer `[mapper]` is only needed for non-model column sets. A list
  row can format a value with `@uilistprop('info', { valueParserFn })`, same `(component, propName,
  value, record)` signature as a table cell.

## Handlers — a `submit` handler owns persistence

The engine resolves the handler class to its method named like the key (else `handle`), and the model directive
calls it as `(event, data, instance, role)` with `this` bound to that directive. The handler prepares (loading, model
bootstrap, payload flattening) and persists through `this.submit(event)`; when no handler exists the model directive
persists by itself. Mind the local parameter order `submit(event, repository?, redirect = false)`, which differs
from upstream's `(event, redirect, repo, pk)`: see `references/api-map.md` section 7 for the port rules. A handler
that only prepares and expects the event to bubble no longer persists: call `this.submit(event)` in it.
