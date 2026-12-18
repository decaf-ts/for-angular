/**
 * @module lib/components/form-elements/pin
 * @description Standalone pin input form element component.
 * @summary Exposes {@link DcfPinComponent}, a configurable one-digit-per-box pin control extending
 * {@link DcfFormFieldDirective} with masking, a confirm step, keyboard and paste handling and
 * reactive form integration.
 */
import { CommonModule } from '@angular/common';
import type { AfterViewInit, ElementRef, InputSignal } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';
import { Dynamic } from '../../../engine/decorators';
import type { FormParent } from '../../../shared/types';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import type { IPinCodeCompleteEvent, IPinTheme, PinInputType, PinReasonPosition, PinStage } from './theme';
import { pinTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone pin input component.
 * @summary Extends {@link DcfFormFieldDirective} to render `length` one-digit boxes with optional
 * masking (`isCodeHidden`), digit-only input (`onlyNumbers`), a two-step confirm flow
 * (`mustConfirmCode`), numeric keypad (`inputMode`), paste spreading, Backspace/Delete/Android
 * keyCode 229 keyboard handling, keyboard navigation, reactive form control integration and
 * per-box accessible labels.
 * @class DcfPinComponent
 * @example
 * ```html
 * <ngx-decaf-pin [label]="'PIN'" [length]="4" [(value)]="pin" [mustConfirmCode]="true" />
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfPinComponent: Types a digit in a box
 *   DcfPinComponent->>DcfPinComponent: handleInput(event, index)
 *   DcfPinComponent->>DcfPinComponent: writeCode + codeChangeEvent / codeCompleteEvent
 *   DcfPinComponent-->>User: Advances focus; confirm flow when enabled
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-pin',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslatePipe,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pin.component.html',
})
export class DcfPinComponent extends DcfFormFieldDirective implements AfterViewInit {
  /**
   * @description Template class slots of the pin component.
   * @summary Carries the theme map consumed by the template.
   * @type {IPinTheme}
   * @memberOf DcfPinComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IPinTheme>>}
   */
  readonly theme = input<Partial<IPinTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IPinTheme>}
   */
  protected readonly resolvedTheme = computed<IPinTheme>(() => mergeTheme<IPinTheme>(pinTheme, this.theme()));

  /**
   * @description Fallback control of the no-form branch.
   * @summary Created in the constructor (never as a field initializer, whose import binding can
   * be lost at template render under the TS 6 emit, L-251) and kept equal to the value/disabled
   * contract by an effect.
   * @type {FormControl}
   * @memberOf DcfPinComponent
   */
  protected internalControl!: FormControl;

  /**
   * @description Resolves the parent FormGroup defensively.
   * @summary The engine may write a raw FormGroup over the inherited `formGroup` model signal
   * when rendering the component as a root (the modal tag path); reading it through the
   * clobber-safe pattern falls back to the raw group instead of calling it as a function.
   * @return {FormGroup | null | undefined} The resolved form group or null.
   * @memberOf DcfPinComponent
   */
  override get resolvedFormGroup(): FormGroup | null | undefined {
    const raw = (this as unknown as Record<string, unknown>)['formGroup'];
    const group = typeof raw === 'function' ? (raw as () => FormParent | undefined)() : raw;
    const parent = this.formControl()?.parent;
    if (parent instanceof FormGroup) return parent;
    return group instanceof FormGroup ? group : null;
  }

  /**
   * @description Resolves the FormControl bound to this field.
   * @summary Takes the forwarded `formControl` when set, else the field's control from the
   * resolved FormGroup looked up by `path() || name()`, else the internal fallback control.
   * @return {FormControl} The control driving the pin value.
   * @memberOf DcfPinComponent
   */
  protected readonly resolvedControl = computed<FormControl>(() => {
    const forwarded = this.formControl();
    if (forwarded) return forwarded;
    const group = this.resolvedFormGroup;
    if (group) {
      const resolved = group.get(this.controlLookupPath());
      if (resolved) return resolved as FormControl;
    }
    return this.internalControl;
  });

  /**
   * @description IDs of elements describing the boxes, in addition to their validation error.
   * @type {InputSignal<string | undefined>}
   * @memberOf DcfPinComponent
   */
  readonly ariaDescribedBy = input<string | undefined>(undefined);

  /**
   * @description Combined `aria-describedby` value for every box.
   * @summary Order is caller ids, then `<fieldDomId>-error` while an error renders, then
   * `<fieldDomId>-helper` last; omitted when empty.
   * @return {string | null} The space-separated ids or null.
   * @memberOf DcfPinComponent
   */
  protected readonly describedBy = computed<string | null>(() => {
    const helperId = this.helperDomId();
    const callerIds = (this.ariaDescribedBy() ?? '').trim().split(/\s+/).filter(Boolean);
    const callerHasHelper = callerIds.includes(helperId);
    const ids = callerIds.filter((id) => id !== helperId);
    if (this.error() && (this.inCrudField || this.formControl())) ids.push(this.errorDomId());
    if (callerHasHelper || this.hint() || this.helperText()) ids.push(helperId);
    return [...new Set(ids)].join(' ') || null;
  });

  /**
   * @description Number of one-digit boxes in the pin.
   * @type {InputSignal<number>}
   * @default 4
   * @memberOf DcfPinComponent
   */
  readonly length = input<number>(4);

  /**
   * @description Effective box count, normalized to a positive integer with the 4-box fallback.
   * @return {number} The resolved box count.
   * @memberOf DcfPinComponent
   */
  readonly resolvedLength = computed<number>(() => {
    const raw = Number(this.length());
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 4;
  });

  /**
   * @description HTML input type of each box.
   * @summary Overrides the base `type` input; defaults to `'tel'` for the numeric keypad.
   * @type {InputSignal<PinInputType>}
   * @default 'tel'
   * @memberOf DcfPinComponent
   */
  // The base declaration is `InputSignal<unknown>`; InputSignal is invariant in its transformFn,
  // so the narrowed default is declared through a cast and read through `pinType`.
  override type = input<PinInputType>('tel') as unknown as InputSignal<unknown>;

  /**
   * @description Typed view of the box `type` input.
   * @type {Signal<PinInputType>}
   * @memberOf DcfPinComponent
   */
  protected readonly pinType = computed<PinInputType>(() => this.type() as PinInputType);

  /**
   * @description Input mode hint for mobile virtual keyboards.
   * @type {InputSignal<string>}
   * @default 'numeric'
   * @memberOf DcfPinComponent
   */
  readonly inputMode = input<string>('numeric');

  /**
   * @description When true boxes accept digits only; otherwise lowercase alphanumeric characters.
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfPinComponent
   */
  readonly onlyNumbers = input<boolean>(true);

  /**
   * @description When true filled boxes mask their value with a security disc.
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfPinComponent
   */
  readonly isCodeHidden = input<boolean>(true);

  /**
   * @description Enables the two-step entry/confirm flow.
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfPinComponent
   */
  readonly mustConfirmCode = input<boolean>(false);

  /**
   * @description Clears the confirm entry when the second code mismatches the first.
   * @summary When true, a confirm mismatch resets the boxes to empty and focuses the first box for
   * a fresh retry. Default false: the confirming entry stays in the boxes for editing, with the
   * inline mismatch message and error styling, until a corrected entry matches the first code.
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfPinComponent
   */
  readonly resetOnMismatch = input<boolean>(false);

  /**
   * @description Translation key for the optional reason text.
   * @type {InputSignal<string | undefined>}
   * @memberOf DcfPinComponent
   */
  readonly reasonText = input<string | undefined>(undefined);

  /**
   * @description Placement of the reason text relative to the boxes.
   * @type {InputSignal<PinReasonPosition>}
   * @default 'above'
   * @memberOf DcfPinComponent
   */
  readonly reasonPosition = input<PinReasonPosition>('above');

  /**
   * @description Shows the optional lock icon above the title.
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfPinComponent
   */
  readonly showIcon = input<boolean>(false);

  /**
   * @description Translation key for the entry title.
   * @summary Falls back to `component.pin.intro` when absent.
   * @type {InputSignal<string | undefined>}
   * @memberOf DcfPinComponent
   */
  readonly introText = input<string | undefined>(undefined);

  /**
   * @description Translation key for the confirm title.
   * @summary Falls back to `component.pin.confirm` when absent.
   * @type {InputSignal<string | undefined>}
   * @memberOf DcfPinComponent
   */
  readonly confirmText = input<string | undefined>(undefined);

  /**
   * @description Index of the box focused on mount.
   * @type {InputSignal<number>}
   * @default 0
   * @memberOf DcfPinComponent
   */
  readonly initialFocusField = input<number>(0);

  /**
   * @description When true clearing a box with Backspace moves focus to the previous box.
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfPinComponent
   */
  readonly isPrevFocusableAfterClearing = input<boolean>(true);

  /**
   * @description When true clicking a filled pin focuses the last box.
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfPinComponent
   */
  readonly isFocusingOnLastByClickIfFilled = input<boolean>(false);

  /**
   * @description Autocapitalize attribute forwarded to the boxes.
   * @type {InputSignal<string | undefined>}
   * @memberOf DcfPinComponent
   */
  readonly autocapitalize = input<string | undefined>(undefined);

  /**
   * @description Initial or controlled pin code.
   * @summary Accepts a string or number; synced into the boxes whenever it changes.
   * @type {InputSignal<string | number | undefined>}
   * @memberOf DcfPinComponent
   */
  readonly code = input<string | number | undefined>(undefined);

  /**
   * @description Emits the partial code after every user change that is not complete.
   * @type {OutputEmitterRef<string>}
   * @memberOf DcfPinComponent
   */
  readonly codeChangeEvent = output<string>();

  /**
   * @description Emits the complete confirmed code (`{ code, data }`) when the pin completes.
   * @type {OutputEmitterRef<IPinCodeCompleteEvent>}
   * @memberOf DcfPinComponent
   */
  readonly codeCompleteEvent = output<IPinCodeCompleteEvent>();

  /**
   * @description Current box values, one character per box.
   * @type {WritableSignal<string[]>}
   * @memberOf DcfPinComponent
   */
  readonly boxes = signal<string[]>([]);

  /**
   * @description Current confirm-flow stage.
   * @type {WritableSignal<PinStage>}
   * @memberOf DcfPinComponent
   */
  readonly stage = signal<PinStage>('entry');

  /**
   * @description Whether the last confirm attempt mismatched the first entry.
   * @type {WritableSignal<boolean>}
   * @memberOf DcfPinComponent
   */
  readonly mismatch = signal<boolean>(false);

  /**
   * @description Stable indexes driving the `@for` over the boxes.
   * @type {Signal<number[]>}
   * @memberOf DcfPinComponent
   */
  readonly placeholders = computed<number[]>(() => Array.from({ length: this.resolvedLength() }, (_, index) => index));

  /**
   * @description Joined characters of the current boxes.
   * @type {Signal<string>}
   * @memberOf DcfPinComponent
   */
  readonly currentCode = computed<string>(() => this.boxes().join(''));

  /**
   * @description Translation key shown as the title for the active stage.
   * @type {Signal<string>}
   * @memberOf DcfPinComponent
   */
  protected readonly titleKey = computed<string>(() =>
    this.stage() === 'confirm'
      ? this.confirmText() || 'component.pin.confirm'
      : this.introText() || 'component.pin.intro'
  );

  /**
   * @description Display value of the read-only branch, masked with dots unless hidden mode is off.
   * @type {Signal<string>}
   * @memberOf DcfPinComponent
   */
  protected readonly readonlyDisplay = computed<string>(() => {
    const raw = this.value() ?? this.code() ?? '';
    const text = raw === null || raw === undefined ? '' : String(raw);
    if (!text) return '-';
    return this.isCodeHidden() ? '•'.repeat(text.length) : text;
  });

  /**
   * @description Native box inputs in DOM order.
   * @type {Signal<readonly ElementRef<HTMLInputElement>[]>}
   * @memberOf DcfPinComponent
   */
  private readonly boxInputs = viewChildren<ElementRef<HTMLInputElement>>('pinBox');

  /** Last `code` input value applied to the boxes, so a repeated signal run is a no-op. */
  private lastCodeInput: string | number | undefined;

  /** First entered code held while the confirm stage waits for the second entry. */
  private firstCode = '';

  /** Boxes whose last content was rejected, so Android keyCode 229 is not read as Backspace. */
  private readonly resetInputs = new WeakSet<HTMLInputElement>();

  constructor() {
    super();
    this.internalControl = new FormControl();
    effect(() => {
      const length = this.resolvedLength();
      untracked(() => this.ensureBoxCount(length));
    });
    effect(() => {
      const code = this.code();
      untracked(() => {
        if (code === undefined || code === null) {
          this.lastCodeInput = undefined;
          return;
        }
        if (code === this.lastCodeInput) return;
        this.lastCodeInput = code;
        this.applyExternalCode(String(code));
      });
    });
    effect(() => {
      const value = this.value();
      untracked(() => {
        if (this.code() !== undefined && this.code() !== null) return;
        if (value === undefined || value === null) return;
        if (String(value) === this.currentCode()) return;
        this.applyExternalCode(String(value));
      });
    });
    effect((onCleanup) => {
      const ctrl = this.resolvedControl();
      untracked(() => {
        if (ctrl && ctrl.value !== null && ctrl.value !== undefined) {
          const raw = String(ctrl.value);
          if (raw !== this.currentCode()) this.applyExternalCode(raw);
        }
      });
      if (!ctrl) return;
      const subscription = ctrl.valueChanges.subscribe((value) => {
        untracked(() => {
          const raw = value === null || value === undefined ? '' : String(value);
          if (raw !== this.currentCode()) this.applyExternalCode(raw);
        });
      });
      onCleanup(() => subscription.unsubscribe());
    });
    effect(() => {
      if (this.resolvedControl() !== this.internalControl) return;
      const code = this.currentCode();
      untracked(() => {
        if (this.internalControl.value !== code) this.internalControl.setValue(code, { emitEvent: false });
        if (this.disabled()) this.internalControl.disable({ emitEvent: false });
        else this.internalControl.enable({ emitEvent: false });
      });
    });
  }

  /**
   * @description Focuses the configured initial box after the view is ready.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  ngAfterViewInit(): void {
    const initial = this.initialFocusField();
    if (initial >= 0 && initial < this.resolvedLength() && !this.disabled() && !this.resolvedReadonly()) {
      this.focusOnField(initial);
    }
  }

  /**
   * @description Clears the code and returns to the entry stage.
   * @param {boolean} [isChangesEmitting=false] - Emits the standard change events with an empty code.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  reset(isChangesEmitting = false): void {
    this.stage.set('entry');
    this.firstCode = '';
    this.mismatch.set(false);
    this.boxes.set(Array.from({ length: this.resolvedLength() }, () => ''));
    if (isChangesEmitting) {
      const event = new Event('change');
      this.writeCode('', event);
      this.codeChangeEvent.emit('');
    } else {
      this.value.set(undefined);
      const control = this.resolvedControl();
      if (control && control.value !== '') control.setValue('', { emitEvent: false });
    }
    const initial = this.initialFocusField();
    if (initial >= 0 && initial < this.resolvedLength()) this.focusOnField(initial);
  }

  /**
   * @description Focuses the box at the given index.
   * @param {number} index - Zero-based box index.
   * @return {void}
   * @throws {Error} When the index is greater than or equal to the box count.
   * @memberOf DcfPinComponent
   */
  focusOnField(index: number): void {
    if (index >= this.resolvedLength()) {
      throw new Error('The index of the focusing input box should be less than the codeLength.');
    }
    if (index < 0) return;
    this.boxInputs()[index]?.nativeElement.focus();
  }

  /**
   * @description Handles a click on a box, focusing the last box when configured and filled.
   * @param {MouseEvent} event - The native click event.
   * @param {number} index - Box index receiving the click.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  handleBoxClick(event: MouseEvent, index: number): void {
    if (!this.isFocusingOnLastByClickIfFilled()) return;
    const target = event.target as HTMLInputElement | null;
    const lastIndex = this.resolvedLength() - 1;
    if (lastIndex < 0) return;
    const last = this.boxInputs()[lastIndex]?.nativeElement;
    if (!last || target === last || index === lastIndex) return;
    if (!this.boxesComplete()) return;
    last.focus();
  }

  /**
   * @description Handles native input events, spreading multi-character input and advancing focus.
   * @param {Event} event - The native input event.
   * @param {number} index - Box index receiving the input.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  handleInput(event: Event, index: number): void {
    const target = event.target as HTMLInputElement;
    const raw = (event as InputEvent).data ?? target.value;
    if (raw === null || raw === undefined || String(raw).length === 0) return;
    const value = String(raw);
    if (!this.canInputValue(value)) {
      event.preventDefault();
      event.stopPropagation();
      this.resetInputs.add(target);
      target.value = '';
      this.setBoxValue(index, '');
      this.emitUserChange(event);
      return;
    }
    const values = value.trim().split('');
    const current = [...this.boxes()];
    const length = this.resolvedLength();
    for (let offset = 0; offset < values.length; offset++) {
      const boxIndex = index + offset;
      if (boxIndex > length - 1) break;
      current[boxIndex] = values[offset];
    }
    this.boxes.set(current);
    target.value = values[0] ?? '';
    this.emitUserChange(event);
    const next = index + values.length;
    if (next > length - 1) {
      target.blur();
      return;
    }
    this.focusOnField(next);
  }

  /**
   * @description Handles paste events, filling boxes from the focused box with allowed characters only.
   * @param {ClipboardEvent} event - The native paste event.
   * @param {number} index - Box index receiving the paste.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  handlePaste(event: ClipboardEvent, index: number): void {
    event.preventDefault();
    event.stopPropagation();
    const data = event.clipboardData ? event.clipboardData.getData('text').trim() : '';
    if (!data) return;
    const values = data.split('').filter((char) => this.canInputValue(char));
    if (!values.length) return;
    const current = [...this.boxes()];
    const length = this.resolvedLength();
    let valueIndex = 0;
    for (let boxIndex = index; boxIndex < length && valueIndex < values.length; boxIndex++) {
      current[boxIndex] = values[valueIndex];
      valueIndex++;
    }
    this.boxes.set(current);
    this.emitUserChange(event);
    (event.target as HTMLInputElement | null)?.blur();
  }

  /**
   * @description Handles Backspace and Delete on a box, clearing it and moving focus when applicable.
   * @param {KeyboardEvent} event - The native keydown event.
   * @param {number} index - Box index receiving the key.
   * @return {Promise<void>} Resolves after the key has been processed.
   * @memberOf DcfPinComponent
   */
  async handleKeydown(event: KeyboardEvent, index: number): Promise<void> {
    const target = event.target as HTMLInputElement;
    const isTargetEmpty = !target.value;
    const previous = index - 1;
    const isBackspace = await this.isBackspaceKey(event);
    const isDelete = this.isDeleteKey(event);
    if (!isBackspace && !isDelete) return;
    event.preventDefault();
    if (!isTargetEmpty) {
      const current = [...this.boxes()];
      current[index] = '';
      this.boxes.set(current);
      target.value = '';
      this.emitUserChange(event);
    }
    if (previous < 0 || isDelete) return;
    if (isTargetEmpty || this.isPrevFocusableAfterClearing()) this.focusOnField(previous);
  }

  /**
   * @description Forwards the native blur event through the inherited output.
   * @param {FocusEvent} event - The native blur event.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  handleBlur(event: FocusEvent): void {
    this.blurEvent.emit(event);
  }

  /**
   * @description Forwards the native focus event through the inherited output.
   * @param {FocusEvent} event - The native focus event.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  handleFocus(event: FocusEvent): void {
    this.focusEvent.emit(event);
  }

  /**
   * @description Returns the character rendered in a box.
   * @param {number} index - Box index.
   * @return {string} The box character or an empty string.
   * @memberOf DcfPinComponent
   */
  protected boxValue(index: number): string {
    return this.boxes()[index] ?? '';
  }

  /**
   * @description Stable per-box DOM id derived from the field id.
   * @param {number} index - Box index.
   * @return {string} The unique box id.
   * @memberOf DcfPinComponent
   */
  protected boxInputId(index: number): string {
    return `${this.inputId()}-${index}`;
  }

  /**
   * @description Computes the complete class string of a box input.
   * @param {number} index - Box index.
   * @return {string} Space-separated utility classes for the box.
   * @memberOf DcfPinComponent
   */
  protected boxClasses(index: number): string {
    const value = this.boxValue(index);
    const state = this.disabled()
      ? this.resolvedTheme().boxDisabled
      : this.mismatch() || this.error()
        ? this.resolvedTheme().boxError
        : this.success()
          ? this.resolvedTheme().boxSuccess
          : value
            ? this.resolvedTheme().boxFilled
            : this.resolvedTheme().boxIdle;
    const hidden = this.isCodeHidden() && value ? this.resolvedTheme().codeHidden : '';
    return [this.resolvedTheme().box, this.resolvedTheme().fill[this.fill()], state, hidden].filter(Boolean).join(' ');
  }

  /**
   * @description Ensures the box array length matches the resolved length, preserving characters.
   * @param {number} length - The target box count.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  private ensureBoxCount(length: number): void {
    const current = this.boxes();
    if (current.length === length) return;
    this.boxes.set(Array.from({ length }, (_, index) => current[index] ?? ''));
  }

  /**
   * @description Applies an externally supplied code to the boxes, value and control.
   * @param {string} raw - The incoming code string.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  private applyExternalCode(raw: string): void {
    const length = this.resolvedLength();
    const normalized = this.normalizeCode(raw, length);
    const next = Array.from({ length }, (_, index) => normalized[index] ?? '');
    if (this.sameBoxes(this.boxes(), next)) return;
    this.stage.set('entry');
    this.firstCode = '';
    this.mismatch.set(false);
    this.boxes.set(next);
    const currentValue = this.value();
    if (currentValue !== normalized && !(normalized === '' && (currentValue === undefined || currentValue === null))) {
      this.value.set(normalized);
    }
    const control = this.resolvedControl();
    if (control && control.value !== normalized) control.setValue(normalized, { emitEvent: false });
  }

  /**
   * @description Normalizes a raw value into allowed characters truncated to the box count.
   * @param {string} raw - The raw value.
   * @param {number} length - The target box count.
   * @return {string} The normalized code.
   * @memberOf DcfPinComponent
   */
  private normalizeCode(raw: string, length: number): string {
    return raw
      .trim()
      .split('')
      .filter((char) => this.canInputValue(char))
      .slice(0, length)
      .join('');
  }

  /**
   * @description Updates a single box to the given character.
   * @param {number} index - Box index.
   * @param {string} value - New box character or empty string.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  private setBoxValue(index: number, value: string): void {
    const current = [...this.boxes()];
    current[index] = value;
    this.boxes.set(current);
  }

  /**
   * @description Central user-change handler: drives the confirm flow and emits events.
   * @param {Event} event - The native event that triggered the change.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  private emitUserChange(event: Event): void {
    const code = this.currentCode();
    this.mismatch.set(false);
    if (this.stage() === 'confirm') {
      if (this.boxesComplete()) {
        if (code === this.firstCode) {
          this.stage.set('entry');
          this.firstCode = '';
          this.writeCode(code, event);
          this.codeCompleteEvent.emit({ code, data: code });
        } else {
          this.mismatch.set(true);
          if (this.resetOnMismatch()) {
            this.boxes.set(Array.from({ length: this.resolvedLength() }, () => ''));
            this.writeCode('', event);
            this.codeChangeEvent.emit('');
            this.focusOnField(0);
          } else {
            this.writeCode(code, event);
            this.codeChangeEvent.emit(code);
          }
        }
        return;
      }
      this.writeCode(code, event);
      this.codeChangeEvent.emit(code);
      return;
    }
    if (this.boxesComplete()) {
      if (this.mustConfirmCode()) {
        this.firstCode = code;
        this.stage.set('confirm');
        this.boxes.set(Array.from({ length: this.resolvedLength() }, () => ''));
        this.writeCode('', event);
        this.codeChangeEvent.emit('');
        this.focusOnField(0);
        return;
      }
      this.writeCode(code, event);
      this.codeCompleteEvent.emit({ code, data: code });
      return;
    }
    this.writeCode(code, event);
    this.codeChangeEvent.emit(code);
  }

  /**
   * @description Writes a code to the value model and resolved control and emits input/change.
   * @param {string} code - The code to write.
   * @param {Event} [event] - The native event that triggered the change.
   * @return {void}
   * @memberOf DcfPinComponent
   */
  private writeCode(code: string, event?: Event): void {
    this.value.set(code);
    const control = this.resolvedControl();
    if (control) {
      if (control.value !== code) control.setValue(code);
      control.markAsDirty();
    }
    const detailEvent = event ?? new Event('input');
    this.inputEvent.emit({ value: code, event: detailEvent });
    this.changeEvent.emit({ value: code, event: detailEvent });
  }

  /**
   * @description Whether all boxes are filled.
   * @return {boolean} True when every box holds a character.
   * @memberOf DcfPinComponent
   */
  private boxesComplete(): boolean {
    const current = this.boxes();
    return current.length === this.resolvedLength() && current.every((value) => value.length > 0);
  }

  /**
   * @description Whether two box arrays have identical values.
   * @param {string[]} a - First array.
   * @param {string[]} b - Second array.
   * @return {boolean} True when both arrays match by index.
   * @memberOf DcfPinComponent
   */
  private sameBoxes(a: string[], b: string[]): boolean {
    return a.length === b.length && a.every((value, index) => value === b[index]);
  }

  /**
   * @description Whether a value may be entered according to `onlyNumbers`.
   * @param {string} value - Candidate character or input string.
   * @return {boolean} True when allowed.
   * @memberOf DcfPinComponent
   */
  private canInputValue(value: string): boolean {
    if (!value || !value.length) return false;
    if (this.onlyNumbers()) return /^[0-9]+$/.test(value);
    return /^[a-z0-9]+$/.test(value);
  }

  /**
   * @description Resolves whether a keydown event is Backspace, including Android keyCode 229.
   * @param {KeyboardEvent} event - The native keydown event.
   * @return {Promise<boolean>} True when the key is Backspace.
   * @memberOf DcfPinComponent
   */
  private isBackspaceKey(event: KeyboardEvent): Promise<boolean> {
    const isBackspace = Boolean(
      (event.key && event.key.toLowerCase() === 'backspace') || (event.keyCode && event.keyCode === 8)
    );
    if (isBackspace) return Promise.resolve(true);
    if (!event.keyCode || event.keyCode !== 229) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      setTimeout(() => {
        const input = event.target as HTMLInputElement;
        const wasReset = this.resetInputs.has(input);
        if (wasReset) this.resetInputs.delete(input);
        resolve(!wasReset && input.selectionStart === 0);
      });
    });
  }

  /**
   * @description Resolves whether a keydown event is Delete.
   * @param {KeyboardEvent} event - The native keydown event.
   * @return {boolean} True when the key is Delete.
   * @memberOf DcfPinComponent
   */
  private isDeleteKey(event: KeyboardEvent): boolean {
    return Boolean((event.key && event.key.toLowerCase() === 'delete') || (event.keyCode && event.keyCode === 46));
  }
}
