/**
 * @module lib/components/spinner
 * @description First-party spinner primitive with an `ion-spinner`-compatible API.
 * @summary Renders pure SVG/CSS loading indicators in three designs (`crescent`, `dots`,
 * `pulse`), mirroring the `ion-spinner` inputs (`name`, `color`, `duration`, `paused`) while
 * improving on it with the Flowbite accessibility contract: a `role="status"` wrapper, a
 * decorative (`aria-hidden`) svg and an `sr-only` loading announcement resolved from the
 * `label` input or the `component.spinner.loading` catalog key.
 */

import { NgClass } from '@angular/common';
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
import { AngularEngineKeys } from '../../shared/constants';
import { NgxTranslateService } from '../../services/translate/translate.service';
import { ElementColor } from '../../shared/types';
import type { IDecafComponent } from '../../shared/interfaces';
import { spinnerLoadingKey, spinnerTheme } from './theme';
import type { ISpinnerTheme, SpinnerName, SpinnerSize } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Spinner component rendering animated loading indicators with the `ion-spinner` input contract.
 * @summary `name` selects the design (`crescent` rotating ring arc by default, `dots` hopping
 * circles, `pulse` breathing circle), `color` the semantic palette applied to the svg through
 * `currentColor`, `duration` the animation length in milliseconds and `paused` the play state.
 * The wrapper carries `role="status"` and an `sr-only` announcement: the `label` input when set,
 * otherwise the translated `component.spinner.loading` catalog value. Size follows the wrapper
 * box (`size.default` preset, 24px, when no size is passed); pass `size="small"|"large"` or
 * `className="h-8 w-8"` to scale it.
 * @class DcfSpinnerComponent
 * @example
 * <ngx-decaf-spinner color="primary" />
 * <ngx-decaf-spinner name="dots" color="success" />
 * <ngx-decaf-spinner name="pulse" [duration]="2000" [paused]="true" />
 * <ngx-decaf-spinner label="Fetching records..." color="info" className="h-8 w-8" />
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-spinner',
  imports: [NgClass],
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfSpinnerComponent implements IDecafComponent {
  /**
   * @description Additional classes appended to the status wrapper.
   * @summary Lets callers extend the generated utility classes; `h-*`/`w-*` utilities resize the
   * spinner box (the `size.default` preset, 24px, when no size is passed) because the svg fills
   * the wrapper.
   */
  className = input<string>('');

  /**
   * @description Whether the component reacts to the active color scheme.
   * @summary Mirrors the `enableDarkMode` input of `NgxBaseDirective`: when true the dark palette
   * class follows the media service signal on the host element.
   */
  enableDarkMode = input<boolean>(true);

  /**
   * @description Semantic palette color painted on the spinner.
   * @summary Applies the palette's `text-*` classes to the wrapper; the svg inherits the paint
   * through `currentColor`, so strokes and fills follow in every variant.
   */
  color = input<ElementColor>('primary');

  /**
   * @description Animation duration in milliseconds; mirrors the `ion-spinner` prop.
   * @summary Bound as `animation-duration` on the animated element(s). Unset keeps the design's
   * default duration.
   */
  duration = input<number | undefined>();

  /**
   * @description Spinner design to render; mirrors the `ion-spinner` prop.
   * @summary `crescent` (default) the rotating ring arc, `dots` three hopping circles, `pulse` a
   * breathing circle. Unknown names fall back to `crescent`.
   */
  name = input<SpinnerName>('crescent');

  /**
   * @description Whether the animation is paused; mirrors the `ion-spinner` prop.
   * @summary Toggles `animation-play-state` between `paused` and `running` on the animated
   * element(s).
   */
  paused = input<boolean>(false);

  /**
   * @description Screen-reader loading text; defaults to the translated catalog value.
   * @summary Rendered inside the visually hidden announcement span. When unset, the
   * `component.spinner.loading` catalog key is resolved through the translate service.
   */
  label = input<string | undefined>();

  /**
   * @description Named size of the spinner box.
   * @summary Applies the preset width/height pair from the theme's `size` map; a numeric value
   * is used as explicit pixel dimensions instead. The spinner is square, so one input controls
   * both width and height across every variant.
   *
   * @type {InputSignal<SpinnerSize | number | undefined>}
   * @memberOf DcfSpinnerComponent
   */
  size = input<SpinnerSize | number>();

  /**
   * @description Stroke weight of the spinner elements.
   * @summary Drives the crescent stroke width (track and arc) and the dots radius; ignored by
   * the pulse variant. Defaults to 2. Values large enough to overflow the 24-unit viewBox are
   * compensated by shrinking the crescent radius so the stroke never clips.
   *
   * @type {InputSignal<number>}
   * @default 2
   * @memberOf DcfSpinnerComponent
   */
  stroke = input<number>(2);

  /**
   * @description Template class slots of the spinner component.
   * @summary Carries the theme map consumed by the template (wrapper box, svg size, semantic
   * colors and per-variant animation classes).
   * @type {ISpinnerTheme}
   * @memberOf DcfSpinnerComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ISpinnerTheme>>}
   */
  readonly theme = input<Partial<ISpinnerTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ISpinnerTheme>}
   */
  protected readonly resolvedTheme = computed<ISpinnerTheme>(() => mergeTheme<ISpinnerTheme>(spinnerTheme, this.theme()));

  /**
   * @description Translate service used to resolve the default screen-reader label.
   * @summary Falls back to the raw catalog key when the host application registers no
   * translation backend.
   */
  private readonly translateService = inject(NgxTranslateService);

  /**
   * @description Host element reference used for dark palette class synchronization.
   * @summary Lets the media service toggle the dark palette class on the spinner host.
   */
  private readonly elementRef = inject(ElementRef);

  /**
   * @description Media service used to observe the active color scheme.
   * @summary Source of the dark-mode signal consumed by the constructor effect.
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
   * @description Spinner name actually rendered, with the unknown-name fallback applied.
   * @summary Values outside the {@link SpinnerName} union resolve to `crescent`, mirroring how
   * the icon falls back to the primary palette for non-palette colors.
   */
  protected readonly resolvedName = computed<SpinnerName>(() =>
    this.resolvedTheme().variants[this.name()] ? this.name() : 'crescent'
  );

  /**
   * @description Resolved loading announcement for the `sr-only` span.
   * @summary The `label` input wins; otherwise the `component.spinner.loading` catalog value is
   * resolved synchronously through the translate service.
   */
  protected readonly resolvedLabel = computed<string>(
    () => this.label() ?? (this.translateService.instant(spinnerLoadingKey) as string)
  );

  /**
   * @description Classes of the rendered svg for the current variant.
   * @summary Joins the svg size slot with the crescent rotation class; the dots and pulse
   * animations are applied to their inner circles instead of the svg box.
   */
  protected readonly svgClasses = computed(() => {
    const animation = this.resolvedName() === 'crescent' ? ` ${this.resolvedTheme().variants.crescent}` : '';
    return `${this.resolvedTheme().svg}${animation}`;
  });

  /**
   * @description Classes applied to the wrapper for the current named size.
   * @summary Empty when the `size` input carries a numeric pixel value (explicit styles win);
   * an unset `size` returns the theme's `size.default` preset, and a named size its own entry.
   */
  protected readonly sizeClasses = computed<string>(() => {
    const size = this.size();
    return typeof size === 'number' ? '' : size ? this.resolvedTheme().size[size] : this.resolvedTheme().size.default;
  });

  /**
   * @description Ring radius of the crescent for the current stroke.
   * @summary Shrinks as the stroke grows so the stroke stays inside the 24-unit viewBox.
   */
  protected readonly crescentRadius = computed<number>(() => 12 - this.stroke() / 2 - 0.5);

  /**
   * @description Arc path of the crescent for the current radius.
   * @summary A quarter-arc starting at the top of the ring, drawn clockwise to the right side.
   */
  protected readonly crescentArcPath = computed<string>(() => {
    const r = this.crescentRadius();
    return `M 12 ${12 - r} a ${r} ${r} 0 0 1 ${r} ${r}`;
  });

  /**
   * @description Explicit pixel dimensions when `size` carries a number.
   * @summary Applied as width/height styles on the wrapper; null bindings render no style.
   */
  protected readonly pixelSize = computed<number | null>(() => {
    const size = this.size();
    return typeof size === 'number' ? size : null;
  });

  /**
   * @description Value of the `animation-play-state` style for the animated element(s).
   * @summary `paused` renders `paused`; the default renders `running`.
   */
  protected readonly playState = computed<'paused' | 'running'>(() => (this.paused() ? 'paused' : 'running'));

  /**
   * @description Computed Tailwind class string for the current spinner presentation inputs.
   * @summary Combines the wrapper box classes with the semantic color classes and the
   * caller-supplied classes so the template stays synchronized with the component inputs.
   * @return {string} CSS classes for the status wrapper element.
   */
  get elementClass(): string {
    return `${this.resolvedTheme().base} ${this.resolvedTheme().color[this.color()]} ${this.className()}`.trim();
  }
}
