/**
 * @module agent/components/chat-model-selector
 * @description Two-level model and reasoning-effort selector for agent chat.
 */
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
  DcfEmptyStateComponent,
  DcfInputFieldComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatModel, AgentChatModelEffort } from '../../types';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatModelSelectorTheme } from './theme';
import type { IChatModelSelectorTheme } from './theme';

/** Two-level model and effort menu for the chat composer. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-model-selector',
  standalone: true,
  imports: [CommonModule, DcfEmptyStateComponent, DcfInputFieldComponent, DcfTranslatePipe, DcfChatIconComponent],
  templateUrl: './chat-model-selector.component.html',
  styleUrl: './chat-model-selector.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatModelSelectorComponent implements IDecafComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Models offered by the selector. */
  readonly models = input<AgentChatModel[]>([]);
  /** Current model id or model object. */
  readonly model = input<AgentChatModel | string | null>(null);
  /** Current reasoning effort id, or `null` for the provider default. */
  readonly effort = input<string | null>(null);
  /** Disables the trigger and panel. */
  readonly disabled = input(false);
  /** Optional accessible name override for the trigger. */
  readonly ariaLabel = input('');
  /** Caller-provided classes appended to the root theme slot. */
  readonly className = input('');
  /** Per-instance identifier for the shared component contract. */
  readonly uid = input(`dcf-chat-model-selector-${generateRandomValue()}`);
  /** Current locale model for the shared component contract. */
  readonly locale = model('');
  /** Refreshing model for the shared component contract. */
  readonly refreshing = model(false);
  /** Whether this component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the selected model. */
  readonly modelChange = output<AgentChatModel>();
  /** Emits the selected effort id, or `undefined` for provider default. */
  readonly effortChange = output<string | undefined>();
  /** Emits every open/closed transition. */
  readonly openChangeEvent = output<boolean>();

  readonly theme: IChatModelSelectorTheme = chatModelSelectorTheme;
  readonly elementClass = computed(() => `${chatModelSelectorTheme.root} ${this.className()}`.trim());
  readonly isOpen = signal(false);
  readonly pane = signal<'root' | 'model' | 'effort'>('root');
  readonly search = signal('');
  readonly selected = computed<AgentChatModel | null>(() => {
    const current = this.model();
    if (!current) return null;
    if (typeof current !== 'string') return current;
    return this.models().find((item) => item.id === current) ?? null;
  });
  readonly currentEffort = computed(() => {
    const model = this.selected();
    const effortId = this.effort() ?? model?.reasoning?.defaultEffort;
    return model?.reasoning?.efforts.find((item) => item.id === effortId) ?? null;
  });
  readonly providerGroups = computed(() => {
    const groups = new Map<string, AgentChatModel[]>();
    const withoutProvider: AgentChatModel[] = [];
    for (const item of this.models()) {
      if (!item.provider) {
        withoutProvider.push(item);
        continue;
      }
      const group = groups.get(item.provider) ?? [];
      group.push(item);
      groups.set(item.provider, group);
    }
    const query = this.search().trim().toLocaleLowerCase();
    const matches = (item: AgentChatModel) =>
      !query ||
      [item.name, item.id, item.description ?? '', item.provider ?? ''].join(' ').toLocaleLowerCase().includes(query);
    const result = [...groups]
      .map(([name, items]) => ({ name, models: items.filter(matches) }))
      .filter((group) => group.models.length);
    const other = withoutProvider.filter(matches);
    if (other.length) result.push({ name: 'component.agent.model_selector.other', models: other });
    return result;
  });
  readonly hasModelMatches = computed(() => this.providerGroups().some((group) => group.models.length));
  readonly efforts = computed<AgentChatModelEffort[]>(() => this.selected()?.reasoning?.efforts ?? []);

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  /** Toggles the root menu unless disabled. */
  toggle(): void {
    if (!this.disabled()) {
      if (this.isOpen()) this.closePanel();
      else this.openPanel();
    }
  }

  /** Opens the root menu and focuses its first row. */
  openPanel(): void {
    if (this.disabled() || this.isOpen()) return;
    this.pane.set('root');
    this.search.set('');
    this.isOpen.set(true);
    this.openChangeEvent.emit(true);
    setTimeout(() => this.focusFirstRow(), 0);
  }

  /** Closes the menu and returns focus to the trigger when requested. */
  closePanel(returnFocus = false): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.pane.set('root');
    this.search.set('');
    this.openChangeEvent.emit(false);
    if (returnFocus) queueMicrotask(() => this.triggerElement()?.focus());
  }

  /** Opens the requested nested pane and moves focus into it. */
  showPane(pane: 'model' | 'effort'): void {
    this.pane.set(pane);
    if (pane === 'model') {
      this.search.set('');
      setTimeout(() => this.searchInput()?.focus(), 0);
    } else {
      setTimeout(() => this.focusFirstRow(), 0);
    }
  }

  /** Returns from a nested pane to the root and restores its first-row focus. */
  goToRoot(): void {
    this.pane.set('root');
    setTimeout(() => this.focusFirstRow(), 0);
  }

  /** Emits the chosen model and closes the menu. */
  selectModel(item: AgentChatModel): void {
    if (this.disabled()) return;
    this.modelChange.emit(item);
    this.closePanel(true);
  }

  /** Emits the selected effort and closes the menu. */
  selectEffort(effortId: string | undefined): void {
    if (this.disabled()) return;
    this.effortChange.emit(effortId);
    this.closePanel(true);
  }

  /** Updates the search text from the library input event. */
  onSearchInput(value: string | null | undefined): void {
    this.search.set(value ?? '');
  }

  /** Handles nested-menu Escape, arrow navigation, and Tab dismissal. */
  onPanelKeydown(event: KeyboardEvent): void {
    const inSearch = (event.target as HTMLElement | null)?.matches('input[type="search"]') ?? false;
    if (inSearch && [' ', 'Home', 'End'].includes(event.key)) {
      event.stopPropagation();
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (this.pane() !== 'root') {
        this.pane.set('root');
        setTimeout(() => this.focusFirstRow(), 0);
      } else {
        this.closePanel(true);
      }
      return;
    }
    if (event.key === 'Tab') {
      this.closePanel();
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.moveFocus(event.key === 'ArrowDown' ? 1 : -1, event.target as HTMLElement);
    }
  }

  /** Closes the panel when a pointer click lands outside the selector. */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;
    const target = event.target as Node | null;
    if (target && this.elementRef.nativeElement.contains(target)) return;
    this.closePanel();
  }

  /** Returns the localized current effort value or provider default key. */
  effortLabel(): string {
    return this.currentEffort()?.name ?? 'component.agent.model_selector.provider_default';
  }

  private moveFocus(delta: number, current: HTMLElement): void {
    const panel = this.elementRef.nativeElement.querySelector<HTMLElement>('[role="menu"]');
    if (!panel) return;
    const items = Array.from(panel.querySelectorAll<HTMLElement>('input[type="search"], button[role="menuitem"]'));
    if (!items.length) return;
    const index = items.indexOf(current);
    const next = index < 0 ? 0 : (index + delta + items.length) % items.length;
    items[next]?.focus();
  }

  private focusFirstRow(): void {
    this.elementRef.nativeElement.querySelector<HTMLButtonElement>('[role="menu"] button[role="menuitem"]')?.focus();
  }

  private searchInput(): HTMLInputElement | null {
    return this.elementRef.nativeElement.querySelector<HTMLInputElement>('input[type="search"]');
  }

  private triggerElement(): HTMLButtonElement | null {
    return this.elementRef.nativeElement.querySelector<HTMLButtonElement>('[data-action="trigger"]');
  }
}
