/**
 * @module lib/components/structure/shell/ShellModel
 * @description Configuration models of {@link DcfShellComponent}.
 * @summary Holds `ShellModel` and its nested `ShellMenu`, `ShellHeader` and `ShellLogo`
 * classes in one file (no separate model files). Menu items stay route-driven
 * (`IDcfRouteOptions.menu` → `builMenu`). The shell resolves global `provideDecafMenu` handlers
 * and `ShellMenu.filterHandler`, then passes finished handlers to the menu. The filter is a
 * runtime function and requires a `ShellModel` instance supplied through the shell `model` input;
 * repository records cannot serialize it.
 */

import { pk } from '@decaf-ts/core';
import { prop } from '@decaf-ts/decoration';
import { Model, model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uimodel } from '@decaf-ts/ui-decorators';
import type { MenuFilterHandler } from '../../../shared/types';

/**
 * @description Menu/split-pane configuration of the shell.
 * @summary Drives `ion-split-pane [when]`, the hosted `ngx-decaf-imenu` options (`glassEffect`,
 * `fixedOnly`, `hoverable`, `collapseButtonPosition`, `borders`) and its optional runtime route
 * filter, which requires a `ShellModel` instance supplied through `[model]`.
 * @class ShellMenu
 * @property {string} when - Media query guarding the split-pane desktop pane; below it the menu renders as an overlay drawer.
 * @property {boolean} glassEffect - Whether the imenu panel uses the frosted-glass treatment.
 * @property {boolean} fixedOnly - Whether the menu stays open on large screens with no pin button.
 * @property {'inline' | 'below'} collapseButtonPosition - Placement of the desktop collapse button.
 * @property {boolean} hoverable - Whether hovering or focusing the collapsed rail expands the menu.
 * @property {'none' | 'top' | 'bottom' | 'all'} borders - Which horizontal separator lines the menu renders.
 * @property {MenuFilterHandler} [filterHandler] - Runtime route filter; serialized repository records cannot carry functions.
 * @memberOf module:lib/components/structure/shell/ShellModel
 */
@model()
export class ShellMenu extends Model {
  /**
   * @description Media query guarding the desktop split-pane layout.
   */
  @prop()
  when: string = '(min-width: 1200px)';

  /**
   * @description Whether the imenu panel uses the frosted-glass treatment.
   */
  @prop()
  glassEffect: boolean = true;

  /** @description Keeps the menu always open on large screens and hides its pin button. */
  @prop()
  fixedOnly: boolean = false;

  /**
   * @description Placement of the desktop collapse button: `inline` (default) on the logo row,
   * `below` stacked under the logo.
   */
  @prop()
  collapseButtonPosition: 'inline' | 'below' = 'inline';

  /** @description Whether hovering the collapsed rail expands the menu; `false` leaves only open and closed. */
  @prop()
  hoverable: boolean = true;

  /**
   * @description Horizontal separator lines rendered by the menu: `top` (under the logo), `bottom`
   * (above the footer), `all` (default; with inline collapse button resolves to `bottom`), `none`.
   */
  @prop()
  borders: 'none' | 'top' | 'bottom' | 'all' = 'all';

  /**
   * @description Optional route filter forwarded to the shell's menu.
   * @summary Runtime function only: use a `ShellModel` instance with `<ngx-decaf-shell [model]="...">`.
   * Repository records cannot serialize this function.
   * @example
   * ```typescript
   * new ShellModel({ menu: new ShellMenu({ filterHandler: routeFilter }) });
   * ```
   */
  @prop()
  filterHandler?: MenuFilterHandler;

  constructor(args: ModelArg<ShellMenu> = {}) {
    super(args);
  }
}

/**
 * @description Header configuration of the shell.
 * @summary Drives the shared `ngx-decaf-header` inputs; field names mirror them exactly.
 * @class ShellHeader
 * @property {boolean} showSearch - Whether the header renders the search control.
 * @property {boolean} showThemeButton - Whether the header renders the theme toggle.
 * @property {false | 'icon' | 'full'} showLangButton - Language toggle presentation mode.
 * @property {'always' | 'lg' | 'xl'} searchBreakpoint - Viewport from which the search input expands.
 * @property {boolean} mobileOnly - Whether the header is hidden while the side menu is always visible.
 * @memberOf module:lib/components/structure/shell/ShellModel
 */
@model()
export class ShellHeader extends Model {
  /**
   * @description Whether the header renders the search control.
   */
  @prop()
  showSearch: boolean = true;

  /**
   * @description Whether the header renders the theme toggle.
   */
  @prop()
  showThemeButton: boolean = true;

  /**
   * @description Language toggle presentation: hidden (`false`), icon-only or full.
   */
  @prop()
  showLangButton: false | 'icon' | 'full' = 'icon';

  /**
   * @description Viewport from which the search input expands instead of collapsing to a trigger.
   */
  @prop()
  searchBreakpoint: 'always' | 'lg' | 'xl' = 'xl';

