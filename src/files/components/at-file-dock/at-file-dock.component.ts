import { Component, ElementRef, computed, effect, inject, input, model, output, untracked } from '@angular/core';
import { AgentTranslateFallbackPipe } from '@decaf-ts/for-angular/agent';
import {
  AngularEngineKeys,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AtFileDraftMention } from '../../types.js';
import { draftMentions } from '../../utils.js';
import type { IAtFileDockTheme } from './theme.js';
import { atFileDockTheme } from './theme.js';

/**
 * @description Reference dock for `@path` tokens in the draft
 * @summary Standalone presentational dock that lists the `@path` tokens in the
 * draft whose relative path exists in the current index, so only real
 * workspace references are shown. Removing a mention emits the token span and
 * the host edits the draft; activating a path emits `openEvent` for the host to
 * handle. Every visual class comes from {@link atFileDockTheme} and the host
 * palette follows {@link NgxMediaService}.
 * @class AtFileDockComponent
 * @category Files UI
 * @example
 * ```html
 * <ngx-decaf-at-file-dock
 *   [draft]="draft"
 *   [indexed]="indexed"
 *   [enabled]="enabled"
 *   (removeEvent)="onRemove($event)"
 *   (openEvent)="onOpen($event)">
 * </ngx-decaf-at-file-dock>
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-at-file-dock',
  templateUrl: './at-file-dock.component.html',
  styleUrl: './at-file-dock.component.scss',
  imports: [AgentTranslateFallbackPipe],
  standalone: true,
})
export class AtFileDockComponent implements IDecafComponent {
  /** Theme slots of the reference dock. */
  readonly theme: IAtFileDockTheme = atFileDockTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Current draft text scanned for referenced tokens. */
  readonly draft = input<string>('');
  /** Workspace-relative paths present in the index. */
  readonly indexed = input<string[]>([]);
  /** Whether the dock is shown; when false no mentions are computed. */
  readonly enabled = input<boolean>(true);
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-at-file-dock-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the span of a reference the user removed. */
  readonly removeEvent = output<{ start: number; end: number }>();
  /** Emits the relative path of a reference the user activated. */
  readonly openEvent = output<string>();

  /** Referenced tokens that exist in the index, in draft order. */
  readonly mentions = computed<readonly AtFileDraftMention[]>(() => {
    if (!this.enabled()) return [];
    return draftMentions(this.draft(), new Set(this.indexed()));
  });

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Remove one referenced token
   * @summary Emits the token span; the host owns the draft edit.
   * @param {AtFileDraftMention} mention - the reference to remove.
   * @returns {void}
   */
  removeMention(mention: AtFileDraftMention): void {
    this.removeEvent.emit({ start: mention.start, end: mention.end });
  }
}
