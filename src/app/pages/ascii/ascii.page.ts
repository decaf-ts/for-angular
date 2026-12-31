/**
 * @module app/pages/ascii/ascii.page
 * @description Demo page exercising the `@decaf-ts/for-angular/ascii` secondary entry.
 * @summary Shows named and direct pieces (static, animated, canvas and mono), banner options,
 * theme overrides, animation playback, canvas traces, width handling and direct `mount()` usage
 * beside the Angular components.
 */
import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, PLATFORM_ID, computed, inject, signal, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import {
  banner,
  canvas,
  cellWidth,
  DcfAsciiBannerComponent,
  DcfAsciiComponent,
  fonts,
  isPiece,
  load,
  mount,
  names,
  pieceIn,
  shadows,
  UPSTREAM,
} from '../../../ascii/public-api';
import type { IAsciiBannerTheme, IAsciiTheme, Piece } from '../../../ascii/public-api';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfGridDirective } from '../../../lib/directives/grid/grid.directive';

const WIDTH_ROWS = ['A新BアC', '新新 A ', '-新A新-', 'A   B  C'];

/**
 * @description Synthetic direct piece with narrow and full-width characters to show width handling.
 */
const WIDTH_PIECE: Piece = {
  meta: {
    name: 'width sample',
    category: 'type',
    note: 'narrow and full-width characters in one frame',
    cols: 5,
    rows: 4,
    fps: 0,
  },
  default: () => () => WIDTH_ROWS.join('\n'),
};

/**
 * @description ASCII entry demo page.
 * @summary Hosts the two ascii components across their public inputs, plus a mounted `<pre>` and a
 * width table computed through `cellWidth`, so every documented feature of the entry is visible.
 */
@Component({
  selector: 'app-ascii',
  templateUrl: './ascii.page.html',
  styleUrl: './ascii.page.scss',
  imports: [
    IonContent,
    TranslatePipe,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfContainerComponent,
    DcfGridDirective,
    DcfAsciiComponent,
    DcfAsciiBannerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AsciiPage implements AfterViewInit, OnDestroy {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly mountHost = viewChild<ElementRef<HTMLElement>>('mountHost');
  private stopMount: (() => void) | undefined;
  private destroyed = false;

  /**
   * @description Synthetic wide-character piece rendered directly through the `piece` input.
   */
  readonly widthPiece: Piece = WIDTH_PIECE;

  /**
   * @description Banner fade palette showing a coloured banner on canvas.
   */
  readonly bannerColors: readonly string[] = ['#f97316', '#f778ba'];

  /**
   * @description Banner options forwarded as a single object.
   */
  readonly bannerOptions = { color: '#f97316', shadow: 'rounded', effect: 'glint' } as const;

  /**
   * @description Custom ascii theme override merged over the default theme.
   */
  readonly customTheme: Partial<IAsciiTheme> = {
    root: 'block rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4',
  };

  /**
   * @description Custom banner theme override merged over the default theme.
   */
  readonly customBannerTheme: Partial<IAsciiBannerTheme> = {
    root: 'block rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4',
  };

  /**
   * @description Whether the animated piece is playing.
   */
  readonly playing = signal(true);

  /**
   * @description Mount options driving playback; `fps: 0` draws one still frame and stops.
   */
  readonly playbackOptions = computed(() => ({
    motion: this.playing(),
    fps: this.playing() ? 15 : 0,
  }));

  /**
   * @description Mount option set demonstrating the `motion` override for reduced-motion users.
   */
  readonly animatedOptions = { motion: true } as const;

  /**
   * @description Width samples computed through `cellWidth`.
   */
  readonly widthSamples = ['a', 'A', '新', 'ア', '한'].map((char) => ({
    char,
    cells: cellWidth(char.charCodeAt(0)),
  }));

  /**
   * @description Library summary from the public `names`, `canvas`, `fonts`, `shadows` and `UPSTREAM` exports.
   */
  readonly summary = {
    pieces: names.length,
    canvasPieces: canvas.size,
    fonts: Object.keys(fonts).length,
    shadows: Object.keys(shadows).length,
    version: UPSTREAM.version,
    knownPiece: isPiece('donut'),
    bannerName: banner('ASCII').meta.name,
  };

  /**
   * @description Name of the piece mounted through the raw `mount()` API.
   */
  readonly mountedName = signal('');

  ngAfterViewInit(): void {
    void this.handleMount();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopMount?.();
    this.stopMount = undefined;
  }

  /**
   * @description Toggles animation playback for the animated piece.
   */
  handlePlaybackToggle(): void {
    this.playing.update((playing) => !playing);
  }

  private async handleMount(): Promise<void> {
    const host = this.mountHost()?.nativeElement;
    if (!host || !this.browser || !isPiece('box-frames')) return;
    try {
      const module = await load['box-frames']();
      if (this.destroyed) return;
      const piece = pieceIn(module, 'box-frames');
      this.mountedName.set(piece.meta.name);
      this.stopMount = mount(host, piece);
    } catch (error) {
      console.warn('<app-ascii> could not mount piece:', error);
    }
  }
}
