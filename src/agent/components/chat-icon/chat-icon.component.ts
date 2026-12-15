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
  untracked,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfIconComponent,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { chatIconGlyphs, chatIconTheme } from './theme';
import type { IChatIconTheme } from './theme';

/** Shared chat glyph renderer backed by the library icon sprite. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-icon',
  standalone: true,
  imports: [CommonModule, DcfIconComponent],
  templateUrl: './chat-icon.component.html',
  styleUrl: './chat-icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatIconComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  readonly name = input<string>('bot');
  readonly size = input<number>(20);
  readonly strokeWidth = input<number>(1.75);
  readonly title = input<string | null>(null);
  readonly className = input('');
  readonly uid = input(`dcf-chat-icon-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  protected readonly theme: IChatIconTheme = chatIconTheme;
  readonly elementClass = computed(() => `${chatIconTheme.root} ${this.className()}`.trim());
  readonly resolvedName = computed(
    () => chatIconGlyphs[this.name() as keyof typeof chatIconGlyphs] ?? chatIconGlyphs.info
  );
  readonly resolvedClass = computed(() =>
    this.name() === 'loader' ? `${this.elementClass()} ${chatIconTheme.loader}` : this.elementClass()
  );

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }
}
