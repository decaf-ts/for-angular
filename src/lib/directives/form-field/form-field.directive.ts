/**
 * @module lib/directives/DcfFormFieldDirective
 * @description Base directive for CRUD form fields in Decaf Angular applications.
 * @summary Provides the {@link DcfFormFieldDirective} abstract class that extends {@link DcfBaseDirective}
 * to enable form field integration with Angular's reactive forms system.
 * This directive handles form control lifecycle, validation state, multi-entry forms, and CRUD operations.
 */
import { Directive, computed, effect, inject, input, model, output } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  StatusChangeEvent,
  TouchedChangeEvent,
} from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Primitives } from '@decaf-ts/decorator-validation';
import { CrudOperationKeys, HTML5InputTypes } from '@decaf-ts/ui-decorators';
import { DCF_CRUD_FIELD_HOST } from '../../shared/tokens';
import { FormParent, KeyValue } from '../../shared/types';
import { DcfBaseDirective } from '../base/base.directive';
import type { InputChangeEventDetail, InputInputEventDetail, SelectCustomEvent } from './config';
import { formFieldTheme } from './config';
export type { InputChangeEventDetail, InputInputEventDetail, SelectCustomEvent } from './config';

/**
 * @description Abstract base directive for Decaf Angular form field components.
 * @summary Extends {@link DcfBaseDirective} to provide reactive form control integration,
 * validation tracking (error and success states), multi-entry FormArray coordination,
 * label bindings, error formatting with translation, and CRUD lifecycle operations.
 * @class DcfFormFieldDirective
 * @example
 * ```typescript
 * export class MyFieldComponent extends DcfFormFieldDirective {}
 * ```
 * @mermaid
 * sequenceDiagram
 *   participant Control as FormControl
 *   participant Directive as DcfFormFieldDirective
 *   participant Template as UI Template
 *   Control->>Directive: StatusChangeEvent / TouchedChangeEvent
 *   Directive->>Directive: syncErrorState(ctrl)
 *   Directive->>Template: Update error and success model signals
 *   Template->>Directive: handleClearValue(event)
 *   Directive->>Control: setValue(undefined)
 */
@Directive()
export abstract class DcfFormFieldDirective extends DcfBaseDirective {
  /**
   * @description Input type attribute (text, number, email, password, etc.).
   * @summary Overrides the base directive input type, defaulting to text.
   */
  type = input<unknown>('text' as string);

  /**
   * @description The `DcfCrudFieldComponent` hosting this field, when wrapped.
   * @summary Resolved once (`skipSelf`): the crud-field provides itself under
   * {@link DCF_CRUD_FIELD_HOST}, so a hosted field reads the wrapper instance directly. Only the
   * members the shared id scheme reads are declared (structural cast, no component import — the
   * crud-field imports this directive and the cycle must stay one-way). The wrapper's
   * `inputId()` is the base of the shared error/helper ids (see {@link fieldDomId}).
   */
  private readonly crudFieldHost = inject(DCF_CRUD_FIELD_HOST, {
    optional: true,
    skipSelf: true,
  }) as { readonly inputId: () => string } | undefined;

  /**
   * @description Whether this instance is hosted inside a `DcfCrudFieldComponent`.
   * @summary When true, the element renders no own `ngx-decaf-field-error` block — the crud-field
   * draws the shared error (and helper) with the same instance-unique ids the element references
   * through `aria-describedby` (see {@link fieldDomId}). Standalone, the element draws both
   * itself. `skipSelf` is required: the crud-field extends this directive and provides the token
   * itself, so resolving on its own node would be circular.
   */
  protected readonly inCrudField = Boolean(this.crudFieldHost);

  /**
   * @description Emitted each time the user modifies the input's value (keystroke / input).
   * @summary Emits the updated value and native DOM event whenever user input occurs.
   */
  inputEvent = output<InputInputEventDetail>();

