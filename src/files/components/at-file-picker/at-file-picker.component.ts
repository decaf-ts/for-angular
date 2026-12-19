import {
  Component,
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
import { AgentTranslateFallbackPipe } from '@decaf-ts/for-angular/agent';
import {
  AngularEngineKeys,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AtFileCandidate, AtFileEntry } from '../../types.js';
import { MAX_CANDIDATES, candidateRows, rankEntries } from '../../utils.js';
import type { IAtFilePickerTheme } from './theme.js';
import { atFilePickerTheme } from './theme.js';

let pickerSequence = 0;

/**
 * @description Workspace path picker for the `@path` composer
 * @summary Standalone picker that ranks the supplied entries against the
 * current query, renders at most {@link MAX_CANDIDATES} rows, and tracks an
 * active row for keyboard navigation. It is presentational: the host loads the
 * index, forwards navigation, and handles the emitted selection. `move` wraps
 * around both ends and resets the active row whenever the entries or query
 * change. Every visual class comes from {@link atFilePickerTheme} and the host
 * palette follows {@link NgxMediaService}; the `IDecafComponent` members
 * (`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`,
 * `elementClass`) complete the component contract.
 * @class AtFilePickerComponent
 * @category Files UI
 * @example
 * ```html
 * <ngx-decaf-at-file-picker
 *   [files]="entries"
 *   [query]="query"
 *   [loading]="loading"
 *   [truncated]="truncated"
 *   (pickEvent)="onPicked($event)">
 * </ngx-decaf-at-file-picker>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-at-file-picker',
  templateUrl: './at-file-picker.component.html',
  styleUrl: './at-file-picker.component.scss',
  imports: [AgentTranslateFallbackPipe],
  standalone: true,
})
export class AtFilePickerComponent implements IDecafComponent {
  /** Theme slots of the `@path` picker. */
  readonly theme: IAtFilePickerTheme = atFilePickerTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Workspace entries to rank and display. */
  readonly files = input<AtFileEntry[]>([]);
  /** Current query typed after `@`; an empty query browses the tree. */
  readonly query = input<string>('');
  /** Whether the index is being loaded. */
  readonly loading = input<boolean>(false);
  /** Whether the index hit the server file cap. */
  readonly truncated = input<boolean>(false);
  /** Disables selection while still rendering the list. */
  readonly disabled = input<boolean>(false);
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-at-file-picker-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the entry the user selected. */
  readonly pickEvent = output<AtFileEntry>();

  /** Stable id prefix used by the listbox and its options. */
  readonly listId = `at-file-picker-${++pickerSequence}`;
  /** Index of the keyboard-active candidate. */
  readonly activeIndex = signal(0);
  /** Ranked and display-ready candidates derived from `files` and `query`. */
  readonly candidates = computed<readonly AtFileCandidate[]>(() =>
    candidateRows(rankEntries(this.files(), this.query(), MAX_CANDIDATES))
  );

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      this.files();
      this.query();
      this.activeIndex.set(0);
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Move the active candidate
   * @summary Wraps around both ends and does nothing when the list is empty.
   * @param {number} delta - `1` for the next row, `-1` for the previous row.
   * @returns {void}
   */
  move(delta: number): void {
    const length = this.candidates().length;
    if (length === 0) return;
    const next = (this.activeIndex() + delta + length) % length;
    this.activeIndex.set(next);
  }

  /**
   * @description Choose the active candidate
   * @summary Emits `pickEvent` for the row at {@link activeIndex}; no-op when the
   * list is empty.
   * @returns {void}
   */
  pickActive(): void {
    const candidate = this.candidates()[this.activeIndex()];
    if (candidate) this.choose(candidate);
  }

  /**
   * @description Choose a candidate row
   * @summary Emits `pickEvent` with the row entry unless the picker is disabled.
   * @param {AtFileCandidate} candidate - the row to select.
   * @returns {void}
   */
  choose(candidate: AtFileCandidate): void {
    if (this.disabled()) return;
    this.pickEvent.emit(candidate.entry);
  }

  /**
   * @description Build the DOM id of a candidate row
   * @summary Combines {@link listId} with the relative path so the listbox can
   * reference the active option.
   * @param {AtFileCandidate} candidate - the row to identify.
   * @returns {string} the option id.
   */
  activeId(candidate: AtFileCandidate): string {
    return `${this.listId}-${candidate.entry.relative}`;
  }
}
