/**
 * @module lib/components/filter/filter.component
 * @description Filter component module.
 * @summary Provides `DcfFilterComponent`, a three-step filter builder (index → condition →
 * value) with suggestion dropdown, removable chips, a sort picker and an embedded searchbar
 * fallback. It emits `IFilterQuery` envelopes through `filterEvent` for repository queries.
 *
 * @link {@link DcfFilterComponent}
 */

/*
 * MIGRATION NOTES (from for-angular filter.component.ts / html / scss):
 *
 * 1. Upstream resolved indexes through the repository-directive chain (`super.getIndexes`)
 *    and the pk through `this.repository.class`. Neither exists on `DcfBaseDirective`, so
 *    indexes come from `Object.keys(Model.indexes(model) || {})` on the bound model and the pk
 *    from `getModelAndRepository(...).pk` — the searchbar-spec door-3 precedent (plan doors 1
 *    and 4).
 * 2. Upstream `@Input()` properties are signal inputs here (repo-wide convention). Input
 *    signals are read-only, so the merged caller+index sort list (upstream reassigned the
 *    `sortOptions` input in place) lives in `mergedSortOptions`, which `getKeyTranslation` and
 *    the sort select read. The inherited `value` is a narrowed writable model following the
 *    searchbar precedent, carrying the same `ModelSignal` invariance cast; reassignments use
 *    `.set('')`.
 * 3. Upstream's `destroySubscriptions$` + `takeUntil` teardown becomes `takeUntilDestroyed()`.
 *    Both subscriptions (the debounced window resize and the NavigationStart reset) live in the
 *    constructor, the only injection context available to them; `ngOnDestroy` keeps the base
 *    lifecycle plus the upstream `clear()` semantics (plan door 5).
 * 4. Template adaptations: the `buttonFill`/`fill`/`slot` icon bindings are dropped (the local
 *    `ngx-decaf-icon` declares no such inputs — the `button` input and `(click)` stay); the
 *    duplicate inner `[id]="uid"` is dropped (the base host already binds it, pagination
 *    precedent); a `(focus)` binding joins upstream's `(click)` on the input so the focused-input
 *    criterion holds for keyboard focus; the value-chip remove target is narrowed with an `@if`
 *    alias for strict templates; and the direction icon compares against `OrderDirection.DSC`
 *    instead of upstream's raw `'desc'` string.
 * 5. `handleSearch` forwards the possibly-undefined searchbar value through the door-2
 *    `output<string>()` contract with an `as string` cast at the emit site.
 * 6. The upstream `@ViewChild` ElementRef query on `#optionsFilterElement` becomes the signal
 *    `viewChild`; `filterOptions` guards the possibly-undefined signal where upstream assumed
 *    the element existed.
 * 7. Upstream's no-suggestions entry restored the full list with an inline template assignment
 *    (`filteredOptions = options; value = ''`). `value` is a writable model here, so the
 *    assignment moves into the `restoreSuggestions` handler.
 * 8. Upstream's `ngOnDestroy` → `clear()` → `reset()` chain wrote the model and scheduled a
 *    submit after teardown; the upstream `EventEmitter` silently dropped both, while a local
 *    `output()` ref raises NG0953 for post-destroy emits. The filter state is cleared
 *    synchronously inside `ngOnDestroy` (before the base lifecycle, whose `value.set` still
 *    runs while the outputs are alive) and `submit()` skips emissions once `destroyed` flips —
 *    the clear semantics stay, the dead write and the dead emit go.
 * 9. The input's static `dcf-filter-field` id becomes `dcf-filter-field-<uid>`: multiple filter
 *    instances on one page would repeat the static id document-wide (and jsdom's id-cached
 *    selectors return stale elements across fixtures), so the builder's unique uid suffixes it.
 *    The focus query and the MIGRATION NOTES 6 viewChild keep working off the builder subtree.
 * 10. Review fixes (2026-09-22) deviate from upstream on purpose: the in-progress item only
 *     joins `filterValue` when it completes at step 3 (upstream pushed it at step 1, leaving
 *     partial items the chip-removal filter could orphan); chip removal is positional
 *     (`removeFilter(index)` via the template's `$index`) instead of value-matched (upstream's
 *     cleanString match dropped every chip sharing the value); removing a chip always resets
 *     the step counter and `lastFilter` (upstream only when the collection emptied, leaving the
 *     mid-build state machine stale); a second filter is rejected when `multiple` is false
 *     (upstream let stale step-0 option clicks start a new build); `submit()` emits only
 *     complete items as a copy (upstream leaked the live array and could emit partials);
 *     Backspace resets through `reset()` only when the input is empty (upstream's
 *     `clear(value)` wiped every filter silently); and both dropdown branches render the
 *     translated option label through a shared `ng-template` (desktop showed the raw key).
 * 11. Because the commit-only push (note 10) removed upstream's mid-build chip preview
 *     (upstream rendered the index and condition from the item it pushed at step 1), the
 *     preview is restored from the draft state instead: while `step > 1` the template renders
 *     `lastFilter.index` / `lastFilter.condition` as `dcf-filter-draft` chips after the
 *     committed ones, so `filterValue` keeps holding committed filters only. As upstream, the
 *     draft chips carry no close icon; Backspace on an empty input cancels the draft through
 *     `cancelDraft()` (step 1, empty `lastFilter`, cleared options) while building, without
 *     touching committed filters, before falling back to `reset()` when idle.
 * 12. The sort selector renders through the library's own `ngx-decaf-select` (2026-09-22 style
 *     alignment): upstream's `ion-select` diverged visually from the Tailwind-first form
 *     elements, and `handleSortChange` now consumes the standard `changeEvent` detail
 *     (`InputChangeEventDetail`) instead of an `ionChange` CustomEvent. The free-text input
 *     stays native on purpose: the filter's suggestion dropdown, imperative focus/blur and
 *     the chips+input composite box depend on owning the raw element, so the INPUT aspect
 *     (border, radius, ring, surface) is carried by the `.dcf-filter` container instead.
 */

