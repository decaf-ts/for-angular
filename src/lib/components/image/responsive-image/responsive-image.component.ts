import { Component } from '@angular/core';
import { responsiveImageTheme } from './theme';
import type { IResponsiveImageTheme } from './theme';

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
  protected readonly theme: IResponsiveImageTheme = responsiveImageTheme;
}
