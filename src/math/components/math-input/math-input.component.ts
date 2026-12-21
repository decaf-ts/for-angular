/**
 * @module math/components/math-input
 * @description Math formula input component.
 * @summary Exposes {@link DcfMathInputComponent}, a standalone Angular component wrapping the
 * MathLive `<math-field>` custom element. It extends {@link DcfInputFieldComponent}, so it takes
 * the same inputs as the input element (label, placeholder, required, disabled, readonly, hint,
 * helperText, size, name, error/success states...) and shares its look. The field value is bound
 * as a LaTeX string and emitted on input, with no MathLive types leaking through the public API.
 *
 * MIGRATION NOTES (port from for-angular, 2026-10-19):
 * - `mathlive` (^0.111.0, same as upstream) was installed during the port; the dynamic
 *   `import('mathlive')` stays literal so the bundler chunks it.
 * - `@ViewChild` replaced by the `viewChild()` signal API.
 * - Rebased on {@link DcfInputFieldComponent} (2026-11-19): the own `value`, `placeholder`,
 *   `disabled`, `className`, `uid`, `locale`, `refreshing` and `enableDarkMode` declarations were
 *   removed in favor of the inherited ones; `handleInput` is overridden to read the LaTeX string safely.
 */

import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfInputFieldComponent,
  DcfLabelComponent,
  DcfTranslatePipe,
  Dynamic,
  inputFieldTheme,
  InputFieldSize,
  NgxMediaService,
  type IInputFieldTheme,
} from '@decaf-ts/for-angular';
import { ElementSizes } from '@decaf-ts/ui-decorators';
import type { IMathfieldElementLike, IMathInputTheme } from './theme';
import { mathInputTheme } from './theme';
import { mergeTheme } from '@decaf-ts/for-angular';
import type { InputSignal } from '@angular/core';

