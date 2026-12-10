import {
  Component,
  computed,
  input,
  ChangeDetectionStrategy,
  ElementRef,
  effect,
  inject,
  model,
  untracked,
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { chatReferenceTextTheme } from './theme';
import type { IChatReferenceTextTheme } from './theme';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { parseReferenceTokens, type ReferenceChipToken, type ReferenceToken } from './reference-tokens';

/**
 * @description Render user-authored text with inline file, folder and skill references
 * @summary Splits a user message into plain text runs and reference chips so a
 * `@relative/path`, a `@folder/`, or a `/skill` mention is visually distinct from
 * surrounding prose. Chips are non-interactive labels here (navigation belongs
 * to the sidebar/file surface); the original spelling is exposed as the title so
 * the exact referenced path survives truncation. A screen reader reads the chip
 * label inline with the text, so no extra focus target is introduced.
 * @class DcfChatReferenceTextComponent
 * @example
 * ```html
 * <ngx-decaf-chat-reference-text text="compare @src/index.ts with /summarize" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-reference-text',
  templateUrl: './chat-reference-text.component.html',
  styleUrl: './chat-reference-text.component.scss',
  imports: [DcfChatIconComponent],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatReferenceTextComponent implements IDecafComponent {
  protected readonly theme: IChatReferenceTextTheme = chatReferenceTextTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-chat-reference-text-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service dark palette. */
  readonly enableDarkMode = input(true);
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${chatReferenceTextTheme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  /** User-authored text to split into text runs and reference chips. */
  readonly text = input<string>('');

  /** Parsed text/reference segments. */
  readonly tokens = computed<ReferenceToken[]>(() => parseReferenceTokens(this.text()));

  /** Narrows a token to its chip shape for the template. */
  asReference(token: ReferenceToken): ReferenceChipToken {
    return token as ReferenceChipToken;
  }
}
