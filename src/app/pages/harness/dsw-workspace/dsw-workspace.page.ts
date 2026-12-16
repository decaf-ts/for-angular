/**
 * @module app/pages/harness/dsw-workspace/dsw-workspace.page
 * @description Composed DSW agent workspace demo page.
 * @summary Composes `DcfDswSidebarComponent`, `DcfDswSessionHeaderComponent`,
 * `DcfDswComposerShellComponent` and `DcfDswSettingsDrawerComponent` into one agent workspace
 * shell with local page state: sidebar collapse/plugins, session header status/menu, composer
 * draft/running/permissions/notice/slots, and the settings drawer open/close/Escape states with
 * renderer-backed settings and an empty state.
 */
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uimodel } from '@decaf-ts/ui-decorators';
import { TranslateService } from '@ngx-translate/core';
import { DcfDswComposerShellComponent } from '../../../../agent/components/dsw-composer-shell/dsw-composer-shell.component';
import { DswComposerSlotDirective } from '../../../../agent/components/dsw-composer-shell/dsw-composer-slot.directive';
import { DcfDswSessionHeaderComponent } from '../../../../agent/components/dsw-session-header/dsw-session-header.component';
import type { DswSessionStatus } from '../../../../agent/components/dsw-session-header/dsw-session-header.component';
import { DcfDswSettingsDrawerComponent } from '../../../../agent/components/dsw-settings-drawer/dsw-settings-drawer.component';
import type { DswSettingsModel } from '../../../../agent/components/dsw-settings-drawer/dsw-settings-drawer.component';
import { DcfDswSidebarComponent } from '../../../../agent/components/dsw-sidebar/dsw-sidebar.component';
import type { DswSidebarPluginStatus } from '../../../../agent/components/dsw-sidebar/dsw-sidebar.component';
import { DcfButtonComponent } from '../../../../lib/components/button/button.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

/** Renderer-backed workspace settings model shown inside the settings drawer. */
@uimodel('ngx-decaf-crud-form')
@model()
class DswWorkspaceSettingsModel extends Model {
  @uielement('ngx-decaf-crud-field', {
    label: 'harnessDemo.dsw.settings.workspace',
    type: 'text',
  })
  workspace!: string;

  @uielement('ngx-decaf-crud-field', {
    label: 'harnessDemo.dsw.settings.autoSave',
    type: 'checkbox',
  })
  autoSave!: boolean;

  constructor(arg: ModelArg<DswWorkspaceSettingsModel> = {}) {
    super(arg);
  }
}

/** Settings model instance rendered by the drawer. */
const SETTINGS_MODEL = new DswWorkspaceSettingsModel({
  workspace: 'acme/release-1.4',
  autoSave: true,
});

/** Sidebar plugin statuses demonstrating active, inactive and error states. */
const PLUGINS: DswSidebarPluginStatus[] = [
  { id: 'graph', label: 'Graph', state: 'active' },
  { id: 'files', label: 'Files', state: 'inactive', detail: 'Indexing workspace files' },
  { id: 'search', label: 'Search', state: 'error', detail: 'Index unavailable' },
];

/** Session titles rendered in the sidebar sessions slot. */
const SESSIONS = ['Release notes session', 'Incident triage'];

/** Status options offered by the session header menu. */
const STATUS_OPTIONS: readonly { value: DswSessionStatus; labelKey: string }[] = [
  { value: 'idle', labelKey: 'harnessDemo.dsw.status.idle' },
  { value: 'running', labelKey: 'harnessDemo.dsw.status.running' },
  { value: 'done', labelKey: 'harnessDemo.dsw.status.done' },
  { value: 'error', labelKey: 'harnessDemo.dsw.status.error' },
];