/**
 * @description LaTeX formula input backed by MathLive.
 * @summary Standalone component that lazily loads the MathLive `<math-field>`
 * custom element after the first render and keeps its value bound as a LaTeX
 * string. The inherited `value` model is two-way: external writes are synced into the
 * field and user edits are emitted back through the same model. Because
 * MathLive is imported dynamically, the component degrades gracefully to an
 * inert field in non-browser environments.
 *
 * @implements {AfterViewInit}
 * @class DcfMathInputComponent
 * @example
 * ```html
 * <ngx-decaf-math-input [(value)]="latex" label="Formula" placeholder="Type a formula" />
 * ```
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-math-input',
  standalone: true,
  imports: [CommonModule, DcfTranslatePipe, DcfLabelComponent],
  schemas: [],
  templateUrl: './math-input.component.html',
  styleUrl: './math-input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfMathInputComponent extends DcfInputFieldComponent implements AfterViewInit {
  /**
   * @description Size scale of the field; defaults to `large`, while the input field defaults to `default`.
   * @summary Same size names as {@link DcfInputFieldComponent}; the math theme replaces the fixed
   * height with a token-based `min-height` floor (`mathInputTheme.size`) and the math stylesheet
   * sets the formula font-size scale, so the field grows with MathLive's content.
   *
   * @type {InputFieldSize}
   * @default 'large'
   * @memberOf DcfMathInputComponent
   */
  override readonly size = input<InputFieldSize>(ElementSizes.large);

  /**
   * @description Template class slots of the math input component.
   * @summary Carries the theme map consumed by the template (extra math field slot and the
   * content-sized `size` slot).
   *
   * @type {IMathInputTheme}
   * @memberOf DcfMathInputComponent
   */
  // DECISION FLAGGED FOR REVIEW: InputSignal is invariant; secondary component extends a migrated parent.
  // DECISION FLAGGED FOR REVIEW: InputSignal is invariant in its write type; a subclass whose
  // theme interface differs from the parent component's cannot narrow the inherited input.
  // The runtime input accepts the component's own partial theme; the static type matches the parent.
  override readonly theme = input<Partial<IInputFieldTheme & IMathInputTheme>>() as unknown as InputSignal<Partial<IInputFieldTheme> | undefined>;

  /** @description Effective theme map: input-field defaults merged with math-input slots and the `theme` override. */
  protected override readonly resolvedTheme = computed<IInputFieldTheme & IMathInputTheme>(() =>
    mergeTheme<IInputFieldTheme & IMathInputTheme>(
      { ...inputFieldTheme, ...mathInputTheme } as unknown as IInputFieldTheme & IMathInputTheme,
      this.theme() as Partial<IInputFieldTheme & IMathInputTheme>
    )
  );

  /**
   * @description Reference to the embedded `<math-field>` element, set after the first render.
   * @summary Read through the signal-based `viewChild()` API; `undefined` until the view mounts.
   *
   * @type {Signal<ElementRef<MathfieldElementLike> | undefined>}
   * @memberOf DcfMathInputComponent
   */
  private readonly field = viewChild<ElementRef<IMathfieldElementLike>>('field');

  /** Memoized dynamic `import('mathlive')` promise; `null` after teardown. */
  private mathlivePromise: Promise<unknown> | null = null;

  /**
   * @description Host element reference used for dark palette class synchronization.
   * @summary Lets the media service toggle the dark palette class on the host.
   */
  private readonly hostRef = inject(ElementRef);

  /**
   * @description Media service used to observe the active color scheme.
   * @summary Source of the dark-mode signal consumed by the constructor effect.
   */
  private readonly media = inject(NgxMediaService);

  /** @description Angular-managed teardown for the language-change subscription. */
  private readonly destroyRef = inject(DestroyRef);

  /**
   * @description Optional ngx-translate backend for language-change reactivity.
   * @summary Its `onLangChange` stream drives placeholder re-resolution after a runtime language
   * switch; absent when the host runs without a translation provider.
   */
  private readonly ngxTranslate: TranslateService | null = inject(TranslateService, { optional: true });

  constructor() {
    super();
    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.media.isDarkModeSignal();
      untracked(() => this.media.toggleClass(this.hostRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });

    effect(() => {
      const value = this.value();
      untracked(() => this.syncValue(value));
    });

    effect(() => {
      const placeholder = this.placeholder();
      const readOnly = this.disabled() || this.readonly();
      untracked(() => this.syncAttributes(placeholder, readOnly));
    });

    // Re-resolve the placeholder when the active language changes, so the field reacts to
    // runtime language switches instead of freezing the bootstrap phrase (L-064 pattern).
    this.ngxTranslate?.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => untracked(() => this.syncAttributes(this.placeholder(), this.disabled() || this.readonly())));
  }

  /**
   * @description Resolved composite CSS class string for the math field element.
   * @summary Reuses the input field classes (border, radius, states, focus ring) with the math
   * theme's `size` slot (token `min-height` floor instead of a fixed height) and appends the math
   * slot.
   *
   * @type {string}
   * @memberOf DcfMathInputComponent
   */
  override get elementClass(): string {
    return `${super.elementClass} ${mathInputTheme.field}`;
  }

  /**
   * @description Handles the MathLive `input` event.
   * @summary Reads the LaTeX string off the event target (empty when absent), writes it into the
   * two-way bound `value` model and emits the inherited `inputEvent`.
   * @param {Event} event - The input event.
   * @return {void} Nothing.
   */
  override handleInput(event: Event): void {
    const latex = (event.target as IMathfieldElementLike | null)?.value;
    const value = typeof latex === 'string' ? latex : '';
    this.value.set(value);
    this.inputEvent.emit({ value, event });
  }

  /**
   * @description Loads MathLive and syncs the initial model state into the field.
   * @summary Runs after the view is initialized; a failed MathLive load leaves
   * the field inert without throwing.
   * @return {Promise<void>} Resolves once the (best-effort) load completes.
   */
  async ngAfterViewInit(): Promise<void> {
    await this.loadMathlive();
    this.syncValue(this.value(), true);
    this.syncAttributes(this.placeholder(), this.disabled() || this.readonly());
  }

  /**
   * @description Releases the memoized MathLive load promise and runs the inherited teardown.
   * @summary The custom element itself is destroyed with the view.
   * @return {Promise<void>} Resolves when the inherited teardown finishes.
   */
  override async ngOnDestroy(): Promise<void> {
    this.mathlivePromise = null;
    await super.ngOnDestroy();
  }

  /**
   * @description Loads the MathLive bundle at most once per component lifetime.
   * @summary Import failures are swallowed on purpose: MathLive is optional in
   * non-browser environments and the field simply stays inert.
   * @return {Promise<void>} Resolves when the import settles.
   */
  private async loadMathlive(): Promise<void> {
    if (!this.mathlivePromise) {
      this.mathlivePromise = this.importMathlive();
    }
    try {
      await this.mathlivePromise;
    } catch {
      // MathLive is optional in non-browser environments; the field stays inert.
    }
  }

  /**
   * @description Dynamically imports the MathLive bundle.
   * @summary Kept in its own method so test doubles can stub the import.
   * @return {Promise<unknown>} The dynamic `import('mathlive')` promise.
   */
  private async importMathlive(): Promise<unknown> {
    return import('mathlive');
  }

  /**
   * @description Writes a model value into the math field when it differs or must render initially.
   * @summary Uses command-driven sync to render changes; initial sync is forced because the custom
   * element may already hold the value while its visual content is still empty.
   * @param {unknown} value - LaTeX string to apply.
   * @param {boolean} [force=false] - Runs the MathLive command path even when the value matches.
   * @return {void} Nothing.
   */
  private syncValue(value: unknown, force = false): void {
    const field = this.field()?.nativeElement as
      | (IMathfieldElementLike & {
          executeCommand(command: string | [string, ...string[]]): unknown;
        })
      | undefined;
    if (!field) {
      return;
    }
    const next = typeof value === 'string' ? value : '';
    if (!force && field.value === next) {
      return;
    }
    if (typeof field.executeCommand !== 'function') {
      field.value = next;
      return;
    }
    // `.value =` alone updates the model but does not re-render the view in
    // this MathLive version (reproduced live: the model held the new LaTeX
    // while the field rendered the stale/empty content). selectAll + insert
    // (or deleteAll for the empty case) drives both.
    field.executeCommand('selectAll');
    if (next) {
      field.executeCommand(['insert', next]);
    } else {
      field.executeCommand('deleteAll');
    }
    field.value = next;
  }

  /**
   * @description Applies placeholder, read-only and keyboard-policy attributes.
   * @summary The virtual keyboard policy is always pinned to `manual` so the
   * on-screen keyboard never steals focus unexpectedly.
   * @param {string} placeholder - Placeholder text for the field.
   * @param {boolean} readOnly - Whether the field rejects edits.
   * @return {void} Nothing.
   */
  private syncAttributes(placeholder: string, readOnly: boolean): void {
    const field = this.field()?.nativeElement;
    if (!field) {
      return;
    }
    // Model routes pass translation keys as props; the field template never pipes them.
    field.placeholder =
      placeholder && this.translatable() ? String(this.translateService.instant(placeholder)) : (placeholder ?? '');
    field.readOnly = readOnly;
    field.mathVirtualKeyboardPolicy = 'manual';
  }
}
