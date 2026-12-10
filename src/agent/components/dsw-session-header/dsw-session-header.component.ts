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
import { dswSessionHeaderTheme } from './theme';
import type { IDswSessionHeaderTheme } from './theme';
import { AgentTranslateFallbackPipe } from '../../i18n/agent-translate-fallback.pipe';

export type DswSessionStatus = 'idle' | 'running' | 'done' | 'error';

@Dynamic()
@Component({
  selector: 'ngx-decaf-dsw-session-header',
  templateUrl: './dsw-session-header.component.html',
  styleUrl: './dsw-session-header.component.scss',
  imports: [AgentTranslateFallbackPipe],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfDswSessionHeaderComponent implements IDecafComponent {
  protected readonly theme: IDswSessionHeaderTheme = dswSessionHeaderTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-dsw-session-header-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service dark palette. */
  readonly enableDarkMode = input(true);
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${dswSessionHeaderTheme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  readonly title = input<string>('');
  readonly titleKey = input<string>('');
  readonly titleFallback = input<string>('Session');
  readonly subtitle = input<string>('');
  readonly status = input<DswSessionStatus>('idle');
  readonly showStatus = input<boolean>(true);
  readonly showMenu = input<boolean>(false);
  readonly menuLabelKey = input<string>('agent.dsw.session.menu');
  readonly menuLabelFallback = input<string>('Session actions');

  readonly menu = output<void>();

  readonly statusLabelKey = computed(() => `agent.dsw.session.status.${this.status()}`);
  readonly statusLabelFallback = computed(() => {
    switch (this.status()) {
      case 'running':
        return 'Running';
      case 'done':
        return 'Done';
      case 'error':
        return 'Error';
      default:
        return 'Idle';
    }
  });
}
