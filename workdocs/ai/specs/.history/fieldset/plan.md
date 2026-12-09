# Fieldset (`ngx-decaf-fieldset`)

## Problem

Forms built from Decaf models have no way to group nested model sections. A model with a
`@uichild` list property (contacts, addresses, line items) renders nothing for that property
today: the engine has `ngx-decaf-layout` for flat groups, but there is no collapsible,
reorderable, add/remove container that manages a `FormArray` for repeated child groups. Upstream
`for-angular` answers this with `FieldsetComponent`; it is not ported, and the i18n catalog
already ships its keys waiting for it.

When this ships, a model declares the child layout and the form gets a fieldset that opens
per operation, holds an inner layout per repeated item, and manages add/edit/remove/reorder on
the parent `FormArray`.

## Flow

This reuses `DcfFormDirective` (form-array state: `formGroup`, `activeFormGroup`,
`activeFormGroupIndex`, `getActivePage`, `children`), `NgxFormService`
(`addGroupToParent`, `validateFields`, `isUniqueOnGroup` — exists, `src/lib/services/NgxFormService.ts`),
`ngx-decaf-layout` (exists, layout spec), `ngx-decaf-icon` and `ngx-decaf-button` primitives,
`itemMapper`/`getByPath` from `src/lib/shared/helpers.ts`, the `IFieldSetItem`/
`IFieldSetValidationEvent` types from `src/lib/shared/interfaces.ts`, and Ionic 9's
list/reorder primitives. The `component.fieldset.*` i18n keys already exist in both catalogs.

1. The engine renders `ngx-decaf-fieldset` from `@uichild` metadata with `children`, `pk`,
   `operation`, `parentForm`, `childOf` (door 1).
2. `ngOnInit` resolves the parent `FormArray` (through `childOf` path or direct `parentForm`),
   forces single mode when `max === 1`, disables ordering when not multiple, and, for
   CREATE/UPDATE, opens the active page (inner layout) with `activeFormGroup` wired per child.
3. The template renders two modes (door 3): edit mode (CREATE/UPDATE or single) with the inner
   `ngx-decaf-layout`, the reorderable item list and the add/update/cancel buttons; read mode
   (READ/DELETE, multiple) with one `ngx-decaf-layout` per item.
4. Add/edit validates the active `FormGroup` (`NgxFormService.validateFields`), enforces
   uniqueness (`isUniqueOnGroup`), appends the value, and advances the form array group.
5. Remove asks confirmation through the modal contract (door 2) for repository-persisted items,
   then removes the array entry and emits the DELETE event (door 4) when backed by a repository
   in UPDATE.
6. Reorder applies `ion-reorder` indices to both the visual items and the `FormArray` controls.
7. Out: the fieldset value flows through the parent `FormArray`; no local persistence.

## Impact

| Front | What changes |
| --- | --- |
| domain | new terms: `fieldset` (collapsible form group container), `fieldset item` (one repeated child entry, `IFieldSetItem`) |
| domain | existing term: `fieldset` i18n keys (`component.fieldset.*`) — already shipped in both catalogs, gain their consumer |
| public API | added: `DcfFieldsetComponent` in `src/lib/components/fieldset/`, exported through `src/lib/components/index.ts` (hence `public-apis.ts`) |
| dependencies | consumes the modal spec's `presentModalConfirm` (door 2) — specified in `workdocs/ai/specs/features/modal/`, not yet built; the builder needs that feature landed first (or gates these checks behind it) |
| layout | the READ branch renders one `ngx-decaf-layout` per item; the upstream `accordion` input it passed is gone from the local layout (layout spec removed it) — adaptation recorded in door 3 |
| tests | new colocated spec; upstream spec is a `should create` smoke only |
| stored data | nothing to migrate |
| consumers | `crud-form` and model forms with `@uichild` lists; `engine-demo` pages gain nested sections |

## Relations

None - no stored-data shape change.

## Surface

