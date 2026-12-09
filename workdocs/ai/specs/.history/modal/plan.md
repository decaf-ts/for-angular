# Modal (`ngx-decaf-modal`, `ngx-decaf-modal-confirm`)

## Problem

The rendering engine's overlay helpers are incomplete: `NgxRenderingEngine.getModal`
(`src/lib/engine/NgxRenderingEngine.ts:373`) still throws `ModalComponent not ported yet
(TICKET-17-09-2026-01)`, so any Decaf UI flow that opens a modal through the engine — user-request
dialogs (`UserRequestHandler.getInput`), select-option pickers, form-in-modal CRUD — fails at
runtime. Apps built on the library have no modal component at all: the only overlay surfaces
ported so far are toast (`DcfToastComponent`) and spinner (`NgxSpinner`).

The upstream library answers this with `ModalComponent`, `ModalConfirmComponent` and eight
exported presentation helpers. None of them exist here, and every later feature that needs a
dialog (table row actions, fieldset, file-upload) depends on the helpers' exact signatures.

When this ships, an app (or the engine itself) opens a modal with
`getNgxModalComponent({ title })` or `engine.getModal(props)`; a model renders inside the modal
through the existing renderer; and a confirm/alert dialog with a typed confirmation code is one
`presentModalConfirm(...)` call away.

## Flow

This reuses the existing `DcfRendererComponent` (`ngx-decaf-renderer`) for all dynamic content,
the existing `DcfParentComponentDirective`/`DcfBaseDirective` base, the shared
`DefaultModalOptions`/`ActionRoles`/`ListComponentsTypes` constants, `removeFocusTrap` and
`generateRandomValue` from `src/lib/shared/helpers.ts`, the `ngx-decaf-icon` and
`ngx-decaf-button` primitives, and Ionic 9's overlay primitives (`ion-modal`, `ion-header`,
`ion-toolbar`, `ion-content`, `ion-buttons`, `ion-title`, `ion-spinner`) from `@ionic/angular`.

1. A caller (app code, `UserRequestHandler`, or a later feature spec) calls one of the exported
   helpers, or the engine's `getModal` (door 5).
2. The helper calls `NgxRenderingEngine.createComponent` (exists) with the `DcfModalComponent`
   class or its registered selector, then `create(modalProps)` (door 1).
3. `prepare(options)` merges `DefaultModalOptions` (exists, `src/lib/shared/constants.ts`) with
   caller options, flags `globals.isModalChild`, binds `uihandlers` to the model, and attaches
   `dcf-modal-expand` styling; `present()` clears focus (`removeFocusTrap`, exists), sanitizes
   `inlineContent` and sets `isOpen`.
4. The template renders the Ionic overlay (door 6): `ion-header` with expand/close
   `ngx-decaf-button`s, and an `ion-content` body that picks one of four content sources — inline
   content, model (via `ngx-decaf-renderer`, door 4), tag + globals (via `ngx-decaf-renderer`), or
   the loading spinner.
5. Events from the rendered tree bubble through the renderer's `listenEvent` into
   `handleEvent` (inherited override), which routes payload events to `confirm()` and empty ones
   to `cancel()`; both dismiss the `ion-modal` with an `ActionRoles` role (exists).
6. `ion-modal`'s `willDismiss` reaches `handleWillDismiss`, which emits `willDismissEvent`
   (door 1) with the overlay detail; browser popstate cancels the modal (base `popStateSignal`,
   exists).
7. `DcfModalConfirmComponent` (door 2) extends the modal to render a translated confirmation
   message, optional typed confirmation code and confirm/cancel `ngx-decaf-button`s (door 7);
   `presentModalConfirm` / `presentModalAlert` (door 3) are its one-call entry points.

## Impact

