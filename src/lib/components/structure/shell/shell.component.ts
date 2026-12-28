/**
 * @module lib/components/structure/shell/shell.component
 * @description Application shell layout component of the Decaf Angular library.
 * @summary Exposes `DcfShellComponent`, an optional application layout host around routed pages:
 * an `ion-split-pane` hosting the lateral imenu (route-driven items) beside a content column
 * with the shared header on top and the `ion-router-outlet` below. The header follows
 * `NgxMenuService.headerVisible()` independently of the menu's `visible()` signal. Configuration arrives as a
 * {@link ShellModel} — from the `model` input (instance or registered name), from the
 * repository when a `modelId` is present (through the inherited {@link DcfModelDirective.load}
 * / `handleRead` chain), or from class defaults when neither is supplied — and maps 1:1 onto
 * the hosted components' inputs. {@link ShellModel.inset} (off by default) switches the desktop
 * split pane to the inset panel mode: the split pane carries `dcf-shell-inset`, the frame paints
 * `--dcf-shell-inset-frame-color`, and the content column becomes the inset page panel (see the
 * component README `## Inset mode`). Sidebar presentation state
 * (`collapsed`/`fixed`) and menu visibility stay in {@link NgxMenuService}; the shell only
 * bridges them. No `ion-app` lives here: the application root keeps the single Ionic root and
 * hosts overlays. In the demo app the shell is rendered by `src/app/shell/app.component`, outside
 * the `AppRoutes` route table.
 */

