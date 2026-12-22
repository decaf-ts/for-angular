/**
 * @module lib/components/form-elements/file-input
 * @description Standalone file upload input form element component.
 * @summary Exposes {@link DcfFileInputComponent}, a file upload control extending {@link DcfFormFieldDirective} that emits change events on file selection.
 */
import { CommonModule } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  OnInit,
  input,
  model,
  signal,
} from '@angular/core';
import { FormResetEvent, StatusChangeEvent, ValueChangeEvent } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Dynamic } from '../../../engine/decorators';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';
import { InputComponentErrors } from '../../../shared/constants';
import { resolveAcceptAttribute, validateFileConstraints } from '../../../shared/helpers';

import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import { DcfButtonComponent } from '../../button/button.component';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfImageComponent } from '../../image/image.component';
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
const DATA_IMAGE = /^data:image\/[a-z0-9.+-]+;base64,/i;

/** `true` for the values that mean no file: nullish, `''`, an empty `FileList` or an empty array. */
function isEmptyFile(value: unknown): boolean {
  if (value === null || value === undefined || value === '') return true;
  const length = (value as { length?: unknown }).length;
  return typeof value === 'object' && typeof length === 'number' && length === 0;
}

function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

@Dynamic()
@Component({
  selector: 'ngx-decaf-file-input',
  imports: [
    CommonModule,
    TranslateModule,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfButtonComponent,
    DcfIconComponent,
    DcfImageComponent,
  ],
  templateUrl: './file-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfFileInputComponent extends DcfFormFieldDirective implements OnInit {
  /**
   * @description Template class slots of the file input component.
   * @summary Carries the theme map consumed by the template (read-only branch, group and input
   * wrappers, native file input base and disabled state, hint text, file row shared by the chosen
   * state and the read view).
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

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private announceTimer?: ReturnType<typeof setTimeout>;

  /** Disabled state of the bound control; the input has no `formControlName` accessor to carry it. */
  private readonly controlDisabled = signal(false);

  /** Value of the bound control, followed through its events; the state source when a control is bound. */
  private readonly controlValue = signal<unknown>(undefined);

  /** The file the user chose, tied to the value it produced so a later value set by code wins. */
  private readonly picked = signal<{ value: unknown; name: string } | undefined>(undefined);

  /** `true` when the `disabled` input or the bound control disables the native input. */
  protected readonly isDisabled = computed(() => this.disabled() || this.controlDisabled());

  /** Text of the polite live region; always in the DOM so the first announcement is read. */
  protected readonly announcement = signal('');

  /**
   * @description Whether to replace the native input by a preview once a file is chosen.
   * @summary `true` (default) shows one box at a time. Set `false` when the native input must
   * stay reachable after a choice, for example a picker that clicks it from outside.
   * `multiple` always keeps the native input.
   */
  readonly selectionPreview = input<boolean>(true);

  /** The value that decides the state: the control's, or `value()` when no control is bound. */
  protected readonly current = computed(() => (this.formControl() ? this.controlValue() : this.value()));

  /** `true` in the chosen state: the preview row is rendered and the native input is not. */
  protected readonly chosen = computed(
    () => this.selectionPreview() && !this.multiple() && !isEmptyFile(this.current())
  );

  /** `true` in READ, DELETE and `readonly`: no input, no Remove. */
  protected readonly readView = computed(
    () =>
      this.operation() === this.OperationKeys.READ ||
      this.operation() === this.OperationKeys.DELETE ||
      this.readonly()
  );

  /** `true` when the read view shows the file row: a data URL or a file object; any other text stays text. */
  protected readonly readFile = computed(() => {
    const v = this.current();
    return !isEmptyFile(v) && (typeof v !== 'string' || v.startsWith('data:'));
  });

  /** Data URL of an image value, used as thumbnail; `null` shows the icon instead. */
  protected readonly thumbnailSrc = computed(() => {
    const v = this.current();
    return typeof v === 'string' && DATA_IMAGE.test(v) ? v : null;
  });

  /** Name of the chosen file; `null` when it is unknown (a data URL set by code). */
  protected readonly previewName = computed<string | null>(() => {
    const v = this.current();
    const picked = this.picked();
    if (picked && picked.value === v) return picked.name;
    if (typeof v === 'string') {
      if (v.startsWith('data:')) return null;
      const last = v.split(/[?#]/)[0].split('/').filter(Boolean).pop();
      return last ? safeDecode(last) : null;
    }
    const first = (v as ArrayLike<{ name?: string }> | undefined)?.[0] ?? (v as { name?: string } | undefined);
    return first?.name ?? null;
  });

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.announceTimer));
    effect((onCleanup) => {
      const ctrl = this.formControl();
      this.controlDisabled.set(ctrl?.disabled ?? false);
      this.controlValue.set(ctrl?.value);
      if (!ctrl) return;
      // Limit: a change made with `{ emitEvent: false }` emits no event and is not seen.
      const sub = ctrl.events.subscribe((event) => {
        if (event instanceof StatusChangeEvent) this.controlDisabled.set(ctrl.disabled);
        if (event instanceof ValueChangeEvent || event instanceof FormResetEvent) this.controlValue.set(ctrl.value);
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
      this.clear(event);
      return;
    }
    const validation = validateFileConstraints(file, this.accept(), this.maxFileSize());
    if (validation !== true) {
      // Dirty first: the base directive only refreshes the error state on status/touched events.
      this.formControl()?.markAsDirty();
      // Full key and argument: the directive splits `key|argument` and translates it.
      const argument =
        validation === InputComponentErrors.maxSize
          ? this.maxFileSize() / 1024 / 1024
          : file.name.includes('.')
            ? file.name.split('.').pop()
            : file.name;
      this.formControl()?.setErrors({ [validation]: `component.file_upload.errors.${validation}|${argument}` });
      return;
    }
    const value = this.valueType() === 'base64' ? await this.readAsDataURL(file) : files;
    if (this.isDestroyed) return;
    const emittedValue = this.valueType() === 'base64' ? (value as string) : file.name;
    this.picked.set({ value, name: file.name });
    this.value.set(emittedValue);
    this.formControl()?.markAsDirty();
    this.formControl()?.setValue(value);
    this.changeEvent.emit({ value: emittedValue, event });
    if (this.chosen()) this.announce('component.file_input.chosen', { name: file.name }, 'remove');
  }

  /**
   * @description Removes the chosen file.
   * @summary Same outcome as an empty selection: value and control become `undefined`, the
   * control turns dirty so `required` shows its error, and `changeEvent` emits `undefined`. Focus
   * goes back to the native input, which is rendered again empty.
   * @param {Event} event The click event of the Remove button.
   * @return {void}
   */
  protected removeFile(event: Event): void {
    if (this.isDisabled()) return;
    this.clear(event);
    this.announce('component.file_input.removed', {}, 'input');
  }

  private clear(event: Event): void {
    this.picked.set(undefined);
    this.value.set(undefined);
    const ctrl = this.formControl();
    // Dirty first: the status event of `setValue` is what refreshes the error state.
    ctrl?.markAsDirty();
    ctrl?.setValue(undefined);
    this.changeEvent.emit({ value: undefined, event });
  }

  /**
   * @description Announces a message in the live region and moves focus once the DOM changed.
   * @summary The text is cleared first and set in a macrotask so a repeated message is read again.
   * @param {string} key Translation key of the message.
   * @param {Record<string, string>} params Interpolation parameters.
   * @param {'remove' | 'input'} focus Element to focus after the next render.
   * @return {void}
   */
  private announce(key: string, params: Record<string, string>, focus: 'remove' | 'input'): void {
    clearTimeout(this.announceTimer);
    this.announcement.set('');
    this.announceTimer = setTimeout(() => this.announcement.set(this.translateService.instant(key, params)), 0);
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector<HTMLElement>(focus === 'remove' ? '[data-file-input-remove] button' : 'input[type="file"]')
          ?.focus(),
      { injector: this.injector }
    );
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
