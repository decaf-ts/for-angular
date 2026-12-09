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
  viewChild,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import type { HarnessCommand } from "../types";

let nextPaletteInstance = 0;

/**
 * @description Accessible command palette with fuzzy filtering and keyboard
 * navigation.
 * @summary Renders a searchable list of {@link HarnessCommand} entries inside a
 * modal dialog. Supports arrow-key, Home/End, Enter, and Escape navigation plus
 * a document-level Cmd/Ctrl+K toggle. The `open` model is two-way bindable;
 * selecting a command emits `commandSelected` and closes the palette.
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
 * @category HarnessUI
 */
@Component({
  selector: "ngx-decaf-harness-command-palette",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div class="harness-palette__backdrop" (pointerdown)="close()" aria-hidden="true"></div>
      <div
        class="harness-palette"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="label()"
      >
        <div class="harness-palette__search">
          <input
            #searchInput
            class="harness-palette__input"
            type="text"
            role="combobox"
            autocomplete="off"
            spellcheck="false"
            aria-autocomplete="list"
            aria-expanded="true"
            [attr.aria-controls]="listId"
            [attr.aria-activedescendant]="activeDescendant()"
            [attr.aria-label]="placeholder()"
            [attr.placeholder]="placeholder()"
            [value]="query()"
            (input)="onQuery($event)"
            (keydown)="onInputKeydown($event)"
          />
        </div>
        <ul class="harness-palette__list" role="listbox" [id]="listId" [attr.aria-label]="label()">
          @if (filtered().length === 0) {
            <li class="harness-palette__empty" role="presentation">{{ emptyLabel() }}</li>
          } @else {
            @for (command of filtered(); track command.id; let i = $index) {
              <li
                class="harness-palette__option"
                role="option"
                tabindex="-1"
                [id]="optionId(i)"
                [class.is-active]="i === activeIndex()"
                [attr.aria-selected]="i === activeIndex()"
                [attr.aria-disabled]="command.disabled ? 'true' : null"
                (click)="select(command)"
                (keydown.enter)="select(command)"
                (mousemove)="setActive(i)"
              >
                <span class="harness-palette__label">{{ command.label }}</span>
                @if (command.category) {
                  <span class="harness-palette__category">{{ command.category }}</span>
                }
                @if (command.shortcut) {
                  <kbd class="harness-palette__shortcut">{{ command.shortcut }}</kbd>
                }
              </li>
            }
          }
        </ul>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: contents;
      }
      .harness-palette__backdrop {
        position: fixed;
        inset: 0;
        z-index: var(--dcf-z-overlay, 1000);
        background: var(--dcf-alias-surface-scrim, color-mix(in srgb, CanvasText 32%, transparent));
      }
      .harness-palette {
        position: fixed;
        top: var(--dcf-alias-space-12, 3rem);
        left: 50%;
        z-index: calc(var(--dcf-z-overlay, 1000) + 1);
        display: flex;
        flex-direction: column;
        width: min(640px, calc(100vw - 2rem));
        max-height: min(70vh, 560px);
        overflow: hidden;
        transform: translateX(-50%);
        border: 1px solid
          var(--dcf-alias-border-strong, color-mix(in srgb, CanvasText 18%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        box-shadow: var(
          --dcf-alias-elevation-overlay,
          0 24px 48px color-mix(in srgb, CanvasText 24%, transparent)
        );
      }
      .harness-palette__search {
        padding: var(--dcf-alias-space-3, 0.75rem);
        border-bottom: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
      }
      .harness-palette__input {
        width: 100%;
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
        font: inherit;
        font-size: 1rem;
      }
      .harness-palette__input:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 1px;
      }
      .harness-palette__list {
        margin: 0;
        padding: var(--dcf-alias-space-2, 0.5rem);
        overflow-y: auto;
        list-style: none;
      }
      .harness-palette__option {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        color: var(--dcf-alias-text-primary, CanvasText);
        cursor: pointer;
      }
      .harness-palette__option.is-active {
        background: var(
          --dcf-alias-surface-interactive-active,
          color-mix(in srgb, Highlight 18%, transparent)
        );
      }
      .harness-palette__option[aria-disabled="true"] {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .harness-palette__label {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .harness-palette__category {
        flex: 0 0 auto;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.75rem;
        text-transform: capitalize;
      }
      .harness-palette__shortcut {
        flex: 0 0 auto;
        padding: 0 0.375rem;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.6875rem;
        line-height: 1.5;
      }
      .harness-palette__empty {
        padding: var(--dcf-alias-space-4, 1rem);
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        text-align: center;
      }
    `,
  ],
})
export class HarnessCommandPaletteComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly browser = isPlatformBrowser(this.platformId);
  private readonly instanceId = `harness-palette-${++nextPaletteInstance}`;
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>("searchInput");

  /** Commands offered by the palette. */
  readonly commands = input<readonly HarnessCommand[]>([]);
  /** Accessible name applied to the palette dialog. */
  readonly label = input("Command palette");
  /** Placeholder and accessible label of the search input. */
  readonly placeholder = input("Search commands");
  /** Text shown when no command matches the query. */
  readonly emptyLabel = input("No matching commands");

  /** Two-way bindable open state of the palette. */
  readonly open = model(false);
  /** Emits the command the user selected. */
  readonly commandSelected = output<HarnessCommand>();
  /** Emits when the palette is dismissed by the user or an overlay click. */
  readonly dismissed = output<void>();

  /** Current search query. */
  readonly query = signal("");
  /** Index of the keyboard-active option within the filtered list. */
  readonly activeIndex = signal(0);

  /** Id of the listbox controlling the search input. */
  readonly listId = `${this.instanceId}-list`;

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
        this.query.set("");
      }
    });
  }

  /**
   * @description Builds the DOM id of the option at an index.
   * @param {number} index Option index.
   * @returns {string} The option element id.
   */
  optionId(index: number): string {
    return `${this.instanceId}-option-${index}`;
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
      case "ArrowDown":
        event.preventDefault();
        event.stopPropagation();
        this.move(1);
        return;
      case "ArrowUp":
        event.preventDefault();
        event.stopPropagation();
        this.move(-1);
        return;
      case "Home":
        event.preventDefault();
        event.stopPropagation();
        this.activeIndex.set(0);
        return;
      case "End":
        event.preventDefault();
        event.stopPropagation();
        this.activeIndex.set(Math.max(0, this.filtered().length - 1));
        return;
      case "Enter": {
        event.preventDefault();
        event.stopPropagation();
        const command = this.filtered()[this.activeIndex()];
        if (command) {
          this.select(command);
        }
        return;
      }
      case "Escape":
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
  @HostListener("document:keydown", ["$event"])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.browser) {
      return;
    }
    const key = event.key?.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === "k") {
      event.preventDefault();
      this.toggle();
      return;
    }
    if (key === "escape" && this.open()) {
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
