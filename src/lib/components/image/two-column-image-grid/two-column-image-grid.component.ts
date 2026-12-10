import { Component } from '@angular/core';
import { twoColumnImageGridTheme } from './theme';
import type { ITwoColumnImageGridTheme } from './theme';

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
  protected readonly theme: ITwoColumnImageGridTheme = twoColumnImageGridTheme;
}