| Front | What changes |
| --- | --- |
| domain | new terms: `modal` (engine overlay presenting dynamic content), `modal-confirm` (confirmation/alert dialog with optional typed confirm code) |
| domain | existing term: `getModal` meant "always throws"; now means "creates and presents a `DcfModalComponent` and returns it". Consumers today are only the throwing stub and `UserRequestHandler` (via `RenderingFacade`) |
| public API | added to `src/lib/components/modal/` and the `src/lib/components/index.ts` barrel: `DcfModalComponent`, `DcfModalConfirmComponent`, `getNgxModalComponent`, `getNgxModalCrudComponent`, `presentNgxLightBoxModal`, `presentNgxInlineModal`, `getNgxInlineModal`, `getNgxSelectOptionsModal`, `presentModalConfirm`, `presentModalAlert`. `src/lib/public-apis.ts` already re-exports the barrel |
| engine | `NgxRenderingEngine.getModal` replaces the throwing stub with the upstream implementation adapted to local types; the `TODO(TICKET-17-09-2026-01)` is deleted and `workdocs/ai/artifacts/TICKET-17-09-2026-01.md` moves to `.history/` in the same change |
| tests | no existing spec changes. New specs colocated in `src/lib/components/modal/` |
| demo app | untouched |
| consumers | later specs (`table`, `fieldset`, `file-upload`) read the `Landing` helper signatures as their contract; `UserRequestHandler` (ui-decorators, installed) can now complete its `getInput` flow |
| stored data | nothing to migrate |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over the network. The TypeScript contract apps and later
feature specs consume is recorded as doors in `Landing`.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Modal component | selector `ngx-decaf-modal`, class `DcfModalComponent extends DcfParentComponentDirective`, `@Dynamic()` above `@Component`, standalone, template `modal.component.html` + `styleUrl('modal.component.scss')` (L-007, no host bindings, L-006). Signal inputs: `title`, `tag`, `options?: Partial<ModalOptions>`, `globals?: KeyValue`, `inlineContent?: string \| SafeHtml`, `inlineContentPosition: 'top'\|'bottom' = 'bottom'`, `fullscreen = false`, `expandable = false`, `borders = true`, `lightBox = false`, `headerTransparent = false`, `headerBackground: Color = 'transparent'`, `showHeader = true`, `showCloseButton = true`. Models: `isOpen = model(false)`, `handlers = model<Record<string, UIFunctionLike>>({})`, `name = input('ModalComponent')` (locale anchor → `component.modal.*` keys). Output: `willDismissEvent = output<OverlayEventDetail>()`. Internal: `modal = viewChild<IonModal>('component')`, `expanded = false`, `iconColor: Color = 'dark'`, `domSanitizer = inject(DomSanitizer)`. Methods (public, upstream parity): `prepare(options?: KeyValue): Promise<void>`, `parseInlineContent(): void`, `create(props?: KeyValue): Promise<DcfModalComponent>`, `present(): Promise<void>`, `handleEvent(event: CustomEvent & IBaseCustomEvent): Promise<void>`, `handleWillDismiss(event: CustomEvent<OverlayEventDetail>): Promise<OverlayEventDetail>`, `handleExpandToggle(): void`, `cancel(): Promise<void>`, `confirm(event?: IBaseCustomEvent): Promise<void>`, `ngOnInit(): Promise<void>` | De-Ionic rewrite (toast-style) — rejected by user direction (2026-09-22): the modal keeps the Ionic overlay so `modalController` interop, `OverlayEventDetail` roles and Ionic dismissal lifecycle stay intact |
| 2. Confirm component | selector `ngx-decaf-modal-confirm`, class `DcfModalConfirmComponent extends DcfModalComponent`, `@Dynamic()`. Added inputs: `data?: KeyValue`, `role?: CrudOperations`, `message?: string`, `alert = false`, `showCancelButton = true`, `showConfirmButton = true`, `requireConfirmCode = false`; state `confirmCode: string` (from `generateRandomValue(6).toLowerCase()`), `allowSubmit = false`; override `translatable = false`. Methods: `handleAction(role: 'confirm'\|'cancel' = 'confirm'): Promise<void>`, `handleConfirmInputChanges(event: Event): void`, `ngOnInit(): Promise<void>` resolving `component.modal.confirm.operations.<role>.message` with `{0}`=uid, `{1}`=item, `{2}`=pk (keys already in both i18n catalogs) | A separate dialog component not sharing the modal base — it would duplicate the whole overlay/lifecycle surface for one body layout |
| 3. Presentation helpers (upstream names kept verbatim — later specs import them) | `getNgxModalComponent(props: Partial<DcfModalComponent> = {}, modalProps: Partial<ModalOptions> = {}, injector?: EnvironmentInjector): Promise<IonModal>` · `getNgxModalCrudComponent<M extends Model>(model: Partial<M>, props: Partial<DcfModalComponent> = {}, formProps: Partial<DcfCrudFormComponent> = {}, modalProps: Partial<ModalOptions> = {}, injector?: EnvironmentInjector): Promise<IonModal>` · `presentNgxLightBoxModal(inlineContent: string \| SafeHtml, props: Partial<DcfModalComponent> = {}, injector?: EnvironmentInjector): Promise<void>` · `presentNgxInlineModal(inlineContent: string \| SafeHtml, props: Partial<DcfModalComponent> = {}, injector?: EnvironmentInjector): Promise<void>` · `getNgxInlineModal(inlineContent: string \| SafeHtml, props: Partial<DcfModalComponent> = {}, injector?: EnvironmentInjector): Promise<IonModal>` · `getNgxSelectOptionsModal(title: string, options: SelectOption[] \| Model \| string, globals: Partial<DcfListComponent<Model>> = {}, uid?: string, injector?: EnvironmentInjector): Promise<IonModal>` · `presentModalConfirm(props: Partial<DcfModalConfirmComponent> = {}, role: ActionRole = ActionRoles.confirm, injector?: EnvironmentInjector): Promise<IonModal>` · `presentModalAlert(props: Partial<DcfModalConfirmComponent> = {}, role: ActionRole = ActionRoles.close, injector?: EnvironmentInjector): Promise<IonModal>`. All live in `src/lib/components/modal/{modal,modal-confirm}.component.ts` and export through the components barrel | Renaming to `presentDcf*`/`getDcf*` — the upstream names are the port's public vocabulary and later specs (table, fieldset, file-upload) were promised these exact names |
| 4. Renderer mapping (closes the model-renderer slice) | Upstream `ComponentRendererComponent` AND `ModelRendererComponent` map to the existing local `DcfRendererComponent` (`src/lib/components/renderer/renderer.component.ts`): the model hop renders `<ngx-decaf-renderer [model] [globals] (listenEvent)>`; the tag hop renders `<ngx-decaf-renderer [component]="tag()" [props]="globals()" (listenEvent)>`. No `ngx-decaf-model-renderer` selector is created | Porting upstream `model-renderer/` as a new component — its entire behavior (parse string model, `model.render(...)`, `rendererId`, event subscription) already exists in the unified renderer; a second renderer would split the pipeline the engine just unified |
| 5. Engine `getModal` closure | Signature becomes `override async getModal<C extends DecafComponent<Model>>(props: Partial<C>, options?: Partial<ModalOptions> = {}, injector?: EnvironmentInjector): Promise<IDecafModal>`; body resolves the component through the `@Dynamic` registry by selector string (`NgxRenderingEngine.createComponent('ngx-decaf-modal', …)`), defaults `globals.operation = OperationKeys.CREATE` when absent, awaits `create(options)` and returns the instance. The engine file gains NO import of the modal component (import-cycle lesson: decoration-time registration must not sit behind a static back-import); the `IDecafModal` structural gap (signal-based base vs `DecafComponent` plain-property shape) is recorded in the engine's `MIGRATION NOTES` block for as long as upstream `ui-decorators` types the contract around plain properties | Importing `DcfModalComponent` statically into `NgxRenderingEngine.ts` for typed creation — recreates the cycle that silently kills `@Dynamic` registration; returning a wrapper facade — `UserRequestHandler` mutates `modal.confirm`/`modal.cancel` on the returned object, so the real instance must come back |
| 6. Ionic overlay stays; buttons do not | Template keeps `ion-modal`, `ion-header`, `ion-toolbar`, `ion-title`, `ion-buttons`, `ion-content`, `ion-spinner` (no local spinner primitive) from `@ionic/angular` (Ionic 9 package root — L-001). Every `ion-button` is replaced by `ngx-decaf-button`: header expand `[fill]="'clear'" [size]="'small'"` `(clickEvent)="handleExpandToggle()"`, header close `[fill]="'clear'" [size]="'small'"` `(clickEvent)="cancel()"`, confirm-dialog cancel `[fill]="'clear'"` `(clickEvent)="handleAction('cancel')"`, confirm `[color]="role === OperationKeys.DELETE ? 'danger' : 'primary'"` `[disabled]="!allowSubmit"` `(clickEvent)="handleAction()"` | Keeping `ion-button` — user order 2026-09-22: "ion-button nao, usa nosso button componente" |
| 7. Expand styling | The `dcf-modal-expand` class is bound in the template (`[class.dcf-modal-expand]="expandable()"`), not written into `className`; the upstream `this.className = \`${this.className} dcf-modal-expand\`` mutation does not survive the signal `className` input | Mutating `className` in `prepare()` — `className` is a read-only `InputSignal` on `DcfBaseDirective`; a writable copy would fork the shared styling contract |