  /**
   * @description Emitted when the user commits a change to the input value (change / enter / blur after modification).
   * @summary Emits the committed value and native DOM event upon change. The detail also admits a
   * plain selection array because multi-select children emit their full selection on the change
   * contract, which Ionic's {@link InputChangeEventDetail} (string-only `value`) cannot express.
   */
  changeEvent = output<InputChangeEventDetail | { value: (string | number)[] }>();

  /**
   * @description Emitted when the input loses focus.
   * @summary Forwards the native focus loss event to consumers.
   */
  blurEvent = output<FocusEvent>();

  /**
   * @description Emitted when the input gains focus.
   * @summary Forwards the native focus gain event to consumers.
   */
  focusEvent = output<FocusEvent>();

  /**
   * @description Computes CSS class names for styling the form element.
   * @summary Combines layout, border, theme tokens, and dynamic state classes based on disabled, error, success, or default states.
   */
  override get elementClass(): string {
    let classes = `${formFieldTheme.base} ${this.className()}`;

    if (this.disabled()) {
      classes += ` ${formFieldTheme.disabled}`;
    } else if (this.error()) {
      classes += ` ${formFieldTheme.error}`;
    } else if (this.success()) {
      classes += ` ${formFieldTheme.success}`;
    } else {
      classes += ` ${formFieldTheme.default}`;
    }
    return classes.trim();
  }

  /**
   * @description Resolves the applicable reactive FormGroup instance for the input.
   * @summary When the field is rendered as an array item ({@link resolvedArrayItem}), returns
   * {@link activeFormGroup}; otherwise returns the parent of the attached form control or the
   * explicit {@link formGroup} input.
   */
  get resolvedFormGroup(): FormGroup | null | undefined {
    return this.resolvedArrayItem()
      ? this.activeFormGroup
      : ((this.formControl()?.parent as FormGroup) ??
          (this.formGroup() instanceof FormGroup ? (this.formGroup() as FormGroup) : null));
  }
  /**
   * @description Index of the active sub-form group within multi-entry form structures.
   * @summary Controls which index in a FormArray should be bound when the field is an array item ({@link resolvedArrayItem}).
   */
  activeFormGroupIndex = input(0);

  /**
   * @description Current CRUD operation context for this form field.
   * @summary Overrides the base operation model with CREATE as default for form entry.
   */
  override readonly operation = model<string>(OperationKeys.CREATE);

  /**
   * @description Optional reference to the parent FormGroup or FormControl containing this field.
   * @summary Allows explicit injection or binding of a parent form container.
   */
  parentForm = input<FormGroup | FormControl | undefined>();

  /**
   * @description Reactive form group or array for form state management.
   * @summary Provides the parent form container to components that participate in form rendering.
   */
  formGroup = model<FormParent | undefined>(undefined);

  /**
   * @description Reactive FormControl instance linked to this form field.
   * @summary Tracks form control value, status changes, validation errors, and lifecycle events.
   */
  formControl = model<FormControl | undefined>();

  /**
   * @description Boolean model signal indicating whether the form control is valid and touched/dirty.
   * @summary Reflects valid validation state for styling success indicators.
   */
  success = model(false);

  /**
   * @description Boolean model signal indicating whether the form control has validation errors.
   * @summary Reflects invalid validation state for styling error borders and messages.
   */
  error = model(false);

  /**
   * @description Object property path in the model schema represented by this field.
   * @summary Supplies the dot-notated model property path used by data binding and validation.
   */
  path = input('');

  /**
   * @description Resolves the lookup key for this field's FormControl in its form group.
   * @summary Nested fields (rendered inside a `uichild` group) must be resolved by their full
   * dot-notated path — several nested fields can share the leaf `name` (e.g. two `name`
   * fields under different child models), and a short-name lookup would bind them all to the
   * wrong control. Falls back to the plain name for flat models where path and name coincide.
   * @return {string} The dot-notated control lookup path.
   */
  protected controlLookupPath(): string {
    return this.path() || this.name();
  }

