import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { imageTheme } from './image.theme';
import type { IImageTheme } from './image.theme';
import { imageGridTheme } from './image-grid.theme';
import type { IImageGridTheme } from './image-grid.theme';
import { mergeTheme } from '../../shared/helpers';

@Component({
  selector: 'ngx-decaf-image',
  standalone: true,
  imports: [],
  templateUrl: './image.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfImageComponent {
  /**
   * @description Template class slots of the image component.
   * @summary Carries the theme map consumed by the template (cropping wrapper, fluid-width
   * fallback and base rounding of the rendered image).
   *
   * @type {IImageTheme}
   * @memberOf DcfImageComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IImageTheme>>}
   */
  readonly theme = input<Partial<IImageTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IImageTheme>}
   */
  protected readonly resolvedTheme = computed<IImageTheme>(() => mergeTheme<IImageTheme>(imageTheme, this.theme()));

  src = input.required<string>();
  alt = input('');
  className = input('');
  width = input();
  /**
   * @description Optional caption rendered in a `<figcaption>` under the image.
   * @summary Empty by default; when empty the component renders no `<figure>` wrapper.
   * @type {string}
   * @memberOf DcfImageComponent
   */
  caption = input('');
  /**
   * @description Native `loading` attribute of the rendered `<img>`.
   * @summary `'lazy'` by default; pass `'eager'` for above-the-fold images.
   * @type {InputSignal<'eager' | 'lazy'>}
   * @memberOf DcfImageComponent
   */
  loading = input<'eager' | 'lazy'>('lazy');
}

@Component({
  selector: 'ngx-decaf-image-grid',
  standalone: true,
  imports: [DcfImageComponent],
  templateUrl: './image-grid.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfImageGridComponent {
  /**
   * @description Template class slots of the image grid component.
   * @summary Carries the theme map consumed by the template (class string of each grid image;
   * the grid wrapper classes come from the `gridClass` getter).
   *
   * @type {IImageGridTheme}
   * @memberOf DcfImageGridComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IImageGridTheme>>}
   */
  readonly theme = input<Partial<IImageGridTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IImageGridTheme>}
   */
  protected readonly resolvedTheme = computed<IImageGridTheme>(() =>
    mergeTheme<IImageGridTheme>(imageGridTheme, this.theme())
  );

  images = input.required<{ src: string; alt?: string; caption?: string }[]>();
  columns = input<1 | 2 | 3>(2);
  className = input('');
  /**
   * @description Native `loading` attribute of every rendered `<img>`.
   * @summary `'lazy'` by default; forwarded to each captioned `ngx-decaf-image` and
   * bound on each captionless `<img>`.
   * @type {InputSignal<'eager' | 'lazy'>}
   * @memberOf DcfImageGridComponent
   */
  loading = input<'eager' | 'lazy'>('lazy');

  gridClass = computed(() => {
    const cols: Record<1 | 2 | 3, string> = {
      1: 'grid-cols-1',
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3',
    };
    return `grid gap-5 ${cols[this.columns()]} ${this.className()}`;
  });
}
