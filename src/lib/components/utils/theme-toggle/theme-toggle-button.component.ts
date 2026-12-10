/**
 * @module lib/components/utils/theme-toggle/theme-toggle-button.component
 * @description Dedicated theme toggle button component.
 * @summary Employs `DcfButtonComponent` and `DcfIconComponent` wrapped around `NgxMediaService`
 * to toggle between light and dark themes with persistent storage synchronization.
 */

import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from '../../../engine/decorators';
import { NgxMediaService } from '../../../services/media/media.service';
import type { IDecafComponent } from '../../../shared/interfaces';
import { ElementColor, ElementFill, ElementShape } from '../../../shared/types';
import { DcfButtonComponent } from '../../button/button.component';
import type { ButtonSize } from '../../button/theme';
import { DcfIconComponent } from '../../icon/icon.component';

/**
 * @description Reusable theme toggle button component.
 * @summary Integrates with `NgxMediaService` to toggle dark/light color schemes.
 * Uses `DcfButtonComponent` and `DcfIconComponent`, rendering light/dark icon names via the SVG sprite.
 *
 * @class DcfThemeToggleButtonComponent
 * @example
 * ```html
 * <ngx-decaf-theme-toggle-button [borders]="true" />
 * ```
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-theme-toggle-button',
  standalone: true,
  imports: [DcfButtonComponent, DcfIconComponent, TranslatePipe],
  templateUrl: './theme-toggle-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfThemeToggleButtonComponent implements IDecafComponent {
  protected readonly mediaService = inject(NgxMediaService);

  /**
   * @description Whether to apply a border to the toggle button.
   */
  borders = input<boolean>(false);

  /**
   * @description Button fill; when unset, defaults to `outline` with a border and `clear` without one.
   * @summary Lets callers override the border-driven default fill of the toggle button.
   */
  fill = input<ElementFill | undefined>();

  /**
   * @description Size preset for the button.
   */
  size = input<ButtonSize>('default');

  /**
   * @description Custom CSS classes to append.
   */
  className = input<string>('');

  /**
   * @description Button shape preset (default 'round' for circular toggle).
   */
  shape = input<ElementShape>('round');

  /**
   * @description Registered icon name displayed while the light theme is active.
   * @summary Defaults to the Tabler sun icon and accepts only a string name.
   */
  lightIcon = input<string>('sun');

  /**
   * @description Registered icon name displayed while the dark theme is active.
   * @summary Defaults to the Tabler moon icon and accepts only a string name.
   */
  darkIcon = input<string>('moon');

  /**
   * @description Current active theme signal derived from media service.
   */
  protected readonly isDark = this.mediaService.isDarkModeSignal;

  /**
   * @description Resolves the button fill: the `fill` input when set, otherwise `outline` when
   * bordered and `clear` without a border.
   * @return {ElementFill} The fill applied to the button.
   */
  protected resolvedFill(): ElementFill {
    return this.fill() ?? (this.borders() ? 'outline' : 'clear');
  }

  /**
   * @description Resolves button color tones for the toggle.
   * @return {ElementColor} Always `dark`, so the control keeps a dark tone on the light menu.
   */
  protected color(): ElementColor {
    // dark tones in both themes: the toggle must read as a dark control on the light menu
    return 'dark';
  }

  /**
   * @description Computes additional classes for the toggle button wrapper.
   * @return {string} Base classes, border classes when bordered, and the caller's `className`.
   */
  get elementClass(): string {
    const borderClass = this.borders()
      ? 'border border-gray-200 dark:border-gray-700 hover:border-gray-500 dark:hover:border-gray-400'
      : '';
    const base = '!p-0 !w-10 !h-10 text-gray-900 hover:bg-gray-100 dark:text-white dark:hover:bg-white/[0.03]';
    return `${base} ${borderClass} ${this.className()}`.trim();
  }

  /**
   * @description Toggles between dark and light themes.
   */
  toggleTheme(): void {
    this.mediaService.toggleDarkMode();
  }
}
