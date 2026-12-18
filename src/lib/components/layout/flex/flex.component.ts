/**
 * @module lib/components/layout/flex/flex.component
 * @description Decaf flex container.
 * @summary Door 5 exception to L-006: classes bind to the host because `dcf-flex > *`
 * requires projected columns to be direct children of the flex host.
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Dynamic } from '../../../engine/decorators';
import type { IDecafComponent } from '../../../shared/interfaces';
import type { LayoutGridGap } from '../../../shared/types';
import { mergeTheme } from '../../../shared/helpers';
import type { IFlexTheme } from './theme';
import { flexTheme } from './theme';

/** Flex container exposing the existing Decaf flex CSS contract. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-flex',
  templateUrl: './flex.component.html',
  styleUrl: './flex.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClass()' },
})
export class DcfFlexComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IFlexTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IFlexTheme>(() => mergeTheme<IFlexTheme>(flexTheme, this.theme()));

  readonly justify = input<'left' | 'center' | 'right' | 'between' | 'around' | undefined>();
  readonly align = input<'stretch' | 'top' | 'middle' | 'bottom' | undefined>();
  readonly direction = input<'row' | 'row-reverse' | 'column' | 'column-reverse' | undefined>();
  readonly wrap = input<'wrap' | 'nowrap' | 'wrap-reverse' | undefined>();
  readonly gap = input<LayoutGridGap | string>('');
  readonly className = input('');

  readonly hostClass = computed(() =>
    [
      this.resolvedTheme().base,
      this.justify() && `dcf-flex-${this.justify()}`,
      this.align() && `dcf-flex-${this.align()}`,
      this.direction() && `dcf-flex-${this.direction()}`,
      this.wrap() && `dcf-flex-${this.wrap()}`,
      this.gap() && `dcf-grid-${this.gap()}`,
      this.className(),
    ]
      .filter(Boolean)
      .join(' ')
  );
}
