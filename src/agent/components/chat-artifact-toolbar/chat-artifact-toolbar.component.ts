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
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatArtifactKind, AgentChatArtifactTool } from '../../types';
import { DEFAULT_AGENT_CHAT_ARTIFACT_TOOLS, chatArtifactToolbarTheme } from './theme';
import type { IChatArtifactToolbarTheme } from './theme';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';

/** Artifact kind toolbar that emits the selected kind and supports controlled or internal selection. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-artifact-toolbar',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfChatIconComponent, TranslatePipe],
  templateUrl: './chat-artifact-toolbar.component.html',
  styleUrl: './chat-artifact-toolbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatArtifactToolbarComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly tools = input<AgentChatArtifactTool[]>(DEFAULT_AGENT_CHAT_ARTIFACT_TOOLS);
  readonly selected = input<AgentChatArtifactKind | null>(null);
  readonly disabled = input(false);
  readonly toolSelected = output<AgentChatArtifactKind>();
  readonly className = input('');
  readonly uid = input(`dcf-chat-artifact-toolbar-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  protected readonly theme: IChatArtifactToolbarTheme = chatArtifactToolbarTheme;
  readonly elementClass = computed(() => `${chatArtifactToolbarTheme.root} ${this.className()}`.trim());
  readonly internalSelected = signal<AgentChatArtifactKind | null>(null);
  readonly active = computed(() => this.selected() ?? this.internalSelected());

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  /** Returns the tool glyph, falling back to the artifact kind's default. */
  iconFor(tool: AgentChatArtifactTool): string {
    return tool.icon ?? chatArtifactToolbarTheme.kindIcons[tool.kind];
  }
  /** Returns the supplied label key or the localized default key for the artifact kind. */
  labelKeyFor(tool: AgentChatArtifactTool): string {
    return tool.labelKey ?? `component.agent.artifact_toolbar.${tool.kind}`;
  }
  /** Whether the given tool is the selected kind. */
  isActive(tool: AgentChatArtifactTool): boolean {
    return this.active() === tool.kind;
  }
  /** Emits selection for an enabled tool and updates uncontrolled state. */
  select(tool: AgentChatArtifactTool): void {
    if (this.disabled() || tool.disabled) return;
    this.internalSelected.set(tool.kind);
    this.toolSelected.emit(tool.kind);
  }
  /** Stable track key for artifact kinds. */
  trackTool(_: number, tool: AgentChatArtifactTool): string {
    return tool.kind;
  }
}

export { DEFAULT_AGENT_CHAT_ARTIFACT_TOOLS } from './theme';
