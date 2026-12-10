import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  computed,
  effect,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import { CommonModule } from '@angular/common';
import { AngularEngineKeys, DcfButtonComponent, DcfIconComponent, DcfTranslatePipe, Dynamic, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { agentChatTranscriptMarkdown } from "../../services/agentTranscriptMarkdown";
import type {
  AgentChatMessageView,
  AgentChatTranscriptDownload,
} from "../../types";
import { chatConversationTheme } from './theme';
import type { IChatConversationTheme } from './theme';

/** Scrollable transcript container: renders the message list, empty state, scroll-to-bottom affordance, and transcript download (markdown export). */
@Dynamic()
@Component({
  selector: "ngx-decaf-chat-conversation",
  templateUrl: "./chat-conversation.component.html",
  styleUrl: "./chat-conversation.component.scss",
  imports: [CommonModule, DcfButtonComponent, DcfIconComponent, DcfTranslatePipe],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatConversationComponent implements AfterViewChecked, IDecafComponent {
  protected readonly theme: IChatConversationTheme = chatConversationTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  /** Messages rendered in the transcript. */
  readonly messages = input<AgentChatMessageView[]>([]);
  /** Whether a response is currently streaming (suppresses the empty state). */
  readonly running = input<boolean>(false);
  /** Whether the transcript follows new content automatically. */
  readonly autoscroll = input<boolean>(true);
  /** Default filename for the downloaded transcript. */
  readonly downloadFilename = input<string>("conversation.md");
  /** Optional markdown title for the generated transcript. */
  readonly downloadTitle = input<string | null>(null);
  /** Precomputed markdown override; generated from `messages` when omitted. */
  readonly downloadText = input<string | null>(null);
  /** Whether the download action is offered. */
  readonly downloadEnabled = input<boolean>(true);
  /** Optional empty-state message override. */
  readonly emptyMessage = input<string | null>(null);
  /** Whether the empty state is rendered. */
  readonly showEmptyMessage = input<boolean>(true);
  /** Distance in pixels from the bottom before the user is considered scrolled up. */
  readonly scrollThreshold = input<number>(48);
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);

  /** Emits the downloaded transcript payload. */
  readonly download = output<AgentChatTranscriptDownload>();

  /** Scroll container element. */
  readonly transcript = viewChild<ElementRef<HTMLElement>>("transcript");
  /** Whether the user has scrolled away from the bottom. */
  readonly scrolledUp = signal(false);
  /** Whether the transcript should render its empty state. */
  readonly isEmpty = computed(
    () => this.messages().length === 0 && !this.running(),
  );
  readonly elementClass = computed(() => `${chatConversationTheme.root} ${this.className()}`.trim());

  private scrollPending = false;

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const dark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    effect(() => {
      this.messages();
      this.running();
      if (this.autoscroll()) this.scrollPending = true;
    });
  }

  /** Applies a pending autoscroll after Angular renders new content. */
  ngAfterViewChecked(): void {
    if (!this.scrollPending) return;
    this.scrollPending = false;
    this.scrollToBottom();
  }

  /** Tracks whether the container is scrolled away from the bottom. */
  handleScroll(event: Event): void {
    const element = event.target as HTMLElement;
    const distance =
      element.scrollHeight - element.scrollTop - element.clientHeight;
    this.scrolledUp.set(distance > this.scrollThreshold());
  }

  /** Scrolls the transcript to the newest message. */
  scrollToBottom(): void {
    const element = this.transcript()?.nativeElement;
    if (!element) return;
    element.scrollTop = element.scrollHeight;
    this.scrolledUp.set(false);
  }

  /** Emits and saves the transcript as markdown. */
  handleDownloadTranscript(): void {
    const filename = this.downloadFilename();
    const markdown =
      this.downloadText() ??
      agentChatTranscriptMarkdown(this.messages(), {
        title: this.downloadTitle() ?? undefined,
      });
    this.download.emit({ filename, markdown });
    this.saveToFile(filename, markdown);
  }

  private saveToFile(filename: string, markdown: string): void {
    if (typeof document === "undefined") return;
    const urlApi = URL as typeof URL & {
      createObjectURL?: (blob: Blob) => string;
      revokeObjectURL?: (url: string) => void;
    };
    if (typeof urlApi.createObjectURL !== "function") return;
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = urlApi.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    urlApi.revokeObjectURL?.(url);
  }
}
