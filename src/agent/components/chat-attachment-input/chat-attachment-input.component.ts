import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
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
  DcfFileInputComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatAttachmentRejection } from '../../types';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatAttachmentInputTheme } from './theme';
import type { IChatAttachmentInputTheme } from './theme';

const DEFAULT_ACCEPT = ['image/*', 'text/*'];

/** Validated file intake for the chat composer, including paste and drag/drop. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-attachment-input',
  standalone: true,
  templateUrl: './chat-attachment-input.component.html',
  styleUrl: './chat-attachment-input.component.scss',
  imports: [CommonModule, DcfButtonComponent, DcfFileInputComponent, DcfTranslatePipe, DcfChatIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatAttachmentInputComponent implements IDecafComponent {
  protected readonly theme: IChatAttachmentInputTheme = chatAttachmentInputTheme;
  readonly uid = input<string>(generateRandomValue());
  readonly locale = model<string>('en');
  readonly refreshing = model(false);
  readonly enableDarkMode = input<boolean>(true);
  readonly className = input<string>('');
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly accept = input<string[]>([...DEFAULT_ACCEPT]);
  readonly multiple = input<boolean>(true);
  readonly disabled = input<boolean>(false);
  readonly globalPaste = input<boolean>(false);
  readonly maxSize = input<number | null>(null);
  readonly filesSelected = output<File[]>();
  readonly rejected = output<AgentChatAttachmentRejection[]>();
  // eslint-disable-next-line @angular-eslint/no-output-native -- Kept for API compatibility.
  readonly error = output<string>();
  readonly dragging = signal(false);
  readonly rejectedCount = signal(0);
  readonly elementClass = computed(() => `${chatAttachmentInputTheme.root} ${this.className()}`.trim());
  readonly acceptAttr = computed(() => this.accept().join(','));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly media = inject(NgxMediaService);
  private dragDepth = 0;
  private readonly errorKey = 'component.agent.attachment_input.invalid_type';
  private readonly seenFileEvents = new WeakSet<Event>();

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.media.isDarkModeSignal();
      untracked(() => this.media.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  openPicker(event: Event): void {
    event.preventDefault();
    if (this.disabled()) return;
    this.host.nativeElement.querySelector<HTMLInputElement>('input[type="file"]')?.click();
  }

  onFileInputChange(event: Event): void {
    if (this.seenFileEvents.has(event)) return;
    this.seenFileEvents.add(event);
    const input = event.target as HTMLInputElement;
    this.processFiles(input.files);
    input.value = '';
  }

  @HostListener('window:dragenter', ['$event'])
  onWindowDragEnter(event: DragEvent): void {
    if (this.disabled() || !hasFiles(event)) return;
    this.dragDepth += 1;
    this.dragging.set(true);
  }

  @HostListener('window:dragover', ['$event'])
  onWindowDragOver(event: DragEvent): void {
    if (this.disabled() || !hasFiles(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    this.dragging.set(true);
  }

  @HostListener('window:dragleave', ['$event'])
  onWindowDragLeave(_event?: DragEvent): void {
    if (this.disabled()) return;
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (!this.dragDepth) this.dragging.set(false);
  }

  @HostListener('window:drop', ['$event'])
  onWindowDrop(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    this.dragDepth = 0;
    this.dragging.set(false);
    if (hasFiles(event)) this.processFiles(event.dataTransfer?.files ?? null);
  }

  @HostListener('document:paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    if (this.disabled()) return;
    const target = event.target as Node | null;
    if ((!target || !this.host.nativeElement.contains(target)) && !this.globalPaste()) return;
    const files = event.clipboardData?.files ?? null;
    if (!files?.length) return;
    event.preventDefault();
    this.processFiles(files);
  }

  processFiles(files: FileList | File[] | null): void {
    if (this.disabled() || !files) return;
    const selected = Array.from(files).slice(0, this.multiple() ? undefined : 1);
    const accepted: File[] = [];
    const rejected: AgentChatAttachmentRejection[] = [];
    for (const file of selected) {
      const reason = this.rejectReason(file);
      if (reason)
        rejected.push({ name: file.name, mime: file.type || 'application/octet-stream', size: file.size, reason });
      else accepted.push(file);
    }
    this.rejectedCount.set(rejected.length);
    if (accepted.length) this.filesSelected.emit(accepted);
    if (rejected.length) {
      this.rejected.emit(rejected);
      this.error.emit(this.errorKey);
    }
  }

  rejectReason(file: File): AgentChatAttachmentRejection['reason'] | null {
    if (this.maxSize() !== null && file.size > this.maxSize()!) return 'size';
    const mime = file.type || 'application/octet-stream';
    return this.accept().some((pattern) => matchesAccept(pattern, mime, file.name)) ? null : 'mime';
  }
}

function matchesAccept(pattern: string, mime: string, name: string): boolean {
  const normalized = pattern.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === '*/*' || normalized === '*') return true;
  if (normalized.startsWith('.')) return name.toLowerCase().endsWith(normalized);
  const actual = mime.toLowerCase();
  return normalized.endsWith('/*') ? actual.startsWith(normalized.slice(0, -1)) : actual === normalized;
}

function hasFiles(event: DragEvent): boolean {
  if (!event?.dataTransfer) return false;
  const types = Array.from(event.dataTransfer.types ?? []);
  return types.includes('Files') || (event.dataTransfer.files?.length ?? 0) > 0;
}
