import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, Dynamic, generateRandomValue, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { chatArtifactSkeletonTheme } from './theme';
import type { IChatArtifactSkeletonTheme } from './theme';
import type { ChatArtifactSkeletonVariant } from './theme';

/** Loading placeholder for artifact content; renders a fixed number of shimmering lines in full or inline layout. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-artifact-skeleton',
  templateUrl: './chat-artifact-skeleton.component.html',
  styleUrl: './chat-artifact-skeleton.component.scss',
  imports: [CommonModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatArtifactSkeletonComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translateService = inject(TranslateService);
  private readonly translationLanguage = signal(this.translateService.currentLang || 'en');
  protected readonly theme: IChatArtifactSkeletonTheme = chatArtifactSkeletonTheme;
  readonly className = input('');
  readonly elementClass = computed(() => `${chatArtifactSkeletonTheme.root} ${this.className()}`);
  readonly uid = input(`dcf-chat-artifact-skeleton-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  /** Layout variant of the skeleton. */
  readonly variant = input<ChatArtifactSkeletonVariant>('full');
  /** Number of placeholder lines to render (minimum one). */
  readonly lines = input<number>(4);
  /** Optional accessible loading label. */
  readonly label = input<string | null>(null);
  readonly resolvedVariant = computed(() => (this.variant() === 'inline' ? 'inline' : 'full'));
  readonly effectiveLabel = computed(() => {
    this.translationLanguage();
    const key =
      this.resolvedVariant() === 'inline'
        ? 'component.agent.artifact_skeleton.inline_label'
        : 'component.agent.artifact_skeleton.full_label';
    return this.label() || this.translateService.instant(key);
  });
  readonly lineWidths = computed(() =>
    this.lineRange().map((line) => (line % 3 === 0 ? 62 : line % 2 === 0 ? 88 : 100))
  );

  constructor() {
    this.translateService.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ lang }) => this.translationLanguage.set(lang || 'en'));
    effect(() => {
      const enabled = this.enableDarkMode();
      const dark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  /** Zero-based indexes used to render the placeholder lines. */
  lineRange(): number[] {
    const count = Math.max(1, Math.floor(this.lines()));
    return Array.from({ length: count }, (_, index) => index);
  }
}
