import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { imageTheme } from './image.theme';
import type { IImageTheme } from './image.theme';
import { imageGridTheme } from './image-grid.theme';
import type { IImageGridTheme } from './image-grid.theme';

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
  protected readonly theme: IImageTheme = imageTheme;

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
  protected readonly theme: IImageGridTheme = imageGridTheme;

  images = input.required<{ src: string; alt?: string; caption?: string }[]>();
  columns = input<1 | 2 | 3>(2);
  className = input('');

  gridClass = computed(() => {
    const cols: Record<1 | 2 | 3, string> = {
      1: 'grid-cols-1',
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3',
    };
    return `grid gap-5 ${cols[this.columns()]} ${this.className()}`;
  });
}