  /**
   * @description HTML for attribute linking the field label to the input element.
   * @summary Overrides the default generated element identifier when explicitly passed.
   */
  for = input('');

  /**
   * @description Shared accessible element identifier linking the field label to the native input element.
   * @summary Computes the shared DOM ID from explicit `for`, otherwise combines `name` and `uid` for uniqueness.
   * A field without `name` derives `${uid}-control`: the host element already carries the bare `uid`
   * through the {@link DcfBaseDirective} host binding, so a control reusing it duplicated the page id
   * and made every `<label for>` resolve to the host instead of the control.
   */
  readonly inputId = computed(
    () => this.for() || (this.name() ? `${this.name()}-${this.uid()}` : `${this.uid()}-control`)
  );

  /**
   * @description Instance-unique base id shared by the field's error and helper DOM ids.
   * @summary Inside a crud-field the wrapper owns the shared error/helper elements, so the base
   * is the crud-field host's `inputId()` and the inner control references exactly the ids the
   * wrapper renders — the two never invent different ids. Standalone, the field's own
   * `inputId()` is the base (already unique per instance through `uid`). Every error/helper id
   * on the page derives here: one scheme, one place, unique per field instance.
   */
  readonly fieldDomId = computed(() => this.crudFieldHost?.inputId() ?? this.inputId());

  /**
   * @description DOM id of this field's error element (`role="alert"`), unique per field instance.
   * @summary `${fieldDomId()}-error`; referenced by the control's `aria-describedby` while in
   * error and bound by whichever element renders the error block (the field standalone, the
   * crud-field when hosted). A `describedBy` computed only lists it when that element actually
   * renders with a message: a form control or the crud-field wrapper carries the text — a
   * standalone field whose caller only flips `error` (the gantt detail pattern, whose host
   * renders its own `role="alert"` and passes its id through `ariaDescribedBy`) produces no
   * message, so its own error id is never referenced and no dangling reference is created.
   */
  readonly errorDomId = computed(() => `${this.fieldDomId()}-error`);

  /**
   * @description DOM id of this field's helper/hint element, unique per field instance.
   * @summary `${fieldDomId()}-helper`; referenced by the control's `aria-describedby` and bound
   * by whichever element renders the helper block (the field standalone, the crud-field when
   * hosted).
   */
  readonly helperDomId = computed(() => `${this.fieldDomId()}-helper`);

  /**
   * @description Placeholder text displayed when the input field is empty.
   * @summary Sets the HTML placeholder attribute on supported form input elements.
   */
  placeholder = input('');

  /**
   * @description Minimum allowable value or boundary constraint.
   * @summary Sets the HTML min attribute for numeric, date, or range inputs.
   */
  min = input('');

  /**
   * @description Maximum allowable value or boundary constraint.
   * @summary Sets the HTML max attribute for numeric, date, or range inputs.
   */
  max = input('');

  /**
   * @description Granularity stepping interval for numeric or range inputs.
   * @summary Sets the HTML step attribute on numeric input controls.
   */
  step = input<number | undefined>();

  /**
   * @description Disables user interaction and applies disabled visual styling.
   * @summary Forwards disabled status to native form controls and prevents event handling.
   */
  disabled = input(false);

  /**
   * @description Puts the control into read-only mode.
   * @summary Sets the HTML readonly attribute to prevent user edits while maintaining focusability.
   */
  override readonly = input(false);

  /**
   * @description Clobber-safe read of the read-only flag.
   * @summary Templates must read this instead of `readonly()` directly: a misbehaving props
   * pipeline can still replace the `readonly` InputSignal with a plain value on an instance
   * (the write paths are defensively guarded, but third-party handlers run arbitrary code).
   * The computed reads the signal when it is one and falls back to the raw value otherwise,
   * so the field renders instead of crashing change detection.
   */
  resolvedReadonly = computed<boolean>(() => {
    const flag = (this as unknown as Record<string, unknown>)['readonly'];
    return typeof flag === 'function' ? Boolean((flag as () => boolean)()) : Boolean(flag);
  });

