import { Component, input, computed} from '@angular/core';
import { threeColumnImageGridTheme } from './theme';
import type { IThreeColumnImageGridTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

@Component({
  selector: 'ngx-decaf-three-column-image-grid',
  imports: [],
  templateUrl: './three-column-image-grid.component.html',
  styles: ``,
})
export class DcfThreeColumnImageGridComponent {
  /**
   * @description Template class slots of the three column image grid component.
   * @summary Carries the theme map consumed by the template (grid wrapper and image classes).
   *
   * @type {IThreeColumnImageGridTheme}
   * @memberOf DcfThreeColumnImageGridComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IThreeColumnImageGridTheme>>}
   */
  readonly theme = input<Partial<IThreeColumnImageGridTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IThreeColumnImageGridTheme>}
   */
  protected readonly resolvedTheme = computed<IThreeColumnImageGridTheme>(() => mergeTheme<IThreeColumnImageGridTheme>(threeColumnImageGridTheme, this.theme()));
}
