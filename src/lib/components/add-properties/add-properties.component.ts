/**
 * @module lib/components/add-properties
 * @description Standalone key/value properties editor component.
 * @summary Exposes {@link DcfAddPropertiesComponent}, an editable list of property name/value rows
 * composed from the library `ngx-decaf-input` and `ngx-decaf-button` controls, with add, edit and
 * delete actions, optional read-only keys, per-row value drafts, row-identifying accessible names,
 * focus management, a polite live-region announcement and an `objectBuildEvent` output carrying
 * the merged properties object.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  runInInjectionContext,
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys } from '../../shared/constants';
import type { IDecafComponent } from '../../shared/interfaces';
import { DcfButtonComponent } from '../button/button.component';
import { DcfInputFieldComponent } from '../form-elements/input-field/input-field.component';
import { DcfLabelComponent } from '../form-elements/label/label.component';
import { DcfIconComponent } from '../icon/icon.component';
import type { AddPropertiesFocusTarget, IAddPropertiesRow, IAddPropertiesTheme } from './theme';
import { addPropertiesTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Editable key/value properties editor.
 * @summary Renders one row per property key composed from `ngx-decaf-input` (read-only name view
 * and a value field bound to a per-row draft) and `ngx-decaf-button` round clear actions (save
 * and delete, named after the row key), plus a new-property row with add and discard actions named
 * after the typed draft name. Emits the merged object through `objectBuildEvent`. Keys listed in
 * `readonlyProperties` render the library read-only view with disabled actions and cannot be
 * edited or deleted. After an add, focus moves to the new row's value input; after a delete, focus
 * moves to the next row's delete action, else the previous row's delete action, else the add-row
 * name input; both announce through one polite `sr-only` live region. Implements
 * {@link IDecafComponent} and follows the dark palette through {@link NgxMediaService}.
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
  imports: [
    CommonModule,
    TranslatePipe,
    DcfIconComponent,
    DcfInputFieldComponent,
    DcfButtonComponent,
    DcfLabelComponent,
  ],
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
   * @summary Enforced both in the template (read-only library fields, disabled actions) and in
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
   * @description Consumer theme override input.
   * @summary Overrides individual layout slots of the component theme; the effective map is
   * {@link resolvedTheme}. The control-owned slots (`label`, `input`, `saveButton`,
   * `removeButton`) were removed; the library controls own their appearance.
   * @type {InputSignal<Partial<IAddPropertiesTheme>>}
   */
  readonly theme = input<Partial<IAddPropertiesTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IAddPropertiesTheme>}
   */
  protected readonly resolvedTheme = computed<IAddPropertiesTheme>(() =>
    mergeTheme<IAddPropertiesTheme>(addPropertiesTheme, this.theme())
  );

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
   * @description Per-row value drafts keyed by property key.
   * @summary Holds the uncommitted value typed in an existing row's value field. The displayed
   * value of a row is its draft entry when present, otherwise the committed value. Saving the row
   * commits the draft through `modifyProperty` and removes the entry; deleting the row removes
   * the entry with the key; entries for keys removed externally are pruned.
   */
  readonly rowDrafts = signal<Record<string, string>>({});

  /**
   * @description Keys deleted locally.
   * @summary Tombstones removed keys so a key that came from `inputObject` stays gone from the
   * listed keys and the emitted object.
   */
  private readonly deletedKeys = signal<ReadonlySet<string>>(new Set<string>());

  /**
   * @description Read-only keys normalized once at the component boundary.
   * @summary Set view of `readonlyProperties` consumed by the row view model and the method guards.
   * @type {Signal<ReadonlySet<string>>}
   */
  private readonly readonlyKeys = computed<ReadonlySet<string>>(() => new Set(this.readonlyProperties()));

  /**
   * @description Normalized row view model rendered by the template.
   * @summary One entry per visible key with its displayed value (draft entry or committed value)
   * and read-only flag. `@for` tracks by `key` so typing never rebuilds row controls.
   * @type {Signal<IAddPropertiesRow[]>}
   */
  readonly rows = computed<IAddPropertiesRow[]>(() => {
    const snapshot = this.snapshot();
    const drafts = this.rowDrafts();
    const readonlyKeys = this.readonlyKeys();
    return Object.keys(snapshot).map((key) => ({
      key,
      value: drafts[key] ?? this.formatValue(snapshot[key]),
      readonly: readonlyKeys.has(key),
    }));
  });

  /**
   * @description Text announced through the polite live region.
   * @summary Translated announcement of the last add or delete, cleared then set so a repeated
   * action re-announces through the `aria-live="polite"` `sr-only` region.
   * @type {Signal<string>}
   */
  protected readonly announcement = signal<string>('');

  /**
   * @description Composite class string applied to the root wrapper.
   * @summary Merges the theme root slot with the caller-supplied `className`.
   * @type {Signal<string>}
   */
  readonly elementClass = computed<string>(() => `${this.resolvedTheme().root} ${this.className()}`.trim());

  /**
   * @description Host element reference used for dark palette class synchronization and focus lookup.
   * @summary Lets the media service toggle the dark palette class on the host element and lets
   * focus resolution query the keyed row markers.
   */
  private readonly elementRef = inject(ElementRef);

  /**
   * @description Media service used to observe the active color scheme.
   * @summary Source of the dark-mode signal consumed by the constructor effect.
   */
  private readonly mediaService = inject(NgxMediaService);

  /**
   * @description Translation service used for the live-region announcements.
   * @summary Resolves `component.add_properties.property_added` and `property_removed` with the
   * property name parameter.
   */
  private readonly translate = inject(TranslateService);

  /**
   * @description Pending announcement timer.
   * @summary One timer per instance so a new add or delete cancels the previous pending
   * announcement and focus move; cleared on destroy.
   */
  private focusTimer: ReturnType<typeof setTimeout> | undefined;

  /**
   * @description Injector used to register the post-render focus callback.
   * @summary Lets {@link announce} schedule the focus move through `afterNextRender` after the
   * rendered row change has settled.
   */
  private readonly injector = inject(Injector);

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      if (this.focusTimer !== undefined) clearTimeout(this.focusTimer);
    });
    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
    effect(() => {
      const keys = new Set(Object.keys(this.snapshot()));
      untracked(() => {
        const drafts = this.rowDrafts();
        const stale = Object.keys(drafts).filter((key) => !keys.has(key));
        if (!stale.length) return;
        this.rowDrafts.update((current) => {
          const next = { ...current };
          stale.forEach((key) => delete next[key]);
          return next;
        });
      });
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
   * @summary Ignores empty names and read-only keys, stores the new value, clears the row draft
   * entry and emits the built object.
   * @param {string} propName - Key of the property to update.
   * @param {unknown} propValue - New value for the property.
   * @return {void} Does not return a value.
   */
  modifyProperty(propName: string, propValue: unknown): void {
    if (!propName || this.isReadonly(propName)) return;
    const updated = this.snapshot();
    updated[propName] = propValue;
    this.builtObject.set(updated);
    this.removeRowDraft(propName);
    this.buildObject();
  }

  /**
   * @description Deletes one property.
   * @summary Ignores empty names and read-only keys, removes the key from both the local object
   * and the listed keys (tombstoning keys inherited from `inputObject`), clears its row draft and
   * emits the built object. Announces the removal and requests focus on the next row's delete
   * action, else the previous row's delete action, else the add-row name input.
   * @param {string} propName - Key of the property to delete.
   * @return {void} Does not return a value.
   */
  deleteProperty(propName: string): void {
    if (!propName || this.isReadonly(propName)) return;
    const keysBefore = Object.keys(this.snapshot());
    const index = keysBefore.indexOf(propName);
    const updated = this.snapshot();
    delete updated[propName];
    const deleted = new Set(this.deletedKeys());
    deleted.add(propName);
    this.deletedKeys.set(deleted);
    this.builtObject.set(updated);
    this.removeRowDraft(propName);
    this.objectBuildEvent.emit(updated);
    const focus: AddPropertiesFocusTarget =
      index >= 0 && index < keysBefore.length - 1
        ? { kind: 'row-delete', key: keysBefore[index + 1] }
        : index > 0
          ? { kind: 'row-delete', key: keysBefore[index - 1] }
          : { kind: 'new-name' };
    this.announce(this.translate.instant('component.add_properties.property_removed', { name: propName }), focus);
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
   * @description Reads the displayed committed value of one property.
   * @summary Resolves the merged value for `key` and renders empty/null values as an empty
   * string. Uncommitted row drafts are exposed through {@link DcfAddPropertiesComponent.rows}.
   * @param {string} key - Property key.
   * @return {string} The committed value of the property.
   */
  builtObjectValue(key: string): string {
    return this.formatValue(this.snapshot()[key]);
  }

  /**
   * @description Commits the new-property row and emits the built object.
   * @summary Calls {@link DcfAddPropertiesComponent.constructObject} with the current new-property
   * inputs and emits the resulting object through `objectBuildEvent`. When a non-empty key was
   * added, announces it through the live region and moves focus to the new row's value input.
   * @return {void} Does not return a value.
   */
  buildObject(): void {
    const key = this.newKey();
    this.constructObject(key, this.newValue());
    this.objectBuildEvent.emit(this.snapshot());
    if (key) {
      this.announce(this.translate.instant('component.add_properties.property_added', { name: key }), {
        kind: 'row-value',
        key,
      });
    }
  }

  /**
   * @description Stores the new property name from the new-property row value event.
   * @summary Normalizes the library input value into the `newKey` signal.
   * @param {unknown} value - Value emitted by the new-property name field.
   * @return {void} Does not return a value.
   */
  handleNewKeyChange(value: unknown): void {
    this.newKey.set(value === undefined || value === null ? undefined : String(value));
  }

  /**
   * @description Stores the new property value from the new-property row value event.
   * @summary Writes the library input value into the `newValue` signal.
   * @param {unknown} value - Value emitted by the new-property value field.
   * @return {void} Does not return a value.
   */
  handleNewValueChange(value: unknown): void {
    this.newValue.set(value);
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
   * @description Stores an existing row's value draft.
   * @summary Ignores read-only keys and writes the typed value into the `rowDrafts` map under the
   * row key, so typing updates only the draft entry and never the committed object.
   * @param {string} key - Property key of the row.
   * @param {unknown} value - Value emitted by the row's value field.
   * @return {void} Does not return a value.
   */
  handleRowValueChange(key: string, value: unknown): void {
    if (!key || this.isReadonly(key)) return;
    const normalized = value === undefined || value === null ? '' : String(value);
    this.rowDrafts.update((drafts) => ({ ...drafts, [key]: normalized }));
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
   * @description Renders one property value as the displayed string.
   * @summary Maps `undefined` and `null` to an empty string and stringifies every other value.
   * @param {unknown} value - Committed property value.
   * @return {string} The displayed string value.
   */
  private formatValue(value: unknown): string {
    return value === undefined || value === null ? '' : String(value);
  }

  /**
   * @description Checks whether a property key is read-only.
   * @summary Central guard used by the edit, delete and draft methods.
   * @param {string} propName - Property key to check.
   * @return {boolean} True when the key is listed in `readonlyProperties`.
   */
  private isReadonly(propName: string): boolean {
    return this.readonlyKeys().has(propName);
  }

  /**
   * @description Removes one row's draft entry.
   * @summary No-op when the key has no draft entry; otherwise copies the map without the key.
   * @param {string} key - Property key whose draft entry is removed.
   * @return {void} Does not return a value.
   */
  private removeRowDraft(key: string): void {
    if (!(key in this.rowDrafts())) return;
    this.rowDrafts.update((drafts) => {
      const next = { ...drafts };
      delete next[key];
      return next;
    });
  }

  /**
   * @description Announces a message and requests a focus target after change detection.
   * @summary Clears the live-region text, then sets the message in a macrotask so a repeated
   * action re-announces, and registers the focus move through `afterNextRender` so it resolves
   * against the DOM after the rendered row change has settled (also under event coalescing).
   * @param {string} message - Translated announcement text.
   * @param {AddPropertiesFocusTarget} focus - Focus request resolved against the rendered DOM.
   * @return {void} Does not return a value.
   */
  private announce(message: string, focus: AddPropertiesFocusTarget): void {
    if (this.focusTimer !== undefined) clearTimeout(this.focusTimer);
    this.announcement.set('');
    this.focusTimer = setTimeout(() => {
      this.focusTimer = undefined;
      this.announcement.set(message);
      runInInjectionContext(this.injector, () => {
        afterNextRender(() => this.applyFocus(focus));
      });
    }, 0);
  }

  /**
   * @description Moves focus to the control a focus request names.
   * @summary Looks up the target through the keyed row markers (`data-add-properties-key`,
   * `data-add-properties-value`, `data-add-properties-action`) or the add-row name marker
   * (`data-add-properties-new-key`) and focuses the inner native control.
   * @param {AddPropertiesFocusTarget} target - Focus request produced by an add or delete.
   * @return {void} Does not return a value.
   */
  private applyFocus(target: AddPropertiesFocusTarget): void {
    const host = this.elementRef.nativeElement as HTMLElement;
    let element: HTMLElement | null = null;
    if (target.kind === 'new-name') {
      element = host.querySelector<HTMLElement>('[data-add-properties-new-key] input');
    } else {
      const row = Array.from(host.querySelectorAll<HTMLElement>('[data-add-properties-key]')).find(
        (candidate) => candidate.getAttribute('data-add-properties-key') === target.key
      );
      if (!row) return;
      element =
        target.kind === 'row-value'
          ? row.querySelector<HTMLElement>('[data-add-properties-value] input')
          : row.querySelector<HTMLElement>('[data-add-properties-action="delete"] button');
    }
    element?.focus();
  }
}
