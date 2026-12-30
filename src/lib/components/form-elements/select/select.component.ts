/**
 * @module lib/components/form-elements/select
 * @description Standalone select dropdown form element component.
 * @summary Exposes {@link DcfSelectComponent}, a single-selection dropdown control extending {@link DcfFormSelectorFieldDirective} configured via {@link SelectOption} items.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { HTML5InputTypes } from '@decaf-ts/ui-decorators';
import type { SelectCustomEvent, SelectInterface } from '@ionic/core';
import { IonSelect, IonSelectOption } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { take, timer } from 'rxjs';
import { DcfFormSelectorFieldDirective } from '../../../directives/form-selector-field/form-selector-field.directive';
import { Dynamic } from '../../../engine/decorators';

import { ActionRoles, SelectFieldInterfaces } from '../../../shared/constants';
import { sanitizeHtml } from '../../../shared/helpers';
import type { SelectOption } from '../../../shared/types';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfOverlayPanelDirective } from '../../../directives/overlay-panel/overlay-panel.directive';
import { getNgxSelectOptionsModal } from '../../modal/modal.component';
import type { ISelectTheme } from './theme';
import { SELECT_SEARCH_THRESHOLD, selectTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/*
 * MIGRATION NOTES (ion-select branch ported from upstream crud-field.component, 2026-10-27):
 * - `boundInterface` casts the resolved interface (which includes the 'modal' pseudo-interface
 *   from SelectFieldInterfaces) to Ionic's SelectInterface union: in the modal branch the click
 *   is intercepted by `handleSelectClick` and the ion-select never presents its own UI, so the
 *   union mismatch is unreachable at runtime.
 * - `getNgxSelectOptionsModal` globals are typed `Partial<DcfListComponent<Model>>`, whose members
 *   are signal inputs in this library; the plain-values globals bag is cast before the call.
 */