  /**
   * @description Initial or current checked state for boolean controls.
   * @summary Binds checked status for checkbox, toggle switch, and radio elements.
   */
  checked = input(false);

  /**
   * @description Validation constraint requiring a non-empty value.
   * @summary Marks the form field as required in template and schema validation.
   */
  required = input<boolean | undefined>();

  /**
   * @description Expected format pattern or format descriptor string.
   * @summary Used for date, time, or custom format pattern matching and parsing.
   */
  format = input<string | undefined>();

  /**
   * @description Maximum character length constraint for string values.
   * @summary Sets the HTML maxlength attribute and validates text string length.
   */
  maxlength = input<number | undefined>();

  /**
   * @description Minimum character length constraint for string values.
   * @summary Sets the HTML minlength attribute and validates text string length.
   */
  minlength = input<number | undefined>();

  /**
   * @description Regular expression string pattern for input validation.
   * @summary Enforces text matching against the specified regex pattern.
   */
  pattern = input<string | undefined>();

  /**
   * @description Validation constraint requiring value equality with another field or constant.
   * @summary Used for confirmation fields such as password confirmation.
   */
  equals = input<string | undefined>();

  /**
   * @description Validation constraint requiring value inequality with another field or constant.
   * @summary Enforces that the field value differs from the target field.
   */
  different = input<string | undefined>();

  /**
   * @description Validation constraint requiring the value to be strictly less than a threshold.
   * @summary Compares numeric or comparable values against an upper bound.
   */
  lessThan = input<string | undefined>();

  /**
   * @description Validation constraint requiring the value to be less than or equal to a threshold.
   * @summary Compares numeric or comparable values against an inclusive upper bound.
   */
  lessThanOrEqual = input<string | undefined>();

  /**
   * @description Validation constraint requiring the value to be strictly greater than a threshold.
   * @summary Compares numeric or comparable values against a lower bound.
   */
  greaterThan = input<string | undefined>();

  /**
   * @description Validation constraint requiring the value to be greater than or equal to a threshold.
   * @summary Compares numeric or comparable values against an inclusive lower bound.
   */
  greaterThanOrEqual = input<string | undefined>();

  /**
   * @description Visibility flag or array of CRUD operation keys where the field is hidden.
   * @summary Allows hiding the field completely or conditionally for specific CRUD operations.
   */
  override hidden = model<boolean | CrudOperationKeys[]>(false);

  /**
   * @description Whether the field accepts multiple values.
   * @summary Value-multiplicity input consumed by field components: select renders a
   * multi-select and file renders a file-upload when true. It is also the legacy fallback for
   * the array-item marker ({@link arrayItem}): a direct caller passing `multiple: true` on
   * the base field directive keeps the FormArray active-group behaviour.
   */
  multiple = input(false);

  /**
   * @description Whether the field is rendered as an item of a parent array collection (fieldset).
   * @summary Array-item context marker supplied by the fieldset activation layer. It selects
   * the FormArray active-group paths ({@link resolvedFormGroup}, the constructor effect and
   * {@link activeFormGroup}) and never changes the field's declared `multiple` value
   * multiplicity. When unset, the marker falls back to {@link multiple}.
   */
  arrayItem = input<boolean | undefined>(undefined);

  /**
   * @description Effective array-item marker.
   * @summary `arrayItem()` when declared, otherwise the legacy `multiple()` fallback.
   */
  protected readonly resolvedArrayItem = computed<boolean>(() => this.arrayItem() ?? this.multiple());

  /**
   * @description Wizard or multi-page form step index to which this field belongs.
   * @summary Controls field visibility when embedded in multi-step wizard layouts.
   */
  page = input<number | undefined>();

