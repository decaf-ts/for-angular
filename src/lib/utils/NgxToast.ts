import type { DcfToastComponent } from '../components/toast/toast.component';
import { DEFAULT_TOAST_OPTIONS } from '../shared/constants';
import type { DecafToastOptions, DecafToastRole, IDecafToast, IToastEventDetail } from '../shared/types';

/** Toast component API returned by {@link NgxToast.create} after presentation. */
export type NgxToastInstance = DcfToastComponent;

/**
 * @module lib/utils/NgxToast
 * @description Toast notification helper backed by the first-party {@link DcfToastComponent}.
 * @summary Exposes the `NgxToast` singleton and the `getNgxToast()` factory used by the
 * rendering engine to show informational, success, warning and error messages.
 */

/**
 * @description Cached singleton returned by {@link getNgxToast}.
 * @summary Keeps toast presentation state shared across library consumers.
 */
let instance: NgxToast | undefined;

/**
 * @description Toast notification helper for Decaf Angular applications.
 * @summary Wraps engine-created {@link DcfToastComponent} instances with a small API for semantic messages.
 * `error` and `warn` await dismissal and return the role, so callers can react to user interaction.
 * @class NgxToast
 * @param {Partial<DecafToastOptions>} [options={}] - Default toast options.
 * @implements {IDecafToast}
 * @example
 * ```typescript
 * const toast = getNgxToast();
 * await toast.success('Saved.');
 * if ((await toast.warn('This cannot be undone')) !== 'cancel') proceed();
 * ```
 */
export class NgxToast implements IDecafToast {
  /**
   * @description Base configuration reused by every toast operation.
   * @summary Stores the effective defaults merged into each toast request.
   */
  options: DecafToastOptions;

  /**
   * @description Toast currently on screen, so it can be dismissed or replaced.
   * @summary Tracks the active toast component for serialized replacement and dismissal.
   */
  private current: DcfToastComponent | null = null;

  /**
   * @description In-flight presentation promise used to serialize concurrent toast requests.
   * @summary Prevents overlapping toast creation while allowing requests to run in order.
   */
  private showPromise?: Promise<DcfToastComponent>;

  constructor(options: Partial<DecafToastOptions> = {}) {
    this.options = { ...DEFAULT_TOAST_OPTIONS, ...options } as DecafToastOptions;
  }

  /**
   * @description Displays an error toast and waits for its dismissal.
   * @summary Presents the danger-colored message and returns the role that dismissed it.
   * @param {string} message - The error message to display
   * @return {Promise<DecafToastRole>} The role that dismissed the toast.
   */
  async error(message: string): Promise<DecafToastRole> {
    return this.showAndAwaitDismiss(message, 'danger');
  }

  /**
   * @description Displays a warning toast and waits for its dismissal.
   * @summary Presents the warning-colored message and returns the role that dismissed it.
   * @param {string} message - The warning message to display
   * @return {Promise<DecafToastRole>} The role that dismissed the toast.
   */
  async warn(message: string): Promise<DecafToastRole> {
    return this.showAndAwaitDismiss(message, 'warning');
  }

  /**
   * @description Displays a success toast.
   * @summary Presents the message with the success semantic color.
   * @param {string} message - The success message to display
   * @return {Promise<void>} Resolves once the toast is presented.
   */
  async success(message: string): Promise<void> {
    await this.show(message, { color: 'success' } as DecafToastOptions);
  }

  /**
   * @description Displays a neutral, informational toast.
   * @summary Presents the message with a dark neutral color while preserving caller options.
   * @param {string} message - The message to display
   * @param {DecafToastOptions} [options] - Extra toast configuration
   * @return {Promise<void>} Resolves once the toast is presented.
   */
  async inform(message: string, options: Partial<DecafToastOptions> = {}): Promise<void> {
    await this.show(message, { ...DEFAULT_TOAST_OPTIONS, ...options, color: 'dark' } as DecafToastOptions);
  }

  /**
   * @description Presents a toast, dismissing any toast still on screen.
   * @summary Serializes concurrent requests, replaces the active toast and waits for presentation.
   * @param {string} message - The message to display
   * @param {DecafToastOptions} [options] - Toast configuration overrides
   * @return {Promise<void>} Resolves once the toast is presented.
   */
  async show(message: string, options?: DecafToastOptions): Promise<void> {
    if (this.showPromise) {
      await this.showPromise;
      return this.show(message, options);
    }
    await this.present(message, options);
  }

