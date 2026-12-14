/**
 * @module lib/components/crud-field/crud-field.component
 * @description CRUD field adapter component module.
 * @summary Exposes {@link DcfCrudFieldComponent}, a versatile dynamic field adapter that
 * delegates rendering of text and password inputs to the production {@link DcfInputFieldComponent}
 * and {@link DcfPasswordFieldComponent} with integrated validation and reactive form bindings.
 *
 * @link {@link DcfCrudFieldComponent}
 */

import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  forwardRef,
  input,
  OnInit,
  signal,
  untracked,
} from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import {
  DcfFormFieldDirective,
  InputChangeEventDetail,
  InputInputEventDetail,
} from '../../directives/form-field/form-field.directive';
import { Dynamic } from '../../engine/decorators';
import type { CrudFormFieldOptions, InputOption } from '../../shared/interfaces';
import { DCF_CRUD_FIELD_HOST } from '../../shared/tokens';
import { DcfCheckboxComponent } from '../form-elements/checkbox/checkbox.component';
import { DcfFieldErrorComponent } from '../form-elements/error-message/error.component';
import { DcfFileInputComponent } from '../form-elements/file-input/file-input.component';
import { DcfInputFieldComponent } from '../form-elements/input-field/input-field.component';
import { DcfMultiSelectComponent } from '../form-elements/multi-select/multi-select.component';
import { DcfPasswordFieldComponent } from '../form-elements/password-field/password-field.component';
import { DcfPinComponent } from '../form-elements/pin/pin.component';
import type { PinReasonPosition } from '../form-elements/pin/theme';
import { DcfRadioComponent } from '../form-elements/radio/radio.component';
import type { RadioMode } from '../form-elements/radio/theme';
import { DcfSelectComponent } from '../form-elements/select/select.component';
import { DcfTextAreaComponent } from '../form-elements/text-area/text-area.component';
import { DcfFileUploadComponent } from '../file-upload/file-upload.component';
import { crudFieldTheme } from './theme';
import type { ICrudFieldTheme } from './theme';

