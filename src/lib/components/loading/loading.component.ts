/**
 * @module lib/components/loading/loading.component
 * @description Standalone loading overlay component with an `ion-loading`-compatible API.
 * @summary Provides {@link DcfLoadingComponent}, a full-viewport dialog overlay (backdrop,
 * focus traps, centered card) hosting the first-party {@link DcfSpinnerComponent} and an optional
 * message. Mirrors the `ion-loading` contract — `spinner`, `message`, `duration`,
 * `showBackdrop`, `backdropDismiss`, `translucent`, `animated`, `keyboardClose`, `cssClass`,
 * `htmlAttributes`, `isOpen` — with the Flowbite lifecycle events `willPresentEvent`,
 * `presentEvent`, `willDismissEvent` and `didDismissEvent`. Overlay creation belongs to
 * {@link NgxSpinner}. Enter/leave transitions are driven by the
 * native `animate.enter`/`animate.leave` bindings; no animation builder is involved.
 */

import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
    computed,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import type { IDecafComponent } from '../../shared/interfaces';
import type { ElementColor, ILoadingEventDetail } from '../../shared/types';
import { DcfSpinnerComponent } from '../spinner/spinner.component';
import type { SpinnerName } from '../spinner/theme';
import type { ILoadingTheme } from './theme';
import { loadingTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Custom standalone loading overlay matching the `ion-loading` API and Flowbite styling.
 * @summary The host element is the fixed overlay: a dimmed backdrop (tap-to-dismiss opt-in),
 * two focus traps and a centered card holding the first-party spinner and the message. Presents
 * through `present()`, dismisses through `dismiss(data, role)`, awaits `didDismiss()` /
 * `willDismiss()`, or toggles the two-way `isOpen` model. A positive `duration` auto-dismisses.
 * @class DcfLoadingComponent
 * @example
 * ```html
 * <ngx-decaf-loading [(isOpen)]="loading" message="Loading records..." />
 * <ngx-decaf-loading [(isOpen)]="loading" spinner="dots" color="success" [duration]="5000" />
 * <ngx-decaf-loading [(isOpen)]="loading" [spinner]="null" message="Almost there" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-loading',
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.scss',
  standalone: true,
  imports: [DcfSpinnerComponent, NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'dialog',
    'aria-modal': 'true',
    tabindex: '-1',
    '[class]': 'elementClass',
    '[class.dcf-loading-translucent]': 'translucent()',
    '[attr.aria-labelledby]': 'hasMessage() ? messageId : null',
  },
})
export class DcfLoadingComponent implements IDecafComponent {
  /**
   * @description Overlay index used for stacking and the labelledby message id.
   * @summary Mirrors the required `overlayIndex` prop of the Ionic overlay; raise it when
   * stacking several overlays so the z-order follows the presentation order.
   */
  readonly overlayIndex = input<number>(0);

  /**
   * @description Optional `id` attribute for the host overlay element.
   * @summary Mirrors the `id` prop of `ion-loading`; useful for tests and queries.
   */
  readonly id = input<string | undefined>(undefined);

  /**
   * @description Spinner design rendered inside the card.
   * @summary Mirrors the `spinner` prop of `ion-loading`: one of the first-party spinner designs
   * (`crescent`, `dots`, `pulse`) or `null` to render no spinner.
   */
  readonly spinner = input<SpinnerName | null | undefined>(undefined);

  /**
   * @description Semantic palette color painted on the inner spinner.
   * @summary Forwarded to {@link DcfSpinnerComponent}; applies the palette's `text-*` classes
   * through `currentColor`.
   */
  readonly spinnerColor = input<ElementColor>('primary');

  /**
   * @description Message text displayed beside the spinner.
   * @summary A model so overlay helpers can update the text live (mirroring the mutable
   * `message` property of `HTMLIonLoadingElement`); undefined, empty and whitespace-only values
   * render no message and drop the `aria-labelledby` reference.
   */
  readonly message = model<string | undefined>(undefined);

  /**
   * @description Additional classes appended to the host overlay element.
   * @summary Mirrors the `cssClass` prop of `ion-loading` under the shared `className` name used
   * by every library component ({@link IDecafComponent}).
   */
  readonly className = input<string>('');

  /**
   * @description Whether the dimmed backdrop renders.
   * @summary Mirrors the `showBackdrop` prop of `ion-loading`; when false the overlay card floats
   * over undimmed content.
   */
  readonly showBackdrop = input<boolean>(true);

  /**
   * @description Whether tapping the backdrop dismisses the overlay.
   * @summary Mirrors the `backdropDismiss` prop of `ion-loading`; dismissal carries the
   * `backdrop` role.
   */
  readonly backdropDismiss = input<boolean>(false);

  /**
   * @description Milliseconds before automatic dismissal; `0` keeps the overlay open.
   * @summary Mirrors the `duration` prop of `ion-loading`; the timer starts on present and is
   * cleared on dismissal, emitting the `timeout` role.
   */
  readonly duration = input<number>(0);

  /**
   * @description Whether the card gets the translucent blur treatment.
   * @summary Mirrors the `translucent` prop of `ion-loading`; adds a backdrop-filter to the card
   * so content behind it shows through blurred.
   */
  readonly translucent = input<boolean>(false);

  /**
   * @description Whether presentation and dismissal transitions are rendered.
   * @summary Mirrors the `animated` prop of `ion-loading`; when false the overlay and backdrop
   * switch visibility without an enter/leave animation.
   */
  readonly animated = input<boolean>(true);

  /**
   * @description Whether the keyboard is dismissed when the overlay is presented.
   * @summary Mirrors the `keyboardClose` prop of `ion-loading`; blurs the active element on
   * present so no input keeps focus under the overlay.
   */
  readonly keyboardClose = input<boolean>(true);

  /**
   * @description Extra attributes applied to the host overlay element.
   * @summary Mirrors the `htmlAttributes` prop of `ion-loading`; applied after view init,
   * skipping the reserved `class`, `id` and `style` attributes.
   */
  readonly htmlAttributes = input<Record<string, unknown> | undefined>(undefined);

  /**
   * @description Two-way bound signal controlling whether the overlay is open.
   * @summary Mirrors the `isOpen` watcher of `ion-loading`: setting it to true presents and to
   * false dismisses; the component writes it back after every lifecycle transition.
   */
  readonly isOpen = model<boolean>(false);

  /**
   * @description Emitted before the overlay enters the screen.
   * @summary Signals that presentation is beginning so consumers can coordinate surrounding UI.
   */
  readonly willPresentEvent = output<void>();

  /**
   * @description Emitted after the overlay is shown.
   * @summary Signals that the overlay is visible and interactive.
   */
  readonly presentEvent = output<void>();

  /**
   * @description Emitted before the overlay starts leaving.
   * @summary Carries the dismissal detail (data and role).
   */
  readonly willDismissEvent = output<ILoadingEventDetail>();

  /**
   * @description Emitted after the overlay is hidden and torn down.
   * @summary Carries the dismissal detail (data and role).
   */
  readonly didDismissEvent = output<ILoadingEventDetail>();

  /**
   * @description Template class slots of the loading overlay component.
   * @summary Carries the theme map consumed by the template (wrapper, message and spinner box
   * classes).
   * @type {ILoadingTheme}
   * @memberOf DcfLoadingComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ILoadingTheme>>}
   */
  readonly theme = input<Partial<ILoadingTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ILoadingTheme>}
   */
  protected readonly resolvedTheme = computed<ILoadingTheme>(() => mergeTheme<ILoadingTheme>(loadingTheme, this.theme()));

  /**
   * @description Internal rendering state signal.
   * @summary Tracks whether the overlay content is in the DOM; the `animate.leave` bindings hold
   * the DOM removal until the leave animation finishes.
   */
  protected readonly isRendered = signal<boolean>(false);

  /**
   * @description Change detector reference for OnPush control.
   * @summary Marks the view dirty after every state flip so zoneless consumers stay
   * synchronized.
   * @type {ChangeDetectorRef}
   */
  protected readonly changeDetectorRef: ChangeDetectorRef = inject(ChangeDetectorRef);

  private readonly component = inject(ElementRef);

  private isPresented = false;
  private isTransitioning = false;
  private isDismissing = false;
  private durationTimeoutId?: ReturnType<typeof setTimeout>;

  private willDismissPromise!: Promise<ILoadingEventDetail>;
  private willDismissResolve?: (detail: ILoadingEventDetail) => void;

  private didDismissPromise!: Promise<ILoadingEventDetail>;
  private didDismissResolve?: (detail: ILoadingEventDetail) => void;

  private lastDismissDetail?: ILoadingEventDetail;

  /**
   * @description DOM id of the message element referenced by `aria-labelledby`.
   * @summary Mirrors the upstream `loading-<overlayIndex>-msg` id, present only while a message
   * is rendered.
   */
  protected get messageId(): string {
    return `loading-${this.overlayIndex()}-msg`;
  }

  /** @description Whether the optional message contains visible text. */
  protected hasMessage(): boolean {
    return !!this.message()?.trim();
  }

  /**
   * @description Optional host translation service.
   * @summary Overlay helpers (NgxSpinner) can mount this component outside a translated module,
   * so the service is optional; labels fall back to their namespaced keys.
   */
  private readonly translateService?: TranslateService = inject(TranslateService, { optional: true }) ?? undefined;

  constructor() {
    this.initDismissPromises();

    effect(() => {
      const open = this.isOpen();
      if (open && !this.isPresented && !this.isTransitioning) {
        untracked(() => void this.present());
      } else if (!open && this.isPresented && !this.isTransitioning) {
        untracked(() => void this.dismiss());
      }
    });

    effect(() => {
      const attributes = this.htmlAttributes();
      if (!attributes) return;
      const host = this.element;
      for (const [key, value] of Object.entries(attributes)) {
        if (key === 'class' || key === 'id' || key === 'style') continue;
        host.setAttribute(key, String(value));
      }
    });
  }

  /**
   * @description Host DOM element accessor.
   * @summary Returns the native element used as the overlay container.
   */
  get element(): HTMLElement {
    return this.component.nativeElement;
  }

  /**
   * @description Resolved composite CSS class string for the host overlay element.
   * @summary Joins the caller's `className` with the internal state classes so the overlay hides
   * its content while not presented.
   * @return {string} CSS classes for the host element.
   */
  get elementClass(): string {
    const hidden = this.isRendered() ? '' : 'dcf-loading-hidden';
    return `dcf-loading ${this.className()} ${hidden}`.trim();
  }

  /**
   * @description Classes of the card.
   * @summary The theme wrapper slot; enter/leave animation classes are handled by the
   * `animate.enter`/`animate.leave` bindings, not here.
   * @return {string} CSS classes for the card element.
   */
  get wrapperClasses(): string {
    return this.resolvedTheme().wrapper;
  }

  /**
   * @description Whether the inner spinner renders.
   * @summary Mirrors the upstream contract where a falsy `spinner` drops the spinner slot
   * entirely.
   */
  protected get showSpinner(): boolean {
    return this.spinner() !== null;
  }

  /**
   * @description Presents the loading overlay with lifecycle events.
   * @summary Renders the overlay (the `animate.enter` bindings run the enter transition), emits
   * `willPresentEvent` before and `presentEvent` after, blurs the active element when
   * `keyboardClose` is on and starts the duration timer.
   * @return {Promise<void>} Resolves once the overlay is rendered.
   * @memberOf DcfLoadingComponent
   */
  async present(): Promise<void> {
    if (this.isPresented || this.isTransitioning) return;
    this.isTransitioning = true;
    this.clearDurationTimeout();

    this.willPresentEvent.emit();

    this.isRendered.set(true);
    this.changeDetectorRef.markForCheck();

    if (this.keyboardClose() && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    this.isPresented = true;
    this.isTransitioning = false;
    this.isOpen.set(true);

    this.presentEvent.emit();

    const dur = this.duration();
    if (dur > 0) {
      this.durationTimeoutId = setTimeout(() => {
        void this.dismiss(undefined, 'timeout');
      }, dur);
    }
  }

  /**
   * @description Dismisses the loading overlay with lifecycle events.
   * @summary Emits the dismissal detail and hides the overlay; the `animate.leave` bindings keep
   * the DOM until the leave transition finishes.
   * @param {unknown} [data] Data to emit with the dismissal.
   * @param {string} [role] Dismissal role (e.g. `backdrop`, `timeout`, `cancel`).
   * @return {Promise<boolean>} `true` when dismissal runs, or `false` when the overlay is not
   * presented.
   * @memberOf DcfLoadingComponent
   */
  async dismiss(data?: unknown, role?: string): Promise<boolean> {
    if (!this.isRendered() || this.isDismissing) return false;
    this.isDismissing = true;
    this.clearDurationTimeout();

    const detail: ILoadingEventDetail = { data, role };
    this.lastDismissDetail = detail;

    this.willDismissEvent.emit(detail);
    this.willDismissResolve?.(detail);

    this.isRendered.set(false);
    this.isPresented = false;
    this.isDismissing = false;
    this.isTransitioning = false;
    this.isOpen.set(false);
    this.changeDetectorRef.markForCheck();

    this.didDismissEvent.emit(detail);
    this.didDismissResolve?.(detail);

    this.initDismissPromises();

    return true;
  }

  /**
   * @description Returns a promise that resolves when the overlay will dismiss.
   * @summary Exposes the pending or most recent pre-dismissal detail for overlay-compatible
   * consumers.
   * @template T - Type of the optional dismissal data.
   * @return {Promise<ILoadingEventDetail<T>>} Promise resolved at the start of dismissal.
   * @memberOf DcfLoadingComponent
   */
  willDismiss<T = unknown>(): Promise<ILoadingEventDetail<T>> {
    if (!this.isPresented && !this.isRendered() && this.lastDismissDetail) {
      return Promise.resolve(this.lastDismissDetail as ILoadingEventDetail<T>);
    }
    return this.willDismissPromise as Promise<ILoadingEventDetail<T>>;
  }

  /**
   * @description Returns a promise that resolves when the overlay did dismiss.
   * @summary Exposes the pending or most recent post-dismissal detail for overlay-compatible
   * consumers.
   * @template T - Type of the optional dismissal data.
   * @return {Promise<ILoadingEventDetail<T>>} Promise resolved after dismissal completes.
   * @memberOf DcfLoadingComponent
   */
  didDismiss<T = unknown>(): Promise<ILoadingEventDetail<T>> {
    if (!this.isPresented && !this.isRendered() && this.lastDismissDetail) {
      return Promise.resolve(this.lastDismissDetail as ILoadingEventDetail<T>);
    }
    return this.didDismissPromise as Promise<ILoadingEventDetail<T>>;
  }

  /**
   * @description Handles a backdrop tap and dismisses when `backdropDismiss` is on.
   * @summary Mirrors the upstream backdrop tap contract; dismissal carries the `backdrop` role.
   * @return {Promise<void>} Resolves once the (optional) dismissal finishes.
   * @memberOf DcfLoadingComponent
   */
  /**
   * @description The visually-hidden status text announced by the loading container.
   * @summary Resolved through the host application's TranslateService when available (optional
   * injection: overlay helpers may mount the component outside a translated module); the
   * namespaced key itself is the fallback so the status region is never empty (C16).
   * @return {string} The translated or fallback status text.
   */
  protected statusText(): string {
    return this.translateService?.instant('component.loading.loading') ?? 'component.loading.loading';
  }

  /**
   * @description The backdrop dismiss button label.
   * @summary Same optional-translation contract as {@link statusText} (A14 fix for the
   * hardcoded 'Dismiss loading' literal).
   * @return {string} The translated or fallback dismiss label.
   */
  protected dismissLabel(): string {
    return this.translateService?.instant('component.loading.dismiss') ?? 'component.loading.dismiss';
  }

  protected async handleBackdropTap(): Promise<void> {
    if (!this.backdropDismiss()) return;
    await this.dismiss(undefined, 'backdrop');
  }

  private initDismissPromises(): void {
    this.willDismissPromise = new Promise((resolve) => {
      this.willDismissResolve = resolve;
    });
    this.didDismissPromise = new Promise((resolve) => {
      this.didDismissResolve = resolve;
    });
  }

  private clearDurationTimeout(): void {
    if (this.durationTimeoutId !== undefined) {
      clearTimeout(this.durationTimeoutId);
      this.durationTimeoutId = undefined;
    }
  }
}