- Nothing else in this change is hard to reverse

## Criteria

### S1: The modal overlay component ports with its lifecycle (P1)

`DcfModalComponent` renders the Ionic overlay, prepares options and dismisses with roles.

**Acceptance Criteria**

1. WHEN `DcfModalComponent` renders with no `tag`, no `model` and no `inlineContent` THEN the system SHALL render one `ion-modal` host carrying the classes `dcf-modal-component` plus `className`, whose body shows the loading spinner, and SHALL set no `isOpen` before presentation.
2. WHEN `title` is set THEN the system SHALL render it inside `ion-title` passed through `translate`, and IF `title` is empty THEN the system SHALL render no `ion-title` content and add the `dcf-no-title` class.
3. WHILE `showHeader` is `false` the system SHALL add `dcf-modal-no-header` and render no header content; WHEN `showCloseButton` is `true` THEN the system SHALL render one close `ngx-decaf-button` whose activation calls `cancel()`; WHEN it is `false` THEN no close button renders.
4. WHEN `present()` runs THEN the system SHALL set `isOpen` to `true`, call `removeFocusTrap()`, and render `inlineContent` so that plain strings and `HTMLElement` content pass through Angular's `[innerHTML]` sanitization, while only values already trusted by the caller as `SafeHtml` skip it (amended 2026-09-22: the original bypass-by-default wording was an XSS sink).
5. WHEN `cancel()` runs THEN the system SHALL dismiss the modal with role `ActionRoles.cancel`; WHEN `confirm(event)` runs THEN the system SHALL dismiss with role `ActionRoles.confirm` carrying `event.data`.
6. WHEN `handleEvent` receives an event with `data` THEN the system SHALL route it to `confirm`, and an event without `data` to `cancel`.
7. WHEN `ion-modal` fires `willDismiss` THEN the system SHALL emit `willDismissEvent` once with `detail.data` when present, else the event itself.
8. WHEN `expandable` is `true` and `fullscreen` is `false` THEN the system SHALL render the expand toggle `ngx-decaf-button` (hidden at small widths by SCSS) whose activation flips `expanded`, and the host SHALL carry `dcf-modal-expand` (door 7); WHEN `fullscreen` is `true` THEN the system SHALL add `dcf-fullscreen-modal` and render no expand toggle.
9. WHEN `prepare(options)` runs THEN the system SHALL merge `DefaultModalOptions` < caller `options` < instance options into `options`, set `globals.isModalChild = true`, and bind non-empty `handlers` onto the model through `uihandlers`.
10. IF `headerBackground` is one of `primary`, `secondary`, `tertiary`, `danger`, `medium`, `dark` THEN the system SHALL set `iconColor` to `light`, else keep `dark`.
11. WHEN `create(props)` runs THEN the system SHALL run `prepare(props)`, then `present()`, and cancel the modal on the next browser `popstate` event.
12. WHILE `lightBox` is `true` the system SHALL add `dcf-lightbox-modal`; WHEN `headerTransparent` is `true` THEN `dcf-header-transparent`; WHEN `borders` is `false` THEN `dcf-no-borders`; and `inlineContent` SHALL render in a `dcf-modal-content` block after (`bottom`) or before (`top`) the main content per `inlineContentPosition`.

