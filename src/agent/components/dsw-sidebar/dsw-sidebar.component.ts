import {
  Component,
  computed,
  input,
  output,
  ChangeDetectionStrategy,
  ElementRef,
  effect,
  inject,
  model,
  untracked,
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { dswSidebarTheme } from './theme';
import type { IDswSidebarTheme } from './theme';
import { AgentTranslateFallbackPipe } from '../../i18n/agent-translate-fallback.pipe';

export type DswSidebarPluginState = 'active' | 'inactive' | 'error';

export interface DswSidebarPluginStatus {
  id: string;
  label: string;
  state: DswSidebarPluginState;
  detail?: string;
}

let sidebarSequence = 0;

@Dynamic()
@Component({
  selector: 'ngx-decaf-dsw-sidebar',
  templateUrl: './dsw-sidebar.component.html',
  styleUrl: './dsw-sidebar.component.scss',
  imports: [AgentTranslateFallbackPipe],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfDswSidebarComponent implements IDecafComponent {
  readonly theme: IDswSidebarTheme = dswSidebarTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-dsw-sidebar-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service dark palette. */
  readonly enableDarkMode = input(true);
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${dswSidebarTheme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  readonly collapsed = input<boolean>(false);
  readonly collapsible = input<boolean>(true);

  readonly title = input<string>('');
  readonly titleKey = input<string>('');
  readonly titleFallback = input<string>('Harness');

  readonly newSessionLabelKey = input<string>('agent.dsw.sidebar.newSession');
  readonly newSessionLabelFallback = input<string>('New session');
  readonly newSessionDisabled = input<boolean>(false);

  readonly plugins = input<DswSidebarPluginStatus[]>([]);
  readonly showPluginStatus = input<boolean>(true);

  readonly ariaLabelKey = input<string>('');
  readonly ariaLabelFallback = input<string>('Sidebar');
  readonly sessionsLabelKey = input<string>('agent.dsw.sidebar.sessions');
  readonly sessionsLabelFallback = input<string>('Sessions');
  readonly pluginsLabelKey = input<string>('agent.dsw.sidebar.plugins');
  readonly pluginsLabelFallback = input<string>('Plugin status');

  readonly collapseLabelKey = input<string>('agent.dsw.sidebar.collapse');
  readonly collapseLabelFallback = input<string>('Collapse sidebar');
  readonly expandLabelKey = input<string>('agent.dsw.sidebar.expand');
  readonly expandLabelFallback = input<string>('Expand sidebar');

  readonly newSessionEvent = output<void>();
  readonly pluginOpenEvent = output<DswSidebarPluginStatus>();
  readonly collapseChangeEvent = output<boolean>();

  readonly sidebarId = `dsw-sidebar-${++sidebarSequence}`;
  readonly sessionsId = `${this.sidebarId}-sessions`;

  readonly toggleLabelKey = computed(() => (this.collapsed() ? this.expandLabelKey() : this.collapseLabelKey()));
  readonly toggleLabelFallback = computed(() =>
    this.collapsed() ? this.expandLabelFallback() : this.collapseLabelFallback()
  );

  toggleCollapsed(): void {
    if (!this.collapsible()) return;
    this.collapseChangeEvent.emit(!this.collapsed());
  }

  pluginStateKey(state: DswSidebarPluginState): string {
    return `agent.dsw.sidebar.plugin.${state}`;
  }

  pluginStateFallback(state: DswSidebarPluginState): string {
    switch (state) {
      case 'active':
        return 'Active';
      case 'error':
        return 'Error';
      default:
        return 'Inactive';
    }
  }
}