/**
 * @description Dynamic CRUD form field adapter component.
 * @summary Extends {@link DcfFormFieldDirective} and decorates with {@link Dynamic} under selector
 * `ngx-decaf-crud-field`. Delegates text, password, textarea, and radio field rendering to existing
 * form elements while preserving reactive form control registration and event forwarding.
 *
 * @class DcfCrudFieldComponent
 * @extends {DcfFormFieldDirective}
 * @implements {OnInit}
 * @memberOf module:lib/components/crud-field/crud-field.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-crud-field',
  providers: [{ provide: DCF_CRUD_FIELD_HOST, useExisting: forwardRef(() => DcfCrudFieldComponent) }],
  templateUrl: './crud-field.component.html',
  styleUrl: './crud-field.component.scss',
  imports: [
    CommonModule,
    TranslatePipe,
    DcfInputFieldComponent,
    DcfPasswordFieldComponent,
    DcfPinComponent,
    DcfTextAreaComponent,
    DcfRadioComponent,
    DcfSelectComponent,
    DcfMultiSelectComponent,
    DcfCheckboxComponent,
    DcfFileInputComponent,
    DcfFileUploadComponent,
    DcfFieldErrorComponent,
  ],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCrudFieldComponent extends DcfFormFieldDirective implements OnInit {
  /**
   * @description Template class slots of the crud field component.
   * @summary Carries the theme map consumed by the template (the field wrapper, the helper
   * text below the field and the visually hidden accessibility label).
   *
   * @type {ICrudFieldTheme}
   * @memberOf DcfCrudFieldComponent
   */
  protected override get theme(): ICrudFieldTheme {
    return crudFieldTheme;
  }

  constructor() {
    super();
    effect(() => this.seedCheckedCheckboxOptions());
    effect(() => this.loadRegistryOptions());
  }

  /**
   * @description Selectable options for selector fields like radio.
   */
  readonly options = input<InputOption[] | undefined>(undefined);

  /**
   * @description Registry reference received as a definition prop from the hosting crud-form.
   * @summary The crud-form publishes its `fieldOptions` signal reference into each form-op
   * child's props (the `parentForm` injection path), so template-mounted forms reach their
   * direct fields without a render session; engine trees reach any depth through the session
   * globals channel instead.
   */
  readonly fieldOptionsRegistry = input<
    WritableSignal<Record<string, CrudFormFieldOptions>> | Record<string, CrudFormFieldOptions> | undefined
  >(undefined);

  /**
   * @description Entry of the crud-form's field-options registry joined by this field's name.
   * @summary The registry reference travels through the definition props published by the
   * crud-form (template forms) or the render session's globals (`fieldOptionsRegistry`,
   * engine trees). This computed tracks those channels, the registry contents and the field
   * name. `undefined` when no registry or no matching entry exists.
   */
  protected readonly registryEntry = computed<CrudFormFieldOptions | undefined>(() => {
    const registry = (this.fieldOptionsRegistry() ??
      this.session()?.globals?.['fieldOptionsRegistry']) as
      | WritableSignal<Record<string, CrudFormFieldOptions>>
      | Record<string, CrudFormFieldOptions>
      | undefined;
    const record = typeof registry === 'function' ? registry() : registry;
    return record ? record[this.name()] : undefined;
  });

  /**
   * @description Options resolved from the joined registry entry.
   * @summary Array entries apply immediately; resolver entries apply when their promise settles.
   * `undefined` keeps the static {@link DcfCrudFieldComponent.options} input as the
   * initial/fallback source.
   */
  protected readonly registryOptions = signal<InputOption[] | undefined>(undefined);

  /**
   * @description Effective options forwarded to the dispatched selector children.
   * @summary The registry entry wins once resolved (array immediately, resolver when settled);
   * while absent or still pending, the static `options` input stays the fallback.
   */
  protected readonly effectiveOptions = computed<InputOption[] | undefined>(
    () => this.registryOptions() ?? this.options()
  );

  /**
   * @description Visual mode of the drawn radio control, forwarded to the dispatched
   * `ngx-decaf-radio`.
   * @summary `'default'` keeps the radio circle and dot; `'checkbox'` renders the checkbox box
   * appearance; `'switcher'` renders the checkbox toggle-switch appearance. Only consumed when
   * {@link isRadio} dispatches to `ngx-decaf-radio`, which falls an unknown value back to
   * `'default'`. Set it from a model decorator prop (`@uielement('ngx-decaf-radio', { mode: 'switcher' })`).
   */
  readonly mode = input<RadioMode>('default');

  /**
   * @description Renders the dispatched checkbox with a toggle-switch appearance instead of the box.
   * @summary Forwarded to `ngx-decaf-checkbox` only when {@link isCheckbox} dispatches to it; `false`
   * keeps the box. Set it from a model decorator prop (`@uielement('ngx-decaf-crud-field', { type: 'checkbox', switcher: true })`).
   */
  readonly switcher = input<boolean>(false);

  /**
   * @description Accepted file MIME types or extensions, forwarded to the dispatched file field.
   * @summary Entries may be `*`, `mime/*` wildcards, exact mime types or extensions. Only
   * consumed when {@link isFile} dispatches to `ngx-decaf-file-upload` or `ngx-decaf-file-input`.
   */
  readonly accept = input<string | string[] | undefined>(undefined);

  /**
   * @description Value format for the dispatched file field, forwarded unchanged.
   * @summary `'base64'` serializes the selection as base64 data URL(s); `'files'` keeps native
   * `File`/`FileList` values. Only consumed when {@link isFile} dispatches to a file field.
   */
  readonly valueType = input<'base64' | 'files'>('base64');

  /**
   * @description Maximum file size allowed for upload, in megabytes, forwarded unchanged.
   * @summary Only consumed when {@link isFile} dispatches to `ngx-decaf-file-upload` or
   * `ngx-decaf-file-input`, which both convert it from MB to bytes internally.
   */
  readonly maxFileSize = input<number>(1);

  /**
   * @description Identifies whether this field operates as a pin input.
   */
  readonly isPin = computed<boolean>(() => {
    const rawType = String(this.type() ?? '').toLowerCase();
    return rawType === 'pin';
  });

  /**
   * @description Identifies whether this field operates as a password input.
   */
  readonly isPassword = computed<boolean>(() => {
    const rawType = String(this.type() ?? '').toLowerCase();
    return rawType === 'password';
  });

  /**
   * @description Number of pin boxes forwarded to the dispatched pin field.
   * @type {InputSignal<number>}
   * @default 4
   */
  readonly length = input<number>(4);

  /**
   * @description Whether filled pin boxes are masked, forwarded to the dispatched pin field.
   * @type {InputSignal<boolean>}
   * @default true
   */
  readonly isCodeHidden = input<boolean>(true);

  /**
   * @description Whether the dispatched pin field accepts digits only.
   * @type {InputSignal<boolean>}
   * @default true
   */
  readonly onlyNumbers = input<boolean>(true);

  /**
   * @description Whether the dispatched pin field enables the two-step confirm flow.
   * @type {InputSignal<boolean>}
   * @default false
   */
  readonly mustConfirmCode = input<boolean>(false);

  /**
   * @description Translation key for the pin reason text.
   * @type {InputSignal<string | undefined>}
   */
  readonly reasonText = input<string | undefined>(undefined);

  /**
   * @description Placement of the pin reason text relative to the boxes.
   * @type {InputSignal<PinReasonPosition>}
   * @default 'above'
   */
  readonly reasonPosition = input<PinReasonPosition>('above');

  /**
   * @description Whether the dispatched pin field shows the optional lock icon.
   * @type {InputSignal<boolean>}
   * @default false
   */
  readonly showIcon = input<boolean>(false);

  /**
   * @description Identifies whether this field operates as a textarea input.
   */
  readonly isTextarea = computed<boolean>(() => {
    const rawType = String(this.type() ?? '').toLowerCase();
    return rawType === 'textarea';
  });

  /**
   * @description Identifies whether this field operates as a radio input group.
   */
  readonly isRadio = computed<boolean>(() => {
    const rawType = String(this.type() ?? '').toLowerCase();
    return rawType === 'radio';
  });

  /**
   * @description Identifies whether this field operates as a select dropdown.
   */
  readonly isSelect = computed<boolean>(() => {
    const rawType = String(this.type() ?? '').toLowerCase();
    return rawType === 'select';
  });

  /**
   * @description Identifies whether this field operates as a checkbox.
   */
  readonly isCheckbox = computed<boolean>(() => {
    const rawType = String(this.type() ?? '').toLowerCase();
    return rawType === 'checkbox';
  });

  /**
   * @description Identifies whether this field operates as a file input.
   */
  readonly isFile = computed<boolean>(() => {
    const rawType = String(this.type() ?? '').toLowerCase();
    return rawType === 'file';
  });

  /**
   * @description Resolves form control and initializes directive state.
   * @return {Promise<void>}
   */
  async ngOnInit(): Promise<void> {
    const group = this.session()?.formGroup ?? this.parentForm();
    if (group instanceof FormGroup) {
      this.formGroup.set(group);
      const ctrl = group.get(this.controlLookupPath());
      if (ctrl instanceof FormControl) {
        this.formControl.set(ctrl);
        if (ctrl.value !== undefined && ctrl.value !== null && this.value() === undefined) {
          this.value.set(ctrl.value);
        }
      }
    }
    await this.initialize();
  }

  /**
   * @description Seeds an uninitialized checkbox group from its checked options.
   * @summary Checkbox groups store arrays; checked options provide their initial selection.
   * @return {void}
   */
  private seedCheckedCheckboxOptions(): void {
    const options = this.effectiveOptions();
    if (!this.isCheckbox() || !options?.length || Array.isArray(this.value())) return;

    const selected = options.filter((option) => option.checked).map((option) => option.value);
    this.value.set(selected);
    const control = this.formControl();
    if (control && !Array.isArray(control.value)) control.setValue(selected);
  }

  /**
   * @description Applies the joined registry entry to {@link DcfCrudFieldComponent.registryOptions}.
   * @summary Runs in an effect: an array entry applies immediately; a resolver entry is invoked
   * and re-invoked whenever a handler writes a NEW function reference (rewriting the same
   * reference does not re-trigger); a removed entry clears the resolution so the static
   * `options` input falls back. A rejected resolver keeps the fallback; a stale resolution
   * (the entry changed while loading) is dropped.
   * @return {void}
   */
  private loadRegistryOptions(): void {
    const entry = this.registryEntry();
    if (!entry) {
      this.registryOptions.set(undefined);
      return;
    }
    if (typeof entry !== 'function') {
      this.registryOptions.set(entry);
      return;
    }
    void entry()
      .then((resolved) => {
        if (this.isDestroyed) return;
        if (untracked(() => this.registryEntry()) !== entry) return;
        this.registryOptions.set(resolved);
      })
      // a rejected resolver keeps the static options fallback
      .catch(() => undefined);
  }

  /**
   * @description Forwards input events from the delegated child field.
   * @param {InputInputEventDetail} event - Input change event detail.
   * @return {void}
   */
  handleChildInput(event: InputInputEventDetail): void {
    this.value.set(event.value);
    const ctrl = this.formControl();
    if (ctrl && ctrl.value !== event.value) {
      ctrl.setValue(event.value);
      ctrl.markAsDirty();
    }
    this.inputEvent.emit(event);
  }

  /**
   * @description Forwards change events from the delegated child field.
   * @summary The detail also admits a plain selection array (multi-select children emit their
   * full selection, which {@link InputChangeEventDetail}'s string-only `value` cannot express),
   * matching the union already declared on the inherited `changeEvent` output.
   * @param {InputChangeEventDetail|{value: Array.<string|number>}} event - Change event detail.
   * @return {void}
   */
  handleChildChange(event: InputChangeEventDetail | { value: (string | number)[] }): void {
    this.applyValue(event.value);
    this.changeEvent.emit(event);
  }

  /**
   * @description Forwards the multi-select selection array through the standard change contract.
   * @summary {@link DcfMultiSelectComponent} emits its selection as a plain value array on
   * `selectionChangeEvent` (it never emits the inherited `changeEvent` from its dropdown
   * handlers), so the value is applied directly and re-wrapped as a change detail before
   * forwarding, without widening {@link handleChildChange}'s public contract.
   * @param {Array.<string|number>} values - The full selection array emitted by the multi-select.
   * @return {void}
   */
  handleChildSelection(values: (string | number)[]): void {
    this.applyValue(values);
    this.changeEvent.emit({ value: values });
  }

  /**
   * @description Applies a value to the field's local state and form control.
   * @summary Shared by every child-forwarding handler: updates the `value` signal and, when the
   * form control's current value differs, sets it and marks the control dirty.
   * @param {string | number | Array<string | number> | null | undefined} value - The value to apply.
   * @return {void}
   */
  private applyValue(value: string | number | (string | number)[] | null | undefined): void {
    this.value.set(value);
    const ctrl = this.formControl();
    if (ctrl && ctrl.value !== value) {
      ctrl.setValue(value);
      ctrl.markAsDirty();
    }
  }

  /**
   * @description Forwards blur events from the delegated child field.
   * @param {FocusEvent} event - Focus event on blur.
   * @return {void}
   */
  handleChildBlur(event: FocusEvent): void {
    this.formControl()?.markAsTouched();
    this.blurEvent.emit(event);
  }

  /**
   * @description Whether the field is hidden for the current render pass.
   * @summary Reads the resolved decision `visibility.hidden`. Authored `hidden`
   * metadata is never evaluated here.
   * @return {boolean} `true` when `visibility().hidden === true`.
   */
  get isHidden(): boolean {
    return this.visibility()?.hidden === true;
  }

  /**
   * @description Forwards focus events from the delegated child field.
   * @param {FocusEvent} event - Focus event on focus gain.
   * @return {void}
   */
  handleChildFocus(event: FocusEvent): void {
    this.focusEvent.emit(event);
  }
}
