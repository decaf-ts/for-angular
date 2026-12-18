/**
 * @module lib/components/layout/col/col.component
 * @description Decaf layout column.
 * @summary Door 5 exception to L-006: width classes bind to the host because the host must be
 * the direct child selected by the grid and flex CSS contracts.
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { UIMediaBreakPointsType } from '@decaf-ts/ui-decorators';
import { Dynamic } from '../../../engine/decorators';
import type { IDecafComponent } from '../../../shared/interfaces';
import { mergeTheme } from '../../../shared/helpers';
import type { IColTheme } from './theme';
import { ColBreakPointSuffix, colTheme } from './theme';

/** Layout column applying width and visibility classes to its host. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-col',
  templateUrl: './col.component.html',
  styleUrl: './col.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClass()' },
})
export class DcfColComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IColTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IColTheme>(() => mergeTheme<IColTheme>(colTheme, this.theme()));

  readonly width = input('');
  readonly breakpoint = input<UIMediaBreakPointsType | string>('medium');
  readonly hidden = input(false);
  readonly first = input(false);
  readonly className = input('');

  /** @description Resolves the declared width to its class fraction.
   * @summary The layout hands over already-resolved fractions, so the column passes them through
   * untouched — only the `UILayoutCol` aliases (`half`/`full`) map here for standalone use.
   * @return {string} The fraction emitted in the width class.
   */
  private resolveWidth(): string {
    const width = this.width();
    return width === 'half' ? '1-2' : width === 'full' ? '1-1' : width;
  }

  readonly hostClass = computed(() => {
    const resolvedWidth = this.resolveWidth();
    const breakpoint = ColBreakPointSuffix[String(this.breakpoint()).toLowerCase()] ?? String(this.breakpoint());
    return [
      this.resolvedTheme().base,
      resolvedWidth && `dcf-width-${resolvedWidth}@${breakpoint}`,
      this.first() && 'dcf-first-column',
      this.hidden() && 'dcf-hidden',
      this.className(),
    ]
      .filter(Boolean)
      .join(' ');
  });
}
