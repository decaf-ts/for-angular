/**
 * @module lib/components/form-elements/file-input
 * @description Standalone file upload input form element component.
 * @summary Exposes {@link DcfFileInputComponent}, a file upload control extending {@link DcfFormFieldDirective} that emits change events on file selection.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, OnInit, input, model, signal } from '@angular/core';
import { StatusChangeEvent } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Dynamic } from '../../../engine/decorators';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';
import { resolveAcceptAttribute, validateFileConstraints } from '../../../shared/helpers';

import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import { fileInputTheme } from './theme';
import type { IFileInputTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone file selection input component.
 * @summary Extends {@link DcfFormFieldDirective} to provide a file picker input with custom styling, emitting selection events when files are chosen. Validates the selected file against `accept` and `maxFileSize` (mirroring {@link DcfFileUploadComponent}) and serializes it as a base64 data URL or a raw `File` depending on `valueType`.
 * @class DcfFileInputComponent
 * @example
 * ```html
 * <ngx-decaf-file-input (changeEvent)="onFilesSelected($event)"></ngx-decaf-file-input>
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfFileInputComponent: Select file in browser picker
 *   DcfFileInputComponent->>DcfFileInputComponent: handleChange(event)
 *   DcfFileInputComponent->>DcfFileInputComponent: validateFileConstraints(file, accept, maxFileSize)
 *   DcfFileInputComponent-->>User: changeEvent.emit({ value, event })
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-file-input',
  imports: [CommonModule, TranslateModule, DcfLabelComponent, DcfFieldErrorComponent],
  templateUrl: './file-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfFileInputComponent extends DcfFormFieldDirective implements OnInit {
  /**
   * @description Template class slots of the file input component.
   * @summary Carries the theme map consumed by the template (read-only branch, group and input
   * wrappers, native file input base and disabled state, hint text).
   *
   * @type {IFileInputTheme}
   * @memberOf DcfFileInputComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IFileInputTheme>>}
   */
  readonly theme = input<Partial<IFileInputTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IFileInputTheme>}
   */
  protected readonly resolvedTheme = computed<IFileInputTheme>(() => mergeTheme<IFileInputTheme>(fileInputTheme, this.theme()));

  /** Disabled state of the bound control; the input has no `formControlName` accessor to carry it. */
  private readonly controlDisabled = signal(false);

  /** `true` when the `disabled` input or the bound control disables the native input. */
  protected readonly isDisabled = computed(() => this.disabled() || this.controlDisabled());

  constructor() {
    super();
    effect((onCleanup) => {
      const ctrl = this.formControl();
      this.controlDisabled.set(ctrl?.disabled ?? false);
      if (!ctrl) return;
      // Limit: a change made with `{ emitEvent: false }` emits no event and is not seen.
      const sub = ctrl.events.subscribe((event) => {
        if (event instanceof StatusChangeEvent) this.controlDisabled.set(ctrl.disabled);
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  /**
   * @description Accepted file MIME types or extensions.
   * @summary Entries may be `*`, `mime/*` wildcards, exact mime types or extensions.
   */
  accept = input<string | string[] | undefined>(undefined);

  /** IDs of elements describing the input, in addition to its validation error. */
  readonly ariaDescribedBy = input<string | undefined>(undefined);

  /**
   * Combines caller descriptions with the validation error and the helper without duplicate
   * IDs. Order is always: caller ids, then `<inputId>-error` while `error()` is set and the error element renders, then
   * `<inputId>-helper` LAST, matching the text input reference. Attribute omitted when empty.
   */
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
   * @description Determines the format in which the selected file's value is returned.
   * @summary `'base64'` serializes the file as a base64 data URL string; `'files'` keeps the
   * native `FileList` as the control value (previous behavior).
   */
  readonly valueType = input<'base64' | 'files'>('base64');

  /**
   * @description Maximum file size allowed for upload, in megabytes.
   * @summary Writable model: `ngOnInit` converts it from MB to bytes once, mirroring
   * {@link DcfFileUploadComponent.maxFileSize}. `0`/`undefined` skips the size check.
   */
  readonly maxFileSize = model<number>(1);

  /**
   * @description Resolves the accept list for the native input's `accept` attribute.
   * @summary Joins a configured array into a comma-separated attribute value.
   * @return {string} The comma-separated accept list.
   */
  get acceptAttribute(): string {
    return resolveAcceptAttribute(this.accept());
  }

  /**
   * @description Lifecycle hook run after Angular has initialized all data-bound properties.
   * @summary Converts `maxFileSize` from megabytes to bytes before running the base
   * initialization, guarded so the conversion never runs twice.
   * @return {Promise<void>}
   */
  async ngOnInit(): Promise<void> {
    if (!this.initialized()) {
      this.maxFileSize.set(this.maxFileSize() * 1024 * 1024);
    }
    await this.initialize();
  }

  /**
   * @description Handles change events triggered by file selection in the native file input element.
   * @summary Validates the selected file against `accept` and `maxFileSize`; on failure, sets a
   * form control error (surfaced through the inherited `getErrors()`/`errorMessage` mechanism)
   * and leaves the control value untouched. On success, serializes the file per `valueType` and
   * forwards the browser event through the `changeEvent` output emitter.
   * @param {Event} event The native browser change event emitted by the file input element.
   * @return {Promise<void>} Does not return a value.
   */
  async handleChange(event: Event): Promise<void> {
    const files = (event.target as HTMLInputElement).files;
    const file = files?.[0];
    if (!file) {
      this.value.set(undefined);
      this.formControl()?.setValue(undefined);
      this.changeEvent.emit({ value: undefined, event });
      return;
    }
    const validation = validateFileConstraints(file, this.accept(), this.maxFileSize());
    if (validation !== true) {
      this.formControl()?.setErrors({ [validation]: true });
      this.formControl()?.markAsDirty();
      return;
    }
    const value = this.valueType() === 'base64' ? await this.readAsDataURL(file) : files;
    const emittedValue = this.valueType() === 'base64' ? (value as string) : file.name;
    this.value.set(emittedValue);
    this.formControl()?.setValue(value);
    this.formControl()?.markAsDirty();
    this.changeEvent.emit({ value: emittedValue, event });
  }

  /**
   * @description Marks the control touched and forwards the blur to consumers.
   * @summary Replaces the touched handling the removed `formControlName` accessor did.
   * @param {FocusEvent} event The native blur event.
   * @return {void}
   */
  handleBlur(event: FocusEvent): void {
    this.formControl()?.markAsTouched();
    this.blurEvent.emit(event);
  }

  /**
   * @description Reads a file as a base64 data URL.
   * @summary Wraps the `FileReader` API in a promise, logging and resolving `undefined` when
   * the file cannot be read.
   * @param {File} file - The file to read.
   * @return {Promise<string | undefined>} The base64 data URL, or `undefined` on failure.
   */
  private readAsDataURL(file: File): Promise<string | undefined> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => {
        this.log.for(this.readAsDataURL).error(reader.error?.message || 'Failed to read file');
        resolve(undefined);
      };
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });
  }
}
