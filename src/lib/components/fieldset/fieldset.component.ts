/**
 * @module lib/components/fieldset/fieldset.component
 * @description Fieldset component module.
 * @summary Provides `DcfFieldsetComponent` — a dynamic, collapsible fieldset container
 * for grouping form controls with validation, reorder and add/remove capabilities.
 * Ideal for complex forms that require nested groupings and dynamic items.
 *
 * @link {@link DcfFieldsetComponent}
 */

/*
 * MIGRATION NOTES — decisions taken while porting from `for-angular`, to revisit as the port advances.
 *
 * 1. Upstream `@Input()` properties are signal inputs/models here (repo-wide convention).
 *    `multiple`, `value`, `ordenable`, `pk`, `_data` and `boundRepository` (template alias `repository`) are writable models
 *    because the component mutates them (upstream reassigned the plain fields): ngOnInit
 *    forces `multiple` off at `max === 1` and `ordenable` off when not multiple, `getMapper`
 *    derives `pk` from the first key, and the door-2/door-4 guards read the repository.
 * 2. `getActivePage` signature divergence (plan assumption, L-011): upstream overrode a
 *    no-arg `getActivePage()`; the local `DcfFormDirective.getActivePage(page)` filters
 *    children by `props.page`, an incompatible signature. The fieldset keeps its own
 *    `activatePage()` (wiring `activeFormGroupIndex`, `formGroup`, `formControl`, `value` and
 *    the `arrayItem` context marker into one mapped child list) instead of overriding the base
 *    signature. Child metadata is copied because inputs are signals, then assigned once; the
 *    child's declared `multiple` (value multiplicity) is never overwritten.
 * 3. `getMapper` diverges to satisfy AC 6/AC 18: upstream guarded the `title` assignment on
 *    an EMPTY mapper and broke the key loop as soon as the mapper held two entries, so with
 *    the index registered first (or the ngOnInit pk merge) the second key never reached
 *    `description` and titles never resolved through a preset pk. Locally `title` falls back
 *    to the pk and `description` takes the second distinct key; `refresh` derives the mapper
 *    whenever no `title` mapping exists (upstream only when the mapper was fully empty).
 * 4. Upstream's `isUniqueError` branch `typeof value === ReservedModels.OBJECT.name.toLowerCase()`
 *    is dead here: the value read is always the active group's object value, so the pk value
 *    is taken directly.
 * 5. Upstream's `handleCancelUpdateItem` re-assigned the vestigial `buttonLabel` field, which
 *    the template never reads (labels resolve through the translate pipe); ngOnInit still
 *    resolves both labels once through the base `translate`. Upstream's no-op
 *    `ngAfterViewInit` override is dropped for the same reason — the base implementation
 *    already runs change detection.
 * 6. The `not_unique` interpolation passes `{ '0': isUniqueError }` — upstream passed
 *    `{ value: ... }` against a positional `{0}` catalog (the pre-seeded local catalog is
 *    positional; I18nParser convention).
 * 7. Upstream's `[formGroup]="formGroup.parent"` binding on `ion-reorder-group` is dropped:
 *    Ionic's reorder group declares no such input and the reorder contract runs entirely
 *    through `(ionItemReorder)`.
 * 8. `_repository`/`_data` came from the extended upstream repository chain; door 1 rejected
 *    extending that chain, so the fieldset declares its own `boundRepository` (template alias
 *    `repository`) and `_data` models
 *    (the only consumers are the door-2/door-4 guards and `refresh`).
 * 9. `presentModalConfirm` props are cast (`as Parameters<typeof presentModalConfirm>[0]`):
 *    the helper's parameter types describe signal inputs while callers hand it plain props
 *    objects (same cast shape the modal specs use).
 * 10. The read branch stores per-entry child lists in `items` (upstream parity): the declared
 *     `IFieldSetItem[]` type only describes the edit-mode shape, so the assignment and the
 *     template reads are cast.
 * 11. The inherited `value` model is `unknown`-typed and Angular's `ModelSignal` variance
 *     prevents narrowing the type parameter on override, so the door-1 `KeyValue[]` contract
 *     is carried by the internal `fieldValue` accessor (same binding surface, same writes).
 * 12. Persistence gating (door 2/door 4) diverges from upstream's `value[pk] !== undefined`
 *     guard: `cloneFormControl` resets new groups' pk controls to `''` and `getMapper` derives
 *     a display-only pk from the first key when none is bound, so a bare `!== undefined` check
 *     made unsaved rows look persisted. `isPersisted` treats null/undefined/'' as unsaved and
 *     only trusts a pk explicitly bound as an input (review fix, 2026-09-22).
 * 13. Keep `ion-reorder` on the separate row handle. Ionic stops child click propagation
 *     when an enabled reorder element wraps the whole row, blocking list-item Actions.
 * 14. DECISION FLAGGED FOR REVIEW: upstream leaves the active index near the deleted item.
 *     Local removal restores the add-path trailing group invariant while respecting `max`.
 * 15. DECISION FLAGGED FOR REVIEW: upstream trusts a stored `index` above 1 when rendering.
 *     Local display indices follow FormArray order; stored model values remain unchanged.
 * 16. The edit-area and READ layout gaps are both `collapse` (fieldset.component.html edit/READ
 *     branches); the edit gap was `small` until 2026-10-20.
 * 17. Local getFormData emits a multiple FormArray as a real array of row objects; upstream
 *     emits the same rows as an index-keyed object. Locally, untouched rows are omitted at every
 *     multiple-array level; partially filled and persisted rows remain in the payload.
 */

