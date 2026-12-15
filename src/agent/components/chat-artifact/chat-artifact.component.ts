import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfEmptyStateComponent,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatArtifactKind, AgentChatArtifactVisibility } from '../../types';
import { safeMediaUrl } from '../../utils/agentMediaUrl';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatArtifactTheme } from './theme';
import type { IChatArtifactTheme } from './theme';

/** Artifact panel shell with kind and visibility badges, content projection and an optional close action. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-artifact',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfEmptyStateComponent, DcfChatIconComponent, TranslatePipe],
  templateUrl: './chat-artifact.component.html',
  styleUrl: './chat-artifact.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatArtifactComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly title = input<string>('');
  readonly kind = input<AgentChatArtifactKind>('text');
  readonly visibility = input<AgentChatArtifactVisibility>('private');
  readonly streaming = input(false);
  readonly content = input<string | null>(null);
  readonly imageAlt = input<string | null>(null);
  readonly closable = input(true);
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly close = output<void>();
  readonly className = input('');
  readonly uid = input(`dcf-chat-artifact-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  protected readonly theme: IChatArtifactTheme = chatArtifactTheme;
  readonly elementClass = computed(() => `${chatArtifactTheme.root} ${this.className()}`.trim());
  readonly resolvedKind = computed<AgentChatArtifactKind>(() =>
    this.kind() in chatArtifactTheme.kindIcons ? this.kind() : 'text'
  );
  readonly resolvedVisibility = computed<AgentChatArtifactVisibility>(() =>
    this.visibility() in chatArtifactTheme.visibilityIcons ? this.visibility() : 'private'
  );
  readonly kindIcon = computed(() => chatArtifactTheme.kindIcons[this.resolvedKind()]);
  readonly kindState = computed(() => chatArtifactTheme.kindState[this.resolvedKind()]);
  readonly kindLabelKey = computed(() => `component.agent.artifact.kind.${this.resolvedKind()}`);
  readonly visibilityIcon = computed(() => chatArtifactTheme.visibilityIcons[this.resolvedVisibility()]);
  readonly visibilityLabelKey = computed(() => `component.agent.artifact.visibility.${this.resolvedVisibility()}`);
  readonly imageUrl = computed(() => (this.kind() === 'image' ? safeMediaUrl(this.content()) : null));
  readonly hasMedia = computed(() => this.kind() === 'image' && Boolean(this.content()));
  readonly resolvedImageAlt = computed(() => this.imageAlt() || this.title() || 'component.agent.artifact.image_alt');

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  /** Emits the host's close request. */
  handleCloseArtifact(): void {
    this.close.emit();
  }
}
