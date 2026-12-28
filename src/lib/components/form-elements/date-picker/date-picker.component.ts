/**
 * @module lib/components/form-elements/date-picker
 * @description Standalone date picker form element component based on Flatpickr.
 * @summary Exposes {@link DcfDatePickerComponent}, a date selection input wrapped with Flatpickr supporting single, multiple, range, and time modes.
 */
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  OnDestroy,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import flatpickr from 'flatpickr';
import type { CustomLocale } from 'flatpickr/dist/types/locale';
import { Dynamic } from '../../../engine/decorators';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';

import { DcfIconComponent } from '../../icon/icon.component';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import { datePickerTheme } from './theme';
import type { IDatePickerTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone date picker component integrating Flatpickr.
 * @summary Extends {@link DcfFormFieldDirective} and implements {@link AfterViewInit} and {@link OnDestroy} to provide flatpickr-powered calendar selection with configurable selection mode, form synchronization, and date change events.
 * @class DcfDatePickerComponent
 * @example
 * ```html
 * <ngx-decaf-date-picker mode="single" (dateChangeEvent)="onDateChange($event)"></ngx-decaf-date-picker>
 * ```
 * @mermaid
 * sequenceDiagram
 *   participant User
 *   participant Component as DcfDatePickerComponent
 *   participant Flatpickr as flatpickr
 *   User->>Component: ngAfterViewInit()
 *   Component->>Flatpickr: flatpickr(dateInput, config)
 *   User->>Flatpickr: Select date in calendar
 *   Flatpickr->>Component: onChange(selectedDates, dateStr, instance)
 *   Component-->>User: dateChangeEvent.emit(...)
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-date-picker',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfIconComponent,
  ],
  templateUrl: './date-picker.component.html',
  styleUrls: ['./date-picker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfDatePickerComponent extends DcfFormFieldDirective implements AfterViewInit, OnDestroy {
  /**
   * @description Template class slots of the date picker component.
   * @summary Carries the theme map consumed by the template (read-only branch, per-branch group
   * wrappers, clear button and icon, calendar icon and hint).
   *
   * @type {IDatePickerTheme}
   * @memberOf DcfDatePickerComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IDatePickerTheme>>}
   */
  readonly theme = input<Partial<IDatePickerTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IDatePickerTheme>}
   */
  protected readonly resolvedTheme = computed<IDatePickerTheme>(() =>
    mergeTheme<IDatePickerTheme>(datePickerTheme, this.theme())
  );

  /**
   * @description Flatpickr calendar selection mode.
   * @summary Configures the date picker interaction style: single date, multiple dates, date range, or time-only selection.
   */
  mode = input<'single' | 'multiple' | 'range' | 'time'>('single');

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
   * @description Initial default date value or array of values.
   * @summary Passes the initial date(s) to the underlying Flatpickr instance upon initialization.
   */
  defaultDate = input<string | Date | string[] | Date[] | undefined>();

  /**
   * @description Output emitting date selection change events.
   * @summary Emits an event object containing the parsed selected dates, formatted date string, and Flatpickr instance when a date is selected.
   */
  dateChangeEvent = output<{
    selectedDates: Date[];
    dateStr: string;
    instance: flatpickr.Instance;
  }>();

  /**
   * @description ViewChild reference to the native date input HTML element.
   * @summary Locates the HTMLInputElement in the template that Flatpickr attaches to.
   */
  @ViewChild('dateInput', { static: false })
  dateInput!: ElementRef<HTMLInputElement>;

  /**
   * @description Internal instance of the initialized Flatpickr controller.
   * @summary Holds the Flatpickr instance created during view initialization and torn down upon component destruction.
   */
  private flatpickrInstance: flatpickr.Instance | undefined;

  private readonly appTranslateService = inject(TranslateService);

  private readonly destroyRef = inject(DestroyRef);

  private visibleInput: HTMLInputElement | undefined;

  /**
   * @description Readiness of the Flatpickr instance.
   * @summary Flatpickr only creates the visible `altInput` in its `onReady` hook, after the
   * first change detection pass. The attribute sync effect reads this signal so it runs again
   * once the instance exists, which is what carries the control placeholder onto the visible
   * input (otherwise the alt input keeps its empty placeholder).
   */
  private readonly flatpickrReady = signal(false);

  private pendingTypedValue = '';

  private applyingLocale = false;

  private destroyed = false;

  constructor() {
    super();
    this.appTranslateService.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ lang }) => void this.handleLanguageChange(lang || 'en'));

    effect(() => {
      this.inputId();
      this.name();
      this.error();
      this.disabled();
      this.readonly();
      this.placeholder();
      // The visible alt input receives `describedBy`, which reads these too.
      this.hint();
      this.helperText();
      this.ariaDescribedBy();
      this.flatpickrReady();
      this.showClear();
      this.syncVisibleInputAttributes();
    });
  }

  /**
   * @description Angular lifecycle hook invoked after the component view has been initialized.
   * @summary Instantiates and configures Flatpickr on the input element using the mode, defaultDate, and change callback.
   * @return {void} Does not return a value.
   */
  ngAfterViewInit(): void {
    void this.initializeFlatpickr();
  }

  /**
   * @description Initializes Flatpickr with the active application language.
   * @return {Promise<void>} Resolves after the needed locale has loaded and the instance is ready.
   */
  private async initializeFlatpickr(): Promise<void> {
    const input = this.dateInput?.nativeElement;
    if (!input) return;
    const language = this.appTranslateService.currentLang || 'en';
    const locale = await this.resolveLocale(language);
    if (this.destroyed || this.dateInput?.nativeElement !== input) return;
    if ((this.appTranslateService.currentLang || 'en') !== language) {
      await this.initializeFlatpickr();
      return;
    }

    this.flatpickrInstance = flatpickr(input, {
      mode: this.mode(),
      static: true,
      monthSelectorType: 'static',
      dateFormat: 'Y-m-d',
      altInput: true,
      altFormat: locale.altFormat,
      allowInput: true,
      locale: locale.locale,
      defaultDate: this.defaultDate() || (this.value() as string | Date | undefined),
      onChange: (selectedDates, dateStr, instance) => {
        if (this.applyingLocale) return;
        if (selectedDates.length === 0 && this.pendingTypedValue) {
          if (instance.altInput) instance.altInput.value = this.pendingTypedValue;
          return;
        }
        this.pendingTypedValue = '';
        this.value.set(dateStr);
        this.formControl()?.setValue(dateStr);
        this.formControl()?.markAsDirty();
        this.changeEvent.emit({ value: dateStr });
        this.dateChangeEvent.emit({ selectedDates, dateStr, instance });
      },
      onReady: (_dates, _dateStr, instance) => {
        this.visibleInput = instance.altInput ?? instance.input;
        this.visibleInput.addEventListener('input', this.handleTypedInput);
        this.visibleInput.addEventListener('keydown', this.handleInvalidEnter, true);
        this.flatpickrReady.set(true);
        this.syncVisibleInputAttributes();
      },
      onClose: (_dates, _dateStr, instance) => {
        if (this.pendingTypedValue && instance.selectedDates.length === 0 && instance.altInput) {
          instance.altInput.value = this.pendingTypedValue;
        }
      },
    });
  }

  /**
   * @description Resolves the supported app language to the matching Flatpickr locale and display format.
   * @param {string} language - Current ngx-translate language tag.
   * @return {Promise<{locale: ('default' | CustomLocale), altFormat: string}>} Locale configuration.
   */
  private async resolveLocale(language: string): Promise<{ locale: 'default' | CustomLocale; altFormat: string }> {
    const tag = language.trim().replace('_', '-').toLowerCase();
    if (tag === 'pt' || tag.startsWith('pt-')) {
      const { Portuguese } = await import('flatpickr/dist/l10n/pt');
      return { locale: Portuguese, altFormat: 'd/m/Y' };
    }
    return { locale: 'default', altFormat: 'm/d/Y' };
  }

  /**
   * @description Applies an app language change to the live Flatpickr instance.
   * @param {string} language - New ngx-translate language tag.
   * @return {Promise<void>} Resolves after the locale and display format update.
   */
  private async handleLanguageChange(language: string): Promise<void> {
    const instance = this.flatpickrInstance;
    if (!instance) return;
    const locale = await this.resolveLocale(language);
    if (
      this.destroyed ||
      instance !== this.flatpickrInstance ||
      (this.appTranslateService.currentLang || 'en') !== language
    )
      return;
    this.applyingLocale = true;
    try {
      instance.set('locale', locale.locale);
      instance.set('altFormat', locale.altFormat);
      if (this.pendingTypedValue && instance.altInput) instance.altInput.value = this.pendingTypedValue;
      this.syncVisibleInputAttributes();
    } finally {
      this.applyingLocale = false;
    }
  }

  /** @description Keeps typed text available for validation after Flatpickr processes blur or Enter. */
  private readonly handleTypedInput = (event: Event): void => {
    this.pendingTypedValue = (event.target as HTMLInputElement).value;
  };

  /** Prevent Flatpickr's Enter handler from parsing invalid text and throwing. */
  private readonly handleInvalidEnter = (event: KeyboardEvent): void => {
    const instance = this.flatpickrInstance;
    if (event.key !== 'Enter' || !instance || !this.pendingTypedValue) return;
    try {
      if (instance.parseDate(this.pendingTypedValue, instance.config.altFormat)) return;
    } catch {
      // Flatpickr throws for malformed input; keep that text visible for correction.
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    if (instance.altInput) instance.altInput.value = this.pendingTypedValue;
  };

  /**
   * @description Mirrors the field's label association and accessibility state onto Flatpickr's visible input.
   * @return {void} Does not return a value.
   */
  private syncVisibleInputAttributes(): void {
    const original = this.dateInput?.nativeElement;
    const visible = this.visibleInput;
    if (!original || !visible) return;

    visible.id = this.inputId();
    original.removeAttribute('id');
    // The placeholder is resolved from the input, not read back from the original element:
    // Flatpickr creates the alt input before the first binding pass settles, so reading the
    // DOM here would copy the initial empty placeholder and never repair it (BUG item 6).
    visible.placeholder = this.placeholder() ? this.appTranslateService.instant(this.placeholder()) : '';
    visible.disabled = this.disabled();
    visible.readOnly = this.readonly();
    visible.required = this.required() ?? false;
    // Flatpickr copies the classes once at creation: keep the clear-button padding in step.
    visible.classList.toggle(this.resolvedTheme().controlClearable, this.showClear());

    // Same description list as the hidden original: caller ids, the rendered error id and the
    // helper id last (the helper is an independent block and stays visible in error).
    const describedBy = this.describedBy();
    const attributes: Record<string, string | null> = {
      'aria-required': this.required() ? 'true' : null,
      'aria-invalid': this.error() ? 'true' : null,
      'aria-describedby': describedBy,
      'aria-label': original.getAttribute('aria-label'),
      'aria-labelledby': original.getAttribute('aria-labelledby'),
      'aria-errormessage': original.getAttribute('aria-errormessage'),
    };
    for (const [name, value] of Object.entries(attributes)) {
      if (value) visible.setAttribute(name, value);
      else visible.removeAttribute(name);
    }
  }

  /**
   * @description Clears date selection and updates Flatpickr instance.
   * @param {Event} [event] Optional click event triggering the clear.
   */
  override handleClearValue(event?: Event): void {
    this.pendingTypedValue = '';
    super.handleClearValue(event);
    this.flatpickrInstance?.clear();
  }

  /**
   * @description Angular lifecycle hook invoked when the component is destroyed.
   * @summary Destroys the Flatpickr instance to release DOM listeners and resources, then calls super.ngOnDestroy.
   * @return {Promise<void>} Resolves when cleanup completes.
   */
  override async ngOnDestroy(): Promise<void> {
    this.destroyed = true;
    this.visibleInput?.removeEventListener('input', this.handleTypedInput);
    this.visibleInput?.removeEventListener('keydown', this.handleInvalidEnter, true);
    this.flatpickrInstance?.destroy();
    await super.ngOnDestroy();
  }
}
