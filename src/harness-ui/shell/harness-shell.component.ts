import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * @description Responsive application shell with rail, topbar, sidebar, main,
 * inspector, and dock regions.
 * @summary Projects content into named slots (`harnessRail`, `harnessTopbar`,
 * `harnessSidebar`, default, `harnessInspector`, `harnessDock`) using a CSS grid
 * that collapses to a topbar/main/rail layout on narrow viewports. Visibility
 * of the sidebar, inspector, and dock is controlled by inputs.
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
 * @category HarnessUI
 */
@Component({
  selector: "ngx-decaf-harness-shell",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "harness-ui",
    "[class.harness-shell--sidebar-hidden]": "!showSidebar()",
    "[class.harness-shell--inspector-hidden]": "!showInspector()",
    "[class.harness-shell--dock-hidden]": "!showDock()",
  },
  template: `
    <div class="harness-shell">
      <div class="harness-shell__rail">
        <ng-content select="[harnessRail]"></ng-content>
      </div>
      <header class="harness-shell__topbar">
        <ng-content select="[harnessTopbar]"></ng-content>
      </header>
      <aside class="harness-shell__sidebar" [attr.aria-label]="sidebarLabel()">
        <ng-content select="[harnessSidebar]"></ng-content>
      </aside>
      <main class="harness-shell__main">
        <ng-content></ng-content>
      </main>
      <aside class="harness-shell__inspector" [attr.aria-label]="inspectorLabel()">
        <ng-content select="[harnessInspector]"></ng-content>
      </aside>
      <footer class="harness-shell__dock">
        <ng-content select="[harnessDock]"></ng-content>
      </footer>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-shell {
        display: grid;
        height: 100dvh;
        max-height: 100dvh;
        grid-template-columns:
          var(--dcf-alias-shell-rail-width, 64px)
          var(--dcf-alias-shell-sidebar-width, 264px)
          minmax(0, 1fr)
          var(--dcf-alias-shell-inspector-width, 336px);
        grid-template-rows:
          var(--dcf-alias-shell-topbar-height, 52px)
          minmax(0, 1fr)
          auto;
        grid-template-areas:
          "rail topbar topbar topbar"
          "rail sidebar main inspector"
          "rail dock dock dock";
        background: var(--dcf-alias-surface-canvas, Canvas);
      }
      .harness-shell__rail {
        display: flex;
        grid-area: rail;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
      }
      .harness-shell__topbar {
        display: flex;
        grid-area: topbar;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        min-width: 0;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        background: var(--dcf-alias-surface-chrome, var(--dcf-alias-surface-elevated, Canvas));
        border-bottom: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
      }
      .harness-shell__sidebar {
        grid-area: sidebar;
        min-width: 0;
        min-height: 0;
        overflow-y: auto;
        background: var(--dcf-alias-surface-chrome, var(--dcf-alias-surface-elevated, Canvas));
        border-right: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
      }
      .harness-shell__main {
        grid-area: main;
        min-width: 0;
        min-height: 0;
        overflow: auto;
      }
      .harness-shell__inspector {
        grid-area: inspector;
        min-width: 0;
        min-height: 0;
        overflow-y: auto;
        background: var(--dcf-alias-surface-chrome, var(--dcf-alias-surface-elevated, Canvas));
        border-left: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
      }
      .harness-shell__dock {
        grid-area: dock;
        min-width: 0;
        max-height: var(--dcf-alias-shell-dock-height, 40vh);
        overflow: auto;
        background: var(--dcf-alias-surface-chrome, var(--dcf-alias-surface-elevated, Canvas));
        border-top: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
      }
      :host(.harness-shell--sidebar-hidden) {
        --dcf-alias-shell-sidebar-width: 0px;
      }
      :host(.harness-shell--sidebar-hidden) .harness-shell__sidebar {
        display: none;
      }
      :host(.harness-shell--inspector-hidden) {
        --dcf-alias-shell-inspector-width: 0px;
      }
      :host(.harness-shell--inspector-hidden) .harness-shell__inspector {
        display: none;
      }
      :host(.harness-shell--dock-hidden) .harness-shell__dock {
        display: none;
      }
      @media (max-width: 768px) {
        .harness-shell {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows:
            var(--dcf-alias-shell-topbar-height, 52px)
            minmax(0, 1fr)
            auto;
          grid-template-areas:
            "topbar"
            "main"
            "rail";
        }
        .harness-shell__sidebar,
        .harness-shell__inspector,
        .harness-shell__dock {
          display: none;
        }
        .harness-shell__rail {
          border-top: 1px solid
            var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        }
      }
    `,
  ],
})
export class HarnessShellComponent {
  /** Whether the sidebar region is shown. */
  readonly showSidebar = input(true);
  /** Whether the inspector region is shown. */
  readonly showInspector = input(true);
  /** Whether the dock region is shown. */
  readonly showDock = input(true);
  /** Accessible label applied to the sidebar region. */
  readonly sidebarLabel = input("Context");
  /** Accessible label applied to the inspector region. */
  readonly inspectorLabel = input("Inspector");
}
