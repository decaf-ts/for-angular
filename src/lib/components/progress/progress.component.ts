/**
 * @module lib/components/progress
 * @description Accessible standalone progress indicator.
 * @summary Exposes {@link DcfProgressComponent}, a determinate or indeterminate progressbar.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { Dynamic } from '../../engine/decorators';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys } from '../../shared/constants';
import type { IDecafComponent } from '../../shared/interfaces';
import { progressTheme } from './theme';
import type { IProgressTheme } from './theme';

/**
 * @description Accessible progress indicator.
 * @summary Renders a labeled progressbar over the range zero to `max`. Values are clamped to the
 * range; indeterminate progress omits `aria-valuenow` and animates the fill.
 * @class DcfProgressComponent
 * @example
 * <ngx-decaf-progress [value]="completed" [max]="total" label="Import progress" />
 * <ngx-decaf-progress [indeterminate]="true" ariaLabel="Loading" />
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-progress',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './progress.component.html',
  styleUrl: './progress.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfProgressComponent implements IDecafComponent {
  /** Progress value within the range; invalid values resolve to zero. */
  readonly value = input<number>(0);
  /** Upper bound for the progress value. */
  readonly max = input<number>(100);
  /** Whether progress is unknown and should be displayed as indeterminate. */
  readonly indeterminate = input<boolean>(false);
  /** Optional visible label rendered above the progressbar. */
  readonly label = input<string | undefined>(undefined);
  /** Accessible name for the progressbar. */
  readonly ariaLabel = input<string | undefined>(undefined);
  /** ID of an external element that names the progressbar. */
  readonly ariaLabelledBy = input<string | undefined>(undefined);
  /** Additional classes appended to the wrapper classes. */
  readonly className = input<string>('');
  /** Whether the component follows the active dark palette. */
  readonly enableDarkMode = input<boolean>(true);
  /** Stable identifier supplied by the component contract. */
  readonly uid = input<string>('');
  /** Current locale supplied by the component contract. */
  readonly locale = model<string>('');
  /** Refresh state supplied by the component contract. */
  readonly refreshing = model<boolean>(false);

  /** Theme class slots consumed by the template. */
  protected readonly theme: IProgressTheme = progressTheme;

  /** The greatest valid value for the progress range. */
  protected readonly resolvedMax = computed<number>(() => {
    const max = this.max();
    return typeof max === 'number' && Number.isFinite(max) && max > 0 ? max : 100;
  });

  /** The input value clamped to the supported range. */
  protected readonly normalizedValue = computed<number>(() => {
    const value = this.value();
    if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
    return Math.min(this.resolvedMax(), Math.max(0, value));
  });

  /** Percentage width used for the determinate fill. */
  protected readonly progressPercent = computed<number>(() =>
    (this.normalizedValue() / this.resolvedMax()) * 100
  );

  /** Composite class string applied to the progress wrapper. */
  readonly elementClass = computed<string>(() => `${this.theme.base} ${this.className()}`.trim());

  private readonly elementRef = inject(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  constructor() {
    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() =>
        this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark)
      );
    });
  }
}
