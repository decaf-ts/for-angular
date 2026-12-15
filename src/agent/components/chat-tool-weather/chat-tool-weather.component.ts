import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfIconComponent,
  DcfSpinnerComponent,
  Dynamic,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatWeatherState } from '../../types';
import { chatToolWeatherTheme } from './theme';

/** Tool-result renderer for the demo weather tool: location, condition, temperature range, and loading/error states. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-weather',
  standalone: true,
  imports: [CommonModule, DcfIconComponent, DcfSpinnerComponent, TranslatePipe],
  templateUrl: './chat-tool-weather.component.html',
  styleUrl: './chat-tool-weather.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatToolWeatherComponent implements IDecafComponent {
  readonly theme = chatToolWeatherTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly location = input('');
  readonly condition = input<string | null>(null);
  readonly high = input(0);
  readonly low = input(0);
  readonly unit = input('°C');
  readonly night = input(false);
  readonly state = input<AgentChatWeatherState>('success');
  readonly error = input<string | null>(null);
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly resolvedState = computed<AgentChatWeatherState>(() =>
    this.theme.state[this.state()] ? this.state() : 'success'
  );
  readonly isLoading = computed(() => this.resolvedState() === 'loading');
  readonly isError = computed(() => this.resolvedState() === 'error');
  readonly conditionKey = computed(
    () => `component.agent.chat_tool_weather.condition.${this.night() ? 'night' : 'day'}`
  );
  readonly resolvedCondition = computed(() => this.condition() || this.conditionKey());
  readonly elementClass = computed(() =>
    `${this.theme.root} ${this.theme.state[this.resolvedState()]} ${this.className()}`.trim()
  );

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
