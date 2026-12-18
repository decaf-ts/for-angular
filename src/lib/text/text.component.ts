/**
 * @module lib/text
 * @description Standalone text primitive component.
 * @summary Exposes {@link DcfTextComponent}, a semantic inline text element with color, size,
 * case transform and partial theme override support.
 */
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
import { Dynamic } from '../engine/decorators';
import { NgxMediaService } from '../services/media/media.service';
import { AngularEngineKeys } from '../shared/constants';
import { mergeTheme } from '../shared/helpers';
import type { IDecafComponent } from '../shared/interfaces';
import type { ITextTheme, TextColor, TextSize, TextTransform } from './theme';
import { textTheme } from './theme';

/**
 * @description Inline text primitive with semantic color, size and transform classes.
 * @summary Renders projected content (or `content`) inside a single inline element. Defaults to
 * the primary color, no size class and no transform; `theme` overrides any slot one level deep.
 * @class DcfTextComponent
 * @example
 * ```html
 * <ngx-decaf-text color="error" size="medium" transform="uppercase">Alert</ngx-decaf-text>
 * ```
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-text',
  standalone: true,
  imports: [],
  templateUrl: './text.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfTextComponent implements IDecafComponent {
  private readonly elementRef = inject(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description Semantic text color; defaults to `primary`. */
  readonly color = input<TextColor>('primary');

  /** @description Text size preset; defaults to `none` (no size class). */
  readonly size = input<TextSize>('none');

  /** @description Text case transform; defaults to `none`. */
  readonly transform = input<TextTransform>('none');

  /** @description Optional text content; projected content wins when empty. */
  readonly content = input<string | undefined>(undefined);

  /** @description Additional CSS classes appended to the text element. */
  readonly className = input<string>('');

  /** @description Stable identifier applied to the rendered text element. */
  readonly uid = input<string>('');

  /** @description Current locale identifier for the component. */
  readonly locale = model<string>('');

  /** @description Whether the component is refreshing its data. */
  readonly refreshing = model<boolean>(false);

  /** @description Whether the dark palette toggling is enabled; defaults to `true`. */
  readonly enableDarkMode = input<boolean>(true);

  /** @description Consumer theme override input; merged one level deep over {@link textTheme}. */
  readonly theme = input<Partial<ITextTheme>>();

  /** @description Effective theme map: {@link textTheme} merged with the consumer `theme` override. */
  protected readonly resolvedTheme = computed<ITextTheme>(() => mergeTheme<ITextTheme>(textTheme, this.theme()));

  /** @description Resolved class string for the text element. */
  readonly elementClass = computed<string>(() => {
    const theme = this.resolvedTheme();
    return [theme.base, theme.color[this.color()], theme.size[this.size()], theme.transform[this.transform()], this.className()]
      .filter(Boolean)
      .join(' ');
  });

  constructor() {
    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