  /**
   * @description Custom validation error message or array of messages.
   * @summary Overrides standard generated validation error text for this field. With a
   * `subType`, the message belongs to that custom validator's failure. Without a `subType`,
   * a string message customizes the field's OWN type validation (the validator resolved from
   * the declared type, e.g. email/url/password or a customTypes mismatch); every other
   * validator (required, min, max, minlength, maxlength, pattern, comparisons) keeps its own
   * translated message. A non-string message is ignored on the own-type path.
   */
  validationMessage = input<string | string[] | undefined>();

  /**
   * @description Secondary input type used to refine component behavior for specific field variants.
   */
  override subType = input<string | undefined>(undefined);

  /**
   * @description Prefix prepended to every rendered control error message.
   * @summary Default `'* '` keeps the historical output. An empty string removes the prefix, so the
   * bare resolved message renders. Settable from a model or `@uielement` prop.
   * @type {InputSignal<string>}
   */
  errorPrefix = input<string>('* ');

  /**
   * @description Maximum character count before text content is truncated in read-only view (-1 disables).
   */
  maxContentLength = input<number>(-1);

  /**
   * @description Enables or disables browser spellchecking on the text input.
   */
  spellcheck = input<boolean>(false);

  /**
   * @description Hints at the type of data that might be entered by the user (keyboard layout on mobile).
   */
  inputmode = input<'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search'>('text');

  /**
   * @description Autocomplete attribute specifying browser autofill behavior.
   */
  autocomplete = input<string>('off');

  /**
   * @description Whether the input element should receive focus automatically on load.
   */
  autofocus = input<boolean>(false);

  /**
   * @description Whether to display an inline clear button when a value is present.
   */
  clearInput = input<boolean>(false);

  /**
   * @description Hides the inline clear button for good. Wins over `clearInput`, the value and the required state;
   * `false` (default) keeps the current rules.
   */
  disableClear = input<boolean>(false);

  /**
   * @description Whether the field starts empty during form initialization.
   */
  startEmpty = input<boolean>(true);

  /**
   * @description Visual fill treatment (outline or solid).
   */
  fill = input<'outline' | 'solid'>('outline');

  /**
   * @description Placement position of the label relative to the input control.
   */
  labelPlacement = input<'start' | 'end' | 'floating' | 'stacked' | 'fixed'>('stacked');

  /**
   * @description Horizontal alignment of the control and label on the cross axis.
   */
  alignment = input<'start' | 'center' | 'end'>('start');

  /**
   * @description Justification / distribution of items within the field container.
   */
  justify = input<'start' | 'end' | 'space-between'>('start');

  /**
   * @description Supplementary helper or hint text displayed under the field.
   */
  hint = input<string | undefined>(undefined);

  /**
   * @description Supplementary helper text displayed under the field (alias for hint).
   */
  helperText = input<string | undefined>(undefined);

  /**
   * @description Clears the current input value and resets form control state.
   * @param {Event} [event] Optional click event from the clear button.
   */
  handleClearValue(event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.value.set(undefined);
    this.formControl()?.setValue(null);
    this.formControl()?.markAsDirty();
  }

  /**
   * @description Internal type descriptors set programmatically by the Decaf runtime.
   * @summary Supports custom type resolution during schema-driven form generation.
   */
  customTypes?: string | string[] | undefined;

  /**
   * @description Cached native DOM element of the parent container if resolved.
   * @summary Used for DOM event dispatching and container inspection.
   */
  protected parent?: HTMLElement;

  /**
   * @description Reference to Decaf UI HTML5 input types constants.
   * @summary Exposes enum constants for template binding and type checks.
   * @return {HTML5InputTypes} The constant itself, for comparisons in the template.
   */
  get HTML5InputTypes(): typeof HTML5InputTypes {
    return HTML5InputTypes;
  }