**Independent test:** a spec instantiates the component in `TestBed`, drives `present`/`cancel`/`confirm`/`handleEvent`/`prepare`/`create` and asserts the rendered overlay classes, buttons and dismissal roles.

### S2: Content sources pick one path through the renderer (P1)

The body renders inline content, a model, or a tag-driven child — never two at once.

**Acceptance Criteria**

13. WHEN only `model` is set THEN the system SHALL render one `ngx-decaf-renderer` with that `model` and `globals`, and forward its `listenEvent` to `handleEvent` (door 4 — this is the upstream `model-renderer` hop).
14. WHEN `tag` and `globals` are set (and no `model`) THEN the system SHALL render one `ngx-decaf-renderer` with `component = tag` and `props = globals`, and forward its `listenEvent` to `handleEvent`.
15. WHEN both `model` and `tag` are set THEN the system SHALL render only the model hop.
16. WHEN a rendered child emits through `listenEvent` an event carrying `data` THEN the system SHALL confirm the modal with that payload; an empty event SHALL cancel it.
17. IF no content source is set THEN the system SHALL render the `dcf-loading-container` spinner and no renderer.

**Independent test:** a spec drives each source combination and asserts the rendered child kind via the `ngx-decaf-renderer` inputs.

### S3: The confirm/alert dialog resolves message, code and buttons (P2)

