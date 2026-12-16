/**
 * @module harness-ui/command-palette/harness-command-palette.component
 * @description Accessible command palette with fuzzy filtering and keyboard navigation.
 * @summary Renders a searchable list of {@link HarnessCommand} entries inside a modal dialog
 * through an external template and the {@link harnessCommandPaletteTheme} slots. The per-instance
 * list and option ids derive from the {@link IDecafComponent} `uid`; the host palette follows
 * {@link NgxMediaService}.
 */
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { HarnessCommand } from '../types';
import type { IHarnessCommandPaletteTheme } from './theme';
import { harnessCommandPaletteTheme } from './theme';

/**
 * @description Accessible command palette with fuzzy filtering and keyboard
 * navigation.
 * @summary Renders a searchable list of {@link HarnessCommand} entries inside a
 * modal dialog. Supports arrow-key, Home/End, Enter, and Escape navigation plus
 * a document-level Cmd/Ctrl+K toggle. The `open` model is two-way bindable;
 * selecting a command emits `commandSelected` and closes the palette. Every
 * visual class comes from {@link harnessCommandPaletteTheme}; the list and option
 * ids derive from the `uid` input, and the host palette follows
 * {@link NgxMediaService}.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-command-palette
 *   [(open)]="paletteOpen"
 *   [commands]="commands"
 *   (commandSelected)="run($event)"
 * />
 * ```
 *
 * @class HarnessCommandPaletteComponent
 * @category HarnessUI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-command-palette',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  templateUrl: './harness-command-palette.component.html',
  styleUrl: './harness-command-palette.component.scss',
})
export class HarnessCommandPaletteComponent implements IDecafComponent {
  /** Theme slots of the command palette. */
  protected readonly theme: IHarnessCommandPaletteTheme = harnessCommandPaletteTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly browser = isPlatformBrowser(this.platformId);
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  /** Commands offered by the palette. */
  readonly commands = input<readonly HarnessCommand[]>([]);
  /** Accessible name applied to the palette dialog. */
  readonly label = input('Command palette');
  /** Placeholder and accessible label of the search input. */
  readonly placeholder = input('Search commands');
  /** Text shown when no command matches the query. */
  readonly emptyLabel = input('No matching commands');

  /** Two-way bindable open state of the palette. */
  readonly open = model(false);
  /** Emits the command the user selected. */
  readonly commandSelected = output<HarnessCommand>();
  /** Emits when the palette is dismissed by the user or an overlay click. */
  readonly dismissed = output<void>();

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id; derives the list and option ids. */
  readonly uid = input(`dcf-harness-command-palette-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Current search query. */
  readonly query = signal('');
  /** Index of the keyboard-active option within the filtered list. */
  readonly activeIndex = signal(0);

  /** Id of the listbox controlling the search input, derived from {@link uid}. */
  readonly listId = computed(() => `${this.uid()}-list`);

  /** Commands matching the current query, in source order. */
  readonly filtered = computed<readonly HarnessCommand[]>(() => {
    const term = this.query().trim().toLowerCase();
    const commands = this.commands();
    if (!term) {
      return commands;
    }
    return commands.filter((command) => this.matches(command, term));
  });

  /** Id of the currently active option, or `null` when none is active. */
  readonly activeDescendant = computed<string | null>(() => {
    const count = this.filtered().length;
    const index = this.activeIndex();
    return count > 0 && index >= 0 && index < count ? this.optionId(index) : null;
  });

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      if (!this.browser) {
        return;
      }
      if (this.open()) {
        this.activeIndex.set(0);
        const input = this.searchInput()?.nativeElement;
        input?.focus();
        input?.select();
      } else {
        this.query.set('');
      }
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Builds the DOM id of the option at an index from {@link uid}.
   * @param {number} index Option index.
   * @returns {string} The option element id.
   */
  optionId(index: number): string {
    return `${this.uid()}-option-${index}`;
  }

  /**
   * @description Sets the keyboard-active option.
   * @param {number} index Option index to activate.
   * @returns {void}
   */
  setActive(index: number): void {
    this.activeIndex.set(index);
  }

  /**
   * @description Updates the query from the search input and resets the active
   * option to the first match.
   * @param {Event} event Input event from the search field.
   * @returns {void}
   */
  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  /**
   * @description Handles keyboard navigation within the search input.
   * @param {KeyboardEvent} event Keydown event from the search field.
   * @returns {void}
   */
  onInputKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        event.stopPropagation();
        this.move(1);
        return;
      case 'ArrowUp':
        event.preventDefault();
        event.stopPropagation();
        this.move(-1);
        return;
      case 'Home':
        event.preventDefault();
        event.stopPropagation();
        this.activeIndex.set(0);
        return;
      case 'End':
        event.preventDefault();
        event.stopPropagation();
        this.activeIndex.set(Math.max(0, this.filtered().length - 1));
        return;
      case 'Enter': {
        event.preventDefault();
        event.stopPropagation();
        const command = this.filtered()[this.activeIndex()];
        if (command) {
          this.select(command);
        }
        return;
      }
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.close();
        return;
      default:
        return;
    }
  }

  /**
   * @description Moves the active option by an offset, wrapping at the ends.
   * @param {number} delta Number of options to move (negative moves up).
   * @returns {void}
   */
  move(delta: number): void {
    const count = this.filtered().length;
    if (count === 0) {
      return;
    }
    this.activeIndex.set((this.activeIndex() + delta + count) % count);
  }

  /**
   * @description Selects a command, emitting it and closing the palette.
   * @param {HarnessCommand} command Command to select; disabled commands are ignored.
   * @returns {void}
   */
  select(command: HarnessCommand): void {
    if (command.disabled) {
      return;
    }
    this.commandSelected.emit(command);
    this.close();
  }

  /**
   * @description Closes the palette and emits `dismissed` when it was open.
   * @returns {void}
   */
  close(): void {
    if (!this.open()) {
      return;
    }
    this.open.set(false);
    this.dismissed.emit();
  }

  /**
   * @description Toggles the palette open or closed.
   * @returns {void}
   */
  toggle(): void {
    this.open.set(!this.open());
  }

  /**
   * @description Document-level shortcut handler: Cmd/Ctrl+K toggles the palette
   * and Escape closes it while open.
   * @param {KeyboardEvent} event Keydown event from the document.
   * @returns {void}
   */
  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.browser) {
      return;
    }
    const key = event.key?.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === 'k') {
      event.preventDefault();
      this.toggle();
      return;
    }
    if (key === 'escape' && this.open()) {
      event.preventDefault();
      this.close();
    }
  }

  private matches(command: HarnessCommand, term: string): boolean {
    if (command.label.toLowerCase().includes(term)) {
      return true;
    }
    if (command.id.toLowerCase().includes(term)) {
      return true;
    }
    if (command.category && command.category.toLowerCase().includes(term)) {
      return true;
    }
    return command.keywords?.some((keyword) => keyword.toLowerCase().includes(term)) ?? false;
  }
}
