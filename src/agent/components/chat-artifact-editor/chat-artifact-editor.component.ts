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
  DcfEmptyStateComponent,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';
import type { AgentChatArtifactKind } from '../../types';
import { safeMediaUrl } from '../../utils/agentMediaUrl';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatArtifactEditorTheme } from './theme';
import type { IChatArtifactEditorTheme } from './theme';

const KIND_ICONS: Record<AgentChatArtifactKind, string> = {
  text: 'file',
  code: 'pencil',
  image: 'image',
  sheet: 'box',
};

/** Edits text, code and sheet artifacts, and previews safe image sources. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-artifact-editor',
  standalone: true,
  imports: [CommonModule, DcfChatIconComponent, DcfCodeEditorComponent, DcfEmptyStateComponent, TranslatePipe],
  templateUrl: './chat-artifact-editor.component.html',
  styleUrl: './chat-artifact-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatArtifactEditorComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly kind = input<AgentChatArtifactKind>('text');
  readonly content = input('');
  readonly language = input<string | null>(null);
  readonly editable = input(true);
  readonly src = input<string | null>(null);
  readonly imageAlt = input<string | null>(null);
  readonly placeholder = input<string | null>(null);
  readonly ariaLabel = input<string | null>(null);
  readonly contentChange = output<string>();

  readonly className = input('');
  readonly uid = input(`dcf-chat-artifact-editor-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  protected readonly theme: IChatArtifactEditorTheme = chatArtifactEditorTheme;
  readonly elementClass = computed(() => `${chatArtifactEditorTheme.root} ${this.className()}`.trim());
  readonly editorMode = computed<'code' | 'formula'>(() => (this.kind() === 'code' ? 'code' : 'formula'));
  readonly kindIcon = computed(() => KIND_ICONS[this.kind()]);
  readonly imageSrc = computed(() => {
    if (this.kind() !== 'image') return null;
    return safeMediaUrl(this.src() || this.content());
  });

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  onContentChange(value: string): void {
    this.contentChange.emit(value);
  }
}
