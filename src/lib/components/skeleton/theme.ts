/**
 * @module lib/components/skeleton/theme
 * @description Theme of the skeleton component.
 * @summary Holds the shape union, the default screen-reader label catalog key and the class map
 * consumed by {@link DcfSkeletonComponent} at `lib/components/skeleton`.
 */

/**
 * @description Shapes rendered by {@link DcfSkeletonComponent}.
 * @summary `text` renders one or more text-line bars, `rect` a rounded rectangle block and
 * `circle` a round avatar placeholder. Sizes come from the `width`/`height` inputs or the
 * shape's default classes.
 * @typeDef SkeletonShape
 * @memberOf module:lib/components/skeleton/theme
 */
export type SkeletonShape = 'text' | 'rect' | 'circle';

/**
 * @description i18n catalog key resolved as the default screen-reader loading label.
 * @summary Read through `NgxTranslateService` when the `label` input is unset, so the announced
 * text follows the active locale (`component.skeleton.loading`).
 * @const skeletonLoadingKey
 * @type {string}
 * @memberOf module:lib/components/skeleton/theme
 */
export const skeletonLoadingKey = 'component.skeleton.loading';

/**
 * @description Class map describing the visual contract of the skeleton.
 * @summary Every slot is a plain Tailwind class string keyed by the shape union, so the compiler
 * forces every {@link SkeletonShape} member to be covered. Only Tailwind utilities are used: the
 * pulse animation is `animate-pulse`, disabled under `prefers-reduced-motion` by the global guard
 * and by `motion-reduce:animate-none`.
 * @property {string} wrapper - Layout classes of the `role="status"` wrapper.
 * @property {Readonly<Record<SkeletonShape, string>>} shape - Default box classes of each shape
 * (size and radius); the `width`/`height` inputs override the size through inline styles.
 * @property {string} fill - Surface color of every placeholder shape, with its dark palette pair.
 * @property {string} animated - Pulse animation applied while `animated` is true.
 * @interface ISkeletonTheme
 * @memberOf module:lib/components/skeleton/theme
 */
export interface ISkeletonTheme {
  readonly wrapper: string;
  readonly shape: Readonly<Record<SkeletonShape, string>>;
  readonly fill: string;
  readonly animated: string;
}

/**
 * @description Theme of the skeleton component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link SkeletonShape} is covered by `shape`.
 * @const skeletonTheme
 * @type {ISkeletonTheme}
 * @memberOf module:lib/components/skeleton/theme
 */
export const skeletonTheme = {
  wrapper: 'flex flex-col gap-2',
  shape: {
    text: 'h-[calc(var(--dcf-control-height)*7/18)] w-full rounded',
    rect: 'h-(--dcf-control-height) w-full rounded-md',
    circle: 'size-[calc(var(--dcf-control-height)*2)] rounded-full',
  },
  fill: 'bg-gray-200 dark:bg-gray-700',
  animated: 'animate-pulse motion-reduce:animate-none',
} as const satisfies ISkeletonTheme;