None - nothing consumed outside over the network.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. Component identity | selector `ngx-decaf-fieldset`, class `DcfFieldsetComponent extends DcfFormDirective`, `@Dynamic()` above `@Component`, standalone, `templateUrl` + `styleUrl` (L-006/L-007), `name` input defaults `'FieldsetComponent'` (locale anchor → `component.fieldset.*`). Added inputs: `customTypes?: string \| string[]`, `title?: string`, `description?: string`, `multiple = true`, `value: KeyValue[] = []`, `borders = true`, `max?: number`, `required = false`, `ordenable = true`, `editable = true`. State: `items: IFieldSetItem[]`, `updatingItem?: IFieldSetItem`, `isOpen = false`, `isRequired = false`, `hasValidationErrors = false`, `isUniqueError?: string`, `buttonLabel`, `buttonCancelLabel`. Methods: `handleClear(event?: Event): void`, `handleCreateItem(event?: CustomEvent<IFieldSetValidationEvent>): Promise<void \| boolean>`, `hasValue(value?: KeyValue): boolean`, `handleUpdateItem(index: number): void`, `handleCancelUpdateItem(): void`, `handleRemoveItem(index: number, confirmed = false, value?: KeyValue): Promise<void>`, `handleReorderItems(event: CustomEvent<ItemReorderEventDetail>): void`, `handleEmitEvent(value: KeyValue, operation: CrudOperations): void`, `refresh(operation?): Promise<void>`, `setValue(): void` | Extending the repository directive chain for `_repository` access — the fieldset only reads it for the delete-confirmation and submit-event guards; the form directive chain already surfaces what the rest needs |
| 2. Removal confirmation (modal contract consumer) | Repository-persisted items (item carries `pk`) confirm through `presentModalConfirm({ data: { item, pk, uid } }, ActionRoles.delete, injector)` (the modal spec's door-3 signature), then `modal.present()` + `onDidDismiss()`; role `confirm` proceeds with the removal, anything else aborts. Unsaved items (no `pk`) remove without asking | A local confirm dialog inside the fieldset — the modal spec exists precisely to own dialogs; duplicating one forks the confirm UX and its i18n |
| 3. Layout integration without the removed accordion | The READ branch renders one `ngx-decaf-layout` per item with `children=item`, `gap='collapse'`, `match=false`, and does NOT pass `accordion` (removed by the layout spec); the edit branch passes `activePage` children with `parentForm=formGroup`. The upstream `props.flexMode`/`item.props.borders` reads are kept; the layout-level `hidden` binding (items at max) moves to a template `@if` guard | Re-adding `accordion` to `DcfLayoutComponent` — the layout spec removed it as dead shared-state; the fieldset owns its own open state (`isOpen`) anyway |
| 4. Delete/submit event contract | `handleEmitEvent(value, operation)` emits `listenEvent` with `{ name: ComponentEventNames.Submit, role: operation, component: componentName, handler: handlers[Submit] \|\| undefined, data: value, context: { repository, modelName } }` — but ONLY when a repository is bound, `operation` is UPDATE, and the item carries `pk` | Emitting unconditionally — non-persisted rows are local-only until the parent form submits; a DELETE event per local removal would trigger repository calls for rows that never existed server-side |
| 5. Ionic list primitives stay | `ion-list`, `ion-item`, `ion-label`, `ion-text`, `ion-reorder`/`ion-reorder-group` and `ion-spinner` stay (user direction 2026-09-22, `@ionic/angular` package root — L-001); every `ion-button` becomes `ngx-decaf-button` (`fill="clear"`, `size="small"`, `color="danger"` for remove/cancel, `(clickEvent)` handlers); the SCSS ports via `styleUrl` | De-Ionic rewrite of the list — same decision as the modal spec; only `ion-button` was named for replacement |

- Nothing else in this change is hard to reverse

## Criteria

### S1: The fieldset resolves its form context and renders per operation (P1)

**Acceptance Criteria**

1. WHEN the fieldset initializes for CREATE or UPDATE with a `parentForm` FormGroup and a dotted `childOf` path THEN the system SHALL resolve the target `FormGroup` by walking the path's controls and take its parent `FormArray` as `formGroup`; a direct FormArray `parentForm` SHALL be taken as-is.
2. WHEN `max === 1` THEN the system SHALL force `multiple` to `false`, and `multiple === false` SHALL disable `ordenable`.
3. WHILE `operation` is CREATE or UPDATE, or `multiple` is `false`, the system SHALL render the edit-mode branch (`dcf-fieldset-component` with the operation class, legend, inner layout and action buttons); otherwise the read branch (legend plus one block per item).
4. WHEN the edit branch renders with `activePage` set THEN the system SHALL render one `ngx-decaf-layout` receiving the active children, the resolved `formGroup` as `parentForm`, and the current `operation`.
5. IF `refreshing` is `true` in the read branch THEN the system SHALL render the loading spinner instead of items.

**Independent test:** a spec mounts the component with a fixture FormArray and asserts the resolved form group and the rendered branch per operation.

### S2: Multiple-item management validates, deduplicates and bounds (P1)

**Acceptance Criteria**

6. WHEN `handleCreateItem` runs with a form group where at least one control has a value THEN the system SHALL validate the fields and, when valid and unique, append the group's value to the fieldset value, map it to an `IFieldSetItem` (auto-mapper: first key → `title`, second → `description`, `index` from position), and add a new group to the parent FormArray.
7. WHEN the active group is invalid THEN the system SHALL add nothing; WHEN the value duplicates an existing entry THEN the system SHALL set `isUniqueError` to the duplicated key value, render the `component.fieldset.not_unique` message with the value, and add nothing.
8. WHEN `max` is set and `items.length` reaches it THEN the system SHALL hide the add button and render the `component.fieldset.max_items_reached` message; before that, the `max_items` hint renders with `{0}` = max.
9. WHEN `handleUpdateItem(index)` runs THEN the system SHALL load that entry into the active group, set `updatingItem`, switch the add button to the update/cancel pair, and update-in-place (no new entry) on `handleCreateItem`; `handleCancelUpdateItem` restores the add button and drops `updatingItem`.
10. WHEN `handleReorderItems` receives `{ from, to }` THEN the system SHALL move the visual item AND the FormArray control from `from` to `to`, renumber item indices, and call `event.detail.complete()`; equal indices change nothing.
11. WHEN `handleClear` runs THEN the system SHALL disable the form group, reset `items`, `value`, `activePage` and `isOpen`.

**Independent test:** a spec drives add/duplicate/reorder/clear against a fixture FormArray and asserts values, classes and messages.

### S3: Removal confirms repository-backed deletes and emits (P2)

**Acceptance Criteria**

12. WHEN `handleRemoveItem(index)` targets an item with a `pk` value while a repository is bound THEN the system SHALL open `presentModalConfirm` with `{ item: translated title, pk, uid: item[pk] }` and role delete (door 2), and SHALL only remove on dismiss role `confirm`.
13. WHEN the item carries no `pk` (unsaved) or no repository is bound THEN the system SHALL remove it without any dialog.
14. WHEN a repository-backed item is removed THEN the system SHALL emit the door-4 `listenEvent` Submit event with role DELETE and the item value; WHEN no repository, non-UPDATE operation, or missing `pk` THEN the system SHALL emit nothing.
15. WHEN the removed entry was the last one THEN the system SHALL run `handleClear`; otherwise the active group index steps back by one.

**Independent test:** a spec stubs the modal helper (or drives a fake modal) and asserts the confirm gate, removal and emission per case.

### S4: Read mode and data binding (P2)

**Acceptance Criteria**

16. WHEN `refresh()` receives `_data` for READ or DELETE THEN the system SHALL render one `dcf-fieldset-read-item` per entry, each wrapping an `ngx-decaf-layout` with that entry's children values (door 3); non-array data is normalized to one entry.
17. WHEN `refresh()` receives array `_data` for CREATE or UPDATE THEN the system SHALL fill the FormArray groups (adding groups when the data exceeds them) and derive `items` from the resulting value.
18. WHILE `pk` is set the system SHALL merge `{ [pk]: pk }` into the mapper so item titles resolve through it.

**Independent test:** a spec feeds `_data` per operation and asserts the rendered items.

### S5: Registration and public API (P1)

**Acceptance Criteria**

19. The system SHALL register through `@Dynamic()` (`NgxRenderingEngine.components('ngx-decaf-fieldset')` resolves) and export `DcfFieldsetComponent` from `src/lib/components/index.ts` (hence `public-apis.ts`).
20. The end-of-task validation chain from `workdocs/ai/project/instructions.md` SHALL pass, excluding the known pre-existing failures (`src/app/app.component.spec.ts` login-layout test, `card.component.spec.ts` row-layout test, `npm run docs` dependency-install problem BUG-21-09-2026-01/02).

**Independent test:** registry/export asserted in the spec; the chain recorded per command in the builder's report.

## Out of scope

| Excluded | Why |
| --- | --- |
| Re-adding accordion to the layout | Door 3 — removed by the layout spec as dead shared state |
| Server-side delete on item removal | The component only emits the event (door 4); repositories and the parent form decide |
| Porting `cron-selector`/`stepped-form` | Separate features |
| Tailwind rewrite of list styles | Door 5 — the `dcf-*` SCSS ports as-is |
| Drag-and-drop reordering without Ionic | `ion-reorder-group` stays (door 5) |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| `ion-button` replacement | All `ion-button` instances become `ngx-decaf-button` (`fill`, `size`, `color`, `(clickEvent)`), per the user's 2026-09-22 rule | Same rule the modal spec recorded | y |
| Modal dependency ordering | This spec depends on the modal feature being built (door 2 uses `presentModalConfirm`); checks S3 stub or drive the real helper | The modal spec is approved but unbuilt; the fieldset builder needs it landed or must stub it in tests | n - user-delegated default |
| Upstream spec is smoke-only | Upstream `fieldset.component.spec.ts` is `should create` with the assertions commented out; its intent is subsumed by the new suite | Decision matrix | n - user-delegated default |
| `getActivePage` adaptation | Upstream overrides a no-arg `getActivePage()`; the local `DcfFormDirective.getActivePage(page)` filters children by `props.page` — the fieldset keeps its own page-activation logic locally (wiring `activeFormGroup` per child on a timer) instead of overriding the base signature | L-011: component-specific behavior stays in the component; the local base signature serves pagination-style components | n - user-delegated default |
| `accordion` binding dropped | READ branch passes no `accordion` input (door 3) | The layout spec removed it deliberately | n - user-delegated default |
| Layout `hidden` binding | The upstream `[hidden]="items.length === max && !updatingItem"` layout binding becomes a template guard around the edit branch (the local layout carries no such input) | Same removal rationale; the visible outcome is identical | n - user-delegated default |
| `componentName` in events | `this.name()` (locale anchor) as the event `component` value | Base has no `componentName` field; menu/pagination precedent | n - user-delegated default |
| Story | Port `src/stories/fieldset.stories.ts` (plain `Meta`), variants per the upstream story's structure (edit-mode fieldset with items, read mode); not proof-gated, type-checked by `npm run storybook:build` | Menu/modal precedent | n - user-delegated default |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen `ngx-decaf-fieldset` (edit) | empty state | AC 3/AC 11 (cleared state), AC 5-equivalent add affordances per the `add_first`/`show_form` keys |
| screen `ngx-decaf-fieldset` (edit) | error state | AC 7 (uniqueness message with the offending value) |
| screen `ngx-decaf-fieldset` (read) | loading state | AC 5 (spinner while `refreshing`) |
| screen `ngx-decaf-fieldset` (read) | empty state | the `component.fieldset.empty` message branch when no items |
| screen `ngx-decaf-fieldset` | destructive action confirms | AC 12-13 (modal confirm only for persisted items) |
| screen `ngx-decaf-fieldset` | bounds | AC 8 (max reached hides add, shows the message) |
| emitted `listenEvent` Submit | payload | AC 14 (door 4 shape, guarded) |

## Sources

- `for-angular/src/lib/components/fieldset/{fieldset.component.ts,html,scss,spec}` and `for-angular/src/stories/fieldset.stories.ts` - the ported source (upstream read-only).
- `workdocs/ai/specs/features/modal/plan.md` Landing door 3 - the `presentModalConfirm` contract this feature consumes.
- `workdocs/ai/specs/features/layout/plan.md` - the layout surface this feature renders inside (accordion removed).
- User direction (2026-09-22): Ionic stays; `ion-button` → `ngx-decaf-button`.