  /**
   * @description Presents a toast after dismissing the current toast.
   * @summary Serializes toast creation and returns the presented toast component.
   * @param {string} message - Message to display.
   * @param {DecafToastOptions} [options] - Toast configuration overrides.
   * @return {Promise<DcfToastComponent>} The presented toast component.
   */
  private async present(message: string, options?: DecafToastOptions): Promise<DcfToastComponent> {
    if (this.showPromise) {
      await this.showPromise;
      return this.present(message, options);
    }
    this.showPromise = (async () => {
      await this.dismissCurrent();
      const toast = (await this.create({
        ...this.options,
        ...options,
        message,
      } as DecafToastOptions)) as DcfToastComponent;
      return toast;
    })();
    try {
      return await this.showPromise;
    } finally {
      this.showPromise = undefined;
    }
  }

  /**
   * @description Creates and presents a toast component, then tracks it as the active one.
   * @summary Creates the component through the rendering engine, presents it, maps the legacy
   * `cssClass` option to its `className` input, and records the instance for later lifecycle operations.
   * @param {DecafToastOptions} options - Toast configuration
   * @return {Promise<NgxToastInstance>} The created and presented toast lifecycle API.
   */
  async create(options: DecafToastOptions): Promise<NgxToastInstance> {
    // Load after module evaluation to avoid the toast → engine → helper → toast cycle.
    const { DcfToastComponent } = await import('../components/toast/toast.component');
    const { NgxRenderingEngine } = await import('../engine/NgxRenderingEngine');
    const { cssClass, ...rest } = options as DecafToastOptions & { cssClass?: string | string[] };
    const resolvedOptions = { ...DEFAULT_TOAST_OPTIONS, ...rest } as DecafToastOptions & Record<string, unknown>;
    const optionKeys = [
      'message',
      'header',
      'color',
      'duration',
      'position',
      'animated',
      'className',
      'buttons',
      'icon',
      'layout',
      'translucent',
    ] as const;
    const props: Record<string, unknown> = {};
    for (const key of optionKeys) {
      if (resolvedOptions[key] !== undefined) props[key] = resolvedOptions[key];
    }
    if (cssClass !== undefined) props['className'] = cssClass;
    const injector = NgxRenderingEngine.injectProviders(DcfToastComponent);
    const toast = NgxRenderingEngine.createHostComponent<DcfToastComponent>(DcfToastComponent, props, injector);
    this.current = toast;
    toast.didDismissEvent.subscribe(() => {
      setTimeout(() => NgxRenderingEngine.destroyHostComponent(toast), 50);
    });
    await toast.present();
    return toast;
  }

  /**
   * @description Creates a colored toast, presents it and resolves with the dismissal role.
   * @summary Uses a semantic color for convenience methods and clears the active reference after dismissal.
   * @param {string} message - Message to display.
   * @param {string} color - Semantic color passed to the toast component.
   * @return {Promise<DecafToastRole>} Role returned by the dismissal event.
   */
  private async showAndAwaitDismiss(message: string, color: string): Promise<DecafToastRole> {
    const toast = await this.present(message, { color } as DecafToastOptions);
    const { role }: IToastEventDetail = await toast.onDidDismiss();
    if (this.current === toast) this.current = null;
    return role;
  }

  /**
   * @description Dismisses the toast currently on screen, if any.
   * @summary Removes the active toast and clears the tracked reference.
   * @return {Promise<void>} Resolves after the active toast is dismissed.
   */
  private async dismissCurrent(): Promise<void> {
    if (!this.current) return;
    await this.current.dismiss();
    this.current = null;
  }
}

/**
 * @description Returns the shared toast helper.
 * @summary Creates the singleton on first call; options passed afterwards are ignored because
 * the instance already exists.
 * @param {DecafToastOptions} [options] - Configuration applied on first creation only
 * @return {NgxToast} The singleton instance.
 * @memberOf module:lib/utils/NgxToast
 */
export function getNgxToast(options: Partial<DecafToastOptions> = {}): NgxToast {
  if (!instance) instance = new NgxToast(options);
  return instance;
}
