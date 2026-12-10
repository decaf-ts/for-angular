import type { DcfLoadingComponent } from '../components/loading/loading.component';
import type { EnvironmentInjector, Type } from '@angular/core';
import { DEFAULT_SPINNER_OPTIONS } from '../shared/constants';
import { getLogger } from '../shared/helpers';
import type { DecafSpinnerOptions, IDecafSpinner } from '../shared/types';

/**
 * @module lib/utils/NgxSpinner
 * @description Loading overlay helper backed by the first-party loading component.
 * @summary Exposes the `NgxSpinner` singleton and the `getNgxSpinner()` factory used by the
 * rendering engine to show, update and dismiss a single shared loading overlay rendered by
 * {@link DcfLoadingComponent}.
 */

/** @description Cached singleton returned by {@link getNgxSpinner}. */
let instance: NgxSpinner | undefined;

/**
 * @description In-flight presentation promise serializing concurrent show calls.
 * @summary Module-level lock (the helper is a singleton) preventing overlapping overlay creation
 * while allowing later calls to update the message.
 */
let inFlightShow: Promise<void> | undefined;

/**
 * @description Loading overlay manager for first-party UI flows.
 * @summary Keeps a single overlay alive across calls, tracking its message and progress so
 * callers update the existing spinner instead of stacking new ones.
 * @class NgxSpinner
 * @param {Partial<DecafSpinnerOptions>} [options={}] - Default loading overlay options.
 * @implements {IDecafSpinner}
 * @example
 * ```typescript
 * const spinner = getNgxSpinner();
 * await spinner.show('Loading data...');
 * await spinner.update('Processing...', 50);
 * await spinner.remove();
 * ```
 */
export class NgxSpinner implements IDecafSpinner {
  /**
   * @description Loading overlay currently presented, or `undefined` when none is visible.
   * @summary Tracks the single loading overlay managed by this helper.
   */
  private overlay?: DcfLoadingComponent;

  /**
   * @description Latest message shown, reused by progress updates.
   * @summary Preserves the current status text when a progress-only update is requested.
   */
  private message = '';

  /**
   * @description Last progress percentage emitted for the visible overlay.
   * @summary Prevents numeric progress updates from moving backwards.
   */
  private progress = 0;

  /**
   * @description Overlay defaults merged into every `show()` call.
   * @summary Stores the instance-level configuration applied before per-call overrides.
   */
  private readonly options: DecafSpinnerOptions;

  /** Lazy import avoids the engine → helper → component → engine module cycle. */
  private readonly loading: Promise<Type<DcfLoadingComponent>> = import('../components/loading/loading.component').then(
    (module) => module.DcfLoadingComponent
  );

  constructor(options: Partial<DecafSpinnerOptions> = {}) {
    this.options = { ...DEFAULT_SPINNER_OPTIONS, ...options };
  }

  /**
   * @description Reports whether an overlay is currently visible.
   * @summary Checks whether the helper currently owns a presented loading overlay.
   * @return {boolean} True when a loading overlay is presented.
   */
  isVisible(): boolean {
    return !!this.overlay;
  }

  /**
   * @description Presents the loading overlay, or updates it when one is already visible.
   * @summary Serializes presentation, updates an existing overlay, and applies effective options to a new overlay.
   * When a show call is already in flight, concurrent calls apply only their message, not their options.
   * @param {string | DecafSpinnerOptions} message - Message text, or a full options object whose
   * `message` becomes the displayed text
   * @param {DecafSpinnerOptions} [options] - Overlay configuration overrides
   * @return {Promise<void>} Resolves once the overlay is presented.
   */
  async show(message?: string | DecafSpinnerOptions, options?: DecafSpinnerOptions): Promise<void> {
    if (typeof message === 'object') {
      options = message;
      message = options['message'];
    }
    const visibleMessage = typeof message === 'string' && message.trim() ? message : undefined;
    this.message = visibleMessage ?? '';
    if (inFlightShow) {
      await inFlightShow;
      return this.update(visibleMessage);
    }
    const presentation = (async () => {
      try {
        if (this.isVisible()) return await this.update(visibleMessage);
        const effective = await this.getOptions(options, visibleMessage);
        const { injector, cssClass, ...loadingOptions } = effective as DecafSpinnerOptions & {
          injector?: EnvironmentInjector;
        };
        const LoadingComponent = await this.loading;
        const { NgxRenderingEngine } = await import('../engine/NgxRenderingEngine');
        const componentInjector = NgxRenderingEngine.injectProviders(LoadingComponent, injector);
        const optionKeys = [
          'overlayIndex',
          'id',
          'spinner',
          'spinnerColor',
          'message',
          'className',
          'showBackdrop',
          'backdropDismiss',
          'duration',
          'translucent',
          'animated',
          'keyboardClose',
          'htmlAttributes',
        ] as const;
        const props: Record<string, unknown> = {};
        for (const key of optionKeys) {
          if (loadingOptions[key] !== undefined) props[key] = loadingOptions[key];
        }
        const className = cssClass ?? props['className'];
        if (className !== undefined) props['className'] = className;
        const overlay = NgxRenderingEngine.createHostComponent<DcfLoadingComponent>(
          LoadingComponent,
          props,
          componentInjector
        );
        this.overlay = overlay;
        overlay.didDismissEvent.subscribe(() => {
          setTimeout(() => NgxRenderingEngine.destroyHostComponent(overlay), 50);
        });
        await overlay.present();
      } catch (error: unknown) {
        getLogger(this.show).error((error as Error)?.message || String(error));
      }
    })();
    inFlightShow = presentation;
    try {
      await presentation;
    } finally {
      inFlightShow = undefined;
    }
  }