`DcfModalConfirmComponent` renders the confirmation body and typed-code gate.

**Acceptance Criteria**

18. WHEN the confirm dialog initializes without `message` THEN the system SHALL resolve `component.modal.confirm.operations.<role>.message` through `translate` with `{0}`=`data.uid`, `{1}`=`data.item`, `{2}`=`data.pk`, and mark the result non-translatable; WHEN `role` is unset THEN the default SHALL be `OperationKeys.DELETE`.
19. WHEN `alert` is `true` THEN the system SHALL render the `dcf-title-container` with the danger icon, hide the cancel/confirm button grid, and add `dcf-modal-alert`; WHEN `false` THEN the grid renders per `showCancelButton`/`showConfirmButton`.
20. WHEN `requireConfirmCode` is `true` THEN the system SHALL regenerate `confirmCode` (6 lowercase characters), start `allowSubmit = false`, show the typed-code input, and enable submit only while the typed value equals `confirmCode`; WHEN it is `false` THEN `allowSubmit` starts `true`.
21. WHEN `handleAction('confirm')` runs THEN the system SHALL confirm with `{ name: 'ModalConfirmComponent', data: { role, data } }`; `handleAction('cancel')` SHALL cancel.
22. WHILE `role` is `OperationKeys.DELETE` the confirm button SHALL carry `color = 'danger'`, else `primary`.

**Independent test:** a spec drives `ngOnInit` with and without `message`/`requireConfirmCode` and asserts the translated message, the code gate and the emitted confirm payload.

### S4: The engine opens modals and the port reaches the public API (P1)

`getModal` stops throwing; the components and helpers are exported.

**Acceptance Criteria**

23. WHEN `NgxRenderingEngine.getModal(props, options?, injector?)` is called THEN the system SHALL return a `DcfModalComponent` instance exposing `prepare`/`create`/`present`/`cancel`/`confirm`, with `globals.operation` defaulted to `OperationKeys.CREATE` when the caller supplied none, and the instance SHALL be presented once `create(options)` resolves.
24. The system SHALL resolve the modal class through the `@Dynamic` registry by the selector `'ngx-decaf-modal'`, and `NgxRenderingEngine.components('ngx-decaf-modal')` / `components('ngx-decaf-modal-confirm')` SHALL both resolve without any static import of the modal files in `NgxRenderingEngine.ts`.
25. The system SHALL export `DcfModalComponent`, `DcfModalConfirmComponent` and the eight helpers of door 3 from `src/lib/components/index.ts` (hence `public-apis.ts`), and the `TODO(TICKET-17-09-2026-01)` SHALL be gone from `src/lib/engine/NgxRenderingEngine.ts`, with the ticket file moved to `workdocs/ai/artifacts/.history/` in the same change.
26. IF a caller passes `globals` without `operation` to `getNgxModalComponent` THEN the system SHALL default `globals.operation` to `OperationKeys.CREATE` there too (upstream parity with AC 23).

