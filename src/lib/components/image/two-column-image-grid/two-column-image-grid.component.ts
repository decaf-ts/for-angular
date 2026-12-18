import { Component, input, computed} from '@angular/core';
import { twoColumnImageGridTheme } from './theme';
import type { ITwoColumnImageGridTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

@Component({
  selector: 'ngx-decaf-two-column-image-grid',
  imports: [],
  templateUrl: './two-column-image-grid.component.html',
  styles: ``,
})
export class DcfTwoColumnImageGridComponent {
  /**
   * @description Template class slots of the two column image grid component.
   * @summary Carries the theme map consumed by the template (grid wrapper and image classes).
   *
   * @type {ITwoColumnImageGridTheme}
   * @memberOf DcfTwoColumnImageGridComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ITwoColumnImageGridTheme>>}
   */
  readonly theme = input<Partial<ITwoColumnImageGridTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ITwoColumnImageGridTheme>}
   */
  protected readonly resolvedTheme = computed<ITwoColumnImageGridTheme>(() => mergeTheme<ITwoColumnImageGridTheme>(twoColumnImageGridTheme, this.theme()));
}