  /**
   * @description Updates the overlay message, optionally advancing progress.
   * @summary Opens a new overlay when none is visible. A numeric `isProgressUpdate` sets the
   * percentage (never regressing, capped at 99); `true` treats `message` as the percentage.
   * @param {string} message - The new message to display
   * @param {boolean | number} [isProgressUpdate] - Progress percentage, or progress-label mode
   * @return {Promise<void>} Resolves once the overlay is updated.
   */
  async update(message?: string, isProgressUpdate: boolean | number = false): Promise<void> {
    const visibleMessage = typeof message === 'string' && message.trim() ? message : undefined;
    if (!this.overlay) return await this.show(visibleMessage, { duration: 5000 });

    if (!isProgressUpdate) {
      this.message = visibleMessage ?? '';
      this.overlay.message.set(visibleMessage);
      return;
    }

    if (typeof isProgressUpdate === 'number') {
      if (isProgressUpdate <= this.progress) isProgressUpdate = this.progress + 10;
      this.progress = Math.min(isProgressUpdate, 99);
      this.overlay.message.set(
        visibleMessage ? `${visibleMessage} (${this.progress}%)` : `Progress (${this.progress}%)`
      );
      return;
    }

    this.overlay.message.set(
      visibleMessage
        ? this.message
          ? `${this.message} (${visibleMessage}%)`
          : `Progress (${visibleMessage}%)`
        : this.message || 'Progress'
    );
  }

  /**
   * @description Dismisses the overlay and resets progress.
   * @summary Clears the tracked overlay and progress state, safely handling an already-empty spinner.
   * @return {Promise<void>} Resolves once the overlay is removed. Safe to call when none exists.
   */
  async remove(): Promise<void> {
    const overlay = this.overlay;
    this.overlay = undefined;
    this.progress = 0;
    if (overlay) await overlay.dismiss();
  }

  /**
   * @description Merges caller options over the defaults.
   * @summary Produces the effective loading configuration forwarded to
   * {@link NgxRenderingEngine.createHostComponent}.
   * @param {DecafSpinnerOptions} [options] - Custom overlay options
   * @param {string} [message] - Message overriding `options.message`
   * @return {Promise<DecafSpinnerOptions>} The merged configuration.
   */
  async getOptions(options: DecafSpinnerOptions = {}, message?: string): Promise<DecafSpinnerOptions> {
    const resolvedMessage = message ?? options['message'];
    return {
      ...this.options,
      ...options,
      message: typeof resolvedMessage === 'string' && resolvedMessage.trim() ? resolvedMessage : undefined,
    };
  }

  /**
   * @description Returns the message currently tracked by the spinner.
   * @summary Exposes the latest status text independently of the overlay element.
   * @return {Promise<string>} The current loading message.
   */
  async getMessage(): Promise<string> {
    return this.message;
  }
}

/**
 * @description Returns the shared spinner helper.
 * @summary Creates the singleton on first call; options passed afterwards are ignored because
 * the instance already exists.
 * @param {Partial<DecafSpinnerOptions>} [options] - Configuration applied on first creation only
 * @return {NgxSpinner} The singleton instance.
 * @memberOf module:lib/utils/NgxSpinner
 */
export function getNgxSpinner(options: Partial<DecafSpinnerOptions> = {}): NgxSpinner {
  if (!instance) instance = new NgxSpinner(options);
  return instance;
}