import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, computed, input, model } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, CrudOperationKeys, UIModelMetadata } from '@decaf-ts/ui-decorators';
import { IonList, IonReorder, IonReorderGroup, ItemReorderEventDetail } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormDirective } from '../../directives/form/form.directive';
import { Dynamic } from '../../engine/decorators';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';
import { ActionRoles, FORM_LAYOUT_GRID_GAPS } from '../../shared/constants';
import {
  getByPath,
  isDefinitionVisibilityHidden,
  itemMapper,
  resolveDefinitionVisibility,
  resolveFormLayoutGap,
} from '../../shared/helpers';
import type { IFieldSetItem, IFieldSetValidationEvent, IListItemCustomEvent } from '../../shared/interfaces';
import type { DecafRepository, FormParent, KeyValue, MapperLike } from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import { DcfCardComponent, DcfCardDescriptionComponent, DcfCardTitleComponent } from '../card/card.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfSkeletonComponent } from '../skeleton/skeleton.component';
import { DcfLayoutComponent } from '../layout/layout.component';
import { DcfListItemComponent } from '../list/list-item/list-item.component';
import { presentModalConfirm } from '../modal/modal-confirm.component';
import type { IFieldsetTheme } from './theme';
import { fieldsetTheme } from './theme';
import type { FormLayoutGap, LayoutGridGap } from '../../shared/types';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Dynamic fieldset component with collapsible functionality.
 * @summary This component provides a fieldset container that automatically
 * adapts its behavior based on CRUD operations. It renders an inner layout for the active
 * group, a reorderable item list and add/update/cancel actions in edit mode (CREATE/UPDATE
 * or single), and one read-only layout per item in read mode (READ/DELETE with multiple).
 * The component manages add/edit/remove/reorder on the parent `FormArray`; removals of
 * repository-persisted items confirm through `presentModalConfirm` before the DELETE event
 * is emitted.
 *
 * @example
 * ```html
 * <!-- Basic usage with automatic state management -->
 * <ngx-decaf-fieldset
 *   name="Personal Information"
 *   [operation]="OperationKeys.READ"
 *   target="_self">
 *   <ion-input label="Name" placeholder="Enter name"></ion-input>
 *   <ion-input label="Email" type="email" placeholder="Enter email"></ion-input>
 * </ngx-decaf-fieldset>
 *
 * <!-- Advanced usage with custom operation -->
 * <ngx-decaf-fieldset
 *   name="Contact Details"
 *   [operation]="currentOperation"
 *   target="_blank">
 *   <!-- Complex form fields -->
 * </ngx-decaf-fieldset>
 * ```
 *
 * @mermaid
 * sequenceDiagram
 *   participant U as User
 *   participant F as DcfFieldsetComponent
 *   participant A as FormArray
 *   participant M as Modal
 *
 *   F->>F: ngOnInit() resolves parent FormArray
 *   U->>F: handleCreateItem()
 *   F->>F: validateFields() and isUniqueOnGroup()
 *   F->>A: addGroupToParent()
 *   U->>F: handleRemoveItem(index)
 *   alt repository-backed item
 *     F->>M: presentModalConfirm(delete)
 *     M-->>F: dismiss role
 *   end
 *   F->>A: removeAt(index)
 *   F->>F: handleEmitEvent(DELETE) when guarded
 *
 * @memberOf DcfFieldsetComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-fieldset',
  templateUrl: './fieldset.component.html',
  styleUrl: './fieldset.component.scss',
  standalone: true,
  imports: [
    DcfSkeletonComponent,
    CommonModule,
    TranslatePipe,
    IonList,
    IonReorder,
    IonReorderGroup,
    DcfLayoutComponent,
    DcfButtonComponent,
    DcfCardComponent,
    DcfCardDescriptionComponent,
    DcfCardTitleComponent,
    DcfIconComponent,
    DcfListItemComponent,
  ],
})
export class DcfFieldsetComponent extends DcfFormDirective implements OnInit {
  /** Resolves the loading announcement synchronously, with a safe label for minimal host mocks. */
  protected get loadingLabel(): string {
    const key = 'component.loading.loading';
    try {
      const translator = this.translateService as unknown as { instant?: (translationKey: string) => unknown };
      const label = translator?.instant?.(key);
      if (typeof label === 'string' && label.trim() && label !== key) return label;
    } catch {
      // A host may provide a partial TranslateService mock without instant().
    }
    return 'Loading';
  }

