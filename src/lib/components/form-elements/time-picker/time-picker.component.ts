/**
 * @module lib/components/form-elements/time-picker
 * @description Standalone time picker form element component based on Flatpickr.
 * @summary Exposes {@link DcfTimePickerComponent}, a time input control extending {@link DcfFormFieldDirective} configured with Flatpickr time-only mode.
 */
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  OnDestroy,
  output,
  ViewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import flatpickr from 'flatpickr';
import { Dynamic } from '../../../engine/decorators';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';

import { DcfIconComponent } from '../../icon/icon.component';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import { timePickerTheme } from './theme';
import type { ITimePickerTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone time picker component integrating Flatpickr.
 * @summary Extends {@link DcfFormFieldDirective} and implements {@link AfterViewInit} and {@link OnDestroy} to provide flatpickr-powered time selection without calendar display, emitting formatted time strings upon change.
 * @class DcfTimePickerComponent
 * @example
 * ```html
 * <ngx-decaf-time-picker [defaultTime]="'14:30'" (timeChangeEvent)="onTimeSelected($event)"></ngx-decaf-time-picker>
 * ```
 * @mermaid
 * sequenceDiagram
 *   participant User
 *   participant Component as DcfTimePickerComponent
 *   participant Flatpickr as flatpickr
 *   User->>Component: ngAfterViewInit()
 *   Component->>Flatpickr: flatpickr(timeInput, timeConfig)
 *   User->>Flatpickr: Select time value
 *   Flatpickr->>Component: onChange(_dates, dateStr)
 *   Component-->>User: timeChangeEvent.emit(dateStr)
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-time-picker',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfIconComponent,
  ],
  templateUrl: './time-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfTimePickerComponent extends DcfFormFieldDirective implements AfterViewInit, OnDestroy {
  /**
   * @description Template class slots of the time picker component.
   * @summary Carries the theme map consumed by the template (read-only branch, per-branch group
   * wrappers, clear button and icon, clock icon and hint).
   *
   * @type {ITimePickerTheme}
   * @memberOf DcfTimePickerComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ITimePickerTheme>>}
   */
  readonly theme = input<Partial<ITimePickerTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ITimePickerTheme>}
   */
  protected readonly resolvedTheme = computed<ITimePickerTheme>(() =>
    mergeTheme<ITimePickerTheme>(timePickerTheme, this.theme())
  );

  /**
   * @description Initial default time value.
   * @summary Passes the initial time string or Date object to the underlying Flatpickr instance upon initialization.
   */
  defaultTime = input<string | Date | undefined>();

  /** IDs of elements describing the input, in addition to its validation error. */
  readonly ariaDescribedBy = input<string | undefined>(undefined);

  /**
   * Combines caller descriptions with the validation error and the helper without duplicate
   * IDs. Order is always: caller ids, then `<inputId>-error` while `error()` is set and the error element renders, then
   * `<inputId>-helper` LAST, matching the text input reference. Attribute omitted when empty.
   */
  /** Whether the inline clear button shows. */
  protected readonly showClear = computed(
    () =>
      !this.disableClear() &&
      (this.clearInput() || (!this.required() && !!this.value())) &&
      !!this.value() &&
      !this.disabled() &&
      !this.readonly()
  );

  protected readonly describedBy = computed(() => {
    const helperId = this.helperDomId();
    const callerIds = (this.ariaDescribedBy() ?? '').trim().split(/\s+/).filter(Boolean);
    const callerHasHelper = callerIds.includes(helperId);
    const ids = callerIds.filter((id) => id !== helperId);
    if (this.error() && (this.inCrudField || this.formControl())) ids.push(this.errorDomId());
    if (callerHasHelper || this.hint() || this.helperText()) ids.push(helperId);
    return [...new Set(ids)].join(' ') || null;
  });

  /**
   * @description Output event emitting formatted time string on change.
   * @summary Emits the newly chosen time in 'H:i' format when the user modifies the time picker.
   */
  timeChangeEvent = output<string>();

  /**
   * @description ViewChild reference to the native time input HTML element.
   * @summary Locates the HTMLInputElement in the template that Flatpickr attaches to.
   */
  @ViewChild('timeInput', { static: false })
  timeInput!: ElementRef<HTMLInputElement>;

  /**
   * @description Internal instance of the initialized Flatpickr time picker controller.
   * @summary Holds the Flatpickr instance created during view initialization and torn down upon component destruction.
   */
  private flatpickrInstance: flatpickr.Instance | undefined;

  /**
   * @description Angular lifecycle hook invoked after the component view has been initialized.
   * @summary Instantiates and configures Flatpickr on the input element for time selection with minute increment 1 and 12-hour format.
   * @return {void} Does not return a value.
   */
  ngAfterViewInit() {
    if (!this.timeInput?.nativeElement) return;
    this.flatpickrInstance = flatpickr(this.timeInput.nativeElement, {
      enableTime: true,
      noCalendar: true,
      dateFormat: 'H:i',
      time_24hr: false,
      minuteIncrement: 1,
      defaultDate: this.defaultTime() || (this.value() as string | Date | undefined),
      onChange: (_dates, dateStr) => {
        this.value.set(dateStr);
        this.formControl()?.setValue(dateStr);
        this.formControl()?.markAsDirty();
        this.changeEvent.emit({ value: dateStr });
        this.timeChangeEvent.emit(dateStr);
      },
    });
  }

  /**
   * @description Clears time selection and updates Flatpickr instance.
   * @param {Event} [event] Optional click event triggering the clear.
   */
  override handleClearValue(event?: Event): void {
    super.handleClearValue(event);
    this.flatpickrInstance?.clear();
  }

  /**
   * @description Angular lifecycle hook invoked when the component is destroyed.
   * @summary Destroys the Flatpickr instance to release DOM listeners and resources, then calls super.ngOnDestroy.
   * @return {Promise<void>} Resolves when cleanup completes.
   */
  override async ngOnDestroy(): Promise<void> {
    this.flatpickrInstance?.destroy();
    await super.ngOnDestroy();
  }
}
