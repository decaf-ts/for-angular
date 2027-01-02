# DcfFieldsetComponent (`ngx-decaf-fieldset`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals. See the `MIGRATION NOTES` block at the top of
`fieldset.component.ts` for every deliberate divergence from upstream.

## What it is

Dynamic, collapsible fieldset for grouping form controls over a parent `FormArray`.
Extends `DcfFormDirective`. Adapts to the CRUD operation: CREATE/UPDATE (or single
mode) render an inner `ngx-decaf-layout` edit area plus add/edit/remove actions;
READ/DELETE with `multiple` render one read-only card block per entry. Owns item
add/update-in-place/remove/drag-reorder on the `FormArray`, with delete confirmation
through `presentModalConfirm` for repository-persisted items. Registered for dynamic
rendering via `@Dynamic()`.

## Consumer API

Usually engine-rendered for a model child; direct bindings:

```html
<ngx-decaf-fieldset
  [name]="'contacts'"
  [operation]="operation()"
  [session]="session"
  [title]="'Contacts'" [description]="'Helper text'"
  [multiple]="true"               <!-- forced off when max === 1 -->
  [max]="5"                       <!-- add button hides at the limit -->
  [ordenable]="true"              <!-- forced off when not multiple -->
  [editable]="true"               <!-- hides the Edit action when false -->
  [borders]="true"
  [required]="false"
  [pk]="'id'"                     <!-- persistence-aware removal gating -->
  [repository]="repo"             <!-- enables confirm modal + DELETE event -->
  [_data]="entries"               <!-- Model | KeyValue | KeyValue[] source data -->
  [childOf]="'contacts'"          <!-- dotted path walked to find the FormArray -->
  [mapper]="{ title: 'name', description: 'email' }"
/>
```

> **Breaking change — programmatic access (ui-decorators adoption).** The bound repository
> signal member was renamed from `repository` to `boundRepository`; the template input name is
> unchanged (`[repository]` is its alias, and `setInput('repository', repo)` still works). Read
> it programmatically as `fieldset.boundRepository()`. The inherited `DecafComponent` base now
> declares a `repository` accessor, so `fieldset.repository` resolves to that base accessor
> (`undefined` unless set through the base setter) and `fieldset.repository()` throws
> `TypeError` instead of returning the bound repository.

- Display mapping is derived when absent: `pk` (input or first value key) -> `title`,
  second distinct key -> `description`, `index` 1-based.
- Labels translate under the `component.fieldset` namespace (`locale` model).

