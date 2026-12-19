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
  output,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfIconComponent,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatArtifactVersionEntry } from '../../types';
import { chatArtifactVersionFooterTheme } from './theme';
import type { IChatArtifactVersionFooterTheme } from './theme';

/** Artifact version navigation with host-controlled current position and version labels. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-artifact-version-footer',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfIconComponent, TranslatePipe],
  templateUrl: './chat-artifact-version-footer.component.html',
  styleUrl: './chat-artifact-version-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatArtifactVersionFooterComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly currentVersion = input<number>(1);
  readonly totalVersions = input<number>(1);
  readonly versions = input<AgentChatArtifactVersionEntry[]>([]);
  readonly versionChangeEvent = output<number>();
  readonly className = input('');
  readonly uid = input(`dcf-chat-artifact-version-footer-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly theme: IChatArtifactVersionFooterTheme = chatArtifactVersionFooterTheme;
  readonly elementClass = computed(() => `${chatArtifactVersionFooterTheme.root} ${this.className()}`.trim());
  readonly total = computed(() => Math.max(1, this.versions().length || this.totalVersions()));
  readonly current = computed(() => Math.min(Math.max(1, Math.floor(this.currentVersion())), this.total()));
  readonly canGoOlder = computed(() => this.current() > 1);
  readonly canGoNewer = computed(() => this.current() < this.total());
  readonly activeLabel = computed(() => this.versions()[this.current() - 1]?.label ?? null);

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  /** Requests the previous version when it is available. */
  goOlder(): void {
    if (this.canGoOlder()) this.versionChangeEvent.emit(this.current() - 1);
  }

  /** Requests the next version when it is available. */
  goNewer(): void {
    if (this.canGoNewer()) this.versionChangeEvent.emit(this.current() + 1);
  }
}
