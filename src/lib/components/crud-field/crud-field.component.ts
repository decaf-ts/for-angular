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
  ElementRef,
  forwardRef,
  inject,
  input,
  OnInit,
  signal,
  untracked,
} from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { OrderDirection } from '@decaf-ts/core';
import type { Model } from '@decaf-ts/decorator-validation';
import { TranslatePipe } from '@ngx-translate/core';
import {
  DcfFormFieldDirective,
  InputChangeEventDetail,
  InputInputEventDetail,
} from '../../directives/form-field/form-field.directive';
import { Dynamic } from '../../engine/decorators';
import { getModelAndRepository } from '../../engine/helpers';
import { getLocaleContextByKey } from '../../i18n/Loader';
import { dataMapper, stripHTML } from '../../shared/helpers';
import type { CrudFormFieldOptions, InputOption } from '../../shared/interfaces';
import type { KeyValue } from '../../shared/types';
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
import { mergeTheme } from '../../shared/helpers';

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
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ICrudFieldTheme>>}
   */
  readonly theme = input<Partial<ICrudFieldTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ICrudFieldTheme>}
   */
  protected readonly resolvedTheme = computed<ICrudFieldTheme>(() => mergeTheme<ICrudFieldTheme>(crudFieldTheme, this.theme()));

  constructor() {
    super();
    effect(() => this.seedCheckedCheckboxOptions());
    effect(() => this.loadOptions());
  }

  /**
   * @description Host element reference of the field.
   * @summary Used to reach the field's `.dcf-grid-col` layout column for the string-options
   * hide/show behaviour (master parity).
   */
  private readonly elementRef = inject(ElementRef);

  /**
   * @description Selectable options for selector fields like radio, select, multi-select and checkbox.
   * @summary Accepts a ready array, a sync or async resolver (`() => InputOption[]` or
   * `() => Promise<InputOption[]>`), or a resolver whose RESULT is a registered model class
   * (`() => CategoryModel`), the same shape as a field-options registry entry. A decorated model
   * declares it on the `@uielement` props (`options: () => CategoryModel`), and a template
   * binding can pass it directly. The resolver is invoked on init and re-invoked only when a NEW
   * function reference is written; a rejected resolver (or an unresolvable model class) keeps
   * the static fallback (array) or no options and never throws. A matching crud-form registry
   * entry (joined by `name()`) takes precedence over this input. Every source passes through the
   * master-parity option pipeline (see {@link DcfCrudFieldComponent.optionsMapper} and
   * {@link DcfCrudFieldComponent.loadOptions}).
   */
  readonly options = input<CrudFormFieldOptions | undefined>(undefined);

  /**
   * @description Mapper applied to each resolved option row before rendering.
   * @summary Master `getOptions` parity. A function maps ONE row into an `InputOption`; a key-map
   * object maps row properties into option fields through `dataMapper`
   * (`{ text: 'name', value: 'id' }`). The default `{}` is a no-op, EXCEPT for the repository
   * source (a resolver whose result is a registered model class), where `{}` — or absent —
   * defaults to `{ value: pk, text: pk }`. Master mutated this input in place for that default;
   * this field computes it per resolution instead (signal inputs are read-only).
   */
  readonly optionsMapper = input<KeyValue | ((option: KeyValue) => InputOption)>({});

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
    const registry = (this.fieldOptionsRegistry() ?? this.session()?.globals?.['fieldOptionsRegistry']) as
      WritableSignal<Record<string, CrudFormFieldOptions>> | Record<string, CrudFormFieldOptions> | undefined;
    const record = typeof registry === 'function' ? registry() : registry;
    return record ? record[this.name()] : undefined;
  });

  /**
   * @description The single options source of the field.
   * @summary The joined registry entry when one matches `name()`, otherwise the declared
   * {@link DcfCrudFieldComponent.options} input. Either may be an array or a resolver.
   */
  protected readonly optionsSource = computed<CrudFormFieldOptions | undefined>(
    () => this.registryEntry() ?? this.options()
  );

  /**
   * @description Options produced by the resolver of the current source once it settles.
   * @summary Set only by {@link DcfCrudFieldComponent.loadOptions} for a resolver source;
   * `undefined` while the resolver is pending, rejected or when the source is an array.
   */
  protected readonly resolvedOptions = signal<InputOption[] | undefined>(undefined);

  /**
   * @description Effective options forwarded to the dispatched selector children.
   * @summary The pipelined resolution wins once it settles. While it runs (or after a
   * rejection), the declared static `options` array stays visible as the fallback — and an
   * array source shows its RAW rows until its own pipeline settles. Never a function: selectors
   * always receive an array or `undefined`.
   */
  protected readonly effectiveOptions = computed<InputOption[] | undefined>(() => {
    const resolved = this.resolvedOptions();
    if (resolved) return resolved;
    const source = this.optionsSource();
    if (Array.isArray(source)) return source;
    const declared = this.options();
    return Array.isArray(declared) ? declared : undefined;
  });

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
   * @description Resolves the current options source through the master-parity pipeline into
   * {@link DcfCrudFieldComponent.resolvedOptions}.
   * @summary Runs in an effect over {@link DcfCrudFieldComponent.optionsSource}. A resolver source
   * is invoked (sync or async, through `Promise.resolve`); it is invoked again only when a NEW
   * function reference becomes the source (the same reference written again does not re-trigger).
   * Any source change first clears the previous resolution, so a removed registry entry falls
   * back to the declared options. Every source then runs the master-parity pipeline: a resolver
   * RESULT that is a registered model class queries its repository (see
   * {@link DcfCrudFieldComponent.resolveSourceRows}), then
   * {@link DcfCrudFieldComponent.applyOptionsPipeline} maps, translates and applies the
   * SELECT-only empty option. A string source renders no options and hides the field's
   * `.dcf-grid-col` layout column; any non-string source re-shows it. A rejected resolver keeps
   * the fallback and never throws; a settlement for a source that is no longer current (or after
   * destruction) is dropped.
   * @return {void}
   */
  private loadOptions(): void {
    const source = this.optionsSource();
    this.resolvedOptions.set(undefined);
    this.toggleOptionsContainerHidden(typeof source === 'string');
    if (typeof source === 'string') {
      this.resolvedOptions.set([]);
      return;
    }
    let pending: Promise<{ options: InputOption[]; clearEmptySelectValue: boolean } | undefined> | undefined;
    if (Array.isArray(source)) {
      pending = this.applyOptionsPipeline(source);
    } else if (typeof source === 'function') {
      pending = Promise.resolve((source as () => unknown)())
        .then((resolved) => {
          if (this.isDestroyed || untracked(() => this.optionsSource()) !== source) return undefined;
          return this.resolveSourceRows(resolved);
        })
        .then((resolvedRows) =>
          resolvedRows ? this.applyOptionsPipeline(resolvedRows.rows, resolvedRows.repositoryDefault) : undefined
        );
    }
    if (!pending) return;
    void pending
      .then((result) => {
        if (!result) return;
        if (this.isDestroyed) return;
        if (untracked(() => this.optionsSource()) !== source) return;
        if (result.clearEmptySelectValue) {
          this.value.set('');
          const control = this.formControl();
          if (control && control.value !== '') control.setValue('');
        }
        this.resolvedOptions.set(result.options);
      })
      // a rejected resolver keeps the fallback (static array when declared, otherwise none)
      .catch(() => undefined);
  }

  /**
   * @description Resolves the raw result of the options source into option rows.
   * @summary Master parity for a resolver whose RESULT is a registered model class: the class
   * name is looked up through `getModelAndRepository` WITHOUT the component instance
   * (owner-approved divergence — the field's `repository/model/pk/modelName/pkType` members are
   * never written) and the repository is queried
   * `select().orderBy(updatedAt | createdAt | pk, OrderDirection.DSC).execute()`, so the latest
   * records surface first. Anything that is not a model class or an array yields `undefined`
   * (the fallback stays, nothing throws).
   * @param {unknown} resolved - The value the resolver returned (promises already unwrapped).
   * @return {Promise<{rows: InputOption[]; repositoryDefault?: KeyValue} | undefined>} The raw
   * rows plus the repository default key map, or `undefined` when the result cannot become rows.
   */
  private async resolveSourceRows(
    resolved: unknown
  ): Promise<{ rows: InputOption[]; repositoryDefault?: KeyValue } | undefined> {
    let rows = resolved;
    let repositoryDefault: KeyValue | undefined;
    if (typeof rows === 'function') {
      const name = (rows as { name?: string }).name ?? '';
      const props = name ? getModelAndRepository(name) : undefined;
      if (!props) return undefined;
      const orderBy = 'updatedAt' in props.model ? 'updatedAt' : 'createdAt' in props.model ? 'createdAt' : props.pk;
      rows = (await props.repository
        .select()
        .orderBy(orderBy as keyof Model, OrderDirection.DSC)
        .execute()) as unknown as InputOption[];
      repositoryDefault = { value: props.pk, text: props.pk };
    }
    if (!Array.isArray(rows)) return undefined;
    return { rows, repositoryDefault };
  }

  /**
   * @description Runs the master-parity option pipeline over resolved rows.
   * @summary Order mirrors master's `getOptions`: {@link DcfCrudFieldComponent.optionsMapper}
   * (function per row, or a key map through `dataMapper`; the empty object becomes
   * `{ value: pk, text: pk }` ONLY for the repository source, passed in as `repositoryDefault` —
   * master mutated the input, this computes it), option-text translation when `translatable()`
   * (a text already containing `options` is translated as-is; otherwise the key derives from
   * `label()` lowercased with `label` replaced by `options`, joined with the text), `stripHTML`
   * on every text (uniformly — divergence 3 in PARITY.md), and `disabled`/`checked`/`hidden`
   * flag normalization (divergence 4: no `selected`/`readonly`). The SELECT-only step reports —
   * never writes, so the caller commits it only for a still-current, live source — empty options
   * with `!required()` (clear the value to `''`) and the prepended
   * `{ value: '', text: '', disabled: required() }` when
   * `!required() || (options.length > 1 && startEmpty())`.
   * @param {InputOption[]} rows - Rows from an array source, a resolver or a repository query.
   * @param {KeyValue} [repositoryDefault] - Default key map for the repository source.
   * @return {Promise<{options: InputOption[]; clearEmptySelectValue: boolean}>} The rendered
   * option rows and whether an empty non-required select cleared its value.
   */
  private async applyOptionsPipeline(
    rows: InputOption[],
    repositoryDefault?: KeyValue
  ): Promise<{ options: InputOption[]; clearEmptySelectValue: boolean }> {
    const declared = this.optionsMapper();
    const empty =
      declared === undefined || (typeof declared !== 'function' && Object.keys(declared as KeyValue).length === 0);
    const mapper = empty && repositoryDefault ? repositoryDefault : declared;
    let mapped = rows;
    if (typeof mapper === 'function') mapped = mapped.map((option) => mapper(option as KeyValue));
    else if (mapper && Object.keys(mapper).length > 0)
      mapped = dataMapper(mapped as unknown as KeyValue[], mapper) as unknown as InputOption[];
    const translated = await Promise.all(
      mapped.map(async (option) => {
        const text = !this.translatable()
          ? option.text
          : await this.translate(
              typeof option.text === 'string' && option.text.includes('options')
                ? option.text
                : getLocaleContextByKey(
                    String(this.label() ?? '')
                      .toLowerCase()
                      .replace('label', 'options'),
                    String(option.text ?? '')
                  )
            );
        return {
          value: option.value,
          text: String(stripHTML(typeof text === 'string' ? text : String(text ?? ''))),
          checked: option.checked ?? false,
          hidden: option.hidden ?? false,
          disabled: option.disabled ?? false,
        };
      })
    );
    if (!this.isSelect()) return { options: translated, clearEmptySelectValue: false };
    const clearEmptySelectValue = translated.length === 0 && !this.required();
    return {
      options:
        !this.required() || (translated.length > 1 && this.startEmpty())
          ? [{ value: '', text: '', disabled: !!this.required() }, ...translated]
          : translated,
      clearEmptySelectValue,
    };
  }

  /**
   * @description Toggles `dcf-hidden` on the field's `.dcf-grid-col` layout column.
   * @summary Master parity for string options: a string source means "configure by name, no
   * choices" — the column hides; any other source re-shows it. No-op without a `.dcf-grid-col`
   * ancestor (e.g. fields rendered outside the grid layout).
   * @param {boolean} hidden - Whether the current source is a string.
   * @return {void}
   */
  private toggleOptionsContainerHidden(hidden: boolean): void {
    const container = (this.elementRef.nativeElement as HTMLElement | undefined)?.closest?.('.dcf-grid-col');
    if (!container) return;
    container.classList.toggle('dcf-hidden', hidden);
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
    // The single-file child writes its own control (a `FileList` for `valueType: 'files'`); its event carries only the name.
    if (this.isFile() && !this.multiple()) this.value.set(event.value);
    else this.applyValue(event.value);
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