/** DSW workspace demo page. */
@Component({
  selector: 'app-dsw-workspace-page',
  templateUrl: './dsw-workspace.page.html',
  styleUrl: './dsw-workspace.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfButtonComponent,
    DcfDswSidebarComponent,
    DcfDswSessionHeaderComponent,
    DcfDswComposerShellComponent,
    DswComposerSlotDirective,
    DcfDswSettingsDrawerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DswWorkspacePage {
  private readonly translate = inject(TranslateService);

  /** Plugin statuses rendered by the sidebar. */
  protected readonly plugins = PLUGINS;
  /** Session titles rendered in the sidebar sessions slot. */
  protected readonly sessions = SESSIONS;
  /** Status options rendered by the session header menu. */
  protected readonly statusOptions = STATUS_OPTIONS;

  /** Whether the sidebar is collapsed. */
  protected readonly sidebarCollapsed = signal(false);
  /** Session title rendered by the header. */
  protected readonly sessionTitle = 'Release readiness';
  /** Session subtitle rendered by the header. */
  protected readonly sessionSubtitle = 'Workspace: acme/release-1.4';
  /** Current session status. */
  protected readonly status = signal<DswSessionStatus>('idle');
  /** Whether the session header menu is open. */
  protected readonly statusMenuOpen = signal(false);
  /** Composer draft value. */
  protected readonly draft = signal('Draft a release note for the new sidebar.');
  /** Whether the composer is running. */
  protected readonly composerRunning = signal(false);
  /** Whether the composer permissions tool is active. */
  protected readonly permissionsActive = signal(false);
  /** Composer notice text. */
  protected readonly notice = 'Workspace memory is read-only in this session.';
  /** Whether the settings drawer is open. */
  protected readonly drawerOpen = signal(false);
  /** Models rendered by the settings drawer. */
  protected readonly drawerModels = signal<DswSettingsModel[]>([SETTINGS_MODEL]);
  /** Last sidebar event confirmation. */
  protected readonly eventMessage = signal<string | null>(null);

  /**
   * Sync the collapsed state with the sidebar toggle.
   * @param {boolean} collapsed - Whether the sidebar requested collapse.
   * @returns {void}
   */
  handleSidebarCollapse(collapsed: boolean): void {
    this.sidebarCollapsed.set(collapsed);
  }

  /**
   * Record the selected sidebar plugin.
   * @param {DswSidebarPluginStatus} plugin - Plugin status selected in the sidebar.
   * @returns {void}
   */
  handlePluginOpen(plugin: DswSidebarPluginStatus): void {
    this.eventMessage.set(this.translate.instant('harnessDemo.dsw.pluginOpened', { label: plugin.label }));
  }

  /**
   * Acknowledge the new-session intent.
   * @returns {void}
   */
  handleNewSession(): void {
    this.eventMessage.set(this.translate.instant('harnessDemo.dsw.newSession'));
  }

  /**
   * Toggle the session header status menu.
   * @returns {void}
   */
  handleToggleMenu(): void {
    this.statusMenuOpen.update((open) => !open);
  }

  /**
   * Select the session status from the header menu.
   * @param {DswSessionStatus} status - Chosen session status.
   * @returns {void}
   */
  handleStatusChange(status: DswSessionStatus): void {
    this.status.set(status);
    this.statusMenuOpen.set(false);
  }

  /**
   * Keep the composer draft in sync with typed input.
   * @param {string} value - Current composer text.
   * @returns {void}
   */
  handleDraftChange(value: string): void {
    this.draft.set(value);
  }

  /**
   * Send the current draft and enter the running state.
   * @param {string} value - Submitted draft text.
   * @returns {void}
   */
  handleSend(value: string): void {
    this.draft.set(value);
    this.composerRunning.set(true);
  }

  /**
   * Stop the running composer.
   * @returns {void}
   */
  handleStop(): void {
    this.composerRunning.set(false);
  }

  /**
   * Toggle the composer permissions state.
   * @returns {void}
   */
  handlePermissionsOpen(): void {
    this.permissionsActive.update((active) => !active);
  }

  /**
   * Open the settings drawer with the renderer-backed settings model.
   * @returns {void}
   */
  handleOpenSettings(): void {
    this.drawerModels.set([SETTINGS_MODEL]);
    this.drawerOpen.set(true);
  }

  /**
   * Open the settings drawer with no models to show its empty state.
   * @returns {void}
   */
  handleOpenEmptySettings(): void {
    this.drawerModels.set([]);
    this.drawerOpen.set(true);
  }

  /**
   * Sync the drawer open state with its openChange output.
   * @param {boolean} open - Requested drawer state.
   * @returns {void}
   */
  handleDrawerOpenChange(open: boolean): void {
    this.drawerOpen.set(open);
  }

  /**
   * Close the drawer on dismissal (close button, scrim or Escape).
   * @returns {void}
   */
  handleDrawerDismiss(): void {
    this.drawerOpen.set(false);
  }
}
