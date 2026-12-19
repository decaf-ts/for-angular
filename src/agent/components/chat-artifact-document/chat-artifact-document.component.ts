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
  DcfEmptyStateComponent,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatArtifactDocument, AgentChatArtifactDocumentStatus } from '../../types';
import { DcfChatArtifactSkeletonComponent } from '../chat-artifact-skeleton/chat-artifact-skeleton.component';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { safeMediaUrl } from '../../utils/agentMediaUrl';
import { chatArtifactDocumentTheme } from './theme';
import type { IChatArtifactDocumentTheme } from './theme';

type DocumentLoader = (id: string) => Promise<AgentChatArtifactDocument>;

/** Artifact document viewer with its own load lifecycle: renders a preview or URL, loads content through an injected loader, and exposes loading, failure, and reload states. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-artifact-document',
  templateUrl: './chat-artifact-document.component.html',
  styleUrl: './chat-artifact-document.component.scss',
  imports: [
    CommonModule,
    DcfButtonComponent,
    DcfEmptyStateComponent,
    DcfChatArtifactSkeletonComponent,
    DcfChatIconComponent,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class DcfChatArtifactDocumentComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  /** Externally supplied document status. */
  readonly status = input<AgentChatArtifactDocumentStatus>('pending');
  /** Id of the document to load when no document object is supplied. */
  readonly documentId = input<string | null>(null);
  /** Preloaded document; when supplied, no loader is invoked. */
  readonly document = input<AgentChatArtifactDocument | null>(null);
  /** Async loader used to fetch the document by id. */
  readonly loader = input<DocumentLoader | null>(null);
  /** External error message override. */
  readonly error = input<string | null>(null);
  /** Name of the tool that produced the document. */
  readonly toolName = input<string | null>(null);

  readonly className = input('');
  readonly uid = input(`dcf-chat-artifact-document-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly theme: IChatArtifactDocumentTheme = chatArtifactDocumentTheme;
  readonly elementClass = computed(() => `${chatArtifactDocumentTheme.root} ${this.className()}`.trim());

  /** Emits the document once it loads successfully. */
  readonly loadedEvent = output<AgentChatArtifactDocument>();
  /** Emits the error message when loading fails. */
  readonly failedEvent = output<string>();
  /** Emits the document id when a reload is requested. */
  readonly reloadRequestedEvent = output<string>();

  /** Document loaded by this component. */
  readonly internalDocument = signal<AgentChatArtifactDocument | null>(null);
  /** Load status tracked by this component. */
  readonly internalStatus = signal<AgentChatArtifactDocumentStatus | null>(null);
  /** Load error tracked by this component. */
  readonly internalError = signal<string | null>(null);

  /** Document to render (external over internal). */
  readonly effectiveDocument = computed(() => this.document() ?? this.internalDocument());

  /** Status to render, derived from the document or lifecycle. */
  readonly effectiveStatus = computed<AgentChatArtifactDocumentStatus>(() => {
    if (this.document()) return 'succeeded';
    if (this.status() !== 'pending') return this.status();
    return this.internalStatus() ?? 'pending';
  });

  /**
   * Safely addressable image source for image documents, or `null` when the
   * document is not an image or its URL/content fails the media-URL allowlist.
   */
  readonly imageUrl = computed(() => {
    const document = this.effectiveDocument();
    if (!document || document.kind !== 'image') return null;
    return safeMediaUrl(document.url ?? document.content);
  });

  /** Error text to render, with a translated fallback. */
  readonly errorMessage = computed(() => this.internalError() ?? this.error());

  private requestedId: string | null = null;

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    effect(() => {
      const document = this.document();
      const documentId = this.documentId();
      const loader = this.loader();
      if (document || !documentId || !loader) return;
      if (this.requestedId === documentId) return;
      if (this.internalDocument()?.id === documentId) return;
      this.requestedId = documentId;
      void this.load(documentId, loader);
    });
  }

  /** Reloads the document and emits the reload request. */
  async reload(): Promise<void> {
    const documentId = this.documentId();
    const loader = this.loader();
    if (!documentId || !loader) return;
    this.requestedId = documentId;
    this.reloadRequestedEvent.emit(documentId);
    await this.load(documentId, loader);
  }

  private async load(documentId: string, loader: DocumentLoader): Promise<void> {
    this.internalStatus.set('loading');
    this.internalError.set(null);
    try {
      const document = await loader(documentId);
      this.internalDocument.set(document);
      this.internalStatus.set('succeeded');
      this.loadedEvent.emit(document);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error ?? '');
      this.internalStatus.set('failed');
      this.internalError.set(message || null);
      this.failedEvent.emit(message);
    }
  }

  /** Truncated preview of a document's content or URL. */
  previewOf(document: AgentChatArtifactDocument): string {
    const content = document.content ?? document.url ?? '';
    return content.length > 240 ? `${content.slice(0, 240)}…` : content;
  }

  /** i18n key for a document's kind label. */
  kindLabelKey(document: AgentChatArtifactDocument): string {
    return `component.agent.artifact.kind.${document.kind}`;
  }
}