  /**
   * @description Formatted validation error message text currently active on the field.
   * @summary Cached string displayed by error components or undefined if the field is valid.
   */
  errorMessage?: string;

  constructor() {
    super();
    effect(() => {
      this.activeFormGroupIndex(); // reactive tracking; re-runs when index changes
      if (this.resolvedArrayItem() && this.formGroup() instanceof FormArray) {
        this.formGroup.set(this.activeFormGroup);
        if (this.activeFormGroup) this.formControl.set(this.formGroup()!.get(this.controlLookupPath()) as FormControl);
        else this.formControl.set(undefined);
      }
    });
    effect((onCleanup) => {
      const ctrl = this.formControl();
      if (!ctrl) return;
      this.syncErrorState(ctrl);
      const sub = ctrl.events.subscribe((event) => {
        if (event instanceof StatusChangeEvent || event instanceof TouchedChangeEvent) {
          this.syncErrorState(ctrl);
        }
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  /**
   * @description Synchronizes component error and success signals with the FormControl state.
   * @summary Validates the control and updates error and success signals based on dirty/touched status and existing validation errors.
   * @param {AbstractControl} ctrl The form control whose state is being evaluated.
   * @return {void} Does not return a value.
   */
  private syncErrorState(ctrl: AbstractControl): void {
    const invalid = this.validateControl(ctrl);
    if (invalid && Object.keys(ctrl.errors ?? {}).length) {
      this.error.set(true);
      this.success.set(false);
    } else if (!invalid && !ctrl.pristine) {
      this.error.set(false);
      this.success.set(true);
    } else {
      this.error.set(false);
      this.success.set(false);
    }
  }

  /**
   * @description Resolves the currently active FormGroup for the field.
   * @summary Selects the active form group depending on whether the parent container is a single FormGroup or a FormArray indexed by activeFormGroupIndex.
   */
  get activeFormGroup(): FormGroup | undefined {
    if (!this.formGroup()) return this.formControl()?.parent as FormGroup | undefined;

    if (this.resolvedArrayItem()) {
      if (this.formGroup() instanceof FormArray)
        return (this.formGroup() as FormArray).at(this.activeFormGroupIndex()) as FormGroup;
      return this.formGroup() as FormGroup;
    }

    return this.formGroup() as FormGroup;
  }

  /**
   * @description Cleans up form associations during directive destruction.
   * @summary Resets the formGroup signal to undefined to detach from reactive form containers.
   * @return {void} Does not return a value.
   */
  onDestroy(): void {
    this.formGroup.set(undefined);
  }

  /**
   * @description Retrieves the current value from the FormControl or FormGroup.
   * @summary Queries the formControl or parent form group by field name, updates the reactive value model signal, and returns the retrieved value.
   * @return {unknown} The current value of the form field.
   */
  getValue(): unknown {
    // `??`, not `||`: `false`, `0` and `''` are real values and must reach the value signal
    const value = this.formControl()?.value ?? this.formGroup()?.get(this.controlLookupPath())?.value;
    if (value !== undefined && value !== null) {
      this.value.set(value as string | number | Date | string[]);
    }
    return value;
  }

  /**
   * @description Sets a new value on the attached FormControl and reactive value signal.
   * @summary Updates the attached formControl if present, triggers validation recalculation, and updates the local value signal.
   * @param {unknown} value The new value to set on the form control.
   * @return {void} Does not return a value.
   */
  setValue(value: unknown): void {
    if (this.formControl()) {
      this.formControl()!.setValue(value);
      this.formControl()!.updateValueAndValidity();
    }
    this.value.set(value as string | number | Date | string[]);
  }

  /**
   * @description Synchronizes modal child component changes with Ionic and form control events.
   * @summary Updates values for select inputs, dispatches blur events when validation requires, and requests change detection for modal children.
   * @param {SelectCustomEvent} [event] Optional custom select change event.
   * @param {AbstractControl} [formControl] Optional form control to validate and trigger blur on.
   * @return {void} Does not return a value.
   */
  handleModalChildChanges(event?: SelectCustomEvent, formControl?: AbstractControl): void {
    const element = this.viewComponent()?.nativeElement;
    if (this.type() === HTML5InputTypes.SELECT && event) {
      const { value } = event.detail;
      if (value?.length) {
        this.value.set(value as string[]);
      }
    }
    if (element && formControl && !formControl.valid && formControl.updateOn === 'change') {
      element.dispatchEvent(new Event('ionBlur'));
    }
    if (this.isModalChild()) {
      this.changeDetectorRef.detectChanges();
    }
  }

  /**
   * @description Checks if a form control is invalid and in an eligible state to display errors.
   * @summary Evaluates validity in conjunction with touched, dirty, pristine, and updateOn configurations.
   * @param {AbstractControl} formControl The Angular form control being evaluated.
   * @return {boolean} True if the control is invalid and should display an error state, false otherwise.
   */
  private validateControl(formControl: AbstractControl): boolean {
    return (
      (!formControl.valid && (formControl.touched || !formControl.pristine)) ||
      (!formControl.valid && formControl.dirty && formControl.updateOn === 'change')
    );
  }

  /**
   * @description Formats and localizes a validation error object.
   * @summary Resolves parameter placeholders, error keys, and pipes the error through the translation service.
   * @param {Record<string, string>} error Map containing error key and message template.
   * @return {string} The formatted and translated error message string.
   * @mermaid
   * sequenceDiagram
   *   participant Caller as getErrors
   *   participant Method as getErrorMessage
   *   participant Translate as TranslateService
   *   Caller->>Method: Pass error object
   *   Method->>Method: Parse error key, message, and arguments
   *   Method->>Translate: instant(translationKey, args)
   *   Translate-->>Method: Localized message
   *   Method-->>Caller: Return formatted string
   */
  private getErrorMessage(error: Record<string, string>): string {
    const instance = this as KeyValue;
    let { message } = error;
    const { key } = error;
    const raw = instance[key];
    const prop = typeof raw === 'function' ? raw() : raw;
    let args = [] as string[];
    if (typeof message === Primitives.STRING) {
      if (message.includes('|')) {
        const parts = message.split('|');
        message = parts[0];
        parts.shift();
        parts.forEach((part) => {
          args = [...args, part];
        });
      } else {
        if (prop) {
          args = [prop];
        }
      }
    } else {
      args = Object.values(message).map((v) => `${v || prop}`) as string[];
      message = key;
    }
    const translate = (message: string, args: string[]): string => {
      return this.translateService.instant(!message.includes('errors') ? `errors.${message}` : message, args);
    };
    return /\s/.test(message) && message !== key ? message : translate(message, args);
  }

  /**
   * @description Evaluates control validation errors and populates the errorMessage property.
   * @summary Inspects errors on the attached formControl, sets the error signal and errorMessage, or clears them when valid. The errorMessage starts with the `errorPrefix` input (default `* `).
   * @param {HTMLElement} [_parent] Unused host DOM element context, kept for template-call compatibility.
   * @return {string | void} The formatted error message string if invalid, or undefined.
   */
  getErrors(_parent?: HTMLElement): string | void {
    const formControl = this.formControl();
    if (!formControl) return;
    const invalid = this.validateControl(formControl);
    if (!invalid) {
      this.errorMessage = undefined;
      this.error.set(false);
      return;
    }
    const errors: Record<string, string>[] = Object.entries(formControl.errors ?? {}).map(([key, value]) => ({
      key,
      message: typeof value === 'boolean' ? key : value,
    }));
    if (errors.length) {
      this.errorMessage = `${this.errorPrefix()}${this.getErrorMessage(errors[0])}`;
      return this.errorMessage;
    }
  }
}
