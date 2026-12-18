import { Component, input, computed} from '@angular/core';
import { responsiveImageTheme } from './theme';
import type { IResponsiveImageTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

@Component({
  selector: 'ngx-decaf-responsive-image',
  imports: [],
  templateUrl: './responsive-image.component.html',
  styles: ``,
})
export class DcfResponsiveImageComponent {
  /**
   * @description Template class slots of the responsive image component.
   * @summary Carries the theme map consumed by the template (positioning wrapper, cropping
   * frame and image classes).
   *
   * @type {IResponsiveImageTheme}
   * @memberOf DcfResponsiveImageComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IResponsiveImageTheme>>}
   */
  readonly theme = input<Partial<IResponsiveImageTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IResponsiveImageTheme>}
   */
  protected readonly resolvedTheme = computed<IResponsiveImageTheme>(() => mergeTheme<IResponsiveImageTheme>(responsiveImageTheme, this.theme()));
}
