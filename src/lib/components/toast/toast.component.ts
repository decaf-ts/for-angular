/**
 * @module lib/components/toast/toast.component
 * @description Standalone toast component with Signal inputs, Flowbite-inspired styling using project design tokens, and Ionic-compatible lifecycle events.
 * @summary Provides {@link DcfToastComponent}, extending {@link DcfBaseDirective} with overlay presentation, automatic dismissal,
 * button handling, color variants, and lifecycle events (`willPresentEvent`, `presentEvent`, `willDismissEvent`, `didDismissEvent`).
 */
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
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
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { Dynamic } from '../../engine/decorators';
import type {
  ElementColor,
  ElementFill,
  IToastButton,
  IToastEventDetail,
  ToastColor,
  ToastLayout,
  ToastPosition,
} from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import { DcfIconComponent } from '../icon/icon.component';
import type { IToastTheme } from './theme';
import { toastTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Custom standalone toast component matching Flowbite layout and Ionic overlay lifecycle events.
 * @summary Extends {@link DcfBaseDirective}. Uses Angular signal inputs (`input()`, `model()`) and outputs (`output()`).
 * Exposes lifecycle events `willPresentEvent`, `presentEvent`, `willDismissEvent`, and `didDismissEvent`.
 *
 * @class DcfToastComponent
 * @example
 * ```html
 * <ngx-decaf-toast
 *   [(isOpen)]="isOpen"
 *   [message]="'Operation completed'"
 *   [color]="'success'"
 *   [duration]="3000"
 *   (didDismissEvent)="onDismiss($event)"
 * ></ngx-decaf-toast>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.scss'],
  standalone: true,
  imports: [DcfButtonComponent, DcfIconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfToastComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IToastTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IToastTheme>(() => mergeTheme<IToastTheme>(toastTheme, this.theme()));

  protected readonly component = inject(ElementRef);

  baseClassName = input<string>('');

  /**
   * @description Controls whether the toast surface border takes the active icon color.
   * @summary When true, the neutral gray border is replaced by the border class matching the
   * resolved color (falling back to the primary border for unknown colors); defaults to false.
   */
  borders = input<boolean>(false);

  /**
   * @description Caller-provided extra classes appended to the toast surface.
   * @summary Replaces the class input inherited from `DcfBaseDirective` so the standalone component keeps the same styling contract.
   */
  readonly className = input<string>('');

  /**
   * @description Resolves the class list applied to the toast surface.
   * @summary Combines the base card classes with caller-provided `className`, restoring the base-directive `elementClass` contract consumed by the template. Deliberately a getter: the `[class]` styling binding does not unwrap signal values.
   */
  get elementClass(): string {
    const border = this.borders()
      ? (this.resolvedTheme().border[this.color() ?? 'default'] ?? this.resolvedTheme().border['default'])
      : this.resolvedTheme().border['neutral'];
    return `${this.baseClassName() || this.resolvedTheme().base} ${border} ${this.className()}`.trim();
  }

  /**
   * @description Resolves the classes of the toast content container.
   * @summary Adds the Flowbite-style start-side divider between icon and text only when an icon
   * is rendered in the baseline layout; in stacked layouts and icon-less toasts the text keeps
   * the plain start margin.
   */
  get contentClasses(): string {
    if (this.layout() === 'stacked') {
      return this.resolvedTheme().content.stacked;
    }
    const hasDivider = (this.icon() || this.contextualIcon()) && this.layout() === 'baseline';
    return hasDivider ? this.resolvedTheme().content.divider : this.resolvedTheme().content.plain;
  }

  /**
   * @description Resolves the classes of the dismiss button for the active layout.
   * @summary Keeps the inline row placement with the baseline layout and pins the button to the
   * card top-right corner with the stacked layout.
   */
  get closeButtonClasses(): string {
    return this.resolvedTheme().close[this.layout()];
  }

  /**
   * @description If `true`, the toast will animate. Defaults to `true`.
   * @summary Controls whether presentation and dismissal transitions are rendered.
   */
  readonly animated = input<boolean>(true);

  /**
   * @description Array of buttons for the toast.
   * @summary Defines the optional actions displayed at the toast's start or end edge.
   */
  readonly buttons = input<(IToastButton | string)[] | undefined>(undefined);

  /**
   * @description Color theme for the toast (e.g. 'primary', 'secondary', 'tertiary', 'success', 'warning', 'danger', 'light', 'medium', 'dark').
   * @summary Selects the design-token palette used by the toast surface, icon and action buttons.
   */
  readonly color = input<ToastColor | undefined>(undefined);

  /**
   * @description Duration in milliseconds before automatic dismissal. Default 2000ms.
   * @summary Starts a dismissal timer when positive and keeps the toast open indefinitely when zero.
   */
  readonly duration = input<number>(2000);

  /**
   * @description Header text displayed above the message.
   * @summary Supplies an optional short heading that gives the toast message additional context.
   */
  readonly header = input<string | undefined>(undefined);

  /**
   * @description Icon name string to display. If provided, replaces the default contextual icon.
   * @summary Overrides the color-derived status icon with the named icon supplied by the caller.
   */
  readonly icon = input<string | undefined>(undefined);

  /**
   * @description Two-way bound signal controlling whether the toast is open.
   * @summary Synchronizes the requested visibility state with the presentation and dismissal lifecycle.
   */
  readonly isOpen = model<boolean>(false);

  /**
   * @description If `true`, the keyboard is dismissed when the overlay is presented.
   * @summary Controls whether presentation requests keyboard dismissal for input-focused screens.
   */
  readonly keyboardClose = input<boolean>(false);

  /**
   * @description Layout for message and buttons: 'baseline' (single line) or 'stacked'.
   * @summary Selects the compact single-line arrangement or the multi-row stacked arrangement.
   */
  readonly layout = input<ToastLayout>('baseline');

  /**
   * @description Message text displayed in the toast body.
   * @summary Provides the primary notification content shown beneath the optional header.
   */
  readonly message = input<string | undefined>(undefined);

  /**
   * @description Starting position on the screen: 'top', 'bottom', or 'middle'.
   * @summary Selects the viewport edge or center location from which the toast enters.
   */
  readonly position = input<ToastPosition>('bottom');

  /**
   * @description If `true`, translucent backdrop blur is applied.
   * @summary Enables the translucent visual treatment for the toast surface when supported by the theme.
   */
  readonly translucent = input<boolean>(false);

  /**
   * @description Emitted before the toast enters the screen.
   * @summary Signals that presentation is beginning so consumers can coordinate surrounding UI.
   */
  readonly willPresentEvent = output<void>();

  /**
   * @description Emitted after the toast presentation animation completes.
   * @summary Signals that the toast is visible and its presentation transition has finished.
   */
  readonly presentEvent = output<void>();

  /**
   * @description Emitted before the toast dismiss animation begins.
   * @summary Provides the dismissal detail before the toast starts leaving the screen.
   */
  readonly willDismissEvent = output<IToastEventDetail>();

  /**
   * @description Emitted after the toast dismiss animation completes and it is removed.
   * @summary Signals that the toast is no longer rendered and exposes the final dismissal detail.
   */
  readonly didDismissEvent = output<IToastEventDetail>();

  /**
   * @description Internal rendering state signal.
   * @summary Tracks whether the toast element is present in the component view during transitions.
   */
  readonly isRendered = signal<boolean>(false);

  /**
   * @description Internal active animation state signal.
   * @summary Tracks whether the enter or exit CSS transition is currently active.
   */
  readonly isAnimActive = signal<boolean>(false);

  /**
   * @description Internal hiding animation state signal.
   * @summary Marks the exit phase so the template applies its dismissal styles.
   */
  readonly isHiding = signal<boolean>(false);

  private isPresented = false;
  private isTransitioning = false;
  private isDismissing = false;
  private durationTimeoutId?: ReturnType<typeof setTimeout>;

  private willDismissPromise!: Promise<IToastEventDetail>;
  private willDismissResolve?: (detail: IToastEventDetail) => void;

  private didDismissPromise!: Promise<IToastEventDetail>;
  private didDismissResolve?: (detail: IToastEventDetail) => void;

  private lastDismissDetail?: IToastEventDetail;

  /**
   * @description Contextual status name based on the color variant when no custom icon is provided.
   * @summary Maps supported semantic colors to the status name consumed by the icon template.
   */
  readonly contextualIcon = computed(() => {
    const c = this.color();
    if (['success', 'danger', 'warning', 'primary', 'info', 'secondary', 'tertiary'].includes(c as string)) {
      return c as string;
    }
    return undefined;
  });

  /**
   * @description Resolves the icon name to display, using the custom icon if provided or defaulting based on color.
   * @summary Prioritizes caller-provided icon names and otherwise chooses a conventional status icon.
   */
  readonly iconName = computed<string>(() => {
    const custom = this.icon();
    if (custom) return custom;
    const c = this.color();
    switch (c) {
      case 'success':
        return 'check';
      case 'danger':
        return 'x';
      case 'warning':
        return 'alert-triangle';
      case 'info':
      case 'primary':
      case 'secondary':
      case 'tertiary':
      default:
        return 'info-circle';
    }
  });

  /**
   * @description Computed badge CSS class collection for icon container based on color tokens.
   * @summary Selects the icon badge foreground and background classes for the active semantic color.
   */
  readonly iconBadgeClasses = computed(() => this.resolvedTheme().icon[this.color() ?? 'default'] ?? this.resolvedTheme().icon['default']);

  /**
   * @description Normalized list of IToastButton objects.
   * @summary Converts string shorthand buttons into the object shape consumed by the template.
   */
  readonly normalizedButtons = computed(() => {
    const raw = this.buttons() ?? [];
    return raw.map((btn) => (typeof btn === 'string' ? ({ text: btn } as IToastButton) : btn));
  });

  /**
   * @description Buttons positioned on the start side.
   * @summary Filters normalized actions for the leading action slot.
   */
  readonly startButtons = computed(() => this.normalizedButtons().filter((btn) => btn.side === 'start'));

  /**
   * @description Buttons positioned on the end side.
   * @summary Filters normalized actions for the trailing action slot.
   */
  readonly endButtons = computed(() => this.normalizedButtons().filter((btn) => btn.side !== 'start'));

  /**
   * @description Angular change detector reference for change detection control.
   * @summary Provides explicit marking and detection used after asynchronous initialization work.
   * @type {ChangeDetectorRef}
   */
  protected readonly changeDetectorRef: ChangeDetectorRef = inject(ChangeDetectorRef);

  constructor() {
    this.initDismissPromises();

    effect(() => {
      const open = this.isOpen();
      if (open && !this.isPresented && !this.isTransitioning) {
        untracked(() => {
          this.present();
        });
      } else if (!open && this.isPresented && !this.isTransitioning) {
        untracked(() => {
          this.dismiss();
        });
      }
    });
  }

  /**
   * @description Host DOM element accessor.
   * @summary Returns the native element used as the toast component's host.
   */
  get element(): HTMLElement {
    return this.component.nativeElement;
  }

  /**
   * @description Presents the toast overlay with animation and lifecycle events.
   * @summary Renders the toast, emits presentation events, and starts automatic dismissal when configured.
   * @return {Promise<void>} Resolves after the presentation transition has completed.
   */
  async present(): Promise<void> {
    if (this.isPresented || this.isTransitioning) return;
    this.isTransitioning = true;
    this.clearDurationTimeout();

    this.willPresentEvent.emit();

    this.isRendered.set(true);
    this.isHiding.set(false);
    this.changeDetectorRef.detectChanges();

    const animDuration = this.animated() ? 200 : 0;
    if (this.animated()) {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          // Second rAF: the hidden state must paint before .toast-visible toggles on,
          // otherwise the enter transition is skipped and the toast pops in.
          requestAnimationFrame(() => {
            this.isAnimActive.set(true);
            this.changeDetectorRef.detectChanges();
            setTimeout(resolve, animDuration);
          });
        });
      });
    } else {
      this.isAnimActive.set(true);
      this.changeDetectorRef.detectChanges();
    }

    this.isPresented = true;
    this.isTransitioning = false;
    this.isOpen.set(true);

    this.presentEvent.emit();

    const dur = this.duration();
    if (dur > 0) {
      this.durationTimeoutId = setTimeout(() => {
        this.dismiss(undefined, 'timeout');
      }, dur);
    }
  }

  /**
   * @description Dismisses the toast overlay with animation and lifecycle events.
   * @summary Emits dismissal detail, completes the exit transition, clears rendering state, and closes the model signal.
   * @param {unknown} [data] Data to emit with dismissal
   * @param {string} [role] Dismissal role (e.g. 'cancel', 'timeout', etc.)
   * @return {Promise<boolean>} `true` when dismissal runs, or `false` when the toast is already inactive.
   */
  async dismiss(data?: unknown, role?: string): Promise<boolean> {
    if (!this.isRendered() || this.isDismissing) return false;
    this.isDismissing = true;
    this.clearDurationTimeout();

    const detail: IToastEventDetail = { data, role };
    this.lastDismissDetail = detail;

    this.willDismissEvent.emit(detail);
    this.willDismissResolve?.(detail);

    const animDuration = this.animated() ? 250 : 0;
    if (this.animated()) {
      this.isHiding.set(true);
      this.isAnimActive.set(false);
      this.changeDetectorRef.detectChanges();
      await new Promise<void>((resolve) => setTimeout(resolve, animDuration));
    }

    this.isRendered.set(false);
    this.isHiding.set(false);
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
   * @description Returns a promise that resolves when the toast will dismiss.
   * @summary Exposes the pending or most recent pre-dismissal detail for overlay-compatible consumers.
   * @template T - Type of the optional dismissal data.
   * @return {Promise<IToastEventDetail<T>>} Promise resolved at the start of dismissal.
   */
  onWillDismiss<T = unknown>(): Promise<IToastEventDetail<T>> {
    if (!this.isPresented && !this.isRendered() && this.lastDismissDetail) {
      return Promise.resolve(this.lastDismissDetail as IToastEventDetail<T>);
    }
    return this.willDismissPromise as Promise<IToastEventDetail<T>>;
  }

  /**
   * @description Returns a promise that resolves when the toast did dismiss.
   * @summary Exposes the pending or most recent post-dismissal detail for overlay-compatible consumers.
   * @template T - Type of the optional dismissal data.
   * @return {Promise<IToastEventDetail<T>>} Promise resolved after dismissal completes.
   */
  onDidDismiss<T = unknown>(): Promise<IToastEventDetail<T>> {
    if (!this.isPresented && !this.isRendered() && this.lastDismissDetail) {
      return Promise.resolve(this.lastDismissDetail as IToastEventDetail<T>);
    }
    return this.didDismissPromise as Promise<IToastEventDetail<T>>;
  }

  /**
   * @description Handles a button click and calls optional button handler.
   * @summary Runs the action callback and dismisses the toast unless the callback explicitly returns `false`.
   * @param {IToastButton | string} btn - Button object or text shorthand selected by the user.
   * @return {Promise<void>} Resolves after the optional handler and dismissal finish.
   */
  async handleButtonClick(btn: IToastButton | string): Promise<void> {
    const buttonObj: IToastButton = typeof btn === 'string' ? { text: btn } : btn;
    if (buttonObj.handler) {
      const shouldDismiss = await buttonObj.handler();
      if (shouldDismiss === false) return;
    }
    await this.dismiss(undefined, buttonObj.role ?? 'cancel');
  }

  /** @description Returns the visible button label. @summary Normalizes string shorthand and object button text for the template. @param {IToastButton | string} btn - Button value to inspect. @return {string} Button label or an empty string. */
  getButtonText(btn: IToastButton | string): string {
    return typeof btn === 'string' ? btn : (btn.text ?? '');
  }

  /** @description Returns the optional button icon name. @summary Reads icon metadata from object buttons and returns no icon for string shorthand. @param {IToastButton | string} btn - Button value to inspect. @return {string | undefined} Icon name when configured. */
  getButtonIcon(btn: IToastButton | string): string | undefined {
    return typeof btn === 'string' ? undefined : btn.icon;
  }

  /** @description Returns custom button classes. @summary Supports string or array `className` values from button metadata and HTML attributes. @param {IToastButton | string} btn - Button value to inspect. @return {string} Space-separated custom classes. */
  getButtonClasses(btn: IToastButton | string): string {
    if (typeof btn === 'string') return '';
    const className = btn.className ?? btn.htmlAttributes?.['class'];
    if (Array.isArray(className)) return className.join(' ');
    return typeof className === 'string' ? className : '';
  }

  /** @description Resolves the button color. @summary Uses explicit metadata, assigns a neutral cancel color, and otherwise inherits the toast color. @param {IToastButton | string} btn - Button value to inspect. @return {ElementColor} Semantic button color. */
  getButtonColor(btn: IToastButton | string): ElementColor {
    if (typeof btn === 'object') {
      if (btn.color) return btn.color;
      if (btn.role === 'cancel') return 'medium';
    }
    const c = this.color();
    if (
      c &&
      ['primary', 'secondary', 'tertiary', 'success', 'warning', 'danger', 'light', 'medium', 'dark'].includes(
        c as string
      )
    ) {
      return c as ElementColor;
    }
    return 'primary';
  }

  getButtonFill(btn: IToastButton | string): ElementFill {
    if (typeof btn === 'object' && btn.fill) return btn.fill;
    return 'clear';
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
