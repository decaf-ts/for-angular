/**
 * @module lib/components/container/theme
 * @description Theme constants for the container component.
 * @summary Holds the per-size width modifier classes consumed by {@link DcfContainerComponent} at
 * `lib/components/container`.
 */
import type { ElementSize } from '../../shared/types';

export const ContainerVerticalPaddingClass = 'py-3.75 min-[640px]:py-7.5 min-[992px]:py-10';

export type ContainerSizes = 'xsmall' | 'small' | 'large' | 'xlarge' | 'expand';

export const ContainerVerticalPaddingClasses: Record<ContainerSizes, string> = {
  xsmall: 'py-3.75',
  small: 'py-7.5',
  large: 'py-10',
  xlarge: 'py-12.5',
  expand: ContainerVerticalPaddingClass,
};

/**
 * @description Container width modifier class for each supported {@link ElementSize}.
 * @summary Maps the sizes that have a `dcf-container-*` modifier in the theme's
 * `container.scss`. Sizes without a dedicated modifier (`medium`, `default`, `block`, `half`,
 * `full`, `auto`, `2xlarge`) resolve to `undefined` and the container keeps its default
 * `1200px` max-width.
 */
export const ContainerSizeClasses: Partial<Record<ContainerSizes, string>> = {
  xsmall: 'dcf-container-xsmall',
  small: 'dcf-container-small',
  large: 'dcf-container-large',
  xlarge: 'dcf-container-xlarge',
  expand: 'dcf-container-expand',
};


/**
 * @description Class map of the container component.
 * @summary Exposes the width and vertical padding maps as theme slots so consumers can override them through the `theme` input.
 * @interface IContainerTheme
 * @memberOf module:lib/components/container/theme
 */
export interface IContainerTheme {
  readonly size: Readonly<Partial<Record<ContainerSizes, string>>>;
  readonly verticalPadding: Readonly<Record<ContainerSizes, string>>;
}

/**
 * @description Default theme of the container component.
 * @const containerTheme
 * @type {IContainerTheme}
 * @memberOf module:lib/components/container/theme
 */
export const containerTheme: IContainerTheme = {
  size: ContainerSizeClasses,
  verticalPadding: ContainerVerticalPaddingClasses,
};
