/**
 * @module agent/components/chat-attachment-preview
 * @description Preview strip for staged chat attachments.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatStagedAttachment } from '../../types';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { safeMediaUrl } from '../../utils/agentMediaUrl';
import { chatAttachmentPreviewTheme } from './theme';
import type { IChatAttachmentPreviewTheme } from './theme';

const DEFAULT_TEXT_PREVIEW = 100;

/** Staged-attachment strip rendered above the composer. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-attachment-preview',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfTranslatePipe, DcfChatIconComponent],
  templateUrl: './chat-attachment-preview.component.html',
  styleUrl: './chat-attachment-preview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatAttachmentPreviewComponent implements IDecafComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly destroyRef = inject(DestroyRef);

  /** Attachments staged for the next send. */
  readonly attachments = input<AgentChatStagedAttachment[]>([]);
  /** Maximum characters rendered in a text-file preview card. */
  readonly maxTextPreview = input(DEFAULT_TEXT_PREVIEW);
  /** Optional accessible name override for the preview strip. */
  readonly ariaLabel = input('');
  /** Caller-provided classes appended to the root theme slot. */
  readonly className = input('');
  /** Per-instance identifier for the shared component contract. */
  readonly uid = input(`dcf-chat-attachment-preview-${generateRandomValue()}`);
  /** Current locale model for the shared component contract. */
  readonly locale = model('');
  /** Refreshing model for the shared component contract. */
  readonly refreshing = model(false);
  /** Whether this component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the id of the attachment the user removed. */
  readonly remove = output<string>();

  protected readonly theme: IChatAttachmentPreviewTheme = chatAttachmentPreviewTheme;
  readonly elementClass = computed(() => `${chatAttachmentPreviewTheme.root} ${this.className()}`.trim());
  /** Object URLs keyed by attachment id; removed and destroyed entries are revoked. */
  readonly imageUrls = signal<Record<string, string>>({});
  /** Decoded text excerpts keyed by attachment id. */
  readonly textPreviews = signal<Record<string, string>>({});

  private readonly objectUrls = new Map<string, string>();
  private readonly pendingReads = new Set<string>();

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    effect(() => {
      const attachments = this.attachments();
      const alive = new Set(attachments.map((attachment) => attachment.id));
      this.revokeStale(alive);
      const next: Record<string, string> = {};
      for (const attachment of attachments) {
        if (isImageMime(attachment.mime)) {
          const url = this.previewUrl(attachment);
          if (url) next[attachment.id] = url;
        }
        if (isTextMime(attachment.mime)) this.readTextPreview(attachment);
      }
      this.imageUrls.set(next);
    });
    this.destroyRef.onDestroy(() => this.revokeStale(new Set()));
  }

  /** Whether the attachment is rendered as an image thumbnail. */
  isImage(attachment: AgentChatStagedAttachment): boolean {
    return isImageMime(attachment.mime);
  }

  /** Whether the attachment is rendered as a text preview card. */
  isText(attachment: AgentChatStagedAttachment): boolean {
    return isTextMime(attachment.mime);
  }

  /** Safely addressable image URL, or null when no URL passes the allowlist. */
  imageUrl(attachment: AgentChatStagedAttachment): string | null {
    return safeMediaUrl(attachment.url ?? this.imageUrls()[attachment.id]);
  }

  /** Truncated text excerpt shown in a text preview card. */
  textPreview(attachment: AgentChatStagedAttachment): string {
    const text = attachment.textPreview ?? this.textPreviews()[attachment.id] ?? '';
    return truncate(text, this.maxTextPreview());
  }

  /** Human-readable file size (B/KB/MB). */
  formatSize(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /** Emits the remove event for the given attachment id. */
  removeAttachment(id: string): void {
    this.remove.emit(id);
  }

  private previewUrl(attachment: AgentChatStagedAttachment): string | null {
    if (attachment.url) return attachment.url;
    const cached = this.objectUrls.get(attachment.id);
    if (cached) return cached;
    const file = attachment.file;
    if (!file) return null;
    const urlApi = URL as typeof URL & { createObjectURL?: (blob: Blob) => string };
    if (typeof urlApi.createObjectURL !== 'function') return null;
    const url = urlApi.createObjectURL(file);
    this.objectUrls.set(attachment.id, url);
    return url;
  }

  private revokeStale(alive: Set<string>): void {
    const urlApi = URL as typeof URL & { revokeObjectURL?: (url: string) => void };
    for (const [id, url] of Array.from(this.objectUrls.entries())) {
      if (alive.has(id)) continue;
      urlApi.revokeObjectURL?.(url);
      this.objectUrls.delete(id);
    }
  }

  private readTextPreview(attachment: AgentChatStagedAttachment): void {
    if (attachment.textPreview || this.pendingReads.has(attachment.id)) return;
    const file = attachment.file;
    if (!file || typeof file.text !== 'function') return;
    this.pendingReads.add(attachment.id);
    void file
      .text()
      .then((text) => {
        this.pendingReads.delete(attachment.id);
        this.textPreviews.update((current) => ({ ...current, [attachment.id]: text }));
      })
      .catch(() => this.pendingReads.delete(attachment.id));
  }
}

function isImageMime(mime: string): boolean {
  return /^image\//i.test(mime);
}

function isTextMime(mime: string): boolean {
  const normalized = (mime || '').toLowerCase();
  return (
    normalized.startsWith('text/') ||
    normalized === 'application/json' ||
    normalized === 'application/xml' ||
    normalized === 'application/javascript'
  );
}

function truncate(text: string, max: number): string {
  if (max <= 0) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max)}…`;
}