  /**
   * @description Template class slots of the fieldset component.
   * @summary Carries the theme map consumed by the template (component shell and content
   * card, edit-branch header/form/actions rows, the reorderable item list, the not-unique
   * alert, the max-items message and the read-mode blocks).
   *
   * @type {IFieldsetTheme}
   * @memberOf DcfFieldsetComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IFieldsetTheme>>}
   */
  readonly theme = input<Partial<IFieldsetTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IFieldsetTheme>}
   */
  protected readonly resolvedTheme = computed<IFieldsetTheme>(() => mergeTheme<IFieldsetTheme>(fieldsetTheme, this.theme()));

  /**
   * @description Spacing of this component's own layout grid.
   * @summary `default | small | medium | large | none` (`FormLayoutGaps`). Unset, the `gap` model
   * prop (`@uimodel`, `@uilayout`, `@uichild`) applies; values outside the vocabulary fall back to
   * `medium`. The preset sets the grid.scss gutter and the space between row grids, and the
   * `layoutRowGap` theme slot of the same value spaces wrapped fields. Nested grids keep their own.
   * @type {InputSignal<FormLayoutGap | undefined>}
   */
  readonly gap = input<FormLayoutGap | undefined>(undefined);

  /** @description Resolved form gap: the input, else the `gap` model prop, else `medium`. */
  protected readonly layoutGap = computed<FormLayoutGap>(() =>
    resolveFormLayoutGap(this.gap() ?? this.modelProps()['gap'])
  );

  /** @description Grid gap preset handed to the layout (`dcf-grid-<gap>`; empty for `default`). */
  protected readonly layoutGridGap = computed<LayoutGridGap>(() => FORM_LAYOUT_GRID_GAPS[this.layoutGap()]);

  /** @description Row-gap utility of the resolved gap, applied to the own layout grid only. */
  protected readonly layoutRowGap = computed<string>(() => this.resolvedTheme().layoutRowGap[this.layoutGap()]);

  /**
   * @description Name identifier for the component instance.
   * @summary Overrides the base input to default to `'FieldsetComponent'`. When the rendering
   * engine instantiates the component for a model child this input carries the FIELD name
   * (e.g. `user`); it identifies the child for handlers and form binding but is never used
   * as the locale anchor (see {@link DcfFieldsetComponent.locale}).
   * @type {InputSignal<string>}
   * @default 'FieldsetComponent'
   * @memberOf DcfFieldsetComponent
   */
  override readonly name = input<string>('FieldsetComponent');

  /**
   * @description Locale namespace for the component's translated labels.
   * @summary Overrides the base model to default to the `component.fieldset` catalog section,
   * so every `locale() + '.*'` template key resolves against the component's own namespace.
   * The rendering engine names instances after the model child (`user`), and a field-name
   * anchor produced keys like `user.add` that exist nowhere in the catalogs
   * (BUG-22-09-2026-06). Parents may still override the namespace through the `locale` prop.
   *
   * @type {ModelSignal<string>}
   * @default 'component.fieldset'
   * @memberOf DcfFieldsetComponent
   */
  override readonly locale = model<string>('component.fieldset');

  /**
   * @description Custom type definitions for specialized fieldset behavior.
   * @summary Defines custom data types or validation rules that should be applied to this fieldset.
   * Can be a single type string or array of types that determine how the fieldset handles
   * data validation, formatting, and display behavior for specialized use cases.
   *
   * @type {InputSignal<string | string[] | undefined>}
   * @memberOf DcfFieldsetComponent
   */
  readonly customTypes = input<string | string[] | undefined>(undefined);

  /**
   * @description Secondary descriptive text for the fieldset.
   * @summary Additional information that provides context or instructions
   * related to the fieldset content and purpose.
   *
   * @type {InputSignal<string | undefined>}
   * @memberOf DcfFieldsetComponent
   */
  readonly description = input<string | undefined>(undefined);

  /**
   * @description Enables multiple item management within the fieldset.
   * @summary Boolean flag that determines if the fieldset supports adding multiple values.
   * When true, displays a reorderable list of items with add/remove functionality.
   * Writable model: `ngOnInit` forces it off when `max === 1` (AC 2).
   *
   * @type {ModelSignal<boolean>}
   * @default true
   * @memberOf DcfFieldsetComponent
   */
  override readonly multiple = model<boolean>(true);

  /**
   * @description Whether the add affordance is available.
   * @summary True when no `max` is set or the item count is still below it — the template
   * guard replacing upstream's `[hidden]` layout binding (plan assumption).
   * @return {boolean} Whether another entry can be added.
   * @memberOf DcfFieldsetComponent
   */
  protected get canAdd(): boolean {
    const maxLimit = this.max();
    return !maxLimit || this.items.length < maxLimit;
  }

  /**
   * @description Reads the fieldset value with its KeyValue[] contract shape.
   * @summary The fieldset value lives on the inherited `value` model (door 1's
   * `value: KeyValue[]`); the inherited model is `unknown`-typed and Angular's `ModelSignal`
   * variance prevents narrowing the type parameter on override (MIGRATION NOTES 11), so every
   * internal read goes through this accessor while writes keep the array semantics.
   * @return {KeyValue[]} The current value array.
   * @memberOf DcfFieldsetComponent
   */
  private get fieldValue(): KeyValue[] {
    return (this.value() as KeyValue[]) || [];
  }

  /**
   * @description Maximum allowed items in the fieldset.
   * @summary Numeric limit that controls how many items can be added when `multiple` is true.
   * When set to Infinity there is no limit.
   *
   * @type {InputSignal<number | undefined>}
   * @default undefined
   * @memberOf DcfFieldsetComponent
   */
  readonly max = input<number | undefined>(undefined);

  /**
   * @description Indicates whether the fieldset contains required form fields.
   * @summary Boolean flag that signals the presence of mandatory input fields within the
   * fieldset, keeping the form visible instead of the collapsed affordance.
   *
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfFieldsetComponent
   */
  readonly required = input<boolean>(false);

  /**
   * @description Determines if the fieldset items can be reordered.
   * @summary Boolean flag that enables or disables the drag-and-drop reordering functionality
   * for the items within the fieldset. When set to true, users can rearrange the order
   * of items using drag-and-drop gestures. Writable model: `ngOnInit` forces it off when
   * `multiple` is false (AC 2).
   *
   * @type {ModelSignal<boolean>}
   * @default true
   * @memberOf DcfFieldsetComponent
   */
  readonly ordenable = model<boolean>(true);

  /**
   * @description Determines if the fieldset items can be edited by the user.
   * @summary Boolean flag that enables or disables the editing functionality
   * for the items within the fieldset. When set to true, users can modify the items.
   *
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfFieldsetComponent
   */
  readonly editable = input<boolean>(true);

  /**
   * @description Primary key field name used for persistence-aware removal.
   * @summary When set, the mapper gains a `{ [pk]: pk }` mapping so item titles resolve
   * through it, and removals confirm through the modal contract (door 2). Writable model:
   * `getMapper` derives it from the first value key when absent.
   *
   * @type {ModelSignal<string>}
   * @default ''
   * @memberOf DcfFieldsetComponent
   */
  override readonly pk = model<string>('');

  /**
   * @description Repository bound to the parent model, when one exists.
   * @summary Only read by the delete-confirmation (door 2) and DELETE-event (door 4) guards;
   * items without a bound repository degrade to silent local removal. Writable model so the
   * engine props can bind it. Exposed as the `repository` input through its alias; the member
   * is named `boundRepository` because the `DecafComponent` base declares a `repository`
   * accessor.
   *
   * @type {ModelSignal<DecafRepository<Model> | undefined>}
   * @default undefined
   * @memberOf DcfFieldsetComponent
   */
  readonly boundRepository = model<DecafRepository<Model> | undefined>(undefined, { alias: 'repository' });

  /**
   * @description Source data used to fill the fieldset.
   * @summary Model or plain data bound by the engine; arrays fill the `FormArray` groups on
   * CREATE/UPDATE and render one read block per entry on READ/DELETE. Writable model so the
   * engine props can bind it.
   *
   * @type {ModelSignal<Model | KeyValue | KeyValue[] | undefined>}
   * @default undefined
   * @memberOf DcfFieldsetComponent
   */
  readonly _data = model<Model | KeyValue | KeyValue[] | undefined>(undefined);

  /**
   * @description Array of formatted items for UI display.
   * @summary Contains the processed items ready for display in the component template.
   * In edit mode these are mapped display items; in read mode each entry holds one child
   * list rendered by its own layout (see MIGRATION NOTES 10).
   *
   * @type {IFieldSetItem[]}
   * @default []
   * @memberOf DcfFieldsetComponent
   */
  items: IFieldSetItem[] = [];

  /**
   * @description Currently selected item for update operations.
   * @summary Holds the item being edited when in update mode. Used to track
   * which item is being modified and apply changes to the correct item.
   *
   * @type {IFieldSetItem | undefined}
   * @memberOf DcfFieldsetComponent
   */
  updatingItem: IFieldSetItem | undefined = undefined;

  /**
   * @description Current open state of the fieldset.
   * @summary Boolean flag that tracks whether the fieldset form area is currently open.
   * This property is automatically managed based on user interactions and initial operation
   * state. It serves as the single source of truth for the component's visibility state and
   * is used to coordinate between user actions and programmatic state changes.
   *
   * @type {boolean}
   * @default false
   * @memberOf DcfFieldsetComponent
   */
  isOpen: boolean = false;

  /**
   * @description Index of the item whose actions dropdown is currently open.
   * @summary TailAdmin-style "more options" menu state (one open at a time); `null` when
   * every menu is closed. Closed by the `document:click` listener or by picking an action.
   *
   * @type {number | null}
   * @default null
   * @memberOf DcfFieldsetComponent
   */
  openActionsIndex: number | null = null;

  /**
   * @description Whether an explicitly bound `pk` input feeds the persistence gating.
   * @summary Captured in `ngOnInit` before `getMapper` can derive a display fallback pk.
   * The display-key fallback exists only so item titles resolve; it must never make rows look
   * repository-persisted (door 2/door 4), so `isPersisted` trusts only a pk bound as input.
   *
   * @type {boolean}
   * @default false
   * @memberOf DcfFieldsetComponent
   */
  private pkExplicit: boolean = false;

  /**
   * @description Snapshot of the edited group's value taken when an update starts.
   * @summary `handleUpdateItem` copies the group value before the inner layout binds to it
   * (the layout writes straight into the `FormArray` group), and `handleCancelUpdateItem`
   * patches it back so cancelling an edit reverts the changes (AC 9).
   *
   * @type {KeyValue | undefined}
   * @default undefined
   * @memberOf DcfFieldsetComponent
   */
  private cancelSnapshot: KeyValue | undefined = undefined;

  /**
   * @description Indicates whether the fieldset contains validation errors.
   * @summary Boolean flag that tracks if any form fields within the fieldset have validation
   * errors, preventing the form area from collapsing while users need to see and address
   * validation issues.
   *
   * @type {boolean}
   * @default false
   * @memberOf DcfFieldsetComponent
   */
  hasValidationErrors: boolean = false;

  /**
   * @description Validation error message for duplicate values.
   * @summary Stores the error message when a user attempts to add a duplicate value
   * to the fieldset. Used to display uniqueness validation feedback.
   *
   * @type {string | undefined}
   * @memberOf DcfFieldsetComponent
   */
  isUniqueError: string | undefined = undefined;

  /**
   * @description Localized label text for action buttons.
   * @summary Dynamic button label that changes based on the current operation mode.
   * Shows "Add" for create operations and "Update" for edit operations.
   *
   * @type {string}
   * @memberOf DcfFieldsetComponent
   */
  buttonLabel: string = '';

  /**
   * @description Localized label text for action buttons.
   * @summary Dynamic button label that changes based on the current operation mode.
   * Shows "Cancel" for update operations
   *
   * @type {string}
   * @memberOf DcfFieldsetComponent
   */
  buttonCancelLabel: string = '';

  /**
   * @description Component initialization lifecycle method.
   * @summary Forces single mode at `max === 1` (and disables ordering when not multiple),
   * resolves its own group (through the `childOf` path or a direct FormArray `parentForm`),
   * disables only its FormArray while multiple, merges the pk into the mapper and
   * finally runs the base initialization (which triggers the data refresh).
   *
   * @returns {Promise<void>}
   * @memberOf DcfFieldsetComponent
   */
  async ngOnInit(): Promise<void> {
    // locale namespace: the `locale` model defaults to `component.fieldset` and the base
    // `getLocale()` keeps an already-resolved namespace, so no name-based anchor is applied
    // here — engine-rendered instances carry the FIELD name in `name`, which is not a locale
    // root (BUG-22-09-2026-06).
    if (this.max() && this.max() === 1) this.multiple.set(false);
    this.buttonLabel = (await this.translate(`${this.locale()}.add`)) as string;
    this.buttonCancelLabel = (await this.translate(`${this.locale()}.cancel`)) as string;
    if (!this.multiple()) this.ordenable.set(false);

    if (this.childOf()) {
      this.formGroup = this.resolveOwnFormGroup(this.parentForm() ?? this.formGroup, this.childOf(), this.multiple());
    } else if (!this.formGroup) {
      this.formGroup = this.resolveOwnFormGroup(this.parentForm(), undefined, this.multiple());
    }
    if (this.multiple()) {
      if (this.formGroup instanceof FormArray) {
        this.formGroup.setErrors(null);
        this.formGroup.disable();
      }
      if (this.required()) this.activePage = this.activatePage();
    } else {
      this.activePage = this.activatePage();
    }

    if (this.pk()) {
      this.pkExplicit = true;
      this.mapper.set(Object.assign({}, this.mapper() || {}, { [this.pk()]: this.pk() }) as MapperLike);
    }
    await this.initialize();
  }

  /**
   * @description Initializes the component state and triggers the data refresh.
   * @summary Runs the base initialization (props, locale, rendered hook) and then feeds the
   * component from `_data` when bound.
   *
   * @returns {Promise<void>}
   * @memberOf DcfFieldsetComponent
   */
  override async initialize(): Promise<void> {
    await super.initialize();
    await this.refresh();
  }

  /**
   * @description Refreshes the component data from `_data`.
   * @summary Applies an optional operation switch, then normalizes `_data` (unwrapping the
   * `childOf` path for non-array data). Under READ/DELETE each entry becomes one read block
   * of children with the entry values mapped in; under CREATE/UPDATE the entries fill the
   * `FormArray` groups (adding groups when the data exceeds them) and the display items are
   * derived from the resulting values.
   *
   * @param {CrudOperationKeys} [operation] - Optional operation switch applied first.
   * @returns {Promise<void>}
   * @memberOf DcfFieldsetComponent
   */
  override async refresh(operation?: CrudOperationKeys): Promise<void> {
    if (operation) {
      this.operation.set(operation);
      this.changeDetectorRef.detectChanges();
    }
    const data = this._data();
    if (!data || this.fieldValue.length) return;
    let entries: unknown = data;
    if (!Array.isArray(entries)) entries = getByPath(entries as Record<string, unknown>, this.childOf() || '');
    if (!entries) return;

    if ([OperationKeys.READ, OperationKeys.DELETE].includes(this.operation() as OperationKeys)) {
      const parentHidden = this.visibility()?.hidden === true || isDefinitionVisibilityHidden(this.props());
      const parentIncludeHidden =
        this.includeHidden() ||
        this.props()?.['includeHidden'] === true ||
        this.session()?.globals?.['includeHidden'] === true;
      const visibleChildren = ((this.children() || []) as KeyValue[]).filter(
        (child) =>
          !resolveDefinitionVisibility(child, {
            inheritedHidden: parentHidden,
            inheritedIncludeHidden: parentIncludeHidden,
          }).shouldSkip
      );
      const list: KeyValue[] = (Array.isArray(entries) ? entries : [entries]) as KeyValue[];
      this.items = list.map((v: KeyValue) =>
        visibleChildren.map((child) => {
          const props = (child['props'] || {}) as KeyValue;
          return {
            tag: child['tag'],
            props: {
              ...props,
              ...(parentHidden ? { visibility: { hidden: true } } : {}),
              ...(parentIncludeHidden ? { includeHidden: true } : {}),
              value: v[props['name']] ?? '',
            },
          };
        })
      ) as unknown as IFieldSetItem[];
    } else if (Array.isArray(entries)) {
      const values = entries as KeyValue[];
      this.value.set([]);
      const first = values[0];
      if (first && !(this.mapper() as KeyValue)?.['title']) {
        this.mapper.set(this.getMapper(first) as MapperLike);
      }
      for (const v of values) {
        const formGroup = this.activeFormGroup as FormGroup;
        const parent = (formGroup?.parent || this.formGroup) as FormArray;
        if (values.length > parent.length) NgxFormService.addGroupToParent(parent);

        Object.entries(v).forEach(([key, val]) => {
          if (key === this.pk()) formGroup.addControl(key, new FormControl({ value: val, disabled: false }));
          const control = formGroup.get(key);
          if (control instanceof FormControl) {
            control.setValue(val);
            control.updateValueAndValidity();
            formGroup.updateValueAndValidity();
          }
        });
        this.activeFormGroupIndex = parent.length - 1;
      }
      this.setValue();
    }
  }

  /**
   * @description Handles clearing of the fieldset values and state.
   * @summary Disables the form group and resets the display items, the derived value, the
   * active page and the open state, returning the fieldset to its initial affordance.
   *
   * @param {Event} [event] - DOM event from the remove button click
   * @returns {void}
   * @memberOf DcfFieldsetComponent
   */
  handleClear(event?: Event): void {
    if (event) event.stopImmediatePropagation();
    this.formGroup?.disable();
    this.isOpen = false;
    this.items = [];
    this.value.set(undefined as unknown as KeyValue[]);
    this.activePage = undefined;
    this.activeFormGroupIndex = 0;
    this.changeDetectorRef.detectChanges();
  }

  /**
   * @description Handles creating new items.
   * @summary Activates the form area on the first call, then validates the active group,
   * enforces uniqueness against the parent `FormArray`, stores the value and derives the
   * display items. A create appends a fresh group for the next entry (bounded by `max`);
   * a save over `updatingItem` updates the entry in place and re-points the active group at
   * the trailing empty group without growing the array (AC 9).
   *
   * @param {CustomEvent<IFieldSetValidationEvent>} [event] - Optional validation event containing form data
   * @returns {Promise<void | boolean>} Resolution status of the creation.
   * @memberOf DcfFieldsetComponent
   *
   * @example
   * ```typescript
   * // Called from form validation
   * handleCreateItem(validationEvent);
   *
   * // Called to trigger group addition
   * handleCreateItem();
   * ```
   */
  async handleCreateItem(event?: CustomEvent<IFieldSetValidationEvent>): Promise<void | boolean> {
    if (event && event instanceof CustomEvent) event.stopImmediatePropagation();
    if (!this.activePage) {
      this.activePage = this.activatePage();
      if (this.operation() === OperationKeys.UPDATE) return this.handleCreateItem(event);
      return;
    }
    const formGroup = this.activeFormGroup as FormGroup;
    const value = formGroup.value as KeyValue;
    const hasSomeValue = this.hasValue(value);
    if (!hasSomeValue) return;
    const action = this.updatingItem ? OperationKeys.UPDATE : OperationKeys.CREATE;
    const isValid = NgxFormService.validateFields(formGroup);

    // must pass correct pk here
    const isUnique = NgxFormService.isUniqueOnGroup(
      formGroup,
      action,
      action === OperationKeys.UPDATE ? this.updatingItem?.index : undefined
    );
    if (!isValid) return;
    this.mapper.set(this.getMapper(value) as MapperLike);
    if (isUnique) {
      this.isUniqueError = undefined;
      // captured before setValue() clears the marker — it decides the save path
      const isUpdate = this.updatingItem !== undefined;
      this.updatingItem = undefined;
      this.setValue();
      const parent = formGroup.parent as FormArray;
      const maxLimit = this.max();
      if (isUpdate) {
        // update-in-place: the edited group already lives in the array, so no new group is
        // appended — the active group is re-pointed at the trailing empty group instead,
        // keeping item indices aligned with the FormArray (AC 9)
        this.activeFormGroupIndex = Math.max((parent?.length ?? 1) - 1, 0);
        this.activePage = this.activatePage();
      } else if (!maxLimit || (parent?.length ?? 0) < maxLimit) {
        NgxFormService.addGroupToParent(parent);
        this.activeFormGroupIndex = parent.length - 1;
        this.activePage = this.activatePage();
      }
    } else {
      this.isUniqueError = value?.[this.pk()] || undefined;
    }
    return;
  }

  /**
   * @description Determines whether the given value carries at least one usable entry.
   * @summary A value counts when any key holds something other than null, undefined or the
   * empty string.
   *
   * @param {KeyValue} [value] - The value to inspect.
   * @return {boolean} True when the value holds at least one usable entry.
   * @memberOf DcfFieldsetComponent
   */
  hasValue(value?: KeyValue): boolean {
    const v = value || {};
    return Object.keys(v).some((key) => v[key] !== null && v[key] !== undefined && v[key] !== '');
  }

  /**
   * @description Determines whether an entry is persisted in the bound repository.
   * @summary An entry counts as persisted only when an explicit `pk` input is bound and the
   * entry carries a non-empty pk value: null, undefined and the empty string (the value
   * `cloneFormControl` resets new groups' pk controls to) all mean unsaved, so fresh rows
   * never reach the delete-confirmation modal nor emit the DELETE event (door 2/door 4). The
   * display-key fallback `getMapper` derives when no pk is bound is display-only and never
   * feeds this check (MIGRATION NOTES 12).
   *
   * @param {KeyValue | undefined} value - The entry value to inspect.
   * @return {boolean} True when the entry is treated as repository-persisted.
   * @memberOf DcfFieldsetComponent
   */
  private isPersisted(value?: KeyValue): boolean {
    if (!this.pkExplicit) return false;
    const v = value?.[this.pk()];
    return v !== null && v !== undefined && v !== '';
  }

  /**
   * @description Loads an entry into the active group for editing.
   * @summary Snapshots the group value (the inner layout binds straight into the `FormArray`
   * group), marks the entry as updating, points the active group at it and re-activates the
   * form area so the inner layout reflects the group.
   *
   * @param {number} index - The index of the entry to edit.
   * @returns {void}
   * @memberOf DcfFieldsetComponent
   */
  handleUpdateItem(index: number): void {
    const formGroup = this.getFormArrayIndex(index) as FormGroup;
    if (formGroup) {
      this.cancelSnapshot = { ...((formGroup.value || {}) as KeyValue) };
      this.updatingItem = Object.assign({}, formGroup.value || {}, { index }) as IFieldSetItem;
      this.activeFormGroupIndex = index;
      this.activePage = this.activatePage();
    }
  }

  /**
   * @description Cancels the update mode and resets the UI state.
   * @summary Restores the snapshot taken by `handleUpdateItem` so the edits are reverted,
   * clears the updating item, and re-points the active group at the last array entry,
   * re-activating the page so the inner layout binds to the trailing empty group.
   *
   * @returns {void}
   * @memberOf DcfFieldsetComponent
   */
  handleCancelUpdateItem(): void {
    if (this.updatingItem && this.cancelSnapshot) {
      const group = this.getFormArrayIndex(this.updatingItem.index) as FormGroup;
      group?.patchValue(this.cancelSnapshot);
    }
    this.cancelSnapshot = undefined;
    this.updatingItem = undefined;
    this.activeFormGroupIndex = ((this.formGroup as FormArray)?.length || 1) - 1;
    this.activePage = this.activatePage();
  }

  /**
   * @description Handles item removal operations with form array management.
   * @summary Asks confirmation through the modal contract for repository-persisted items
   * (door 2), removes the entry from the display items and the parent `FormArray`, emits the
   * DELETE event for repository-backed removals in UPDATE (door 4) and steps the active
   * group back — clearing the fieldset entirely when the last entry went away.
   *
   * @param {number} index - The index of the item to remove
   * @param {boolean} [confirmed=false] - Whether the removal was already confirmed by the modal.
   * @param {KeyValue} [value] - Pre-resolved entry value carried through the confirmation round-trip.
   * @returns {Promise<void>}
   * @memberOf DcfFieldsetComponent
   */
  async handleRemoveItem(
    index: number,
    confirmed: boolean = false,
    value: KeyValue | undefined = undefined
  ): Promise<void> {
    const repository = this.boundRepository();
    const formArray = this.formGroup as FormArray;
    if (!value) {
      value = this.fieldValue.length
        ? (formArray?.at(index)?.value as KeyValue) || {}
        : (this.items[index] as unknown as KeyValue);
    }
    // only ask for confirmation for items already saved in the repository
    if (repository && !confirmed && this.isPersisted(value)) {
      const item = (await this.translate(this.title() || this.name())) as string;
      const modal = await presentModalConfirm(
        {
          data: {
            item,
            pk: this.pk(),
            uid: value[this.pk()],
          },
        } as unknown as Parameters<typeof presentModalConfirm>[0],
        ActionRoles.delete,
        this.injector
      );
      await modal.present();
      const { role } = await modal.onDidDismiss();
      if (role === ActionRoles.confirm) return this.handleRemoveItem(index, true, value);
      return;
    }
    this.items = this.items.filter((_, i) => i !== index);

    if (this.fieldValue.length) {
      if (formArray.length === 1) {
        const currentGroup = formArray.at(0) as FormGroup;
        Object.keys(currentGroup?.controls || {}).forEach((controlName) => {
          currentGroup.get(controlName)?.setValue(undefined);
        });
      } else {
        formArray.removeAt(index);
      }
      this.setValue();
    }
    if (repository && this.isPersisted(value)) {
      this.handleEmitEvent(value || {}, OperationKeys.DELETE as CrudOperations);
    }
    if (this.items.length > 0) {
      const hasTrailingGroup = formArray.length > this.items.length;
      const maxLimit = this.max();
      if (!hasTrailingGroup && (!maxLimit || formArray.length < maxLimit)) {
        NgxFormService.addGroupToParent(formArray);
      }
      this.activeFormGroupIndex = Math.max(formArray.length - 1, 0);
      this.activePage = this.activatePage();
    } else {
      this.handleClear();
    }
  }

  /**
   * @description Toggles the per-item actions dropdown for one list item.
   * @summary TailAdmin-style "more options" affordance: stops propagation so the
   * `document:click` closer does not immediately re-close the menu, and keeps a single
   * menu open at a time.
   *
   * @param {number} index - The index of the item whose menu was toggled.
   * @param {Event} event - DOM click event from the dots trigger.
   * @returns {void}
   * @memberOf DcfFieldsetComponent
   */
  /**
   * @description Operations granted to the inner list item when items are editable.
   * @summary READ keeps the item non-mutable click behavior inert, UPDATE renders the Edit
   * action and DELETE the Remove action in the item's popover.
   * @type {CrudOperations[]}
   * @memberOf DcfFieldsetComponent
   */
  protected readonly readUpdateDeleteOperations: CrudOperations[] = [
    OperationKeys.READ,
    OperationKeys.UPDATE,
    OperationKeys.DELETE,
  ];

  /**
   * @description Operations granted to the inner list item when items are read-only.
   * @summary Same as {@link DcfFieldsetComponent.readUpdateDeleteOperations} without UPDATE,
   * mirroring the previous `editable()` gate on the Edit menu entry.
   * @type {CrudOperations[]}
   * @memberOf DcfFieldsetComponent
   */
  protected readonly readDeleteOperations: CrudOperations[] = [OperationKeys.READ, OperationKeys.DELETE];

  /**
   * @description Handles a CRUD action emitted by an item's `ngx-decaf-list-item`.
   * @summary Maps the list-item event (`update`/`delete`) back onto the fieldset's item
   * handlers; READ clicks (the item is rendered non-clickable) are ignored.
   *
   * @param {number} index - The index of the item that raised the action.
   * @param {IListItemCustomEvent} event - The event emitted by the list item.
   * @returns {Promise<void>}
   * @memberOf DcfFieldsetComponent
   */
  async handleItemAction(index: number, event: IListItemCustomEvent): Promise<void> {
    if (event.action === OperationKeys.UPDATE) {
      this.handleMenuUpdate(index);
      return;
    }
    if (event.action === OperationKeys.DELETE) {
      await this.handleMenuRemove(index);
    }
  }

  handleToggleActions(index: number, event: Event): void {
    event.stopPropagation();
    this.openActionsIndex = this.openActionsIndex === index ? null : index;
  }

  /**
   * @description Closes any open actions dropdown when clicking outside of one.
   * @summary The menu panel itself stops click propagation, so only outside clicks and
   * trigger toggles reach this listener.
   *
   * @returns {void}
   * @memberOf DcfFieldsetComponent
   */
  @HostListener('document:click')
  handleDocumentClick(): void {
    this.openActionsIndex = null;
  }

  /**
   * @description Runs the item edit flow from the actions dropdown menu.
   * @summary Closes the menu, then delegates to `handleUpdateItem`.
   *
   * @param {number} index - The index of the item to edit.
   * @returns {void}
   * @memberOf DcfFieldsetComponent
   */
  handleMenuUpdate(index: number): void {
    this.openActionsIndex = null;
    this.handleUpdateItem(index);
  }

  /**
   * @description Runs the item removal flow from the actions dropdown menu.
   * @summary Closes the menu, then delegates to `handleRemoveItem` (which still goes
   * through the delete-confirmation modal for persisted items).
   *
   * @param {number} index - The index of the item to remove.
   * @returns {Promise<void>}
   * @memberOf DcfFieldsetComponent
   */
  async handleMenuRemove(index: number): Promise<void> {
    this.openActionsIndex = null;
    await this.handleRemoveItem(index);
  }

  /**
   * @description Handles reordering of items within the fieldset list.
   * @summary Processes drag-and-drop reorder events from the ion-reorder-group component.
   * Updates both the display items array and the underlying value array to maintain
   * consistency between UI state and data state. Preserves item indices after reordering.
   *
   * @param {CustomEvent<ItemReorderEventDetail>} event - Ionic reorder event containing source and target indices
   * @returns {void}
   * @memberOf DcfFieldsetComponent
   *
   * @example
   * ```html
   * <ion-reorder-group (ionItemReorder)="handleReorderItems($event)">
   *   <!-- Reorderable items -->
   * </ion-reorder-group>
   * ```
   */
  /**
   * @description Moves an item through the keyboard path of the reorder handle.
   * @summary ArrowUp/ArrowDown handler (A8): delegates to the same reorder pipeline as pointer
   * drag by synthesizing the item-reorder event, then moves focus to the handle slot where the
   * pressed item landed. Drag behaviour is untouched.
   * @param {Event} event - The originating keyboard event, prevented from scrolling.
   * @param {number} index - Current slot of the item being moved.
   * @param {number} direction - `-1` to move up, `1` to move down.
   * @return {void}
   */
  handleKeyReorder(event: Event, index: number, direction: -1 | 1): void {
    event.preventDefault();
    if (this.updatingItem) return;
    const target = index + direction;
    if (target < 0 || target >= this.items.length) return;
    this.handleReorderItems({
      detail: { from: index, to: target, complete: () => undefined },
    } as CustomEvent<ItemReorderEventDetail>);
    // The items @for tracks index+title, so the reorder re-creates the handle nodes; focus
    // must land after change detection rebuilt the list, not on the doomed node.
    // currentTarget is nulled once dispatch ends, so resolve the group up front.
    const group = (event.currentTarget as HTMLElement).closest('ion-reorder-group');
    setTimeout(() => {
      const handles = group?.querySelectorAll<HTMLButtonElement>('[data-fieldset-handle] button');
      handles?.[target]?.focus();
    }, 0);
  }

  handleReorderItems(event: CustomEvent<ItemReorderEventDetail>): void {
    const fromIndex = event.detail.from;
    const toIndex = event.detail.to;

    const items = [...this.items]; // visual data
    const formArray = this.formGroup as FormArray; // FormArray

    if (fromIndex !== toIndex) {
      this.items = [];
      // reorder visual data
      const itemToMove = items.splice(fromIndex, 1)[0];
      items.splice(toIndex, 0, itemToMove);
      items.forEach((item, index) => ((item as KeyValue)['index'] = index + 1));

      // reorder FormArray controls
      const controlToMove = formArray.at(fromIndex);
      formArray.removeAt(fromIndex);
      formArray.insert(toIndex, controlToMove);
      // keeps the value model aligned with the new control order (AC 10)
      this.setValue();
    }
    this.items = [...(items as IFieldSetItem[])];
    event.detail.complete();
  }

  /**
   * @description Emits the DELETE submit event for repository-backed removals.
   * @summary Emits only when a repository is bound, the operation is UPDATE and the removed
   * value is persisted (non-empty pk under an explicitly bound pk input) — local-only rows
   * never trigger repository calls (door 4).
   *
   * @param {KeyValue} value - The removed entry value.
   * @param {CrudOperations} operation - The operation role of the event.
   * @returns {void}
   * @memberOf DcfFieldsetComponent
   */
  handleEmitEvent(value: KeyValue, operation: CrudOperations): void {
    if (this.boundRepository() && this.operation() === OperationKeys.UPDATE && this.isPersisted(value)) {
      this.listenEvent.emit({
        name: ComponentEventNames.Submit,
        role: operation,
        component: this.name(),
        handler: this.handlers()[ComponentEventNames.Submit] || undefined,
        data: value,
        context: {
          repository: this.boundRepository() as DecafRepository<Model>,
          modelName: this.name(),
        },
      });
    }
  }

  /**
   * @description Activates the form area and wires the active group into the children.
   * @summary Opens the fieldset and maps the child metadata with the active group index,
   * the selected group/control/value bindings and the `arrayItem` context marker so the inner
   * layout renders the active group, and re-resolves that group when editing multiple entries.
   * Each child's declared `props.multiple` (value multiplicity) is preserved untouched. Kept local
   * instead of overriding the base `getActivePage(page)` signature (MIGRATION NOTES 2).
   *
   * @return {UIModelMetadata[]} The child metadata list backing the active page.
   * @memberOf DcfFieldsetComponent
   */
  protected activatePage(): UIModelMetadata[] {
    this.activePage = undefined;
    this.isOpen = true;
    this.changeDetectorRef.detectChanges();
    const childrenList = (this.children() || []) as UIModelMetadata[];
    const parentHidden = this.visibility()?.hidden === true || isDefinitionVisibilityHidden(this.props());
    const parentIncludeHidden =
      this.includeHidden() ||
      this.props()?.['includeHidden'] === true ||
      this.session()?.globals?.['includeHidden'] === true;
    const activeGroup =
      this.multiple() && [OperationKeys.CREATE, OperationKeys.UPDATE].includes(this.operation() as OperationKeys)
        ? (this.getFormArrayIndex(this.activeFormGroupIndex) as FormGroup | undefined)
        : undefined;
    return childrenList
      .filter(
        (child) =>
          !resolveDefinitionVisibility(child as unknown as KeyValue, {
            inheritedHidden: parentHidden,
            inheritedIncludeHidden: parentIncludeHidden,
          }).shouldSkip
      )
      .map((child) => ({
        ...(child as KeyValue),
        props: {
          ...((child as KeyValue)['props'] || {}),
          ...(parentHidden ? { visibility: { hidden: true } } : {}),
          ...(parentIncludeHidden ? { includeHidden: true } : {}),
          ...(activeGroup
            ? {
                formGroup: activeGroup,
                formControl: activeGroup.get((child as KeyValue)['props']?.['name']),
                value: activeGroup.get((child as KeyValue)['props']?.['name'])?.value,
              }
            : {}),
          activeFormGroupIndex: this.activeFormGroupIndex,
          arrayItem: this.multiple(),
        },
      })) as UIModelMetadata[];
  }

  /**
   * @description Processes and stores a new or updated value in the fieldset.
   * @summary Reads the parent `FormArray` group values, keeps the ones carrying data, and
   * derives the display items from them. Clears the updating marker afterwards.
   *
   * @returns {void}
   * @private
   * @memberOf DcfFieldsetComponent
   */
  private setValue(): void {
    const formGroup = this.formGroup as FormArray;
    if (formGroup?.length) {
      const lastIndex = formGroup.length - 1;
      const value = formGroup.controls
        .filter((group, index) => {
          const groupValue = group.getRawValue() as KeyValue;
          return (
            group.disabled ||
            group.valid ||
            this.isPersisted(groupValue) ||
            (index < lastIndex && this.hasValue(groupValue))
          );
        })
        .map(({ value }) => value)
        .filter((v) => this.hasValue(v as KeyValue));
      this.value.set(value as KeyValue[]);
      this.getItems(value as KeyValue[]);
    }
    this.updatingItem = undefined;
  }

  /**
   * @description Maps stored values into the display items.
   * @summary Filters values without usable entries and maps each one through the mapper
   * (first key to `title`, second to `description`, 1-based `index` from position).
   *
   * @param {KeyValue[]} value - The stored values.
   * @returns {void}
   * @private
   * @memberOf DcfFieldsetComponent
   */
  private getItems(value: KeyValue[]): void {
    if (value) {
      if (!Array.isArray(value)) {
        value = [value];
      }
      this.items = [
        ...value
          .filter((v) => {
            return Object.entries(v).some(([k, v]) => k !== 'index' && v !== undefined && String(v).trim().length);
          })
          .map((v, index) => {
            const item = {
              ...itemMapper(Object.assign({}, v), (this.mapper() || {}) as KeyValue, {
                [this.pk()]: this.pk() || undefined,
              }),
            };
            return {
              ...item,
              index: index + 1,
            } as IFieldSetItem;
          }),
      ];
    }
  }

  /**
   * @description Automatically configures the field mapping based on the value structure.
   * @summary Analyzes the provided value object to determine the display mapping: the pk
   * (preset or derived from the first key) backs `title`, the second distinct key backs
   * `description`, and `index` maps to itself (MIGRATION NOTES 3).
   *
   * @param {KeyValue} value - Sample value object used to determine field mappings
   * @returns {KeyValue} The configured mapper object
   * @private
   * @memberOf DcfFieldsetComponent
   */
  private getMapper(value: KeyValue): KeyValue {
    const mapper = { ...(this.mapper() || {}) } as KeyValue;
    if (!this.pk()) this.pk.set(Object.keys(value)[0]);
    if (!mapper['title']) mapper['title'] = this.pk();
    mapper['index'] = 'index';
    if (!mapper['description']) {
      const second = Object.keys(value).find((key) => key !== mapper['title']);
      if (second) mapper['description'] = second;
    }
    this.mapper.set(mapper as MapperLike);
    return mapper;
  }
}