import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  OnInit,
  computed,
  input,
  model,
  model as ngModel,
  output,
  signal,
  viewChild,
  type ModelSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NavigationStart } from '@angular/router';
import { OrderDirection } from '@decaf-ts/core';
import { Model } from '@decaf-ts/decorator-validation';
import type { InputChangeEventDetail } from '@ionic/angular';
import { IonChip } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, fromEvent } from 'rxjs';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { Dynamic } from '../../engine/decorators';
import { getModelAndRepository } from '../../engine/helpers';
import { getWindow, getWindowWidth } from '../../shared/helpers';
import type { IFilterQuery, IFilterQueryItem } from '../../shared/interfaces';
import type { FilterCondition } from '../../shared/types';
import { DcfSelectComponent } from '../form-elements/select/select.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfSearchbarComponent } from '../searchbar/searchbar.component';
import type { IFilterTheme } from './theme';
import { filterTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Advanced filter component for creating dynamic search filters with step-by-step construction.
 * @summary This component provides a comprehensive filtering interface that allows users to build
 * complex search criteria using a three-step approach: select index → select condition → enter value.
 * It supports filtering by multiple field indexes, comparison conditions, and values, displaying
 * selected filters as removable chips. The component is responsive and includes auto-suggestions
 * with keyboard navigation support.
 *
 * @example
 * ```html
 * <ngx-decaf-filter
 *   [model]="CategoryModel"
 *   [conditions]="['Equal', 'Contains', 'Greater Than', 'Less Than']"
 *   [disableSort]="false"
 *   (filterEvent)="onFiltersChanged($event)">
 * </ngx-decaf-filter>
 * ```
 *
 * @mermaid
 * sequenceDiagram
 *   participant U as User
 *   participant F as DcfFilterComponent
 *   participant P as Parent Component
 *
 *   U->>F: Focus input field
 *   F->>F: handleFocus() - Show available indexes
 *   U->>F: Select index (e.g., "name")
 *   F->>F: addFilter() - Step 1 completed
 *   F->>F: Show available conditions
 *   U->>F: Select condition (e.g., "Contains")
 *   F->>F: addFilter() - Step 2 completed
 *   F->>F: Show value input prompt
 *   U->>F: Enter value and press Enter
 *   F->>F: addFilter() - Step 3 completed
 *   F->>F: Create complete filter object
 *   F->>P: Emit filterEvent with new filter array
 *   F->>F: Reset to step 1 for next filter
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-filter',
  templateUrl: './filter.component.html',
  styleUrl: './filter.component.scss',
  standalone: true,
  imports: [
    FormsModule,
    TranslatePipe,
    IonChip,
    NgTemplateOutlet,
    DcfSearchbarComponent,
    DcfIconComponent,
    DcfSelectComponent,
  ],
})
export class DcfFilterComponent extends DcfBaseDirective implements OnInit {
  /**
   * @description Template class hooks of the filter component.
   * @summary Carries the theme map consumed by the template (grid shell, filter box, chips,
   * suggestion dropdown, icon columns and sort area).
   *
   * @type {IFilterTheme}
   * @memberOf DcfFilterComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IFilterTheme>>}
   */
  readonly theme = input<Partial<IFilterTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IFilterTheme>}
   */
  protected readonly resolvedTheme = computed<IFilterTheme>(() => mergeTheme<IFilterTheme>(filterTheme, this.theme()));

  /**
   * @description Name identifier for the component instance.
   * @summary Overrides the base input to default to `'FilterComponent'`, anchoring locale
   * resolution to the `component.filter.*` catalog keys without relying on the
   * minification-fragile constructor-name fallback (plan door 1).
   * @type {InputSignal<string>}
   * @default 'FilterComponent'
   * @memberOf DcfFilterComponent
   */
  override readonly name = input<string>('FilterComponent');

  /**
   * @description Allows multiple filters to be added.
   * @summary When true, users can add multiple filters; when false, only one filter is allowed.
   *
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfFilterComponent
   */
  readonly multiple = input<boolean>(true);

  /**
   * @description Available comparison conditions for filters.
   * @summary Defines the list of comparison operators that can be used when creating filters.
   * These conditions determine how the filter value is compared against the field value.
   * Common conditions include equality, containment, and numerical comparison operations.
   *
   * @type {InputSignal<FilterCondition[]>}
   * @default ['Equal', 'Contains', 'Not Contains', 'Greater Than', 'Less Than', 'Not Equal']
   * @memberOf DcfFilterComponent
   */
  readonly conditions = input<FilterCondition[]>([
    'Equal',
    'Contains',
    'Not Contains',
    'Greater Than',
    'Less Than',
    'Not Equal',
  ]);

  /**
   * @description Caller-provided sorting options for the filtered data.
   * @summary Defines the extra field labels that can be used for sorting the filtered results,
   * merged with the translated model indexes when sorting is enabled. Read-only input: the
   * merged list lives in `mergedSortOptions` (MIGRATION NOTES 2).
   *
   * @type {InputSignal<Object[]>}
   * @default []
   * @memberOf DcfFilterComponent
   */
  readonly sortOptions = input<{ label: string; value: string }[]>([]);

  /**
   * @description Controls whether sorting functionality is disabled.
   * @summary When set to true, prevents the automatic merging of sort and indexes arrays,
   * effectively disabling sorting capabilities. This is useful when you want to provide
   * filtering without sorting options.
   *
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfFilterComponent
   */
  readonly disableSort = input<boolean>(false);

  /**
   * @description Reference to the dropdown options container element.
   * @summary Signal view child used to access and manipulate the dropdown options element
   * for highlighting filtered items and managing visual feedback during option selection.
   * This element contains the filterable suggestions that users can interact with.
   *
   * @type {Signal<ElementRef | undefined>}
   * @memberOf DcfFilterComponent
   */
  readonly optionsFilterElement = viewChild('optionsFilterElement', { read: ElementRef });

  /**
   * @description Current window width for responsive behavior.
   * @summary Stores the current browser window width in pixels. This value is initialized on
   * `ngOnInit` and updated on debounced window resize events to enable responsive filtering
   * behavior and layout adjustments based on available screen space.
   *
   * @type {number}
   * @memberOf DcfFilterComponent
   */
  windowWidth: number = 0;

  /**
   * @description Render version bump for zoneless hosts.
   * @summary The builder state lives in plain properties (upstream contract), which zone-based
   * hosts re-render for free but a zoneless host (storybook runs without zone.js) never
   * schedules a cycle for. Every mutator bumps this signal and the template reads it through
   * the panel computeds, so the dropdown re-renders in both worlds.
   * @type {Signal<number>}
   * @memberOf DcfFilterComponent
   */
  readonly viewVersion = signal(0);

  /**
   * @description The suggestion entries rendered by the dropdown panel.
   * @summary Reads the render version so the panel re-renders when a mutator bumps it.
   * @type {ComputedSignal<string[]>}
   * @memberOf DcfFilterComponent
   */
  readonly panelItems = computed<string[]>(() => {
    this.viewVersion();
    return this.filteredOptions;
  });

  /**
   * @description Whether the dropdown panel renders.
   * @summary Mirrors the upstream `options.length > 0` visibility check, version-gated the
   * same way as {@link panelItems}.
   * @type {ComputedSignal<boolean>}
   * @memberOf DcfFilterComponent
   */
  readonly panelActive = computed<boolean>(() => {
    this.viewVersion();
    return this.options.length > 0;
  });

  /** Whether the suggestion listbox is currently exposed to users. */
  readonly suggestionsVisible = computed<boolean>(() => {
    this.viewVersion();
    return this.dropdownOpen && this.panelActive();
  });

  /**
   * @description The indexed fields of the bound model.
   * @summary Resolved during initialization from `Model.indexes` when a model instance is
   * available; drives the three-step builder options and, with the sort options, the sort
   * select. Component-local (L-011): the filter only reads indexes and the pk.
   * @type {string[]}
   * @memberOf DcfFilterComponent
   */
  indexes: string[] = [];

  /**
   * @description Available options for the current filter step.
   * @summary Contains the list of options available for selection in the current step.
   * This array changes dynamically based on the current step: indexes → conditions → empty for value input.
   *
   * @type {string[]}
   * @default []
   * @memberOf DcfFilterComponent
   */
  options: string[] = [];

  /**
   * @description Filtered options based on user input.
   * @summary Contains the subset of options that match the current user input for real-time
   * filtering. This array is updated as the user types to show only relevant suggestions
   * in the dropdown menu.
   *
   * @type {string[]}
   * @default []
   * @memberOf DcfFilterComponent
   */
  filteredOptions: string[] = [];

  /** Index of the option currently exposed through aria-activedescendant. */
  activeOptionIndex = -1;

  /**
   * @description Complete filter objects created by the user.
   * @summary Array of complete filter objects, each containing index, condition, and value properties.
   * These represent the active filters that can be applied to data operations.
   *
   * @type {IFilterQueryItem[]}
   * @default []
   * @memberOf DcfFilterComponent
   */
  filterValue: IFilterQueryItem[] = [];

  /**
   * @description Current filter being constructed.
   * @summary Temporary object that accumulates filter properties (index, condition, value)
   * during the three-step filter creation process. Gets added to filterValue when complete.
   *
   * @type {IFilterQueryItem}
   * @default {}
   * @memberOf DcfFilterComponent
   */
  lastFilter: IFilterQueryItem = {};

  /**
   * @description Current step in the filter creation process.
   * @summary Tracks the current step of filter creation: 1 = index selection, 2 = condition selection,
   * 3 = value input. Automatically resets to 1 after completing a filter.
   *
   * @type {number}
   * @default 1
   * @memberOf DcfFilterComponent
   */
  step: number = 1;

  /**
   * @description Controls dropdown visibility state.
   * @summary Boolean flag that determines whether the options dropdown is currently visible.
   * Used to manage the dropdown's open/close state and coordinate with focus/blur events.
   *
   * @type {boolean}
   * @default false
   * @memberOf DcfFilterComponent
   */
  dropdownOpen: boolean = false;

  /**
   * @description Current sorting field value.
   * @summary Stores the field name currently selected for sorting operations.
   * This value determines which field is used to order the filtered results.
   * Defaults to 'id' and can be changed through the sort dropdown selection; initialization
   * defaults it to the model pk when one resolves and sorting is enabled.
   *
   * @type {string}
   * @default 'id'
   * @memberOf DcfFilterComponent
   */
  sortValue: string = 'id';

  /**
   * @description Current sorting direction.
   * @summary Writable model flipped by the direction toggle and carried in every emitted
   * `IFilterQuery` envelope; writable so callers can two-way bind a pinned direction.
   *
   * @type {ModelSignal<OrderDirection>}
   * @default OrderDirection.ASC
   * @memberOf DcfFilterComponent
   */
  readonly sortDirection = model<OrderDirection>(OrderDirection.ASC);

  /**
   * @description Merged sorting options rendered by the sort select.
   * @summary Combines the caller `sortOptions` (translated) with the translated model indexes.
   * Replaces upstream's in-place reassignment of the read-only `sortOptions` input
   * (MIGRATION NOTES 2).
   *
   * @type {Object[]}
   * @default []
   * @memberOf DcfFilterComponent
   */
  mergedSortOptions: { label: string; value: string }[] = [];

  /**
   * @description Current input field value.
   * @summary Stores the current text input value that the user is typing. This value is
   * bound to the input field and is cleared after each successful filter step completion.
   * Narrowed writable model (searchbar precedent, MIGRATION NOTES 2).
   *
   * @type {ModelSignal<string>}
   * @default ''
   * @memberOf DcfFilterComponent
   */
  override readonly value = ngModel<string>('') as unknown as ModelSignal<unknown>;

  /**
   * @description OrderDirection enum exposed to the template.
   * @summary Lets the direction icon compare `sortDirection()` against the enum value instead
   * of a raw string literal (MIGRATION NOTES 4).
   *
   * @type {OrderDirection}
   * @memberOf DcfFilterComponent
   * @return {OrderDirection} The enum itself, for comparisons in the template.
   */
  get OrderDirection(): typeof OrderDirection {
    return OrderDirection;
  }

  /**
   * @description The native input element reference, when the filter renders one.
   * @summary Captured via a view query so `submit()` can focus it after a reset.
   *
   * @type {HTMLInputElement | undefined}
   * @memberOf DcfFilterComponent
   */
  inputElement: HTMLInputElement | undefined = undefined;

  /**
   * @description Whether the component has been destroyed.
   * @summary Set in `ngOnDestroy`; `submit()` checks it so the reset-scheduled submit never
   * emits on a destroyed output ref (MIGRATION NOTES 8).
   *
   * @type {boolean}
   * @memberOf DcfFilterComponent
   */
  private destroyed: boolean = false;

  /**
   * @description Event emitter for filter changes.
   * @summary Emits filter events when the user creates, modifies, or clears filters.
   * The emitted value contains the query envelope with the committed filters (or undefined
   * when filters are cleared) plus the sort configuration. Parent components listen to this
   * event to update their data display (plan door 2).
   *
   * @type {OutputEmitterRef<IFilterQuery | undefined>}
   * @memberOf DcfFilterComponent
   */
  filterEvent = output<IFilterQuery | undefined>();

  /**
   * @description Event emitter for search events.
   * @summary Emits search events when the user interacts with the embedded searchbar.
   * @type {OutputEmitterRef<string>}
   * @memberOf DcfFilterComponent
   */
  searchEvent = output<string>();

  /**
   * @description Creates an instance of DcfFilterComponent.
   * @summary Subscribes the debounced window resize handler that feeds the responsive
   * dropdown breakpoint and resets the component on router NavigationStart, both torn down
   * automatically through `takeUntilDestroyed()` (plan door 5).
   *
   * @memberOf DcfFilterComponent
   */
  constructor() {
    super();
    fromEvent((getWindow() ?? globalThis) as unknown as EventTarget, 'resize')
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe(() => {
        this.windowWidth = getWindowWidth();
      });
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) this.clear();
    });
  }

  /**
   * @description Initializes the component after Angular first displays the data-bound properties.
   * @summary Reads the current window width, resolves the locale from the `name` anchor,
   * resolves the bound model's indexes and configures the merged sort options.
   *
   * @returns {Promise<void>}
   * @memberOf DcfFilterComponent
   */
  async ngOnInit(): Promise<void> {
    this.windowWidth = getWindowWidth();
    this.getLocale(this.name());
    if (this.model()) {
      this.indexes = Object.keys(Model.indexes(this.model() as Model) || {});
    }
    await this.getSortOptions();
  }

  /**
   * @description Retrieves and configures available indexes for filtering and sorting.
   * @summary Merges the caller sort options with the translated model indexes when sorting is
   * enabled and defaults the sort value to the model pk when one resolves. This method sets up
   * the available field options for sorting operations based on the model structure.
   *
   * @returns {Promise<string[]>} The resolved model indexes.
   * @memberOf DcfFilterComponent
   */
  async getSortOptions(): Promise<string[]> {
    const indexes = this.indexes;
    const modelName = this.model()?.constructor?.name || '';
    const translate = async (value: string): Promise<string> => {
      return ((await this.translate(`${modelName ? modelName + '.' : ''}${value}`)) as string).replace(
        `${modelName}.`,
        ''
      );
    };
    if (!this.disableSort()) {
      const options = this.sortOptions().map(async (option) => ({
        label: await translate(option.value),
        value: option.value,
      }));
      const indexOptions = indexes.map(async (value) => ({
        label: await translate(value),
        value,
      }));
      this.mergedSortOptions = [...(await Promise.all(options)), ...(await Promise.all(indexOptions))];
      const props = getModelAndRepository(this.model() as Model);
      if (props) {
        this.sortValue = props.pk || this.sortValue;
      }
    }
    return indexes;
  }

  /**
   * @description Cleanup method called when the component is destroyed.
   * @summary Runs the base lifecycle cleanup and keeps the upstream `clear()` semantics
   * (MIGRATION NOTES 3). Lifecycle-bound subscriptions tear down automatically.
   *
   * @returns {Promise<void>}
   * @memberOf DcfFilterComponent
   */
  override async ngOnDestroy(): Promise<void> {
    this.destroyed = true;
    // Upstream ran clear() here, but clear()'s `value.set` lands in a microtask after the
    // base teardown has flagged the model outputs destroyed and raises NG0953 (MIGRATION
    // NOTES 8): the filter state is therefore cleared synchronously, before the base
    // lifecycle, and the reset-scheduled submit stays behind the `destroyed` guard.
    this.filterValue = [];
    this.options = this.filteredOptions = [];
    this.step = 1;
    this.lastFilter = {};
    await super.ngOnDestroy();
  }

  /**
   * @description Marks the builder view as changed.
   * @summary Bumps the render version (scheduling a zoneless cycle) and flags the tree for the
   * next zone-based pass. Every state mutator calls this.
   * @return {void} Does not return a value.
   */
  private touch(): void {
    this.viewVersion.update((version) => version + 1);
    this.changeDetectorRef.markForCheck();
  }

  /**
   * @description Handles input events from the text field.
   * @summary Processes user input and filters the available options based on the typed value.
   * This method provides real-time filtering of suggestions as the user types in the input field.
   *
   * @param {InputEvent} event - The input event containing the new value
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  handleInput(event: InputEvent): void {
    const { value } = event.target as HTMLInputElement;
    this.filteredOptions = this.filterOptions(value);
    this.activeOptionIndex = -1;
    this.touch();
  }

  /** Handles listbox navigation while focus stays on the filter input. */
  handleComboboxKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.dropdownOpen) {
        event.preventDefault();
        this.options = this.filteredOptions = [];
        this.dropdownOpen = false;
        this.activeOptionIndex = -1;
        this.touch();
      }
      return;
    }

    const count = this.filteredOptions.length;
    if (!count || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;

    event.preventDefault();
    this.dropdownOpen = true;
    if (event.key === 'Home') this.activeOptionIndex = 0;
    else if (event.key === 'End') this.activeOptionIndex = count - 1;
    else if (event.key === 'ArrowDown') this.activeOptionIndex = (this.activeOptionIndex + 1) % count;
    else this.activeOptionIndex = this.activeOptionIndex <= 0 ? count - 1 : this.activeOptionIndex - 1;
    this.touch();
  }

  /** Selects the active suggestion on Enter, retaining the existing free-text behavior otherwise. */
  handleEnter(event: Event): void {
    const activeOption = this.filteredOptions[this.activeOptionIndex];
    if (activeOption !== undefined) {
      event.preventDefault();
      this.activeOptionIndex = -1;
      this.selectOption(activeOption);
      return;
    }
    void this.addFilter(this.value() as string, event);
  }

  /**
   * @description Handles focus events on the input field.
   * @summary Sets up the available options when the input field receives focus and opens the dropdown.
   * If no options are provided, automatically determines the appropriate options based on current step.
   * This method initializes the dropdown with contextually relevant suggestions.
   *
   * @param {string[]} [options] - Optional array of options to display
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  handleFocus(options?: string[]): void {
    if (!options || !options.length) options = this.getOptions();
    this.filteredOptions = this.options = options;
    this.dropdownOpen = true;
    this.activeOptionIndex = -1;
    this.touch();
  }

  /**
   * @description Handles blur events on the input field with delayed closing.
   * @summary Manages the dropdown closing behavior with a delay to allow for option selection.
   * Uses a two-phase approach to prevent premature closing when users click on dropdown options.
   *
   * @param {boolean} [close] - Internal flag to control the closing phase
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  handleBlur(close: boolean = false): void {
    if (!close) {
      this.dropdownOpen = false;
      this.touch();
      setTimeout(() => {
        this.handleBlur(true);
      }, 100);
    } else {
      if (!this.dropdownOpen && this.options.length) {
        setTimeout(() => {
          this.options = [];
          this.dropdownOpen = false;
          // Timers run outside any event context; in a zoneless host nothing else
          // schedules a render for these plain-array writes.
          this.touch();
        }, 50);
      }
    }
  }

  /**
   * @description Resolves the translated label for a given sort key.
   * @summary Looks up the provided key in the merged sort options and returns
   * its translated label when found. Falls back to returning the original key
   * when no matching option exists.
   *
   * @param {string} key - Sort field key to translate
   * @returns {string} Translated label when available, otherwise the original key
   * @memberOf DcfFilterComponent
   */
  getKeyTranslation(key: string): string {
    const option = this.mergedSortOptions.find((option) => option.value === key);
    if (option) {
      return option.label;
    }
    return key;
  }

  /**
   * @description Determines the appropriate options based on the current filter step.
   * @summary Returns the contextually relevant options for the current step in the filter creation process.
   * Step 1 shows indexes, Step 2 shows conditions, Step 3 shows no options (value input).
   *
   * @returns {string[]} Array of options appropriate for the current step
   * @memberOf DcfFilterComponent
   */
  getOptions(): string[] {
    switch (this.step) {
      case 1:
        this.options = this.indexes;
        break;
      case 2:
        this.options = this.conditions();
        break;
      case 3:
        this.options = [];
        break;
    }
    return this.options;
  }

  /**
   * @description Adds a filter step or completes filter creation through a three-step process.
   * @summary Core method for building filters step by step: Step 1 (Index) → Step 2 (Condition) → Step 3 (Value).
   * When all steps are complete, creates a complete filter object and adds it to the filter collection.
   * Handles both keyboard events (Enter to submit when the input is empty) and programmatic calls.
   * The in-progress item only joins `filterValue` when it completes at step 3, and when
   * `multiple` is false a selection is rejected once one complete filter exists (its stale
   * step-0 dropdown options reset to a fresh step 1 instead of starting a second build).
   *
   * @param {string} value - The value to add for the current step
   * @param {CustomEvent} [event] - Optional event (KeyboardEvent triggers submission when value is empty)
   * @returns {Promise<void>}
   *
   * @mermaid
   * sequenceDiagram
   *   participant U as User
   *   participant F as DcfFilterComponent
   *
   *   U->>F: addFilter(value, event)
   *   F->>F: Trim and validate value
   *   alt KeyboardEvent && empty value
   *     F->>F: submit() - Send current filters
   *   else Valid value or step 3
   *     alt Step 1 (Index)
   *       F->>F: lastFilter.index = value
   *       F->>F: options = conditions
   *     else Step 2 (Condition)
   *       F->>F: lastFilter.condition = value
   *       F->>F: options = []
   *     else Step 3 (Value)
   *       F->>F: lastFilter.value = value
   *       F->>F: Add complete filter to filterValue
   *       F->>F: Reset step to 1
   *     end
   *     F->>F: Increment step
   *     F->>F: Clear input & focus
   *     F->>F: Show next options
   *   end
   *
   * @memberOf DcfFilterComponent
   */
  async addFilter(value: string, event?: Event): Promise<void> {
    value = value.trim();
    if (!this.inputElement) this.inputElement = this.viewComponent()?.nativeElement.querySelector('input');
    if (event instanceof KeyboardEvent && !value) {
      this.inputElement?.blur();
      return await this.submit();
    }
    if (!this.multiple() && this.filterValue.length > 0) {
      this.step = 1;
      this.options = [];
      return;
    }
    if ((value && !(event instanceof KeyboardEvent)) || this.step === 3) {
      const filter = this.lastFilter;
      switch (this.step) {
        case 1:
          filter['index'] = value;
          this.options = this.conditions();
          break;
        case 2:
          filter['condition'] = value;
          this.options = [];
          break;
        case 3:
          filter['value'] = value;
          this.options = this.indexes;
          break;
      }
      if (this.step === 3) {
        this.step = 0;
        this.filterValue.push(filter);
        this.lastFilter = {};
        if (this.inputElement) this.inputElement.value = '';
        if (!this.multiple()) {
          if (this.inputElement) this.inputElement.disabled = true;
          this.inputElement?.blur();
          return await this.submit();
        }
      }
      this.step++;
      this.value.set('');
      if (this.options.length) this.handleFocus(this.options);
      (this.viewComponent()?.nativeElement.querySelector('input') as HTMLElement | null)?.focus();
      this.touch();
    }
  }

  /**
   * @description Selects an option from the dropdown suggestions.
   * @summary Handles option selection when a user clicks on a suggestion in the dropdown.
   * This method acts as a bridge between dropdown clicks and the main addFilter logic.
   *
   * @param {string} value - The selected option value
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  selectOption(value: string): void {
    this.activeOptionIndex = -1;
    void this.addFilter(value);
  }

  /**
   * @description Determines if a filter option can be individually removed.
   * @summary Checks whether a filter component should display a close icon for removal.
   * Only value options can be removed individually; index and condition options are part
   * of the complete filter structure and cannot be removed separately.
   *
   * @param {FilterCondition} option - The filter option to check
   * @returns {boolean} True if the option can be cleared individually, false otherwise
   * @memberOf DcfFilterComponent
   */
  allowClear(option: FilterCondition): boolean {
    return this.indexes.indexOf(option as string) === -1 && this.conditions().indexOf(option) === -1;
  }

  /**
   * @description Removes a committed filter by its position in the filter collection.
   * @summary Removes the filter at the provided `filterValue` position, which the value chip's
   * close icon passes as `$index`, so two chips carrying the same value no longer both vanish.
   * Because a chip removal can land while another filter is mid-build, the step counter and
   * `lastFilter` always reset to a fresh step 1, so the next selection starts a new filter
   * instead of writing an index into a stale condition and overwriting a surviving filter.
   *
   * @param {number} index - The `filterValue` position of the filter to remove
   * @returns {void}
   *
   * @mermaid
   * sequenceDiagram
   *   participant U as User
   *   participant F as DcfFilterComponent
   *
   *   U->>F: removeFilter($index)
   *   F->>F: Drop the filter at that position
   *   F->>F: Reset step to 1 and clear lastFilter
   *   F->>F: Clear input value
   *   F->>F: handleFocus(indexes) - Reset to index selection
   *   Note over F: Filter removed and UI reset
   *
   * @memberOf DcfFilterComponent
   */
  removeFilter(index: number): void {
    this.value.set('');
    this.filterValue = this.filterValue.filter((_, i) => i !== index);
    this.step = 1;
    this.lastFilter = {};
    if (this.inputElement) {
      this.inputElement.disabled = false;
      this.handleFocus(this.indexes);
    }
    this.touch();
  }

  /**
   * @description Cancels the in-progress filter build without touching committed filters.
   * @summary Resets the draft state machine (step 1, empty `lastFilter`) and clears the
   * options and input so the next selection starts a fresh filter. The committed
   * `filterValue` is never read or written here; the template renders the draft's index and
   * condition as non-removable `dcf-filter-draft` chips while `step > 1`, and the input's
   * Backspace binding cancels the draft through this method before falling back to `reset()`
   * when idle (MIGRATION NOTES 11).
   *
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  cancelDraft(): void {
    this.step = 1;
    this.lastFilter = {};
    this.options = this.filteredOptions = [];
    this.dropdownOpen = false;
    this.value.set('');
    this.touch();
  }

  /**
   * @description Handles the Backspace key on the filter input.
   * @summary On an empty input, cancels the in-progress draft while building (step 1 with a
   * stale draft resets fully). With text present, does nothing so the native deletion runs —
   * an inline boolean expression here would return `false` and Angular would preventDefault
   * the keydown, blocking the character deletion (upstream called `clear(value)`, which
   * returned void).
   * @return {void} Does not return a value.
   */
  onBackspace(): void {
    if (this.value() !== '') return;
    if (this.step > 1) {
      this.cancelDraft();
    } else {
      this.reset();
    }
  }

  /**
   * @description Resets the component to its initial state.
   * @summary Clears all filter data, options, and resets the step counter to 1.
   * By default submits the cleared state after 100 ms so consumers refresh their data.
   *
   * @param {boolean} [submit] - Whether to submit after the reset (defaults to true)
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  reset(submit: boolean = true): void {
    this.options = this.filteredOptions = this.filterValue = [];
    this.step = 1;
    this.lastFilter = {};
    this.value.set('');
    if (this.inputElement) this.inputElement.disabled = false;
    this.touch();
    if (submit) {
      setTimeout(() => {
        void this.submit();
      }, 100);
    }
  }

  /**
   * @description Clears all filters and notifies parent components.
   * @summary Resets the component state and (through the reset's submit) notifies parent
   * components that all filters have been cleared. This triggers any connected data refresh logic.
   *
   * @param {string} [value] - Optional parameter (currently unused)
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  clear(value?: string): void {
    this.filterValue = [];
    if (!value) this.reset();
  }

  /**
   * @description Submits the current filter collection to parent components.
   * @summary Emits the current filter array to parent components as an `IFilterQuery`
   * envelope carrying the sort configuration; only complete items (index, condition and value
   * present) are emitted, as a copy, so an in-progress build never reaches consumers and the
   * emitted payload cannot be mutated through the live `filterValue`. With no complete filters,
   * `query` is undefined. Clears options after submission when nothing is filtered (plan door 2).
   *
   * @returns {Promise<void>}
   * @memberOf DcfFilterComponent
   */
  override async submit(): Promise<void> {
    if (this.destroyed) return;
    const query = this.filterValue.filter(
      (item) => item['index'] !== undefined && item['condition'] !== undefined && item['value'] !== undefined
    );
    this.filterEvent.emit({
      query: query.length > 0 ? [...query] : undefined,
      sort: {
        value: this.sortValue,
        direction: this.sortDirection(),
      },
    } as IFilterQuery);
    if (this.filterValue.length === 0) this.options = [];
    this.touch();
  }

  /**
   * @description Toggles the sort direction between ascending and descending.
   * @summary Handles sort direction changes by toggling between ASC and DSC values.
   * When the direction changes, automatically triggers a submit to apply the new
   * sorting configuration to the filtered results.
   *
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  handleSortDirectionChange(): void {
    this.sortDirection.set(this.sortDirection() === OrderDirection.ASC ? OrderDirection.DSC : OrderDirection.ASC);
    void this.submit();
  }

  /**
   * @description Handles sort field selection changes from the dropdown.
   * @summary Processes sort field changes when users select a different field
   * from the sort dropdown. Updates the sortValue property and triggers
   * a submit to apply the new sorting configuration if the value has changed.
   *
   * @param {CustomEvent} event - The select change event containing the new sort field value
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  handleSortChange(event: InputChangeEventDetail | { value: (string | number)[] }): void {
    const value = String(event.value);
    if (value !== this.sortValue) {
      this.sortValue = value;
      void this.submit();
    }
  }

  /**
   * @description Options for the sort dropdown rendered by `ngx-decaf-select`.
   * @summary Maps the merged sort options ({@link mergedSortOptions}) into the
     `SelectOption` shape the library select consumes (`text` instead of `label`); the
     labels are already translated.
   * @return {Array.<{value: string, text: string}>}
   * @memberOf DcfFilterComponent
   */
  get sortSelectOptions(): { value: string; text: string }[] {
    return this.mergedSortOptions.map((option) => ({ value: option.value, text: option.label }));
  }

  /**
   * @description Filters available options based on user input with visual highlighting.
   * @summary Performs real-time filtering of available options based on user input.
   * Also handles visual highlighting of matching options in the dropdown. Returns all
   * options if input is less than 2 characters for performance optimization.
   *
   * @param {string | null | undefined} value - The search value to filter by
   * @returns {string[]} Array of filtered options that match the input
   *
   * @mermaid
   * sequenceDiagram
   *   participant U as User
   *   participant F as DcfFilterComponent
   *   participant D as DOM
   *
   *   U->>F: filterOptions(inputValue)
   *   alt inputValue < 2 characters
   *     F->>D: Remove existing highlights
   *     F-->>U: Return all options
   *   else inputValue >= 2 characters
   *     F->>D: Query all option elements
   *     F->>D: Add highlight to first matching option
   *     F->>F: Filter options by substring match
   *     F-->>U: Return filtered options
   *   end
   *
   * @memberOf DcfFilterComponent
   */
  filterOptions(value: string | null | undefined): string[] {
    const optionsElement = this.optionsFilterElement()?.nativeElement;

    if (!value?.length || !value || value.length < 2) {
      const filteredOption = optionsElement?.querySelector('.dcf-filtering-item');
      if (filteredOption) filteredOption.classList.remove('dcf-filtering-item');
      return this.options;
    }
    const options = Array.from(optionsElement?.querySelectorAll('.dcf-item') ?? []) as Element[];
    for (const option of options) {
      const isActive = option.textContent?.toLowerCase().includes(value.toLowerCase());
      if (isActive) {
        option.classList.add('dcf-filtering-item');
        break;
      }
    }
    return this.options.filter((option: string) => option.toLowerCase().includes(value.toLowerCase() as string));
  }

  /**
   * @description Restores the full suggestion list from the no-suggestions entry.
   * @summary Replaces upstream's inline template assignment (`filteredOptions = options;
   * value = ''`) because `value` is a writable model signal here (MIGRATION NOTES 7).
   *
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  restoreSuggestions(): void {
    this.filteredOptions = this.options;
    this.activeOptionIndex = -1;
    this.value.set('');
    this.touch();
  }

  /**
   * @description Handles search events from the integrated searchbar component.
   * @summary Processes search input from the searchbar and emits search events
   * to parent components. This method acts as a bridge between the internal
   * searchbar component and external search event listeners.
   *
   * @param {string | undefined} value - The search value entered by the user
   * @returns {void}
   * @memberOf DcfFilterComponent
   */
  handleSearch(value: string | undefined): void {
    this.searchEvent.emit(value as string);
  }
}
