/**
 * @module ascii/components/ascii-banner/ascii-banner.component
 * @description Angular component rendering text as an ascii banner through `banner()` and `mount()`.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue, mergeTheme } from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { banner } from '../../banner';
import type { BannerOptions, BannerPiece } from '../../banner';
import type { MountOptions } from '../../mount';
import { DcfAsciiComponent } from '../ascii/ascii.component';
import type { IAsciiBannerTheme } from './theme';
import { asciiBannerTheme } from './theme';

/**
 * @description Renders text as an ascii banner, every `banner()` option an input.
 * @summary Builds the banner piece with `banner()`; options it rejects log a warning and render nothing,
 * matching the upstream `<Banner>`. Coloured banners draw on a `<canvas>` unless `mono` forces text.
 * @example
 * ```html
 * <ngx-decaf-ascii-banner text="hello" [options]="{ color: '#f97316', shadow: 'rounded' }" />
 * <ngx-decaf-ascii-banner text="hello" [color]="['#f97316', '#f778ba']" effect="type" />
 * ```
 * @class DcfAsciiBannerComponent
 * @memberOf module:ascii/components/ascii-banner/ascii-banner.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-ascii-banner',
  standalone: true,
  imports: [CommonModule, DcfAsciiComponent],
  templateUrl: './ascii-banner.component.html',
  styleUrl: './ascii-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfAsciiBannerComponent implements IDecafComponent {
  /** The text, in block letters. */
  readonly text = input('');

  /** Banner options forwarded to `banner()`. */
  readonly options = input<BannerOptions>({});

  /** Banner font: a built-in font name or a font object. */
  readonly font = input<BannerOptions['font']>(undefined);

  /** Columns a font pixel takes. */
  readonly pixel = input<BannerOptions['pixel']>(undefined);

  /** Columns between letters. */
  readonly gap = input<BannerOptions['gap']>(undefined);

  /** Drop-shadow line style or a custom 16-character style. */
  readonly shadow = input<BannerOptions['shadow']>(undefined);

  /** Letter fill character or per-ground characters. */
  readonly fill = input<BannerOptions['fill']>(undefined);

  /** Motion effect: glint, type or still. */
  readonly effect = input<BannerOptions['effect']>(undefined);

  /** Motion speed multiplier. */
  readonly speed = input<BannerOptions['speed']>(undefined);

  /** Glint timing, width, slant and character options. */
  readonly glint = input<BannerOptions['glint']>(undefined);

  /** Typing step options. */
  readonly type = input<BannerOptions['type']>(undefined);

  /** Letter colour, fade or per-theme colour. */
  readonly color = input<BannerOptions['color']>(undefined);

  /** Shadow colour or per-theme shadow colour. */
  readonly shadowColor = input<BannerOptions['shadowColor']>(undefined);

  /** Blank cells around the banner. */
  readonly pad = input<BannerOptions['pad']>(undefined);

  /** Fixed size to centre the banner in. */
  readonly size = input<BannerOptions['size']>(undefined);

  /** Maximum width of the banner. */
  readonly max = input<BannerOptions['max']>(undefined);

  /** Screen-reader name override; the drawn text when omitted. */
  readonly name = input<BannerOptions['name']>(undefined);

  /** Accessible name of the image; the banner's own name when omitted. */
  readonly label = input<string | undefined>(undefined);

  /** Forces a coloured banner into a `<pre>` as text in one ink. */
  readonly mono = input(false);

  /** Frame-rate override for the rendered banner. */
  readonly fps = input<number | undefined>(undefined);

  /** Partial theme override merged over the default banner theme. */
  readonly theme = input<Partial<IAsciiBannerTheme>>();

  /** Additional classes for the banner root element. */
  readonly className = input('');

  /** Stable identifier written to the root `data-uid` attribute. */
  readonly uid = input(`dcf-ascii-banner-${generateRandomValue()}`);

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
  protected readonly resolvedTheme = computed<IAsciiBannerTheme>(() =>
    mergeTheme<IAsciiBannerTheme>(asciiBannerTheme, this.theme())
  );

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.resolvedTheme().root} ${this.className()}`.trim());

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Banner options after merging the `options` object with individual inputs. */
  private readonly resolvedOptions = computed<BannerOptions>(() => {
    const options: BannerOptions = { ...this.options() };
    this.setOption(options, 'font', this.font());
    this.setOption(options, 'pixel', this.pixel());
    this.setOption(options, 'gap', this.gap());
    this.setOption(options, 'shadow', this.shadow());
    this.setOption(options, 'fill', this.fill());
    this.setOption(options, 'effect', this.effect());
    this.setOption(options, 'speed', this.speed());
    this.setOption(options, 'glint', this.glint());
    this.setOption(options, 'type', this.type());
    this.setOption(options, 'color', this.color());
    this.setOption(options, 'shadowColor', this.shadowColor());
    this.setOption(options, 'pad', this.pad());
    this.setOption(options, 'size', this.size());
    this.setOption(options, 'max', this.max());
    this.setOption(options, 'name', this.name());
    return options;
  });

  /** The built banner piece, or null when `banner()` rejects the options. */
  protected readonly bannerPiece = computed<BannerPiece | null>(() => {
    try {
      return banner(this.text(), this.resolvedOptions());
    } catch (error) {
      console.warn('<ngx-decaf-ascii-banner> could not draw:', error);
      return null;
    }
  });

  /** Accessible name for the rendered image: the label, else the banner's own name. */
  protected readonly accessibleLabel = computed(() => this.label() ?? this.bannerPiece()?.meta.name ?? '');

  /** Mount options carrying the explicit frame-rate override. */
  protected readonly mountOptions = computed<MountOptions | undefined>(() => {
    const fps = this.fps();
    return fps !== undefined ? { fps } : undefined;
  });

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  private setOption<K extends keyof BannerOptions>(
    options: BannerOptions,
    key: K,
    value: BannerOptions[K] | undefined
  ): void {
    if (value !== undefined) options[key] = value;
  }
}
