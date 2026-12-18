/**
 * @module lib/components/layout/grid/grid.component
 * @description Decaf grid container.
 * @summary Door 5 exception to L-006: classes bind to the host because `dcf-grid > *`
 * requires projected columns to be direct children of the grid host.
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Dynamic } from '../../../engine/decorators';
import type { IDecafComponent } from '../../../shared/interfaces';
import type { LayoutGridGap } from '../../../shared/types';
import { mergeTheme } from '../../../shared/helpers';
import type { IGridTheme } from './theme';
import { gridTheme } from './theme';

/** Grid container exposing the existing Decaf grid CSS contract. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-grid',
  templateUrl: './grid.component.html',
  styleUrl: './grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClass()' },
})
export class DcfGridComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IGridTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IGridTheme>(() => mergeTheme<IGridTheme>(gridTheme, this.theme()));

  readonly gap = input<LayoutGridGap | string>('small');
  readonly match = input(false);
  readonly divider = input(false);
  readonly bordered = input(false);
  readonly childWidth = input<string | undefined>();
  readonly className = input('');

  readonly hostClass = computed(() =>
    [
      this.resolvedTheme().base,
      this.gap() && `dcf-grid-${this.gap()}`,
      this.match() && 'dcf-grid-match',
      this.divider() && 'dcf-grid-divider',
      this.bordered() && 'dcf-grid-bordered',
      this.childWidth() && `dcf-child-width-${this.childWidth()}`,
      this.className(),
    ]
      .filter(Boolean)
      .join(' ')
  );
}