Spacing of the component's own layout grid: the `gap` input (`FormLayoutGap`, the
`FormLayoutGaps` values `default | small | medium | large | none`). Unset, the `gap` model prop
applies (`@uimodel`, `@uilayout` or `@uichild` props); a value outside the vocabulary (e.g.
`CategoryModel`'s `gap: 'xlarge'`) falls back to `medium`, the default. The preset follows the grid
contract (`src/assets/theme/utils/grid.scss`) through `FORM_LAYOUT_GRID_GAPS`: `default` = base
gutter with no modifier class, `small`/`medium`/`large` = `dcf-grid-<gap>`, `none` =
`dcf-grid-collapse` (no spacing). The row gap between wrapped fields of that same grid is the
`layoutRowGap` theme slot of the same value (`gap-y-3`, `gap-y-6`, `gap-y-8`, `default` =
`gap-y-6 min-[1200px]:gap-y-8`, `none` = none). Nested grids (child forms, fieldsets) declare
their own gap: nothing leaks into them.
The READ layout (multiple items) stays `collapse` whatever `gap` is.

Layout mode of the edit layout: the inherited `flexMode` input (declared on `DcfFormDirective`).
Unset, the model's `flexMode` prop applies (`@uimodel`, `@uilayout` or `@uichild` props); else
the layout stays in grid mode (`false`). An explicit value wins in both directions. The READ
layout keeps the per-item `props.flexMode` (it belongs to each entry definition).

### Behavior contracts

- `ngOnInit` invariants: `max === 1` forces `multiple` off; not-multiple forces
  `ordenable` off; `childOf` resolves the fieldset's own group without climbing to an
  ancestor. Multiple mode requires a `FormArray` at that path and disables only that array
  until an add/edit activates a page. A direct `FormArray` `parentForm` remains supported.
- `handleCreateItem`: first call opens the form area; then validates the active group,
  enforces uniqueness (`NgxFormService.isUniqueOnGroup`), stores the value; duplicates
  set `isUniqueError` (rendered as positional `not_unique` interpolation). Update saves
  in place without growing the array (active group re-points at the trailing empty
  group); create appends a group bounded by `max`. Each active child receives its
  `activeFormGroupIndex`, the `arrayItem` collection marker (`this.multiple()`), the selected
  `formGroup`, named `formControl` and current `value`. The child's declared `props.multiple`
  (value multiplicity: multi-select / multi-upload) is never overwritten — the array-item
  context travels only as `arrayItem` (BUG-22-12-2026-06).
  Activation tears down the old layout, builds copied child definitions with these bindings
  synchronously, and assigns the list once; it does not render the original list and then
  re-render it after a 10 ms timer. Input child definitions remain unchanged.
  At `max`, the add action disappears and the mounted layout is hidden unless editing an item.
- Edit flow: `handleUpdateItem` snapshots the group value; cancel patches the snapshot
  back (AC 9 revert).
- Remove: persisted items (explicit `pk` input + non-empty pk value + repository
  bound) confirm via modal (role `confirm`); everything else removes silently. A
  repository-backed removal during UPDATE additionally emits the Submit event with
  role DELETE and the repository in `context`; its event name and handler follow the
  shared `DcfFormDirective.resolveSubmitEventName` rule, not a fixed `ComponentEventNames.Submit`. Removing the last entry calls
  `handleClear`; while entries remain, removal activates an empty trailing group when
  `max` permits.
- Reorder (`ionItemReorder`): moves both the visual item and the `FormArray` control,
  then `setValue()` re-derives value + items with contiguous 1-based display indices in
  current FormArray order.
- `setValue()` preserves valid, disabled/persisted groups and populated earlier groups;
  it drops an invalid empty trailing group (for example, a defaulted radio control).
- `NgxFormService.getFormData()` serializes a multiple `FormArray` as an ordered array and omits
  untouched rows recursively. Partially filled rows remain for validation; persisted rows remain
  with their primary key.
- Per-item actions use the nested list-item popover. Keep `ion-reorder` on its far-right
  handle only; wrapping the row in `ion-reorder` stops child clicks and blocks Actions.
- Card presentation in both branches: the title is a level-3 ARIA heading
  (`ngx-decaf-card-title` renders `role="heading"` + `aria-level="3"` via its `ariaLevel`
  input). The card is `size="small"` (body `p-3`) when `borders` is true and `size="blank"`
  (no card padding) when false, and always keeps `boxShadow="none"` (flat elevation, no drop
  shadow) in both branches.
- Horizontal overflow, edit branch: the inner layout grid bleeds one gutter to the left
  through its negative margin (`src/assets/theme/utils/grid.scss`), so `.dcf-fieldset-content`
  clips horizontally with `overflow-x: clip` plus `0.25rem` inline padding; the item list keeps
  its own vertical scroll (`overflow-y: auto`). The read branch (`multiple` true) does not
  render the `.dcf-fieldset-component` wrapper, so it has no clip — unchanged behavior.
- Display-element children (no `formControl` input) keep their control but are omitted from the form data while
  they hold no value, also in collection rows; cloned and reset rows hold `undefined`, so an untouched row is never
  emitted. A field child declares `formControl` as an input (preferred) or an initialized public property. `reset` keeps the
  value of an enabled display child outside a row and clears rows and disabled ones. Spec:
  `src/lib/engine/contract/form-display-elements-contract.spec.ts`.

## Gotchas (do not regress)

1. **The owning `session` must reach the inner layout** — nested fields resolve their
   controls from the tree's root form group (BUG-22-09-2026-11; C22).
2. **`name` is the FIELD name under the engine, never a locale anchor** — the `locale`
   model defaults to `component.fieldset`; name-based keys like `user.add` exist nowhere
   (BUG-22-09-2026-06; C21).
3. **`isPersisted` trusts only an explicitly bound `pk` input** — the display-key
   fallback from `getMapper` is display-only; `null`/`undefined`/`''` pk values mean
   unsaved (fresh rows must not hit the confirm modal or DELETE event).
4. **Do not override the base `getActivePage(page)`** — signature divergence; the
   fieldset keeps its own `activatePage()`, which copies child metadata once to wire
   `activeFormGroupIndex`, `arrayItem`, `formGroup`, `formControl` and `value`. It must never
   write `multiple` into child props: `multiple` belongs to the child field's declared value
   multiplicity (BUG-22-12-2026-06). Re-activation synchronously
   tears down the prior layout before binding the new group.
5. `not_unique` interpolation is positional `{ '0': value }` (I18nParser convention),
   not `{ value }`.
6. **Never reintroduce a component-wide `* { overflow-x: hidden }`** — any ancestor
   `overflow` clips a descendant input's focus-ring glow at its padding-box edge, and the
   `hidden` pair computes `overflow-y: auto` (it also forced the item card's reorder
   workaround). The clip lives only on `.dcf-fieldset-content`, horizontally
   (`overflow-x: clip`), with inline padding as ring room (BUG-11-12-2026-03).

## Testing

Spec: `fieldset.component.spec.ts` (C1–C34) — group resolution, mode forcing, branch
rendering, add/unique/max, field rebinding, update-in-place + cancel revert, reorder,
clear, remove, Actions clicks, setValue retention, confirm modal flows, DELETE event
gating, refresh per operation, mapper/pk, engine registration, theme contract. Run:

```bash
npm test -- --include="**/fieldset.component.spec.ts"
```

The read-branch loading placeholder (`ngx-decaf-skeleton`) is announced as a translated status and marked busy.

## Hidden fields

`props.visibility.hidden === true` creates nothing (no component, control, column or `render` hook); authored `props.hidden` is read only by the legacy rule kept by AD-024: a field hidden on CREATE renders as read-only text outside CREATE (differs from upstream Variant-B, which renders an editable control).
With `includeHidden: true` the node is created visually hidden, validated and submitted; the `render`
hook stays skipped. Both flags are inherited by the subtree. Shared rule: `resolveDefinitionVisibility`
(`src/lib/shared/helpers.ts`). Spec: `src/lib/engine/visibility.spec.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-fieldset [theme]="{ component: 'custom-class' }">…</ngx-decaf-fieldset>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
