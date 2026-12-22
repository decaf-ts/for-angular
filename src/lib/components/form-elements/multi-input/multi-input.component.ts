/**
 * @module lib/components/form-elements/multi-input
 * @description Standalone multiple text input form element component.
 * @summary Exposes {@link DcfMultiInputComponent}, a repeatable single-value input list
 * extending {@link DcfFormFieldDirective}: each row is one input of the bound `type`, and the
 * component carries the fieldset-style affordances — add button, per-row removal and drag
 * (plus keyboard) reordering, a `maxItems` cap with counter message and a read-only branch.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, model, signal } from '@angular/core';
import { IonReorder, IonReorderGroup, ItemReorderEventDetail } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';
import { Dynamic } from '../../../engine/decorators';

import { DcfButtonComponent } from '../../button/button.component';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfLabelComponent } from '../label/label.component';
import { multiInputTheme } from './theme';
import type { IMultiInputTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone repeatable input field component.
 * @summary Extends {@link DcfFormFieldDirective} to render one input row per entry with the
 * fieldset-style affordances (add, remove, drag/keyboard reorder, `max` cap) while keeping the
 * value contract flat: the inherited `value` model carries the CLEAN payload array (empty rows
 * filtered out, numbers parsed when `type` is `number`), while the internal `rows` signal holds
 * the editing surface that may include the row being typed. The rendering engine's `multiple`
 * FormArray machinery is intentionally NOT used — this component never participates in
 * FormArray coordination; consumers bind `[(value)]` or read the emitted events.
 * @class DcfMultiInputComponent
 * @example
 * ```html
 * <ngx-decaf-multi-input
 *   [label]="'Tags'"
 *   [type]="'text'"
 *   [maxItems]="5"
 *   [ordenable]="true"
 *   [(value)]="tags"
 * ></ngx-decaf-multi-input>
 * ```
 * @mermaid
 * sequenceDiagram
 *   User->>DcfMultiInputComponent: Type into row input
 *   DcfMultiInputComponent->>DcfMultiInputComponent: handleRowInput(index, event)
 *   DcfMultiInputComponent->>DcfMultiInputComponent: rows.set(next) + value.set(payload)
 *   DcfMultiInputComponent-->>User: inputEvent.emit({ value: raw, event })
 *   User->>DcfMultiInputComponent: handleAddRow() / handleRemoveRow(i) / reorder
 *   DcfMultiInputComponent->>DcfMultiInputComponent: rows mutation + value.set(payload)
 *   DcfMultiInputComponent-->>User: changeEvent.emit({ value: payload })
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-multi-input',
  imports: [
    CommonModule,
    TranslatePipe,
    IonReorder,
    IonReorderGroup,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfButtonComponent,
    DcfIconComponent,
  ],
  templateUrl: './multi-input.component.html',
  styleUrl: './multi-input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfMultiInputComponent extends DcfFormFieldDirective {
  /**
   * @description Template class slots of the multi-input component.
   * @summary Overrides the base `theme` slot with the component's own theme map (component
   * shell, row list and rows, drag handle, remove affordance, action buttons row, max-items
   * message with its pending/reached palettes, read-only branch and hint); the concrete
   * interface keeps every template access type-checked.
   *
   * @type {IMultiInputTheme}
   * @memberOf DcfMultiInputComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IMultiInputTheme>>}
   */
  readonly theme = input<Partial<IMultiInputTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IMultiInputTheme>}
   */
  protected readonly resolvedTheme = computed<IMultiInputTheme>(() => mergeTheme<IMultiInputTheme>(multiInputTheme, this.theme()));

  /**
   * @description Name identifier for the component instance.
   * @summary Overrides the base input to default to `'MultiInputComponent'`.
   * @type {InputSignal<string>}
   * @default 'MultiInputComponent'
   * @memberOf DcfMultiInputComponent
   */
  override readonly name = input<string>('MultiInputComponent');

  /** IDs of elements describing the row inputs, in addition to their validation error. */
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
   * @description Locale namespace for the component's translated labels.
   * @summary Overrides the base model to default to the `component.multi_input` catalog
   * section, so every `locale() + '.*'` template key resolves against the component's own
   * namespace. Parents may still override the namespace through the `locale` prop.
   * @type {ModelSignal<string>}
   * @default 'component.multi_input'
   * @memberOf DcfMultiInputComponent
   */
  override readonly locale = model<string>('component.multi_input');

  /**
   * @description Maximum number of rows the component accepts.
   * @summary Row cap: when set, the add button hides and the counter message flips to its
   * reached palette at the limit. Named `maxItems` instead of the fieldset's `max` because
   * the base `DcfFormFieldDirective` already owns `max` as the row-level HTML attribute
   * (`InputSignal<string>`) and Angular input signals are invariant on override.
   * @type {InputSignal<number | undefined>}
   * @default undefined
   * @memberOf DcfMultiInputComponent
   */
  readonly maxItems = input<number | undefined>(undefined);

  /**
   * @description Whether the rows can be reordered.
   * @summary Enables the drag handle (and its ArrowUp/ArrowDown keyboard path) beside each
   * row. Writable model so callers can flip it at runtime.
   * @type {ModelSignal<boolean>}
   * @default true
   * @memberOf DcfMultiInputComponent
   */
  readonly ordenable = model<boolean>(true);

  /**
   * @description Editing surface of the component: one raw string per rendered row.
   * @summary Deliberately kept separate from the inherited `value` model: rows may hold
   * trailing empty entries (the row being typed), while `value` only ever carries the clean
   * payload produced by {@link DcfMultiInputComponent.payload}. Always at least one row.
   * @type {Signal<string[]>}
   * @default ['']
   * @memberOf DcfMultiInputComponent
   */
  protected readonly rows = signal<string[]>(['']);

  constructor() {
    super();
    // external value writes ([(value)] bindings, form hydration) reset the editing surface;
    // the clean projections are compared instead of the raw arrays so a user-typed trailing
    // empty row survives the commit round-trip
    effect(() => {
      const incoming = this.toItems(this.value());
      if (JSON.stringify(this.clean(this.rows())) !== JSON.stringify(this.clean(incoming))) this.rows.set(incoming);
    });
  }

  /**
   * @description Resolves the state palette of the row surface.
   * @summary The row itself is the bounded surface (border, height, focus ring); the inner
   * input is borderless and fills it, so the state palette — including the `focus-within`
   * border and ring — is appended to `theme.row` instead of the input. Disabled wins over
   * error and success, exactly like the input-field contract; success carries the default palette.
   * @return {string} The state classes of one row surface.
   * @memberOf DcfMultiInputComponent
   */
  get rowStateClasses(): string {
    if (this.disabled()) return this.resolvedTheme().rowStates.disabled;
    if (this.error()) return this.resolvedTheme().rowStates.error;
    if (this.success()) return this.resolvedTheme().rowStates.success;
    return this.resolvedTheme().rowStates.default;
  }

  /**
   * @description Whether the add affordance is available.
   * @summary True when no `maxItems` is set or the row count is still below it; also false
   * while the component is disabled. The initial single empty row counts against the cap,
   * so `maxItems=1` renders exactly one row without an add button.
   * @return {boolean} Whether another row can be added.
   * @memberOf DcfMultiInputComponent
   */
  protected get canAdd(): boolean {
    if (this.disabled()) return false;
    const maxLimit = this.maxItems();
    return !maxLimit || this.rows().length < maxLimit;
  }

  /**
   * @description Whether the per-row remove affordance is available.
   * @summary Shown while there is more than one row and the component is not disabled;
   * clearing the last remaining value is done by emptying its text, mirroring the fieldset's
   * trailing-group invariant (the array never drops to zero rendered rows while editing).
   * @return {boolean} Whether rows carry a remove button.
   * @memberOf DcfMultiInputComponent
   */
  protected get canRemove(): boolean {
    return !this.disabled() && this.rows().length > 1;
  }

  /**
   * @description Read-only values of the read branch.
   * @summary Normalizes the inherited `value` model into a display list: arrays render one
   * line per entry, scalar values render a single line, nothing renders the empty marker.
   * @return {unknown[]} The normalized display list.
   * @memberOf DcfMultiInputComponent
   */
  get readValues(): unknown[] {
    const value = this.value();
    if (Array.isArray(value)) return value;
    return value !== undefined && value !== null && value !== '' ? [value] : [];
  }

  /**
   * @description Accessible name for one row input.
   * @summary Prefers the translated `label` suffixed with the 1-based position; without a
   * label it falls back to the positional `row_label` catalog key, so every row input carries
   * a distinct accessible name (a11y contract: no unnamed focusable control).
   * @param {number} index - The 0-based row position.
   * @return {string} The translated accessible name of the row.
   * @memberOf DcfMultiInputComponent
   */
  rowAriaLabel(index: number): string {
    const label = this.label();
    if (label) return `${this.translateService.instant(label)} ${index + 1}`;
    return this.translateService.instant(`${this.locale()}.row_label`, { '0': index + 1 });
  }

  /**
   * @description Handles input events coming from one row.
   * @summary Patches the row in the editing surface, commits the clean payload into the
   * inherited `value` model and emits `inputEvent` with the raw row value.
   * @param {number} index - The 0-based row position being edited.
   * @param {Event} event - The native DOM input event.
   * @return {void} Does not return a value.
   * @memberOf DcfMultiInputComponent
   */
  handleRowInput(index: number, event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const next = [...this.rows()];
    next[index] = raw;
    this.rows.set(next);
    this.value.set(this.payload());
    this.inputEvent.emit({ value: raw, event });
  }

  /**
   * @description Commits the current editing surface on row blur.
   * @summary Emits `changeEvent` with the clean payload — the value itself was already
   * committed on every keystroke by {@link DcfMultiInputComponent.handleRowInput}.
   * @param {Event} event - The native DOM blur event.
   * @return {void} Does not return a value.
   * @memberOf DcfMultiInputComponent
   */
  handleRowBlur(event: Event): void {
    this.changeEvent.emit({ value: this.payload() });
    this.blurEvent.emit(event as FocusEvent);
  }

  /**
   * @description Swallows the Enter key on row inputs.
   * @summary Prevents the keystroke from submitting an enclosing form; the value is already
   * committed per keystroke, so Enter carries no commit semantics.
   * @param {Event} event - The native DOM keydown event.
   * @return {void} Does not return a value.
   * @memberOf DcfMultiInputComponent
   */
  handleRowEnter(event: Event): void {
    event.preventDefault();
  }

  /**
   * @description Adds one empty editing row.
   * @summary Appends a row bounded by `maxItems` (the template hides the add button through
   * {@link DcfMultiInputComponent.canAdd}) and emits `changeEvent` with the unchanged clean
   * payload so structural mutations stay observable.
   * @return {void} Does not return a value.
   * @memberOf DcfMultiInputComponent
   */
  handleAddRow(): void {
    if (!this.canAdd) return;
    this.rows.set([...this.rows(), '']);
    this.changeEvent.emit({ value: this.payload() });
  }

  /**
   * @description Removes one row.
   * @summary Drops the row from the editing surface, keeping the at-least-one-row invariant,
   * commits the clean payload and emits `changeEvent`. There is no confirmation step: rows
   * are local scalar values, not repository-persisted entries.
   * @param {number} index - The 0-based row position to remove.
   * @return {void} Does not return a value.
   * @memberOf DcfMultiInputComponent
   */
  handleRemoveRow(index: number): void {
    const next = this.rows().filter((_, i) => i !== index);
    this.rows.set(next.length ? next : ['']);
    this.value.set(this.payload());
    this.changeEvent.emit({ value: this.payload() });
  }

  /**
   * @description Handles drag reordering of the rows.
   * @summary Applies the Ionic reorder permutation to the editing surface, commits the clean
   * payload (order is part of the value contract) and emits `changeEvent`. The reorder is
   * completed with `complete(false)`: Angular renders the new order from the updated rows, so
   * Ionic must not also move the DOM nodes behind the `@for` view (doing both left the inputs
   * showing the previous order).
   * @param {CustomEvent<ItemReorderEventDetail>} event - Ionic reorder end event.
   * @return {void} Does not return a value.
   * @memberOf DcfMultiInputComponent
   */
  handleReorderRows(event: CustomEvent<ItemReorderEventDetail>): void {
    const { from, to } = event.detail;
    if (from === to) {
      event.detail.complete(false);
      return;
    }
    const next = [...this.rows()];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    this.rows.set(next);
    this.value.set(this.payload());
    this.changeEvent.emit({ value: this.payload() });
    event.detail.complete(false);
  }

  /**
   * @description Moves a row through the keyboard path of the reorder handle.
   * @summary ArrowUp/ArrowDown handler: delegates to the same reorder pipeline as pointer
   * drag by synthesizing the item-reorder event, then moves focus to the handle slot where
   * the pressed row landed. Drag behaviour is untouched.
   * @param {Event} event - The originating keyboard event, prevented from scrolling.
   * @param {number} index - Current slot of the row being moved.
   * @param {number} direction - `-1` to move up, `1` to move down.
   * @return {void} Does not return a value.
   * @memberOf DcfMultiInputComponent
   */
  handleKeyReorder(event: Event, index: number, direction: -1 | 1): void {
    event.preventDefault();
    const target = index + direction;
    if (target < 0 || target >= this.rows().length) return;
    this.handleReorderRows({
      detail: { from: index, to: target, complete: () => undefined },
    } as CustomEvent<ItemReorderEventDetail>);
    // The rows @for tracks index, so the reorder re-creates the handle nodes; focus must land
    // after change detection rebuilt the list, not on the doomed node. currentTarget is nulled
    // once dispatch ends, so resolve the group up front.
    const group = (event.currentTarget as HTMLElement).closest('ion-reorder-group');
    setTimeout(() => {
      const handles = group?.querySelectorAll<HTMLButtonElement>('[data-multi-input-handle] button');
      handles?.[target]?.focus();
    }, 0);
  }

  /**
   * @description Builds the clean payload array from the editing surface.
   * @summary Drops blank rows, parses numbers when `type` is `number` (same contract as the
   * input-field) and keeps the remaining raw strings in row order. This is the exact shape
   * written into the `value` model and carried by `changeEvent`.
   * @return {Array<string | number>} The committed value array.
   * @memberOf DcfMultiInputComponent
   */
  private payload(): (string | number)[] {
    return this.clean(this.rows()).map((row) => (this.type() === 'number' ? Number(row) : row));
  }

  /**
   * @description Drops blank entries from a raw row list.
   * @summary A row counts as blank when it is null, undefined or whitespace-only.
   * @param {string[]} rows - The raw rows to filter.
   * @return {string[]} The non-blank rows in order.
   * @memberOf DcfMultiInputComponent
   */
  private clean(rows: string[]): string[] {
    return rows.filter((row) => row !== null && row !== undefined && String(row).trim() !== '');
  }

  /**
   * @description Normalizes an external value into the editing surface shape.
   * @summary Arrays map entry-wise to strings (numbers stringify back into the inputs);
   * scalars become a single row; nothing becomes one empty row.
   * @param {unknown} value - The external value bound to the inherited `value` model.
   * @return {string[]} The row list mirroring the value.
   * @memberOf DcfMultiInputComponent
   */
  private toItems(value: unknown): string[] {
    if (Array.isArray(value)) return value.length ? value.map((entry) => String(entry)) : [''];
    if (value !== undefined && value !== null && value !== '') return [String(value)];
    return [''];
  }
}
