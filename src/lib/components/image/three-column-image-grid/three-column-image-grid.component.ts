import { Component } from '@angular/core';
import { threeColumnImageGridTheme } from './theme';
import type { IThreeColumnImageGridTheme } from './theme';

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
  protected readonly theme: IThreeColumnImageGridTheme = threeColumnImageGridTheme;
}
