/**
 * @module lib/components/structure/header/header.component
 * @description Structural top-bar header for the app shell.
 * @summary Renders a themed application top bar built exclusively from this library's own
 * primitives — menu-toggle button (via {@link NgxMenuService}), optional back button
 * (`Location.back()` / function / string link), title, named `start`/`end` projection slots,
 * searchbar (`hidden` below the `xl` breakpoint) and theme toggle. No Ionic component or service
 * is imported.
 */

import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from '../../../engine/decorators';
import { NgxMenuService } from '../../../services/menu/menu.service';
import type { IDecafComponent } from '../../../shared/interfaces';
import { DcfButtonComponent } from '../../button/button.component';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfDropdownItemComponent } from '../../dropdown/item/dropdown-item.component';
import { DcfLangToggleButtonComponent } from '../../utils/lang-toggle/lang-toggle-button.component';
import { DcfSearchbarComponent } from '../../searchbar/searchbar.component';
import { DcfThemeToggleButtonComponent } from '../../utils/theme-toggle/theme-toggle-button.component';
import { headerTheme } from './theme';
import type { IHeaderTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Structural top-bar header component.
 * @summary Built-ins render in a fixed left-to-right order: menu toggle, back button,
 * `slot="start"` content, title, `slot="end"` content, search, theme toggle. Every color comes
 * from the light/dark Tailwind tokens already used by sibling components.
 * @class DcfHeaderComponent
 * @implements {IDecafComponent}
 * @example
 * ```html
 * <ngx-decaf-header title="Dashboard" [showBackButton]="true">
 *   <button slot="end">...</button>
 * </ngx-decaf-header>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-header',
  imports: [
    DcfButtonComponent,
    DcfIconComponent,
    DcfSearchbarComponent,
    DcfThemeToggleButtonComponent,
    DcfLangToggleButtonComponent,
    TranslatePipe,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfHeaderComponent implements IDecafComponent {
  /**
   * @description Template class slots of the header component.
   * @summary Carries the theme map consumed by the template (top bar, menu toggle, back button,
   * title, control group and theme toggle).
   * @type {IHeaderTheme}
   * @memberOf DcfHeaderComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IHeaderTheme>>}
   */
  readonly theme = input<Partial<IHeaderTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IHeaderTheme>}
   */
  protected readonly resolvedTheme = computed<IHeaderTheme>(() => mergeTheme<IHeaderTheme>(headerTheme, this.theme()));

  /** @description Additional CSS class names provided by the consumer. */
  readonly className = input<string>('');

  /** @description Stable unique identifier for the component instance. */
  readonly uid = input<string>('');

  /** @description Title text rendered between the start and end projection points. */
  readonly title = input<string | undefined>(undefined);

  /** @description Whether the menu-toggle button renders; two-way bindable. */
  readonly showMenuButton = model<boolean>(true);

  /** @description Whether the back button renders. */
  readonly showBackButton = input<boolean>(false);

  /** @description Whether the theme toggle renders in the right-side control group. */
  readonly showThemeButton = model<boolean>(true);

  /**
   * @description Language toggle display in the right-side control group.
   * @summary `false` hides the control, `'icon'` (the default) renders the icon-only toggle and
   * `'full'` renders a button showing the active language label. Renders after the theme toggle.
   */
  readonly showLangButton = input<false | 'icon' | 'full'>('icon');

  /** @description Whether the searchbar renders (visible from the `xl` breakpoint up). */
  readonly showSearch = model<boolean>(true);

  /**
   * @description Breakpoint from which the search box becomes visible.
   * @summary `xl` (default) matches the TailAdmin header — the search hides below 1280px.
   * `lg` shows it from 1024px and `always` renders it at every width (useful when the header
   * lives inside narrower containers, e.g. docs canvases or split panes).
   * @type {InputSignal<'always' | 'lg' | 'xl'>}
   * @default 'xl'
   */
  readonly searchBreakpoint = input<'always' | 'lg' | 'xl'>('xl');

  /**
   * @description Computed class list for the search box visibility/width.
   * @summary Driven by {@link searchBreakpoint}: the box is `hidden` below the chosen
   * breakpoint and capped at the TailAdmin 430px width from `xl` up.
   * @return {string} Space-delimited CSS class names.
   */
  readonly searchClass = computed<string>(() => {
    const width = 'w-full xl:w-[430px]';
    switch (this.searchBreakpoint()) {
      case 'always':
        return `dcf-header-search block ${width}`;
      case 'lg':
        return `dcf-header-search hidden lg:block ${width}`;
      default:
        return `dcf-header-search hidden xl:block ${width}`;
    }
  });

  /**
   * @description Id of the menu {@link NgxMenuService.toggle} receives.
   * @summary When unset, the service toggles the sole registered menu.
   */
  readonly menuId = input<string | undefined>(undefined);

  /** @description Back-navigation override: a route string navigates the `Router`, a function is invoked as-is, and unset restores the previous history entry via `Location.back()`. */
  readonly backButtonLink = input<string | (() => void) | undefined>(undefined);

  private readonly menuService = inject(NgxMenuService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  /**
   * @description Derived CSS class string for the root header host.
   * @return {string} Space-delimited CSS class names.
   */
  readonly elementClass = computed<string>(() => {
    return ('ngx-decaf-header ' + this.className()).trim();
  });

  /**
   * @description Handles menu-toggle clicks by delegating to {@link NgxMenuService.toggle}.
   * @return {void}
   */
  handleMenuToggle(): void {
    this.menuService.toggle(this.menuId());
  }

  /**
   * @description Handles back-button clicks according to `backButtonLink`.
   * @summary A function link is invoked as-is; a string link navigates the `Router`; otherwise
   * the browser's previous history entry is restored via `Location.back()`.
   * @return {void}
   */
  handleNavigationBack(): void {
    const link = this.backButtonLink();
    if (typeof link === 'function') {
      link();
      return;
    }
    if (typeof link === 'string') {
      void this.router.navigateByUrl(link);
      return;
    }
    this.location.back();
  }
}
