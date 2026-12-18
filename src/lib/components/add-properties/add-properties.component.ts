/**
 * @module lib/components/add-properties
 * @description Standalone key/value properties editor component.
 * @summary Exposes {@link DcfAddPropertiesComponent}, an editable list of property name/value rows
 * with add, edit and delete actions, optional read-only keys and an `objectBuildEvent` output
 * carrying the merged properties object.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys } from '../../shared/constants';
import type { IDecafComponent } from '../../shared/interfaces';
import { DcfIconComponent } from '../icon/icon.component';
import type { IAddPropertiesTheme } from './theme';
import { addPropertiesTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Editable key/value properties editor.
 * @summary Renders one row per property key, allows editing each value, deleting a property and
 * adding a new key/value pair, and emits the merged object through `objectBuildEvent`. Keys listed
 * in `readonlyProperties` cannot be edited or deleted. Implements {@link IDecafComponent} and
 * follows the dark palette through {@link NgxMediaService}.
 * @class DcfAddPropertiesComponent
 * @example
 * ```html
 * <ngx-decaf-add-properties
 *   [inputObject]="{ name: 'Alice' }"
 *   [readonlyProperties]="['name']"
 *   (objectBuildEvent)="handleBuiltObject($event)"
 * />
 * ```
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-add-properties',
  standalone: true,
  imports: [CommonModule, TranslatePipe, DcfIconComponent],
  templateUrl: './add-properties.component.html',
  styleUrl: './add-properties.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfAddPropertiesComponent implements IDecafComponent {
  /**
   * @description Additional CSS classes appended to the root wrapper.
   * @summary Mirrors the shared {@link IDecafComponent.className} input.
   */
  readonly className = input<string>('');

  /**
   * @description Whether the component follows the active dark palette.
   * @summary When true, the constructor effect synchronizes `dcf-palette-dark` on the host
   * through {@link NgxMediaService}; set false to ignore palette changes.
   */
  readonly enableDarkMode = input<boolean>(true);

  /**
   * @description Stable identifier supplied by the component contract.
   * @summary Mirrors the shared {@link IDecafComponent.uid} input.
   */
  readonly uid = input<string>('');

  /**
   * @description Current locale supplied by the component contract.
   * @summary Mirrors the shared {@link IDecafComponent.locale} model.
   */
  readonly locale = model<string>('');

  /**
   * @description Refresh state supplied by the component contract.
   * @summary Mirrors the shared {@link IDecafComponent.refreshing} model.
   */
  readonly refreshing = model<boolean>(false);

  /**
   * @description Base properties object rendered and merged into every output.
   * @summary Keys from this object are listed alongside locally added or edited keys unless they
   * were deleted locally.
   */
  readonly inputObject = input<Record<string, unknown>>({});

  /**
   * @description Property keys that cannot be edited or deleted.
   * @summary Enforced both in the template (disabled buttons, read-only inputs) and in
   * {@link DcfAddPropertiesComponent.modifyProperty} and
   * {@link DcfAddPropertiesComponent.deleteProperty}.
   */
  readonly readonlyProperties = input<readonly string[]>([]);

  /**
   * @description Emits the merged properties object after every edit, add or delete.
   * @summary Carries the result of `inputObject` merged with the local changes, excluding deleted
   * keys.
   */
  readonly objectBuildEvent = output<Record<string, unknown>>();

  /**
   * @description Template class slots of the add-properties component.
   * @summary Carries the theme map consumed by the template.
   * @type {IAddPropertiesTheme}
   * @memberOf DcfAddPropertiesComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IAddPropertiesTheme>>}
   */
  readonly theme = input<Partial<IAddPropertiesTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IAddPropertiesTheme>}
   */
  protected readonly resolvedTheme = computed<IAddPropertiesTheme>(() => mergeTheme<IAddPropertiesTheme>(addPropertiesTheme, this.theme()));

  /**
   * @description Name typed in the new-property row.
   * @summary Cleared after a successful add or discard.
   */
  readonly newKey = signal<string | undefined>(undefined);

  /**
   * @description Value typed in the new-property row.
   * @summary Cleared after a successful add or discard.
   */
  readonly newValue = signal<unknown>(undefined);

  /**
   * @description Locally merged properties object.
   * @summary Holds the base object plus local edits, adds and deletes; `inputObject` is merged on
   * top on every read for keys not yet materialized here.
   */
  readonly builtObject = signal<Record<string, unknown>>({});

  /**
   * @description Keys deleted locally.
   * @summary Tombstones removed keys so a key that came from `inputObject` stays gone from the
   * listed keys and the emitted object.
   */
  private readonly deletedKeys = signal<ReadonlySet<string>>(new Set<string>());

  /**
   * @description Composite class string applied to the root wrapper.
   * @summary Merges the theme root slot with the caller-supplied `className`.
   * @type {Signal<string>}
   */
  readonly elementClass = computed<string>(() => `${this.resolvedTheme().root} ${this.className()}`.trim());

  /**
   * @description Host element reference used for dark palette class synchronization.
   * @summary Lets the media service toggle the dark palette class on the host element.
   */
  private readonly elementRef = inject(ElementRef);

  /**
   * @description Media service used to observe the active color scheme.
   * @summary Source of the dark-mode signal consumed by the constructor effect.
   */
  private readonly mediaService = inject(NgxMediaService);

  constructor() {
    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Merges the current properties with an optional new key/value pair.
   * @summary Combines `inputObject`, the local `builtObject` and the new pair, drops deleted keys,
   * stores the result in `builtObject` and resets the new-property inputs.
   * @param {string | undefined} newKey - Name of the new property; ignored when empty.
   * @param {unknown} newValue - Value of the new property.
   * @return {void} Does not return a value.
   */
  constructObject(newKey: string | undefined, newValue: unknown): void {
    const merged: Record<string, unknown> = { ...this.inputObject(), ...this.builtObject() };
    const deleted = new Set(this.deletedKeys());
    deleted.forEach((key) => delete merged[key]);
    if (newKey) {
      merged[newKey] = newValue;
      deleted.delete(newKey);
      this.deletedKeys.set(deleted);
    }
    this.builtObject.set(merged);
    this.newKey.set(undefined);
    this.newValue.set(undefined);
  }

  /**
   * @description Updates one existing property value.
   * @summary Ignores empty names and read-only keys, stores the new value and emits the built
   * object.
   * @param {string} propName - Key of the property to update.
   * @param {unknown} propValue - New value for the property.
   * @return {void} Does not return a value.
   */
  modifyProperty(propName: string, propValue: unknown): void {
    if (!propName || this.isReadonly(propName)) return;
    const updated = this.snapshot();
    updated[propName] = propValue;
    this.builtObject.set(updated);
    this.buildObject();
  }

  /**
   * @description Deletes one property.
   * @summary Ignores empty names and read-only keys, removes the key from both the local object
   * and the listed keys (tombstoning keys inherited from `inputObject`) and emits the built
   * object.
   * @param {string} propName - Key of the property to delete.
   * @return {void} Does not return a value.
   */
  deleteProperty(propName: string): void {
    if (!propName || this.isReadonly(propName)) return;
    const updated = this.snapshot();
    delete updated[propName];
    const deleted = new Set(this.deletedKeys());
    deleted.add(propName);
    this.deletedKeys.set(deleted);
    this.builtObject.set(updated);
    this.objectBuildEvent.emit(updated);
  }

  /**
   * @description Lists the currently visible property keys.
   * @summary Keys of `inputObject` merged with the local object, excluding deleted keys.
   * @return {string[]} The visible property keys.
   */
  objectKeys(): string[] {
    return Object.keys(this.snapshot());
  }

  /**
   * @description Reads the displayed value of one property.
   * @summary Resolves the merged value for `key` and renders empty/null values as an empty
   * string.
   * @param {string} key - Property key.
   * @return {string} The value rendered in the row input.
   */
  builtObjectValue(key: string): string {
    const value = this.snapshot()[key];
    return value === undefined || value === null ? '' : String(value);
  }

  /**
   * @description Commits the new-property row and emits the built object.
   * @summary Calls {@link DcfAddPropertiesComponent.constructObject} with the current new-property
   * inputs and emits the resulting object through `objectBuildEvent`.
   * @return {void} Does not return a value.
   */
  buildObject(): void {
    this.constructObject(this.newKey(), this.newValue());
    this.objectBuildEvent.emit(this.snapshot());
  }

  /**
   * @description Stores the new property name typed by the user.
   * @summary Reads the native input value into the `newKey` signal.
   * @param {Event} event - Native input event from the new-property name field.
   * @return {void} Does not return a value.
   */
  handleNewKeyInput(event: Event): void {
    this.newKey.set((event.target as HTMLInputElement).value);
  }

  /**
   * @description Stores the new property value typed by the user.
   * @summary Reads the native input value into the `newValue` signal.
   * @param {Event} event - Native input event from the new-property value field.
   * @return {void} Does not return a value.
   */
  handleNewValueInput(event: Event): void {
    this.newValue.set((event.target as HTMLInputElement).value);
  }

  /**
   * @description Discards the new-property draft.
   * @summary Resets both new-property signals to `undefined`.
   * @return {void} Does not return a value.
   */
  resetNewProperty(): void {
    this.newKey.set(undefined);
    this.newValue.set(undefined);
  }

  /**
   * @description Merges the base and local properties and drops deleted keys.
   * @summary Internal read model used by listing, rendering and emitting.
   * @return {Record<string, unknown>} The merged visible properties object.
   */
  private snapshot(): Record<string, unknown> {
    const merged: Record<string, unknown> = { ...this.inputObject(), ...this.builtObject() };
    this.deletedKeys().forEach((key) => delete merged[key]);
    return merged;
  }

  /**
   * @description Checks whether a property key is read-only.
   * @summary Central guard used by the edit and delete methods.
   * @param {string} propName - Property key to check.
   * @return {boolean} True when the key is listed in `readonlyProperties`.
   */
  private isReadonly(propName: string): boolean {
    return this.readonlyProperties().includes(propName);
  }
}