**Independent test:** a spec calls `getModal` inside a `TestBed` with `provideDecafDynamicComponents`, drives confirm/cancel, and greps the barrel exports.

### S5: The presentation helpers stand up the documented dialogs (P2)

Each helper produces the modal shape later specs will rely on.

**Acceptance Criteria**

27. WHEN `getNgxModalComponent(props, modalProps, injector)` runs THEN the system SHALL create the modal through the engine, run `create(modalProps)` and resolve with the component's `modal` (`IonModal`) reference.
28. WHEN `presentNgxInlineModal(content, props)` runs THEN the system SHALL present a modal whose `inlineContent` is `content` (empty content becomes `<div></div>`) and whose class list contains `dcf-modal`; `getNgxInlineModal` SHALL resolve with that presented-capable `IonModal` without presenting.
29. WHEN `presentNgxLightBoxModal(content, props)` runs THEN the system SHALL create the modal with `lightBox = true` and present it.
30. WHEN `presentModalConfirm(props, role)` runs THEN the system SHALL create a `ngx-decaf-modal-confirm` child modal with `headerTransparent = true`, class `dcf-modal-confirm dcf-<role>` and `globals` merged `{ role, …props, alert: false }`; `presentModalAlert` SHALL additionally add `dcf-modal-alert`, `showCloseButton = true` and `alert: true`, with role default `ActionRoles.close`.
31. WHEN `getNgxSelectOptionsModal(title, options, globals, uid)` runs with an array THEN the system SHALL set `globals.data = options`, build the child props `tag: 'ngx-decaf-list'`, `showSearchbar: true`, `pk: 'value'`, `mapper: { title: 'text', uid: 'value' }`, `empty: { showButton: false }`, `limit: 25`, `type: ListComponentsTypes.INFINITE`, `isModalChild: true`, apply the class `dcf-modal dcf-modal-select-interface` (plus `dcf-modal-<uid lowercase>` when `uid` is set), present, and resolve the `IonModal`; with a `Model` or string `options` it SHALL set `globals.model` instead.
32. WHEN `getNgxModalCrudComponent(model, props, formProps, modalProps)` runs for a `Model` without `handlers` THEN the system SHALL bind a `ComponentEventNames.Submit` handler onto the model class through `uihandlers` that emits the event through the form's `listenEvent`, default `props.operation` to `OperationKeys.CREATE`, and resolve the presented `IonModal`.

**Independent test:** a spec invokes each helper against a booted engine and asserts the created modal's inputs, classes and presented state.

## Out of scope

