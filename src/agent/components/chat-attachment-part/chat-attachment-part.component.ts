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
import {
  AngularEngineKeys,
  DcfEmptyStateComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatAttachment } from '../../types';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { safeMediaUrl } from '../../utils/agentMediaUrl';
import { chatAttachmentPartTheme } from './theme';
import type { IChatAttachmentPartTheme } from './theme';
import type { AttachmentPartKind } from './theme';

/**
 * Renders one sent attachment as an image, decoded text, or a file chip.
 * @summary Keeps media URLs allowlisted and exposes each attachment format as a named figure.
 * @category Agent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-attachment-part',
  standalone: true,
  imports: [CommonModule, DcfEmptyStateComponent, DcfTranslatePipe, DcfChatIconComponent],
  templateUrl: './chat-attachment-part.component.html',
  styleUrl: './chat-attachment-part.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatAttachmentPartComponent implements IDecafComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Attachment to render; `null` renders no element. */
  readonly attachment = input<AgentChatAttachment | null>(null);
  /** Decoded text override; falls back to `attachment.textPreview`. */
  readonly text = input<string | null>(null);
  /** Maximum characters of text rendered; `0` renders everything. */
  readonly maxTextLength = input<number>(0);
  /** Accessible figure name; empty uses the translated default. */
  readonly ariaLabel = input('');
  /** Caller-provided CSS classes joined with the root theme slot. */
  readonly className = input('');
  /** Per-instance identifier used by the shared component contract. */
  readonly uid = input(`dcf-chat-attachment-part-${generateRandomValue()}`);
  /** Current locale model used by the shared component contract. */
  readonly locale = model('');
  /** Refreshing model used by the shared component contract. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  protected readonly theme: IChatAttachmentPartTheme = chatAttachmentPartTheme;
  readonly elementClass = computed(() => `${chatAttachmentPartTheme.root} ${this.className()}`);
  readonly isImage = computed(() => /^image\//i.test(this.attachment()?.mime ?? ''));
  readonly isText = computed(() => isTextMime(this.attachment()?.mime ?? ''));
  readonly kind = computed<AttachmentPartKind>(() =>
    this.isImage() ? 'image' : this.isText() ? 'text' : 'file'
  );
  readonly kindClass = computed(() => chatAttachmentPartTheme.kind[this.kind()] ?? chatAttachmentPartTheme.kind.file);
  readonly imageUrl = computed(() => safeMediaUrl(this.attachment()?.url));
  readonly textContent = computed(() => {
    const content = this.text() ?? this.attachment()?.textPreview ?? '';
    const max = this.maxTextLength();
    return max > 0 && content.length > max ? `${content.slice(0, max)}…` : content;
  });
  readonly hasText = computed(() => this.textContent().trim().length > 0);
  readonly resolvedAriaLabel = computed(() => this.ariaLabel() || 'component.agent.attachment_part.label');

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() =>
        this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark)
      );
    });
  }
}

function isTextMime(mime: string): boolean {
  const normalized = mime.toLowerCase();
  return (
    normalized.startsWith('text/') ||
    normalized === 'application/json' ||
    normalized === 'application/xml' ||
    normalized === 'application/javascript'
  );
}
