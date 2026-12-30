/**
 * @module app/components/menu-footer/app-menu-footer.component
 * @description Application menu footer with the logout action.
 * @summary Custom footer rendered in the side menu's sticky bottom area through the
 * `provideDecafMenu({ footer })` configuration (`menuFooter` slot of `ngx-decaf-imenu`,
 * mechanism 2 of the menu-footer reference). Clears the logged user recorded by
 * `LoginHandler` and navigates to `/login`.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import type { IButtonTheme } from '../../../lib/components/button/theme';
import { DcfIconComponent } from '../../../lib/components/icon/icon.component';
import { NgxMenuService } from '../../../lib/services/menu/menu.service';
import { setOnWindow } from '../../../lib/shared/helpers';
import type { IAppMenuFooterTheme } from './theme';
import { appMenuFooterButtonTheme, appMenuFooterTheme } from './theme';

/**
 * @description Sticky menu footer hosting the logout button.
 * @summary Standalone, OnPush app component projected into the menu footer slot. In the
 * collapsed icon rail it renders the icon only with a translated `aria-label`, centred in a
 * `--dcf-control-height` square that fits the rail; expanded it renders icon plus translated
 * label with the menu footer item metrics. The click clears `window.loggedUser` (the session
 * state `LoginHandler` writes on login) and navigates to the login route.
 * @class AppMenuFooterComponent
 */
@Component({
  selector: 'app-menu-footer',
  standalone: true,
  imports: [CommonModule, TranslatePipe, DcfButtonComponent, DcfIconComponent],
  templateUrl: './app-menu-footer.component.html',
  styleUrl: './app-menu-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppMenuFooterComponent {
  /** @description Shared sidebar presentation state (collapsed icon rail). */
  protected readonly menuService = inject(NgxMenuService);

  /** @description Router used to return to the login page. */
  private readonly router = inject(Router);

  /** @description Styling class hooks for the footer template. */
  protected readonly theme: IAppMenuFooterTheme = appMenuFooterTheme;

  /**
   * @description Kit button theme for the current menu state.
   * @summary Expanded matches a menu footer item row; collapsed turns the button into the
   * centred `--dcf-control-height` rail square so the content fits the collapsed rail.
   * @type {Signal<Partial<IButtonTheme>>}
   */
  protected readonly buttonTheme = computed<Partial<IButtonTheme>>(() =>
    this.menuService.collapsed() ? appMenuFooterButtonTheme.collapsed : appMenuFooterButtonTheme.expanded
  );

  /** @description Translation key of the logout label and accessible name. */
  protected readonly logoutKey = 'menu.logout';

  /**
   * @description Clears the logged user and navigates to the login page.
   * @summary Mirrors the login mechanism: `LoginHandler` stores the username through
   * `setOnWindow('loggedUser', username)`, so logout resets the same window key to `undefined`
   * and routes to `/login`.
   * @return {Promise<void>} Resolves when the navigation attempt finishes.
   */
  protected async handleLogout(): Promise<void> {
    setOnWindow('loggedUser', undefined);
    await this.router.navigate(['/login']);
  }
}