| Excluded | Why |
| --- | --- |
| De-Ionic rewrite of the overlay (toast-style `DcfModalComponent` without `ion-modal`) | User direction 2026-09-22: the modal keeps Ionic components; only `ion-button` is replaced by `ngx-decaf-button` |
| Replacing `ion-spinner` with a local primitive | No spinner primitive exists in the library yet (same call the layout spec made for the empty state) |
| A `ngx-decaf-model-renderer` selector | The unified `ngx-decaf-renderer` already renders models (door 4) |
| Migration of existing `NgxToast`/`NgxSpinner` onto the modal | Both work today; touching them grows the blast radius for no port need |
| Rewriting `UserRequestHandler` flows in this repo | They live in `@decaf-ts/ui-decorators`; the door-5 contract is what they consume |
| Demo-app modal screens | No demo page needs a modal today; the Storybook story proves the surface |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Ionic components in the overlay | `ion-modal`/`ion-header`/`ion-toolbar`/`ion-title`/`ion-buttons`/`ion-content`/`ion-spinner` stay; `ion-button` becomes `ngx-decaf-button` | User direction (2026-09-22), both messages | y |
| `model-renderer` slice | Covered by the existing `DcfRendererComponent`; no new component, upstream spec intent (creates + renders a model) covered by the existing `renderer.component.spec.ts` plus the modal model-hop checks (13–17) | Verified: `src/lib/components/model-renderer/` has no local counterpart because the unified renderer subsumed it; porting it would duplicate the pipeline | y - user-delegated default |
| Upstream modal spec absence | Upstream ships no `modal.component.spec.ts` (only `model-renderer` has one), so a new spec is authored per the decision matrix | Decision matrix, "no upstream spec → author new" | y - user-delegated default |
| `isOpen` shape | `isOpen = model<boolean>(false)`; the class does NOT declare `implements IDecafModal` — the engine return type carries the documented `MIGRATION NOTES` entry (door 5) | `IDecafModal` demands the plain-property `DecafComponent` shape, which the signal-based `DcfBaseDirective` chain intentionally diverged from; declaring it cannot compile without reverting the whole signal convention | n - user-delegated default |
| Locale anchor | `name` input defaults to `'ModalComponent'`, resolving locale `component.modal` so the existing `component.modal.confirm.*` keys (already present in both i18n catalogs, verified 2026-09-22) resolve unchanged; `DcfModalConfirmComponent` inherits it | `getLocale` falls back to the minification-fragile constructor name (`DcfModalComponent` → wrong keys); upstream resolved `component.modal` through the same class name the local base can no longer rely on | n - user-delegated default |
| Upstream oddities kept | `handleEvent`'s `event instanceof Event` guard, `prepare`'s `typeof this.handlers === 'function'` check, `parseInlineContent`'s `HTMLElement` branch and the SCSS (adapted: `decaf-empty-state-component` selector line dropped, no local counterpart) are ported as-is; the `title?.lengh` typo in the alert template is fixed to `title?.length` | Behavior parity beats local taste; the typo is a plain defect with no behavior to preserve | n - user-delegated default |
| `aria-label` on header buttons | Bound on the `ngx-decaf-button` host (`[attr.aria-label]`), not re-engineered into the button primitive | Preserves the accessibility intent without widening this spec into a button-primitive change | n - user-delegated default |
| Storybook story | Port `src/stories/modal.stories.ts` adapting: drop upstream `./setup` and `getComponentMeta` (local stories use plain `Meta`), `ForAngularModel` → local `DemoModel`, renderer selector `ngx-decaf-renderer`, same variants (init, fullscreen, expandable, lightBox, noHeader, transparentHeader, withModel, loading) | Local story conventions (menu/toast precedents) | n - user-delegated default |
| Story gating | The story is not proof-gated (it is outside `tsconfig.spec.json`); it is type-checked by `npm run storybook:build` in the end-of-task validation round, as the menu spec did | Stories are only type-checked by the Storybook build in this repo | y - user-delegated default |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `ngx-decaf-modal` | loading state | AC 1, AC 17 (spinner when no source) |
| screen `ngx-decaf-modal` | empty state | n/a - a modal with no content source is by definition loading (AC 17); no separate empty layout |
| screen `ngx-decaf-modal` | error state | n/a - upstream defines no modal error branch; failures surface as thrown errors from the helpers, not modal content |
| screen `ngx-decaf-modal` | destructive action confirms | AC 18-22 (`modal-confirm` with delete-typed role, `danger` color, typed confirmation code) |
| screen `ngx-decaf-modal-confirm` | unauthorised state | n/a - authorization is the caller's concern; the dialog only reports |
| screen `ngx-decaf-modal` | density and ordering | AC 12 (content position top/bottom), door 6 (Ionic overlay + `dcf-*` SCSS port) |
| screen `ngx-decaf-modal` | accessibility | AC 3 (close button), door 7 (aria-labels on header buttons), AC 8 (expand toggle) |
| API exported helpers | error shape | n/a - failures reject the returned Promise with the engine's `InternalError`s; no error payload contract beyond that |

## Sources

- `for-angular/src/lib/components/modal/{modal,modal-confirm}.component.ts` + html/scss and `for-angular/src/lib/components/model-renderer/` — the ported source (upstream `for-angular` is read-only).
- `workdocs/ai/artifacts/TICKET-17-09-2026-01.md` — the ticket this spec closes; moves to `.history/` on resolution.
- User direction (2026-09-22): modal keeps Ionic components; `ion-button` replaced by `ngx-decaf-button`.