  /**
   * @description Hides the header while the split pane is visible (see `ShellMenu.when`), so it only
   * shows on small screens, where it carries the menu toggle. Its theme and language buttons are
   * hidden with it on large screens.
   */
  @prop()
  mobileOnly: boolean = false;

  constructor(args: ModelArg<ShellHeader> = {}) {
    super(args);
  }
}

/**
 * @description Logo configuration of the shell.
 * @summary Drives the `ngx-decaf-logo` projected into the imenu `menuHeader` slot; field names
 * mirror the logo inputs exactly.
 * @class ShellLogo
 * @property {string} title - Brand title rendered beside the icon.
 * @property {string} subtitle - Small text under the title.
 * @property {string} [iconSrc] - Collapsed-rail icon asset path.
 * @property {string} [logoSrc] - Light-theme logo asset path.
 * @property {string} [logoSrcDark] - Dark-theme logo asset path.
 * @property {string | number} [logoWidth] - Optional full-logo width; numbers are pixels.
 * @property {string | number} [logoHeight] - Optional full-logo height; numbers are pixels.
 * @property {string | number} [iconSize] - Optional square icon size; numbers are pixels.
 * @property {string} [alt] - Optional image alternative text, independent from the visible title.
 * @memberOf module:lib/components/structure/shell/ShellModel
 */
@model()
export class ShellLogo extends Model {
  /**
   * @description Brand title rendered beside the icon.
   */
  @prop()
  title: string = '';

  /**
   * @description Small text rendered under the title.
   */
  @prop()
  subtitle: string = '';

  /**
   * @description Icon asset path shown in the collapsed rail.
   * @summary When absent, `ngx-decaf-logo` uses the environment or built-in path.
   */
  @prop()
  iconSrc?: string;

  /**
   * @description Light-theme logo asset path.
   * @summary When absent, `ngx-decaf-logo` uses the environment or built-in path.
   */
  @prop()
  logoSrc?: string;

  /**
   * @description Dark-theme logo asset path.
   * @summary When absent, `ngx-decaf-logo` uses the environment or built-in path.
   */
  @prop()
  logoSrcDark?: string;

  /**
   * @description Optional width shared by the light and dark full-logo images.
   * @summary Numbers are interpreted as pixels; strings may use any CSS width unit.
   */
  @prop()
  logoWidth?: string | number;

  /**
   * @description Optional height shared by the light and dark full-logo images.
   * @summary Numbers are interpreted as pixels; strings may use any CSS height unit.
   */
  @prop()
  logoHeight?: string | number;

  /**
   * @description Optional square size of the collapsed-rail icon.
   * @summary Numbers are interpreted as pixels; strings may use any CSS size unit.
   */
  @prop()
  iconSize?: string | number;

  /**
   * @description Optional alternative text for the logo images.
   * @summary When absent, the component falls back to its visible title and then `Logo`.
   */
  @prop()
  alt?: string;

  constructor(args: ModelArg<ShellLogo> = {}) {
    super(args);
  }
}

/**
 * @description Root configuration model of the application shell.
 * @summary One record per shell (default id `'main'`); read by {@link DcfShellComponent}
 * either from the `model` input (instance or registered name) or, when a `modelId` is
 * present, from the repository. Carries shell configuration, including an optional runtime menu
 * filter on model instances; it never carries the menu item list.
 * @class ShellModel
 * @property {string} id - Primary key; record identity when read from a repository.
 * @property {boolean} inset - Whether the desktop split pane draws the page as an inset panel.
 * @property {ShellMenu} menu - Split-pane and imenu configuration.
 * @property {ShellHeader} header - Shared header configuration.
 * @property {ShellLogo} logo - Brand block projected into the menu header slot.
 * @memberOf module:lib/components/structure/shell/ShellModel
 */
@uimodel('ngx-decaf-shell')
@model()
export class ShellModel extends Model {
  /**
   * @description Primary key; record identity when read from a repository.
   */
  @pk()
  id: string = 'main';

  /**
   * @description Whether the desktop split pane draws the page as an inset panel.
   * @summary `false` (default) keeps the page full-bleed. When `true`, at the split-pane
   * breakpoint (`ShellMenu.when`) the frame paints `--dcf-shell-inset-frame-color`, the menu
   * takes the frame colour (a consumer `--dcf-menu-background` still wins) with no vertical
   * edge, and the page column becomes an inset panel (gap `--dcf-shell-inset-gap`, radius
   * `--dcf-shell-inset-radius`, page background, 1px ring, light shadow) clipped around the
   * header. Below the breakpoint the mode does not exist. Repository records round-trip it.
   */
  @prop()
  inset: boolean = false;

  /**
   * @description Split-pane and imenu configuration.
   */
  @prop()
  menu: ShellMenu = new ShellMenu();

  /**
   * @description Shared header configuration.
   */
  @prop()
  header: ShellHeader = new ShellHeader();

  /**
   * @description Brand block projected into the menu header slot.
   */
  @prop()
  logo: ShellLogo = new ShellLogo();

  constructor(args: ModelArg<ShellModel> = {}) {
    super(args);
  }
}
