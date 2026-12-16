/**
 * @module harness-ui/shell/harness-shell/harness-shell.component
 * @description Responsive application shell with rail, topbar, sidebar, main, inspector, and
 * dock regions.
 * @summary Projects content into named slots (`harnessRail`, `harnessTopbar`, `harnessSidebar`,
 * default, `harnessInspector`, `harnessDock`) using a CSS grid that collapses to a
 * topbar/main/rail layout on narrow viewports. Visibility of the sidebar, inspector, and dock is
 * controlled by inputs and observable as data attributes on the root element. Every visual class
 * comes from {@link harnessShellTheme} and the host palette follows {@link NgxMediaService}.
 */
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IHarnessShellTheme } from './theme';
import { harnessShellTheme } from './theme';

/**
 * @description Responsive application shell with rail, topbar, sidebar, main,
 * inspector, and dock regions.
 * @summary Projects content into named slots (`harnessRail`, `harnessTopbar`,
 * `harnessSidebar`, default, `harnessInspector`, `harnessDock`) using a CSS grid
 * that collapses to a topbar/main/rail layout on narrow viewports. Visibility
 * of the sidebar, inspector, and dock is controlled by inputs. The layout state
 * is observable as `data-sidebar`, `data-inspector`, `data-dock` and `data-drawer`
 * (`'open' | 'closed'`) on the root element. Every visual class comes from
 * {@link harnessShellTheme}; the host palette follows {@link NgxMediaService}.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-shell [showInspector]="false">
 *   <nav harnessRail>...</nav>
 *   <header harnessTopbar>...</header>
 *   <main>...</main>
 * </ngx-decaf-harness-shell>
 * ```
 *
 * @class HarnessShellComponent
 * @category HarnessUI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './harness-shell.component.html',
  styleUrl: './harness-shell.component.scss',
})
export class HarnessShellComponent implements IDecafComponent {
  /** Theme slots of the application shell. */
  protected readonly theme: IHarnessShellTheme = harnessShellTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Whether the sidebar region is shown. */
  readonly showSidebar = input(true);
  /** Whether the inspector region is shown. */
  readonly showInspector = input(true);
  /** Whether the dock region is shown. */
  readonly showDock = input(true);
  /** Accessible label applied to the sidebar region. */
  readonly sidebarLabel = input('Context');
  /** Accessible label applied to the inspector region. */
  readonly inspectorLabel = input('Inspector');
  /** Accessible label applied to the drawer close button. */
  readonly inspectorCloseLabel = input('Close inspector');
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-shell-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  protected readonly mobileInspectorOpen = signal(false);

  /**
   * Root theme classes joined with the active track-collapse slots and
   * caller classes.
   */
  readonly elementClass = computed(() => {
    const classes = [this.theme.root];
    if (!this.showSidebar()) {
      classes.push(this.theme.sidebarTrackHidden);
    }
    if (!this.showInspector()) {
      classes.push(this.theme.inspectorTrackHidden);
    }
    classes.push(this.className());
    return classes.join(' ').trim();
  });

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Toggles the mobile inspector drawer.
   * @returns {void}
   */
  protected toggleMobileInspector(): void {
    this.mobileInspectorOpen.update((open) => !open);
  }

  /**
   * @description Closes the mobile inspector drawer.
   * @returns {void}
   */
  protected closeMobileInspector(): void {
    this.mobileInspectorOpen.set(false);
  }
}