/**
 * @description Standalone dropdown selection component.
 * @summary Extends {@link DcfFormSelectorFieldDirective} to provide a combobox dropdown (or `ion-select`) bound to an array of {@link SelectOption} choices, syncing the selected option with the value model signal.
 * @class DcfSelectComponent
 * @example
 * ```html
 * <ngx-decaf-select [options]="optionsList" [(value)]="selectedItem"></ngx-decaf-select>
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfSelectComponent: Select option in dropdown
 *   DcfSelectComponent->>DcfSelectComponent: handleSelect(optionValue, event)
 *   DcfSelectComponent->>DcfSelectComponent: value.set(optionValue)
 *   DcfSelectComponent-->>User: Value model updated
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-select',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    IonSelect,
    IonSelectOption,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfIconComponent,
    DcfOverlayPanelDirective,
  ],
  templateUrl: './select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfSelectComponent extends DcfFormSelectorFieldDirective {
  private readonly hostElement = inject(ElementRef<HTMLElement>);

  /**
   * @description Select interface constants exposed to the template.
   * @summary Mirrors the shared `HTML5InputTypes` exposure pattern of {@link DcfFormFieldDirective}:
   * lets the template compare {@link resolvedInterface} against `SelectFieldInterfaces.MODAL`
   * without importing the constant there.
   * @return {SelectFieldInterfaces} The constant itself, for comparisons in the template.
   */
  protected get SelectFieldInterfaces(): typeof SelectFieldInterfaces {
    return SelectFieldInterfaces;
  }

  /** Caller-provided description ids, combined with the rendered error id and the helper id. */
  ariaDescribedBy = input<string | undefined>(undefined);
  /**
   * Combines caller descriptions with the validation error and the helper without duplicate
   * IDs. Order is always: caller ids, then `<inputId>-error` while `error()` is set and the error element renders, then
   * `<inputId>-helper` LAST (the same order the text input reference uses). A helper id arriving
   * through `ariaDescribedBy` (the crud-field pass-through) is moved to the end. Attribute
   * omitted when empty.
   */
  readonly resolvedAriaDescribedBy = computed(() => {
    const helperId = this.helperDomId();
    const callerIds = (this.ariaDescribedBy() ?? '').trim().split(/\s+/).filter(Boolean);
    const callerHasHelper = callerIds.includes(helperId);
    const ids = callerIds.filter((id) => id !== helperId);
    if (this.error() && (this.inCrudField || this.formControl())) ids.push(this.errorDomId());
    if (callerHasHelper || this.hint() || this.helperText()) ids.push(helperId);
    return [...new Set(ids)].join(' ') || null;
  });

  /** When enabled, the host retains ownership of the rendered value after user changes. */
  controlled = input(false);
  private readonly controlledFormValue = signal<unknown>(undefined);
  readonly controlledFormBound = computed(() =>
    Boolean(this.formControl() ?? this.resolvedFormGroup?.get(this.controlLookupPath()))
  );
  readonly displayedValue = computed(() =>
    this.controlled() && this.controlledFormBound() ? this.controlledFormValue() : this.value()
  );

  /**
   * @description Whether the select renders the custom combobox dropdown (default) or an `ion-select`.
   * @summary Defaults to `true`: a combobox trigger with a listbox panel (search box above
   * {@link SELECT_SEARCH_THRESHOLD} options). When `false`, the field renders an `ion-select`
   * instead (the upstream crud-field control surface), including the interface switching scheme below.
   */
  native = input<boolean>(true);

  /**
   * @description Builds the component and wires the controlled-value mirror, the ion-select change
   * guard, the search focus and the active-option scrolling.
   * @summary The controlled mirror follows the bound control; the ion-select guard re-routes its
   * `ionChange` through {@link handleIonChange} while `controlled`; opening a searchable panel
   * focuses its search box; the keyboard-active option is kept in view.
   */
  constructor() {
    super();
    effect((onCleanup) => {
      const control = this.activeControl();
      if (!control) return;
      this.controlledFormValue.set(control.value);
      const subscription = control.valueChanges.subscribe((value) => this.controlledFormValue.set(value));
      onCleanup(() => subscription.unsubscribe());
    });
    effect((onCleanup) => {
      const handleControlledIonChange = (event: Event): void => {
        if (
          !this.controlled() ||
          event.target !== (this.hostElement.nativeElement as HTMLElement).querySelector('ion-select')
        )
          return;
        event.stopImmediatePropagation();
        this.handleIonChange(event as SelectCustomEvent);
      };
      document.addEventListener('ionChange', handleControlledIonChange, true);
      onCleanup(() => document.removeEventListener('ionChange', handleControlledIonChange, true));
    });
    effect(() => {
      const search = this.searchEl();
      if (this.isOpen() && search) untracked(() => search.nativeElement.focus());
    });
    effect(() => {
      if (!this.isOpen()) return;
      const id = this.activeOptionId();
      // The row only exists after the panel renders: scroll on the next macrotask.
      setTimeout(() =>
        (this.hostElement.nativeElement as HTMLElement).querySelector(`[id="${id}"]`)?.scrollIntoView?.({
          block: 'nearest',
        })
      );
    });
  }

  /** @description Theme class map consumed by the select template. */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ISelectTheme>>}
   */
  readonly theme = input<Partial<ISelectTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ISelectTheme>}
   */
  protected readonly resolvedTheme = computed<ISelectTheme>(() => mergeTheme<ISelectTheme>(selectTheme, this.theme()));

  /** @description Whether the combobox panel is open (shared with the multi-select). */
  isOpen = signal(false);

  /** @description Index, in {@link visibleOptions}, of the keyboard-active option (shared with the multi-select). */
  activeIndex = signal(0);

  /** @description Current search term typed in the panel search box. */
  searchTerm = signal('');

  /** @description Combobox trigger element, refocused by {@link handleEscape} and after a selection. */
  comboboxEl = viewChild<ElementRef<HTMLElement>>('comboboxEl');

  /** @description Search box element, focused when a searchable panel opens. */
  searchEl = viewChild<ElementRef<HTMLInputElement>>('searchEl');

  /** @description Whether the panel renders its search box: more than {@link SELECT_SEARCH_THRESHOLD} options. */
  readonly searchable = computed(() => (this.resolvedOptions()?.length ?? 0) > SELECT_SEARCH_THRESHOLD);

  /**
   * @description Options matching the search term (case-insensitive on the rendered text).
   * @summary The full option list while the term is empty.
   */
  readonly visibleOptions = computed(() => {
    const options = this.resolvedOptions() ?? [];
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return options;
    return options.filter((option) => this.optionLabel(option.text).toLowerCase().includes(term));
  });

  /** @description Value rendered by the custom trigger: the host value while `controlled`, else the bound control or the model. */
  readonly shownValue = computed(() =>
    this.controlled() ? this.displayedValue() : this.controlledFormBound() ? this.controlledFormValue() : this.value()
  );

  /** @description Option matching {@link shownValue} (an option whose value is `''` matches an empty value), or `undefined`. */
  readonly selectedOption = computed(() => {
    const shown = this.shownValue();
    if (shown == null) return undefined;
    return (this.resolvedOptions() ?? []).find((option) => this.compareValues(option.value, shown));
  });

  /** @description Id of the keyboard-active option row, referenced by `aria-activedescendant`. */
  readonly activeOptionId = computed(() => `${this.inputId()}-option-${this.activeIndex()}`);

  /** @description Id of the listbox panel referenced by `aria-controls`. */
  readonly listboxId = computed(() => `${this.inputId()}-listbox`);

  /** @description Trigger classes: shared form-field state classes plus the theme layout, padded for the clear button. */
  get triggerClasses(): string {
    return `${this.elementClass} ${this.resolvedTheme().trigger}${this.showClear() ? ` ${this.resolvedTheme().triggerClearable}` : ''}`;
  }

  /** @description Classes of the chevron `ngx-decaf-icon`, rotated while the panel is open. */
  get chevronIconClasses(): string {
    return this.isOpen()
      ? `${this.resolvedTheme().chevronIcon} ${this.resolvedTheme().chevronOpen}`
      : this.resolvedTheme().chevronIcon;
  }

  /** @description Whether the clear button renders: a value, editable, and `clearInput` or not required. */
  showClear(): boolean {
    return Boolean(
      !this.disableClear() &&
      (this.clearInput() || (!this.required() && this.shownValue())) &&
      this.shownValue() &&
      !this.disabled() &&
      !this.readonly()
    );
  }

  /** @description Control bound to this field, found directly or through the form group. */
  private activeControl(): AbstractControl | null | undefined {
    return this.formControl() ?? this.resolvedFormGroup?.get(this.controlLookupPath());
  }

  /** @description Clears the ion-select model and its bound group control alongside the base clear behavior. */
  override handleClearValue(event?: Event): void {
    const control = this.activeControl();
    super.handleClearValue(event);
    if (!this.native() && control && control !== this.formControl()) {
      control.setValue(null);
      control.markAsDirty();
    }
    if (!this.native()) {
      this.changeEvent.emit({ value: '', event: event ?? new Event('change') });
    }
  }

  /**
   * @description Resolves the text an option renders (translated when {@link translatable}).
   * @param {unknown} text - The option text or translation key.
   * @return {string} The rendered text.
   */
  optionLabel(text: unknown): string {
    const raw = text == null ? '' : String(text);
    return raw && this.translatable() ? String(this.translateService.instant(raw)) : raw;
  }

  /**
   * @description The UI interface style used for the selector overlay (action-sheet, popover, alert, modal).
   */
  interface = input<SelectInterface>('popover');

  /**
   * @description Additional configuration options passed to the overlay interface controller.
   */
  interfaceOptions = input<unknown>({});

  /**
   * @description Interface options effective for the ion-select branch.
   * @summary Injects the `dcf-select-popover` cssClass (skinned in
   * `src/assets/theme/overrides/ionic.scss`) under the caller's options; a caller-provided
   * `cssClass` replaces it, opting out of the panel skin.
   */
  readonly resolvedInterfaceOptions = computed<Record<string, unknown>>(() => ({
    cssClass: 'dcf-select-popover',
    ...(this.interfaceOptions() as Record<string, unknown> | undefined),
  }));

  /**
   * @description Text displayed on the cancel button (ion-select).
   */
  cancelText = input<string>('Cancel');

  /**
   * @description Text displayed on the confirm / OK button (ion-select).
   */
  okText = input<string>('OK');

  /**
   * @description Custom static or dynamic text displayed instead of the selected option label (ion-select).
   */
  selectedText = input<string | null | undefined>(undefined);

  /**
   * @description Interface effective for the ion-select branch, derived from the option count.
   * @summary Upstream crud-field scheme (crud-field.component.ts `getOptions`): more than 10
   * options upgrade a `popover` request to the `modal` pseudo-interface (options presented
   * through {@link getNgxSelectOptionsModal}), while at most one option forces `popover`.
   * Any other requested interface (`alert`, `action-sheet`) passes through untouched.
   */
  readonly resolvedInterface = computed<SelectInterface | 'modal'>(() => {
    const requested = this.interface();
    const count = (this.resolvedOptions() ?? []).length;
    if (count > 10 && requested === SelectFieldInterfaces.POPOVER) return SelectFieldInterfaces.MODAL;
    if (count <= 1) return SelectFieldInterfaces.POPOVER;
    return requested;
  });

  /**
   * @description Interface value bound to the ion-select element.
   * @summary The `modal` pseudo-interface is not part of Ionic's `SelectInterface` union; the
   * cast is safe because the modal branch intercepts the click and ion-select never opens its
   * own overlay (see `MIGRATION NOTES`).
   */
  readonly boundInterface = computed<SelectInterface>(() => this.resolvedInterface() as SelectInterface);

  /**
   * @description Emitted when a selection overlay or dropdown is opened.
   */
  openEvent = output<void>();

  /**
   * @description Emitted when a selection overlay is cancelled without committing a choice.
   */
  cancelEvent = output<void>();

  /**
   * @description Emitted when a selection overlay or popover is dismissed.
   */
  dismissEvent = output<void>();

  /**
   * @description Opens the selector overlay, popover or custom panel.
   * @summary Delegates to the ion-select when present; otherwise opens the combobox panel
   * (no-op while disabled, readonly or already open) and emits `openEvent`.
   * @param {UIEvent} [event] The user interface trigger event.
   * @return {Promise<unknown>} Resolves when the overlay is presented.
   */
  async open(event?: UIEvent): Promise<unknown> {
    const el = this.viewComponent()?.nativeElement as { open?: (ev?: UIEvent) => Promise<unknown> } | undefined;
    if (el && typeof el.open === 'function') {
      const result = await el.open(event);
      this.isOpen.set(true);
      return result;
    }
    if (!this.isOpen()) this.toggleDropdown();
    return Promise.resolve();
  }

  /**
   * @description Closes the selector overlay, popover or custom panel.
   * @summary Delegates to the ion-select when present, then emits `dismissEvent` once.
   * @return {Promise<void>} Resolves when the overlay is dismissed.
   */
  async close(): Promise<void> {
    const el = this.viewComponent()?.nativeElement as { close?: () => Promise<void> } | undefined;
    if (el && typeof el.close === 'function') {
      await el.close();
      this.isOpen.set(false);
    } else if (this.isOpen()) {
      this.toggleDropdown();
      return;
    }
    this.handleDismiss();
  }

  /**
   * @description Toggles the combobox panel (shared with the multi-select).
   * @summary Inverts {@link isOpen} unless disabled or readonly, emitting `openEvent` or
   * `dismissEvent`. Opening starts the active option on {@link initialActiveIndex}; closing clears
   * the search term.
   * @return {void}
   */
  toggleDropdown(): void {
    if (this.disabled() || this.readonly()) return;
    const nextState = !this.isOpen();
    if (nextState) this.activeIndex.set(this.initialActiveIndex());
    else this.searchTerm.set('');
    this.isOpen.set(nextState);
    if (nextState) {
      this.openEvent.emit();
    } else {
      this.dismissEvent.emit();
    }
  }

  /**
   * @description Index the active option takes when the panel opens: the selected option, or the first.
   * @return {number} Index in {@link visibleOptions}.
   */
  protected initialActiveIndex(): number {
    const shown = this.shownValue();
    return Math.max(
      0,
      this.visibleOptions().findIndex((option) => this.compareValues(option.value, shown))
    );
  }

  /**
   * @description Moves the active option by one step with wrap-around (ArrowDown/ArrowUp).
   * @param {number} delta - `1` for the next option, `-1` for the previous one.
   * @return {void}
   */
  moveActive(delta: number): void {
    const count = this.visibleOptions().length;
    if (!count) return;
    this.activeIndex.set((this.activeIndex() + delta + count) % count);
  }

  /**
   * @description Jumps the active option to the given index, clamped to the list bounds (Home/End).
   * @param {number} index - Target option index.
   * @return {void}
   */
  setActive(index: number): void {
    const count = this.visibleOptions().length;
    if (!count) return;
    this.activeIndex.set(Math.min(Math.max(index, 0), count - 1));
  }

  /**
   * @description Handles Enter on the trigger or the search box.
   * @summary With the panel open, selects the active option exactly once through
   * {@link handleSelect}, the path a click takes; when closed, toggles the panel.
   * @param {Event} event - The originating keyboard event.
   * @return {void}
   */
  handleTriggerEnter(event: Event): void {
    if (this.isOpen()) {
      event.preventDefault();
      const option = this.visibleOptions()[this.activeIndex()];
      if (option) this.handleSelect(option.value, event);
      return;
    }
    this.toggleDropdown();
  }

  /**
   * @description Handles ArrowDown/ArrowUp on the trigger: opens a closed panel, else moves the active option.
   * @param {Event} event - The keyboard event, prevented from scrolling the page.
   * @param {number} delta - `1` for ArrowDown, `-1` for ArrowUp.
   * @return {void}
   */
  handleTriggerArrow(event: Event, delta: number): void {
    event.preventDefault();
    if (this.isOpen()) this.moveActive(delta);
    else this.toggleDropdown();
  }

  /**
   * @description Closes the panel on Escape and returns focus to the trigger (shared with the multi-select).
   * @summary When an open panel is closed, the originating keydown is default-prevented so a hosting
   * overlay (for example `ngx-decaf-dialog`) does not also close on the same Escape.
   * @param {Event} [event] - The originating keyboard event, when the call comes from a key binding.
   * @return {void}
   */
  handleEscape(event?: Event): void {
    if (this.isOpen()) {
      event?.preventDefault();
      this.toggleDropdown();
    }
    this.comboboxEl()?.nativeElement.focus();
  }

  /**
   * @description Closes the panel on Tab without trapping focus.
   * @return {void}
   */
  handleTab(): void {
    if (this.isOpen()) this.toggleDropdown();
  }

  /**
   * @description Closes the panel when focus leaves the combobox wrapper.
   * @param {FocusEvent} event - The `focusout` event of the wrapper.
   * @return {void}
   */
  handleFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.isOpen() && !(event.currentTarget as HTMLElement).contains(next)) this.toggleDropdown();
  }

  /**
   * @description Filters the options by the text typed in the search box and re-activates the first match.
   * @param {Event} event - The `input` event of the search box.
   * @return {void}
   */
  handleSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  /**
   * @description Selects an option of the custom panel.
   * @summary Skips disabled options. Uncontrolled: writes the `value` model and the control (marked
   * dirty). Controlled: the host keeps ownership of the rendered value. Both emit `changeEvent`
   * with the option's original value, close the panel and refocus the trigger.
   * @param {unknown} optionValue - Original value of the chosen option.
   * @param {Event} [event] - The originating click or keyboard event.
   * @return {void}
   */
  override handleSelect(optionValue: unknown, event?: Event): void {
    const option = (this.resolvedOptions() ?? []).find((candidate) => candidate.value === optionValue);
    if (this.disabled() || option?.disabled) return;
    if (!this.controlled()) {
      this.value.set(optionValue as string);
      const control = this.activeControl();
      control?.setValue(optionValue);
      control?.markAsDirty();
    }
    this.changeEvent.emit({ value: optionValue as string, event: event ?? new Event('change') });
    this.handleEscape();
  }

  /**
   * @description Handles cancellation of selection and emits cancelEvent.
   * @param {UIEvent} [event] The cancellation trigger event.
   */
  handleCancel(event?: UIEvent): void {
    this.cancelEvent.emit();
  }

  /**
   * @description Handles dismissal of the overlay interface and emits dismissEvent.
   */
  handleDismiss(): void {
    this.dismissEvent.emit();
  }

  /**
   * @description Strips HTML tags and normalizes aria-labels from select shadow DOM elements when not translatable.
   */
  parseSelectLabel(): void {
    const element = this.viewComponent()?.nativeElement;
    if (!element?.shadowRoot) return;

    if (this.type() === HTML5InputTypes.SELECT && !this.translatable()) {
      timer(25)
        .pipe(take(1))
        .subscribe(() => {
          const label = element.shadowRoot?.querySelector('.select-text');
          const button = element.shadowRoot?.querySelector('button');
          if (label && button) {
            const textContent = String(
              sanitizeHtml((button.getAttribute('aria-label') || '').split(',')?.[1] || '')
            ).trim();
            label.textContent = textContent;
          }
        });
    }
  }

  /** @description Applies inherited modal-child changes and synchronizes the rendered label.
   * @param {SelectCustomEvent} [event] - Optional Ionic select event forwarded to the base directive.
   * @param {AbstractControl} [formControl] - Optional control receiving the changed value.
   * @return {void} Completes label normalization after inherited value handling.
   */
  override handleModalChildChanges(event?: SelectCustomEvent, formControl?: AbstractControl): void {
    super.handleModalChildChanges(event, formControl);
    this.parseSelectLabel();
  }

  /** @description Sets the select value and refreshes its rendered label when applicable.
   * @param {unknown} value - Value written to the inherited selector model.
   * @return {void} Updates the model and, for native select fields, normalizes the label.
   */
  override setValue(value: unknown): void {
    super.setValue(value);
    if (this.type() === HTML5InputTypes.SELECT) {
      this.parseSelectLabel();
    }
  }

  /**
   * @description Handles change events emitted by the ion-select element.
   * @summary Applies the selected detail
   * value to the value model and the form control, emits `changeEvent`, then routes the event
   * through {@link handleModalChildChanges} for modal-child change detection and the shadow-DOM
   * label normalization.
   * @param {SelectCustomEvent} event The Ionic select change event.
   * @return {void} Does not return a value.
   */
  handleIonChange(event: SelectCustomEvent): void {
    const val = event.detail?.value;
    if (this.controlled()) {
      const element = event.target as { value?: unknown } | undefined;
      const hostValue = this.displayedValue();
      if (element) element.value = hostValue ?? null;
      const control = this.formControl() ?? this.resolvedFormGroup?.get(this.controlLookupPath());
      control?.setValue(hostValue ?? null, { emitEvent: false });
    } else {
      this.value.set(val as string);
      this.formControl()?.setValue(val);
      this.formControl()?.markAsDirty();
    }
    this.changeEvent.emit({ value: val as string, event });
    this.handleModalChildChanges(this.controlled() ? undefined : event);
  }

  /**
   * @description Opens the select options modal for the `modal` pseudo-interface.
   * @summary Upstream parity (crud-field `openSelectOptions`): with
   * {@link resolvedInterface} at `modal`, the native ion-select presentation is cancelled
   * and the options are presented through {@link getNgxSelectOptionsModal} instead; a
   * confirmed dismissal whose value differs from the current one is applied through
   * {@link setValue} and re-emitted as `changeEvent`. No-op on the other interfaces, where
   * the ion-select presents itself.
   * @param {Event} event The click event that would have opened the ion-select overlay.
   * @return {Promise<void>} Resolves once the modal has been dismissed and the outcome applied.
   */
  async handleSelectClick(event: Event): Promise<void> {
    this.isOpen.set(true);
    if (this.resolvedInterface() !== SelectFieldInterfaces.MODAL) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const modal = await getNgxSelectOptionsModal(
      this.label() || this.name(),
      (this.resolvedOptions() ?? []) as SelectOption[],
      { translatable: this.translatable() } as unknown as Parameters<typeof getNgxSelectOptionsModal>[2],
      this.name()
    );
    const { data, role } = await modal.onWillDismiss();
    this.isOpen.set(false);
    if (role === ActionRoles.confirm && data !== this.value()) {
      this.setValue(data);
      this.changeEvent.emit({ value: data as string, event });
    }
  }

  /** @description Clears the ion chevron rotation after Ionic dismisses its options overlay. */
  handleIonDismiss(): void {
    this.isOpen.set(false);
  }

  /**
   * @description Handles blur events on the select element.
   * @summary Accepts both the native `FocusEvent` and the ion-select `ionBlur` custom event;
   * the public `blurEvent` output keeps its `FocusEvent` contract.
   * @param {Event} event The native focus or Ionic blur event.
   */
  handleBlur(event: Event): void {
    this.activeControl()?.markAsTouched();
    this.blurEvent.emit(event as FocusEvent);
  }

  /**
   * @description Handles focus events on the select element.
   * @summary Accepts both the native `FocusEvent` and the ion-select `ionFocus` custom event;
   * the public `focusEvent` output keeps its `FocusEvent` contract.
   * @param {Event} event The native focus or Ionic focus event.
   */
  handleFocus(event: Event): void {
    this.focusEvent.emit(event as FocusEvent);
  }
}
