/**
 * @module lib/components/alert/alert.component
 * @description Standalone alert component: the toast content rendered as a persistent block in the page flow.
 * @summary Provides {@link DcfAlertComponent}. Shows the same message, header, icon, color variants, buttons and
 * layouts as the toast, but as a normal `div` (no overlay, no timer, no engine lifecycle). The close button hides the
 * block through the two-way `visible` model and emits `closeEvent`.
 */
import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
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
} from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import { DcfIconComponent } from '../icon/icon.component';
import { ALERT_ASSERTIVE_COLORS, alertTheme } from './theme';
import type { IAlertTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Persistent in-flow alert block with the toast content model.
 * @summary Standalone component with signal inputs. Not a `DcfToastComponent` subclass on purpose: the toast
 * owns timers, animation phases and an overlay lifecycle that cannot be switched off cleanly, while the alert
 * only needs a visibility flag. Extends {@link DcfBaseDirective} so the rendering engine hooks it, tracks it
 * in the render session ({@link findElement}/{@link findComponent}) and inherits `translatable`,
 * `className` and `enableDarkMode`.
 *
 * @class DcfAlertComponent
 * @example
 * ```html
 * <ngx-decaf-alert
 *   [(visible)]="show"
 *   color="warning"
 *   header="Storage"
 *   message="Your storage limit is nearing capacity."
 *   (closeEvent)="onClose($event)"
 * ></ngx-decaf-alert>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-alert',
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.scss'],
  standalone: true,
  imports: [DcfButtonComponent, DcfIconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfAlertComponent extends DcfBaseDirective {
  /**
   * @description Base surface classes; defaults to the theme `base` slot.
   * @summary Callers may replace the whole surface treatment. Overrides the base directive
   * `baseClassName` to keep the alert surface classes as the default.
   */
  override readonly baseClassName = input<string>(alertTheme.base);

  /**
   * @description Takes the border color from the active color instead of the neutral gray.
   * @summary Unknown colors fall back to the primary border. Widened to `boolean | undefined` to
   * match the base directive signal; the default stays `false`.
   */
  override readonly borders = input<boolean | undefined>(false);

  /**
   * @description Optional actions; strings are shorthand for `{ text }`.
   * @summary Buttons run their handler and hide the alert unless the handler returns `false`.
   */
  readonly buttons = input<(IToastButton | string)[] | undefined>(undefined);

  /**
   * @description Color variant (`primary`, `success`, `danger`, ...).
   * @summary Selects icon badge, border (with `borders`), button color and the live-region role.
   */
  readonly color = input<ToastColor | undefined>(undefined);

  /**
   * @description Shows the close button.
   * @summary The button hides the alert; set to `false` for a permanent block.
   */
  readonly closable = input<boolean>(true);

  /**
   * @description Runs the enter/leave animations when the alert is shown and closed.
   * @summary Mirrors the loading overlay `animated` input; `false` removes the element immediately.
   */
  readonly animated = input<boolean>(true);

  /**
   * @description Header text above the message.
   * @summary Optional short heading. Translated through `TranslatePipe` unless the inherited
   * `translatable` input is `false`; literal values without a matching key render unchanged.
   */
  readonly header = input<string | undefined>(undefined);

  /**
   * @description Icon name that replaces the color-derived status icon.
   * @summary Optional override.
   */
  readonly icon = input<string | undefined>(undefined);

  /**
   * @description `baseline` (single row) or `stacked` (column).
   * @summary Same values as the toast layout.
   */
  readonly layout = input<ToastLayout>('baseline');

  /**
   * @description Message text of the alert body.
   * @summary Extra content may be projected next to it. Translated through `TranslatePipe` unless
   * the inherited `translatable` input is `false`; literal values without a matching key render
   * unchanged.
   */
  readonly message = input<string | undefined>(undefined);

  /**
   * @description Two-way visibility flag; `false` renders nothing.
   * @summary Closing sets it to `false`; the host sets it back to `true` to show the alert again.
   */
  readonly visible = model<boolean>(true);

  /**
   * @description Emitted when the alert is hidden by the close button or an action button.
   * @summary Carries the role of the action (`cancel` for the close button).
   */
  readonly closeEvent = output<IToastEventDetail>();

  /**
   * @description Status name used to show the contextual icon when no custom icon is set.
   * @summary Only semantic colors have one.
   */
  readonly contextualIcon = computed(() => {
    const c = this.color();
    return ['success', 'danger', 'warning', 'primary', 'info', 'secondary', 'tertiary'].includes(c as string)
      ? (c as string)
      : undefined;
  });

  /**
   * @description Icon name to render: the custom icon or the one matching the color.
   * @summary Falls back to `info-circle`.
   */
  readonly iconName = computed<string>(() => {
    const custom = this.icon();
    if (custom) return custom;
    switch (this.color()) {
      case 'success':
        return 'check';
      case 'danger':
        return 'x';
      case 'warning':
        return 'alert-triangle';
      default:
        return 'info-circle';
    }
  });

  /**
   * @description Live-region role: `alert` for assertive colors, `status` otherwise.
   * @summary `danger` and `warning` interrupt screen readers; the rest is polite.
   */
  readonly role = computed(() => (ALERT_ASSERTIVE_COLORS.includes(this.color() as string) ? 'alert' : 'status'));

  /**
   * @description Icon badge classes for the active color.
   * @summary Unknown colors use the `default` entry.
   */
  readonly iconBadgeClasses = computed(() => this.resolvedTheme().icon[this.color() ?? 'default'] ?? this.resolvedTheme().icon['default']);

  /**
   * @description Buttons normalized to objects.
   * @summary String shorthand becomes `{ text }`.
   */
  readonly normalizedButtons = computed(() =>
    (this.buttons() ?? []).map((btn) => (typeof btn === 'string' ? ({ text: btn } as IToastButton) : btn))
  );

  /**
   * @description Buttons on the start side.
   * @summary Filters `side === 'start'`.
   */
  readonly startButtons = computed(() => this.normalizedButtons().filter((btn) => btn.side === 'start'));

  /**
   * @description Buttons on the end side.
   * @summary Everything that is not on the start side.
   */
  readonly endButtons = computed(() => this.normalizedButtons().filter((btn) => btn.side !== 'start'));

  /**
   * @description Theme slots for the template.
   * @summary A getter, not a field: import-bound field initializers are unsafe in templates (L-251).
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IAlertTheme>>}
   */
  readonly theme = input<Partial<IAlertTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IAlertTheme>}
   */
  protected readonly resolvedTheme = computed<IAlertTheme>(() => mergeTheme<IAlertTheme>(alertTheme, this.theme()));

  /**
   * @description Classes of the alert surface.
   * @summary Base, layout direction, border and caller classes. A getter because `[class]` does not unwrap signals.
   */
  override get elementClass(): string {
    const border = this.borders()
      ? (this.resolvedTheme().border[this.color() ?? 'default'] ?? this.resolvedTheme().border['default'])
      : this.resolvedTheme().border['neutral'];
    const base = this.baseClassName() === alertTheme.base ? this.resolvedTheme().base : this.baseClassName();
    return `${base} ${this.resolvedTheme().layout[this.layout()]} ${border} ${this.className()}`.trim();
  }

  /**
   * @description Classes of the content container.
   * @summary The divider shows only for the baseline layout with an icon.
   */
  get contentClasses(): string {
    if (this.layout() === 'stacked') return this.resolvedTheme().content.stacked;
    return (this.icon() || this.contextualIcon()) && this.layout() === 'baseline'
      ? this.resolvedTheme().content.divider
      : this.resolvedTheme().content.plain;
  }

  /**
   * @description Hides the alert and tells the host.
   * @summary Sets `visible` to `false` and emits `closeEvent`; no-op when already hidden.
   * @param {string} [role] Role of the action that closed the alert.
   * @return {void}
   */
  close(role = 'cancel'): void {
    if (!this.visible()) return;
    this.visible.set(false);
    this.closeEvent.emit({ data: undefined, role });
  }

  /**
   * @description Runs the button handler and closes unless it returns `false`.
   * @summary Same contract as the toast buttons.
   * @param {IToastButton | string} btn Clicked button.
   * @return {Promise<void>}
   */
  async handleButtonClick(btn: IToastButton | string): Promise<void> {
    const button: IToastButton = typeof btn === 'string' ? { text: btn } : btn;
    if (button.handler && (await button.handler()) === false) return;
    this.close(button.role ?? 'cancel');
  }

  /** @description Button label. @summary Empty string when missing. @param {IToastButton | string} btn Button. @return {string} Label. */
  getButtonText(btn: IToastButton | string): string {
    return typeof btn === 'string' ? btn : (btn.text ?? '');
  }

  /** @description Button icon name. @summary Undefined for string buttons. @param {IToastButton | string} btn Button. @return {string | undefined} Icon. */
  getButtonIcon(btn: IToastButton | string): string | undefined {
    return typeof btn === 'string' ? undefined : btn.icon;
  }

  /** @description Custom button classes. @summary Reads `className` or the `class` attribute, string or array. @param {IToastButton | string} btn Button. @return {string} Classes. */
  getButtonClasses(btn: IToastButton | string): string {
    if (typeof btn === 'string') return '';
    const className = btn.className ?? btn.htmlAttributes?.['class'];
    if (Array.isArray(className)) return className.join(' ');
    return typeof className === 'string' ? className : '';
  }

  /** @description Button color. @summary Explicit color, `medium` for cancel buttons, else the alert color, else `primary`. @param {IToastButton | string} btn Button. @return {ElementColor} Color. */
  getButtonColor(btn: IToastButton | string): ElementColor {
    if (typeof btn === 'object') {
      if (btn.color) return btn.color;
      if (btn.role === 'cancel') return 'medium';
    }
    const c = this.color();
    return c &&
      ['primary', 'secondary', 'tertiary', 'success', 'warning', 'danger', 'light', 'medium', 'dark'].includes(c)
      ? (c as ElementColor)
      : 'primary';
  }

  /** @description Button fill. @summary Explicit fill or `clear`. @param {IToastButton | string} btn Button. @return {ElementFill} Fill. */
  getButtonFill(btn: IToastButton | string): ElementFill {
    return typeof btn === 'object' && btn.fill ? btn.fill : 'clear';
  }
}
