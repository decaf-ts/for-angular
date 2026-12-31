/**
 * @module lib/components/skeleton
 * @description Standalone loading-placeholder primitive.
 * @summary Renders pulsing placeholder shapes (`text`, `rect`, `circle`) with the shared
 * accessibility contract: a `role="status"` wrapper with `aria-busy` and an `sr-only` loading
 * announcement resolved from the `label` input or the `component.skeleton.loading` catalog key.
 * Pure Tailwind animation, no Ionic dependency.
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
  untracked,
} from '@angular/core';
import { Dynamic } from '../../engine/decorators';
import { NgxMediaService } from '../../services/media/media.service';
import { NgxTranslateService } from '../../services/translate/translate.service';
import { AngularEngineKeys } from '../../shared/constants';
import { mergeTheme } from '../../shared/helpers';
import type { IDecafComponent } from '../../shared/interfaces';
import { skeletonLoadingKey, skeletonTheme } from './theme';
import type { ISkeletonTheme, SkeletonShape } from './theme';

/**
 * @description Skeleton component rendering animated loading placeholders with Tailwind utilities.
 * @summary `shape` selects `text` (one bar per `lines` entry), `rect` or `circle`; `width`/`height`
 * accept a CSS length or a pixel number and override the shape's default box; `animated` toggles
 * the pulse. The wrapper carries
 * `role="status"`, `aria-busy="true"` and an `sr-only` announcement, while the shapes are
 * `aria-hidden`. No Ionic dependency: the pulse is `animate-pulse` with `motion-reduce:animate-none`.
 * @class DcfSkeletonComponent
 * @example
 * ```html
 * <ngx-decaf-skeleton />
 * <ngx-decaf-skeleton [lines]="3" />
 * <ngx-decaf-skeleton shape="circle" width="48" height="48" />
 * <ngx-decaf-skeleton shape="rect" width="100%" height="120px" [animated]="false" />
 * ```
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-skeleton',
  imports: [CommonModule],
  templateUrl: './skeleton.component.html',
  styleUrl: './skeleton.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfSkeletonComponent implements IDecafComponent {
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   */
  readonly theme = input<Partial<ISkeletonTheme>>();

  /**
   * @description Effective theme map: component default merged with the `theme` override.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   */
  protected readonly resolvedTheme = computed<ISkeletonTheme>(() => mergeTheme<ISkeletonTheme>(skeletonTheme, this.theme()));

  /**
   * @description Additional classes appended to the status wrapper.
   * @summary Lets callers add local utility classes after the generated wrapper classes.
   */
  readonly className = input<string>('');

  /**
   * @description Whether the component reacts to the active color scheme.
   * @summary When true the dark palette class follows the media service signal on the host element.
   */
  readonly enableDarkMode = input<boolean>(true);

  /**
   * @description Placeholder shape; defaults to `text`.
   * @summary `text` renders text-line bars (`lines` entries), `rect` a rounded block and `circle`
   * a round placeholder. Unknown values fall back to `text`.
   */
  readonly shape = input<SkeletonShape>('text');

  /**
   * @description Number of text lines; defaults to `1`.
   * @summary Only applies to the `text` shape: renders this many bars in a column (minimum one).
   * `rect` and `circle` always render a single shape.
   */
  readonly lines = input<number>(1);

  /**
   * @description Width of every shape: a CSS length (`'60%'`) or a pixel number; unset uses the
   * shape's default width class.
   */
  readonly width = input<string | number | undefined>(undefined);

  /**
   * @description Height of every shape: a CSS length (`'120px'`) or a pixel number; unset uses the
   * shape's default height class.
   */
  readonly height = input<string | number | undefined>(undefined);

  /**
   * @description Whether the pulse animation runs; defaults to `true`.
   * @summary Applies `animate-pulse` plus `motion-reduce:animate-none` when true; no animation
   * classes when false.
   */
  readonly animated = input<boolean>(true);

  /**
   * @description Screen-reader loading text; defaults to the translated catalog value.
   * @summary Rendered inside the visually hidden announcement span. When unset, the
   * `component.skeleton.loading` catalog key is resolved through the translate service.
   */
  readonly label = input<string | undefined>();

  /**
   * @description Translate service used to resolve the default screen-reader label.
   * @summary Falls back to the raw catalog key when the host application registers no
   * translation backend.
   */
  private readonly translateService = inject(NgxTranslateService);

  /**
   * @description Host element reference used for dark palette class synchronization.
   */
  private readonly elementRef = inject(ElementRef);

  /**
   * @description Media service used to observe the active color scheme.
   */
  private readonly mediaService = inject(NgxMediaService);

  constructor() {
    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Shape actually rendered, with the unknown-shape fallback applied.
   * @summary Values outside the {@link SkeletonShape} union resolve to `text`.
   */
  protected readonly resolvedShape = computed<SkeletonShape>(() =>
    this.resolvedTheme().shape[this.shape()] ? this.shape() : 'text'
  );

  /**
   * @description Indexes of the bars to render: `lines` entries for `text`, always one otherwise.
   * @summary Clamps the line count to at least one and ignores fractions.
   */
  protected readonly lineIndexes = computed<number[]>(() => {
    const requested = Number.isFinite(this.lines()) ? Math.floor(this.lines()) : 1;
    const count = this.resolvedShape() === 'text' ? Math.max(1, requested) : 1;
    return Array.from({ length: count }, (_, index) => index);
  });

  /**
   * @description Resolved loading announcement for the `sr-only` span.
   * @summary The `label` input wins; otherwise the `component.skeleton.loading` catalog value is
   * resolved synchronously through the translate service.
   */
  protected readonly resolvedLabel = computed<string>(
    () => this.label() ?? (this.translateService.instant(skeletonLoadingKey) as string)
  );

  /**
   * @description Classes of each rendered shape: shape defaults plus fill and animation.
   * @summary Joins the resolved shape slot, the fill slot and the animated slot (when enabled).
   */
  protected readonly shapeClasses = computed<string>(() =>
    [this.resolvedTheme().shape[this.resolvedShape()], this.resolvedTheme().fill, this.animated() ? this.resolvedTheme().animated : '']
      .filter(Boolean)
      .join(' ')
  );

  /**
   * @description Inline width for the shapes, or null when the shape default applies.
   * @summary Numeric values become pixel lengths; non-empty strings pass through as CSS lengths.
   */
  protected readonly widthStyle = computed<string | null>(() => this.cssLength(this.width()));

  /**
   * @description Inline height for the shapes, or null when the shape default applies.
   * @summary Numeric values become pixel lengths; non-empty strings pass through as CSS lengths.
   */
  protected readonly heightStyle = computed<string | null>(() => this.cssLength(this.height()));

  /**
   * @description Composite class string of the status wrapper.
   * @summary Combines the wrapper theme slot with the caller `className`.
   */
  get elementClass(): string {
    return `${this.resolvedTheme().wrapper} ${this.className()}`.trim();
  }

  /**
   * @description Normalizes a width/height input into a CSS length.
   * @param {string | number | undefined} value Dimension input value.
   * @returns {string | null} CSS length, or null when the input is unset/blank.
   */
  private cssLength(value: string | number | undefined): string | null {
    if (typeof value === 'number') {
      return Number.isFinite(value) ? `${value}px` : null;
    }
    const trimmed = (value ?? '').trim();
    return trimmed ? trimmed : null;
  }
}
