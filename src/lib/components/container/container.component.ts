/**
 * @module lib/components/container/container.component
 * @description Layout container component.
 * @summary Ports the upstream ContainerComponent to the local `Dcf` conventions: a UIKit-style
 * content container (`dcf-container` theme utility) with width size modifiers, optional flex
 * positioning of its content and a fullscreen (viewport height) mode. The upstream custom SCSS
 * and template were discarded in favor of the theme's `container.scss` and the markup published
 * in the UIKit container documentation (a single `<div class="uk-container">`).
 */

import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';
import { ElementSizes } from '@decaf-ts/ui-decorators';
import { Dynamic } from '../../engine/decorators';
import type { IDecafComponent } from '../../shared/interfaces';
import type { ElementSize, FlexPosition } from '../../shared/types';
import type { ContainerSizes, IContainerTheme } from './theme';
import { ContainerSizeClasses, ContainerVerticalPaddingClass, containerTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Flexible layout container component.
 * @summary Provides a UIKit-style container for organizing content with configurable width,
 * flex positioning and fullscreen behavior. It serves as a foundational building block for
 * creating consistent layouts across the application.
 *
 * @param {string} className - Additional CSS classes to apply to the container.
 * @param {FlexPosition} position - Flex positioning of container content.
 * @param {boolean} flex - Whether to use flex layout.
 * @param {boolean} fullscreen - Whether the container should take up full viewport height.
 * @param {ElementSize} size - Size preset for the container width.
 *
 * @example
 * ```html
 * <ngx-decaf-container size="small" [flex]="true" position="center">
 *   <div>Content</div>
 * </ngx-decaf-container>
 * ```
 *
 * @class DcfContainerComponent
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-container',
  standalone: true,
  imports: [],
  templateUrl: './container.component.html',
  styleUrl: './container.component.scss',
  // Utility classes must also style projected content and caller elements.
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfContainerComponent implements IDecafComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<IContainerTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<IContainerTheme>(() => mergeTheme<IContainerTheme>(containerTheme, this.theme()));

  /**
   * @description Additional CSS classes appended to the container.
   * @summary Lets callers extend or override the generated utility classes.
   */
  className = input<string>('');

  /**
   * @description Flex positioning of the container's content.
   * @summary Controls how child elements are positioned within the container when flex layout
   * is enabled. Only the positions with a matching `dcf-flex-*` utility (left, center, right,
   * between, around) produce styling; others resolve to an inert class.
   *
   * @default 'center'
   */
  position = input<FlexPosition>('center');

  /**
   * @description Determines if the container should use flex layout.
   * @summary When true, applies the `dcf-flex` and `dcf-flex-{position}` classes to the
   * container so child elements are laid out and positioned by flexbox. When false, the
   * container uses standard block layout.
   *
   * @default true
   */
  flex = input<boolean>(true);

  /**
   * @description Controls the container's vertical padding.
   * @summary `true` applies responsive padding, `false` omits it, and a container size selects
   * its matching padding scale. `expand` keeps the responsive padding.
   *
   * @default 'small'
   */
  verticalPadding = input<boolean | ContainerSizes>(ElementSizes.small);

  /**
   * @description Determines if the container should take up the full viewport height.
   * @summary When true, applies the `min-h-screen` utility so the container fills the
   * viewport vertically — useful for full-screen layouts.
   *
   * @default false
   */
  fullscreen = input<boolean>(false);

  /**
   * @description Size preset for the container width.
   * @summary Controls the max-width of the container using the theme's `dcf-container-*`
   * size modifiers: `xsmall` (750px), `small` (900px), `large` (1400px), `xlarge` (1600px)
   * and `expand` (no max-width). Sizes without a dedicated modifier keep the default
   * `1200px` max-width.
   *
   * @default 'expand'
   */
  size = input<ContainerSizes>(ElementSizes.expand);

  /**
   * @description Resolves the class list applied to the container element.
   * @summary Combines the base container class, the size modifier, the flex and position
   * utilities, the fullscreen utility and the caller's `className`. Deliberately a getter:
   * the `[class]` styling binding does not unwrap signal values.
   *
   * @return {string} The classes applied to the container element.
   */
  get elementClass(): string {
    const sizeClass = this.resolvedTheme().size[this.size()] ?? '';
    const verticalPadding = this.verticalPadding();
    const verticalPaddingClass =
      typeof verticalPadding === 'boolean'
        ? verticalPadding
          ? ContainerVerticalPaddingClass
          : ''
        : this.resolvedTheme().verticalPadding[verticalPadding];
    const flexClass = this.flex() ? `dcf-flex dcf-flex-${this.position()}` : '';
    const fullscreenClass = this.fullscreen() ? 'min-h-screen' : '';

    return `dcf-container ${sizeClass} ${verticalPaddingClass} ${flexClass} ${fullscreenClass} ${this.className()}`.trim();
  }
}
