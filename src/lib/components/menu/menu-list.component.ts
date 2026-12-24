/**
 * @module lib/components/menu/menu-list.component
 * @description Recursive renderer of the navigation menu item tree.
 * @summary Renders leaves, dropdowns and separators for one nesting level of a menu tree and
 * reuses itself through an internal template for child groups. All interaction state (expansion
 * sets, active route tracking, element ids) lives on the owning {@link DcfMenuComponent}, passed
 * through the `menu` input, so the classic menu and the ionic imenu variant share a single tree
 * renderer instead of forking the markup. An item without an icon falls back to
 * {@link MENU_FALLBACK_ICON} (`ti-file`) only in the collapsed rail.
 */

import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import type { IDcfMenuItem } from '../../shared/interfaces';
import { DcfIconComponent } from '../icon/icon.component';
import type { DcfMenuComponent } from './menu.component';
import type { IMenuTheme } from './theme';
import { MENU_FALLBACK_ICON, menuTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Renders one nesting level of the menu item tree.
 * @summary Stateless view fragment of a menu: reads expansion and active-route state from the
 * owning menu instance and delegates every interaction back to it, keeping the visual contract
 * identical between menu variants.
 * @class DcfMenuListComponent
 */
@Component({
  selector: 'ngx-decaf-menu-list',
  imports: [NgClass, RouterLink, TranslatePipe, DcfIconComponent],
  templateUrl: './menu-list.component.html',
  styleUrl: './menu-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfMenuListComponent {
  /**
   * @description Template class slots of the menu theme.
   * @summary Carries the same theme map consumed by the menu templates (separators, dropdown
   * buttons, leaf links, child groups and icon/chevron state palettes).
   *
   * @type {IMenuTheme}
   * @memberOf DcfMenuListComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IMenuTheme>>}
   */
  readonly theme = input<Partial<IMenuTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IMenuTheme>}
   */
  protected readonly resolvedTheme = computed<IMenuTheme>(() => mergeTheme<IMenuTheme>(menuTheme, this.theme()));

  /** @description Owning menu component holding the expansion and active-route state. */
  readonly menu = input.required<DcfMenuComponent>();

  /** @description Menu items rendered at this nesting level. */
  readonly items = input<IDcfMenuItem[]>([]);

  /** @description Zero-based nesting depth of this level. */
  readonly depth = input<number>(0);

  /** @description Icon used in the collapsed rail by an item that declares none. */
  protected readonly fallbackIcon = MENU_FALLBACK_ICON;
}
