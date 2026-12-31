/**
 * @module ascii/components/ascii/ascii.component
 * @description Angular component rendering an ascii piece in a `<pre>` or a `<canvas>` through `mount()`.
 */
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue, mergeTheme } from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { canvas, isPiece, load } from '../../library';
import { mount } from '../../mount';
import type { MountOptions } from '../../mount';
import type { Piece } from '../../types';
import { buildMountOptions, resolvePiece } from './ascii.helpers';
import type { AsciiPieceInput, IAsciiTheme } from './theme';
import { asciiTheme } from './theme';

/**
 * @description Renders an ascii piece in a `<pre>` (text) or `<canvas>` (colour) and drives it with `mount()`.
 * @summary A piece name loads lazily through the library loader; a piece object or module is used directly.
 * Coloured pieces move to a canvas unless `mono` forces text. `mount()` stops and restarts whenever the
 * piece, options or frame rate change, and on destroy. No DOM is touched at import time, so SSR stays safe.
 * @example
 * ```html
 * <ngx-decaf-ascii piece="donut" />
 * <ngx-decaf-ascii [piece]="rust" [options]="{ text: 'hello' }" label="Rust logo" />
 * <ngx-decaf-ascii piece="night-coast" [mono]="true" />
 * ```
 * @class DcfAsciiComponent
 * @memberOf module:ascii/components/ascii/ascii.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-ascii',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ascii.component.html',
  styleUrl: './ascii.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfAsciiComponent implements IDecafComponent {
  /** A piece object or module, or a piece name to load on demand. */
  readonly piece = input<AsciiPieceInput | null | undefined>(undefined);

  /** Option overrides forwarded to `mount()`; only a real change restarts the piece. */
  readonly options = input<MountOptions | undefined>(undefined);

  /** Accessible name of the image; the piece's own name when omitted. */
  readonly label = input<string | undefined>(undefined);

  /** Forces a coloured piece into a `<pre>` as text in one ink. */
  readonly mono = input(false);

  /** Frame-rate override; wins over `options.fps`. */
  readonly fps = input<number | undefined>(undefined);

  /** Partial theme override merged over the default ascii theme. */
  readonly theme = input<Partial<IAsciiTheme>>();

  /** Additional classes for the rendered surface. */
  readonly className = input('');

  /** Stable identifier written to the surface `data-uid` attribute. */
  readonly uid = input(`dcf-ascii-${generateRandomValue()}`);

  /** Application locale model shared with other Decaf components. */
  readonly locale = model('');

  /** Refresh-state model shared with other Decaf components. */
  readonly refreshing = model(false);

  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Handler registry written by the rendering engine. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});

  /** Event registry written by the rendering engine. */
  readonly events = model<Record<string, UIFunctionLike>>({});

  /** Effective theme: defaults merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IAsciiTheme>(() =>
    mergeTheme<IAsciiTheme>(asciiTheme, this.theme())
  );

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.resolvedTheme().root} ${this.className()}`.trim());

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly surfaceRef = viewChild<ElementRef<HTMLElement>>('surface');
  private readonly loadedName = signal<string | null>(null);
  private readonly loadedPiece = signal<Piece | null>(null);
  private loadToken = 0;
  private destroyed = false;

  private readonly optionsKey = computed(() => {
    try {
      return JSON.stringify(this.options() ?? {});
    } catch {
      return '';
    }
  });

  /** The resolved piece: loaded on demand for a name, or read directly from an object. */
  protected readonly activePiece = computed<Piece | null>(() => {
    const value = this.piece();
    if (typeof value === 'string') {
      return this.loadedName() === value ? this.loadedPiece() : null;
    }
    return resolvePiece(value);
  });

  /** Whether the piece should draw on a canvas (`true`) or in a `<pre>` (`false`). */
  protected readonly surface = computed<'canvas' | 'pre'>(() => {
    if (this.mono()) return 'pre';
    const value = this.piece();
    if (typeof value === 'string') {
      return isPiece(value) && canvas.has(value) ? 'canvas' : 'pre';
    }
    return this.activePiece()?.meta.palette ? 'canvas' : 'pre';
  });

  /** Whether a surface element should render at all. */
  protected readonly showSurface = computed(() => {
    if (this.activePiece()) return true;
    const value = this.piece();
    return typeof value === 'string' && isPiece(value);
  });

  /** Accessible name: the explicit label, else the piece's name, else the requested name. */
  protected readonly accessibleLabel = computed(() => {
    const label = this.label();
    if (label) return label;
    const piece = this.activePiece();
    if (piece) return piece.meta.name;
    const value = this.piece();
    return typeof value === 'string' ? value : '';
  });

  /** Theme and caller classes for the rendered surface. */
  protected readonly surfaceClass = computed(() => {
    const theme = this.resolvedTheme();
    const slot = this.surface() === 'canvas' ? theme.canvas : theme.pre;
    return `${theme.root} ${slot} ${this.className()}`.trim();
  });

  constructor() {
    this.loadToken = 0;
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });

    effect((onCleanup) => {
      const value = this.piece();
      const run = ++this.loadToken;
      if (typeof value !== 'string' || !isPiece(value)) {
        this.loadedName.set(null);
        this.loadedPiece.set(null);
        return;
      }
      let live = true;
      onCleanup(() => {
        live = false;
      });
      this.loadedName.set(null);
      this.loadedPiece.set(null);
      void load[value]()
        .then((module) => {
          if (!live || this.destroyed || run !== this.loadToken) return;
          this.loadedPiece.set(resolvePiece(module));
          this.loadedName.set(value);
        })
        .catch((error: unknown) => {
          if (!live || this.destroyed || run !== this.loadToken) return;
          console.warn('<ngx-decaf-ascii> could not load piece:', value, error);
        });
    });

    effect((onCleanup) => {
      const element = this.surfaceRef()?.nativeElement;
      const piece = this.activePiece();
      const surface = this.surface();
      const key = this.optionsKey();
      const fps = this.fps();
      void surface;
      if (!element || !piece || !this.browser) return;
      let stop: (() => void) | undefined;
      try {
        stop = mount(element, piece, buildMountOptions(key, fps));
      } catch (error) {
        console.warn('<ngx-decaf-ascii> could not mount piece:', error);
      }
      onCleanup(() => stop?.());
    });

    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.loadToken++;
    });
  }
}