import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { OperationKeys, type PrimaryKeyType } from '@decaf-ts/db-decorators';
import { IonRouterOutlet, IonSplitPane } from '@ionic/angular';
import { DcfModelDirective } from '../../../directives/model/model.directive';
import { Dynamic } from '../../../engine/decorators';
import { NgxMenuService } from '../../../services/menu/menu.service';
import { DECAF_MENU_CONFIG } from '../../../shared/constants';
import type { IDecafMenuConfig } from '../../../shared/interfaces';
import { DcfIMenuComponent } from '../../imenu/imenu.component';
import { DcfLogoComponent } from '../../utils/logo/logo.component';
import { DcfHeaderComponent } from '../header/header.component';
import { ShellModel } from './ShellModel';
import type { IShellTheme } from './theme';
import { SHELL_CONTENT_ID, shellTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Application shell layout with independently route-controlled menu and header.
 * @summary Renders `ion-split-pane` → `ngx-decaf-imenu` (only when
 * {@link NgxMenuService.visible}) plus the content column (`ngx-decaf-header` only when
 * {@link NgxMenuService.headerVisible},
 * `ion-router-outlet` below), matching the application shell it replaces. Extends
 * {@link DcfModelDirective} to reuse the existing model/repository chain: the `model`
 * input accepts a {@link ShellModel} instance or registered name, a `modelId` triggers a
 * repository read through the inherited `load`/`handleRead` chain, and without either the
 * class defaults apply — every default equals the application shell this component mirrors.
 * Inset mode (`ShellModel.inset: true`, desktop split pane only) binds `dcf-shell-inset` on the
 * split pane and lets `shell.component.scss` draw the frame and panel over the same DOM.
 * Content places: an element with `menuTop` renders above the hosted menu item list; an element
 * with `menuMain` replaces the hosted menu item list; an element with
 * `main` replaces the content outlet (the application brings its own `ion-router-outlet`).
 * @component DcfShellComponent
 * @example
 * ```html
 * <ngx-decaf-shell />
 * <ngx-decaf-shell [model]="shellModel" />
 * <ngx-decaf-shell modelName="ShellModel" [modelId]="'main'" />
 * <ngx-decaf-shell><div menuMain>Panel</div></ngx-decaf-shell>
 * ```
 * @memberOf module:lib/components/structure/shell/shell.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-shell',
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
  standalone: true,
  imports: [CommonModule, IonSplitPane, IonRouterOutlet, DcfIMenuComponent, DcfHeaderComponent, DcfLogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfShellComponent extends DcfModelDirective<ShellModel> {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IShellTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IShellTheme>(() => mergeTheme<IShellTheme>(shellTheme, this.theme()));

  /**
   * @description Writable backing record of {@link DcfShellComponent.shellModel}.
   * @summary Seeded with the {@link ShellModel} class defaults and replaced by
   * {@link DcfShellComponent.resolveShell}.
   * @type {WritableSignal<ShellModel>}
   */
  private readonly shellRecord = signal<ShellModel>(new ShellModel());

  /**
   * @description Resolved configuration in force.
   * @summary The `model` input instance when present; otherwise the record loaded from the
   * repository (via `modelId`) or the {@link ShellModel} defaults. Reading it in the template
   * keeps every hosted input reactive to model changes.
   * @type {Signal<ShellModel>}
   */
  readonly shellModel = this.shellRecord.asReadonly();

  /**
   * @description Content column classes in force.
   * @summary The theme's `shell` slot plus the caller's `className`, joined once so the
   * template needs a single `[ngClass]` binding; `shellFull` is added when the menu is hidden
   * so the content takes the full width instead of reserving the collapsed rail margin.
   * @type {Signal<string>}
   */
  override get elementClass() {
    return [
      this.resolvedTheme().shell,
      this.menuService.visible() ? '' : this.resolvedTheme().shellFull,
      this.className(),
    ]
      .filter(Boolean)
      .join(' ');
  }

  /**
   * @description Stable content id shared by the split pane, the imenu and the outlet wrapper.
   * @type {string}
   */
  readonly contentId: string = SHELL_CONTENT_ID;

  /**
   * @description Shared sidebar presentation state and per-route menu visibility.
   * @summary The shell never keeps its own copy: `collapsed`/`fixed` are two-way bound from
   * here and `visible()` decides whether the imenu renders at all.
   * @type {NgxMenuService}
   */
  protected readonly menuService = inject(NgxMenuService);

  /**
   * @description Whether the shared header renders the back button.
   * @summary Mirrors the active route operation: any CRUD operation shows back; a page without
   * one (the list view) hides it.
   * @type {ComputedSignal<boolean>}
   */
  protected readonly headerShowBackButton = computed<boolean>(() => !!this.menuService.operation());

  /**
   * @description Whether the shared header renders the mobile menu button.
   * @summary Matches the former app header rule: shown on a page without an operation and on a
   * `read` route without an id; hidden on every other active operation.
   * @type {ComputedSignal<boolean>}
   */
  protected readonly headerShowMenuButton = computed<boolean>(() => {
    const operation = this.menuService.operation();
    return !operation || (operation === OperationKeys.READ && !this.menuService.modelId());
  });

  protected readonly menuConfig = inject<IDecafMenuConfig | null>(DECAF_MENU_CONFIG, { optional: true });

  /**
   * @description Destroyed flag guarding model writes in async continuations.
   * @summary Set during Angular destruction so a repository read that completes later cannot
   * write {@link DcfShellComponent.shellModel}.
   * @type {boolean}
   */
  private destroyed = false;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
    effect(() => {
      const source = this.model() as ShellModel | string | undefined;
      const id = this.modelId();
      untracked(() => void this.resolveShell(source, id));
    });
  }

  /**
   * @description Resolves the {@link DcfShellComponent.shellModel} record from the model sources.
   * @summary A model instance wins immediately; a registered name is published to `modelName`
   * so the repository chain can resolve, and a non-empty `modelId` delegates to the inherited
   * `load` (pinned to {@link OperationKeys.READ}, the only way its operation gate lets a plain
   * read through). The record the base wrote on the `model` signal replaces the local record;
   * when no source resolves — no repository registered for the model included — the record
   * keeps the {@link ShellModel} class defaults. Guarded against writes after teardown.
   * @param {ShellModel | string | undefined} source - Model instance or registered name from the `model` input.
   * @param {PrimaryKeyType} id - Primary key of the record to read when a repository is available.
   * @return {Promise<void>} Resolves once the record signal reflects the resolved source.
   */
  private async resolveShell(source: ShellModel | string | undefined, id: PrimaryKeyType): Promise<void> {
    if (typeof source === 'string') {
      this.modelName.set(source);
    } else if (source) {
      if (!this.destroyed) {
        this.shellRecord.set(source);
      }
      return;
    }
    if (id && `${id}`.trim().length) {
      this.activeOperation.set(OperationKeys.READ);
      await this.refresh(id);
      const record = this.model() as ShellModel | undefined;
      if (record && !this.destroyed) {
        this.shellRecord.set(record);
      }
    }
  }
}
