/**
 * @module lib/directives/animation/config
 * @description Presets, sizes, speeds, directions and class names of {@link DcfAnimationDirective}.
 * @summary Lists the values the directive accepts, the pure mapping from a preset and its options
 * to the CSS classes bound to `animate.enter` and `animate.leave`, and the guards used to fall
 * back to the defaults on invalid runtime values. The animation classes follow the
 * `dcf-animation-*` vocabulary of `@decaf-ts/styles` (its animations sheet is loaded before the
 * local `src/assets/theme/utils/animation.scss` sheet, which declares only the classes and
 * durations that sheet does not provide).
 * @memberOf module:lib/directives/animation
 */

/**
 * @description Every preset the directive accepts.
 * @summary `fade`, the four `slide-*` moves and `scale-up`/`scale-down` come from the
 * `@decaf-ts/styles` animations sheet; `scale` (enters from scale 1.5 while fading), `push` and
 * `pull` (two-pane moves where one element enters while the swapped one leaves) are declared in
 * the local sheet under the same naming.
 * @const ANIMATION_PRESETS
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_PRESETS = [
  'fade',
  'slide-top',
  'slide-bottom',
  'slide-left',
  'slide-right',
  'scale',
  'scale-up',
  'scale-down',
  'push',
  'pull',
] as const;

/**
 * @description Name of one enter/leave preset.
 * @summary Union of every value in {@link ANIMATION_PRESETS}.
 * @type {AnimationPreset}
 * @memberOf module:lib/directives/animation/config
 */
export type AnimationPreset = (typeof ANIMATION_PRESETS)[number];

/**
 * @description Sizes of the `slide-*` presets.
 * @summary `small` and `medium` append their suffix to the class (`dcf-animation-slide-top-small`,
 * `dcf-animation-slide-top-medium`); `full` uses the class without a suffix
 * (`dcf-animation-slide-top`). The other presets ignore the size input.
 * @const ANIMATION_SIZES
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_SIZES = ['small', 'medium', 'full'] as const;

/**
 * @description Size of a `slide-*` preset.
 * @type {AnimationSize}
 * @memberOf module:lib/directives/animation/config
 */
export type AnimationSize = (typeof ANIMATION_SIZES)[number];

/**
 * @description Speeds the directive accepts.
 * @summary `fast` runs 0.15s in / 0.10s out; `medium` 0.25s / 0.15s; `slow` 0.4s / 0.25s.
 * `push` and `pull` use the enter time on leave too, so both swapped panes move together.
 * @const ANIMATION_SPEEDS
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_SPEEDS = ['fast', 'medium', 'slow'] as const;

/**
 * @description Speed of an animation.
 * @type {AnimationSpeed}
 * @memberOf module:lib/directives/animation/config
 */
export type AnimationSpeed = (typeof ANIMATION_SPEEDS)[number];

/**
 * @description Direction a directional preset runs along.
 * @summary `forward` enters the two panes from the end side; `back` reverses the move.
 * @const ANIMATION_DIRECTIONS
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_DIRECTIONS = ['forward', 'back'] as const;

/**
 * @description Direction of a directional preset.
 * @type {AnimationDirection}
 * @memberOf module:lib/directives/animation/config
 */
export type AnimationDirection = (typeof ANIMATION_DIRECTIONS)[number];

/**
 * @description Preset used when neither the requested value nor the component default is valid.
 * @const ANIMATION_DEFAULT_PRESET
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_DEFAULT_PRESET: AnimationPreset = 'fade';

/**
 * @description Size used when the bound size is not a valid member.
 * @const ANIMATION_DEFAULT_SIZE
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_DEFAULT_SIZE: AnimationSize = 'small';

/**
 * @description Speed used when the bound speed is not a valid member.
 * @const ANIMATION_DEFAULT_SPEED
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_DEFAULT_SPEED: AnimationSpeed = 'medium';

/**
 * @description Direction used when the bound direction is not a valid member.
 * @const ANIMATION_DEFAULT_DIRECTION
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_DEFAULT_DIRECTION: AnimationDirection = 'forward';

/**
 * @description Presets that append the direction to their class name.
 * @summary `push` and `pull` carry a direction in their class names; the other presets are
 * symmetric and ignore the direction input.
 * @const ANIMATION_DIRECTIONAL_PRESETS
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_DIRECTIONAL_PRESETS: readonly AnimationPreset[] = ['push', 'pull'];

/**
 * @description Presets that honour the size input.
 * @const ANIMATION_SLIDE_PRESETS
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_SLIDE_PRESETS: readonly AnimationPreset[] = [
  'slide-top',
  'slide-bottom',
  'slide-left',
  'slide-right',
];

/**
 * @description CSS class prefix shared by every animation class.
 * @const ANIMATION_CLASS_PREFIX
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_CLASS_PREFIX = 'dcf-animation';

/**
 * @description Prefix of the classes that animate the host's direct children (`> *`).
 * @const ANIMATION_CHILD_PREFIX
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_CHILD_PREFIX = `${ANIMATION_CLASS_PREFIX}-child`;

/**
 * @description Class that reverses a preset for its leave (from `@decaf-ts/styles`).
 * @const ANIMATION_REVERSE_CLASS
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_REVERSE_CLASS = `${ANIMATION_CLASS_PREFIX}-reverse`;

/**
 * @description Options that refine the class names of a preset.
 * @property {AnimationSize} [size] - Size of a `slide-*` preset; ignored by the others.
 * @property {AnimationSpeed} [speed] - Speed class (enter and leave durations).
 * @property {AnimationDirection} [direction] - Direction of `push` and `pull`; ignored by the others.
 * @interface IAnimationOptions
 * @memberOf module:lib/directives/animation/config
 */
export interface IAnimationOptions {
  readonly size?: AnimationSize;
  readonly speed?: AnimationSpeed;
  readonly direction?: AnimationDirection;
}

/**
 * @description The two CSS classes the directive binds to the host element.
 * @property {string} enter - Class list bound to `animate.enter`.
 * @property {string} leave - Class list bound to `animate.leave`.
 * @interface IAnimationClasses
 * @memberOf module:lib/directives/animation/config
 */
export interface IAnimationClasses {
  readonly enter: string;
  readonly leave: string;
}

/**
 * @description Checks whether a value is a supported preset.
 * @param {unknown} value - Value to check.
 * @return {boolean} `true` when the value is a member of {@link ANIMATION_PRESETS}.
 * @function isAnimationPreset
 * @memberOf module:lib/directives/animation/config
 */
export function isAnimationPreset(value: unknown): value is AnimationPreset {
  return (ANIMATION_PRESETS as readonly unknown[]).includes(value);
}

/**
 * @description Checks whether a value is a supported size.
 * @param {unknown} value - Value to check.
 * @return {boolean} `true` when the value is a member of {@link ANIMATION_SIZES}.
 * @function isAnimationSize
 * @memberOf module:lib/directives/animation/config
 */
export function isAnimationSize(value: unknown): value is AnimationSize {
  return (ANIMATION_SIZES as readonly unknown[]).includes(value);
}

/**
 * @description Checks whether a value is a supported speed.
 * @param {unknown} value - Value to check.
 * @return {boolean} `true` when the value is a member of {@link ANIMATION_SPEEDS}.
 * @function isAnimationSpeed
 * @memberOf module:lib/directives/animation/config
 */
export function isAnimationSpeed(value: unknown): value is AnimationSpeed {
  return (ANIMATION_SPEEDS as readonly unknown[]).includes(value);
}

/**
 * @description Checks whether a value is a supported direction.
 * @param {unknown} value - Value to check.
 * @return {boolean} `true` when the value is a member of {@link ANIMATION_DIRECTIONS}.
 * @function isAnimationDirection
 * @memberOf module:lib/directives/animation/config
 */
export function isAnimationDirection(value: unknown): value is AnimationDirection {
  return (ANIMATION_DIRECTIONS as readonly unknown[]).includes(value);
}

/**
 * @description Resolves the enter and leave class lists for a preset and its options.
 * @summary Enter is the preset class plus the speed class; leave is the same preset class plus
 * the speed class and `dcf-animation-reverse`, except `push` and `pull`, whose leave uses the
 * `-leave` class of their own motion. Invalid option values fall back to the defaults.
 * @param {AnimationPreset} preset - Resolved preset.
 * @param {IAnimationOptions} [options] - Size, speed and direction; invalid values use the defaults.
 * @return {IAnimationClasses} The enter and leave class lists.
 * @function animationClasses
 * @memberOf module:lib/directives/animation/config
 */
export function animationClasses(preset: AnimationPreset, options: IAnimationOptions = {}): IAnimationClasses {
  return classPair(ANIMATION_CLASS_PREFIX, preset, options);
}

/**
 * @description Resolves the child class lists for a preset and its options.
 * @summary The child classes animate the direct children of the host (`> *`) with the same
 * keyframes, size, speed and direction as the preset; they are paired with the host classes
 * through the `animationChild` input. The host's own animation still gates removal, so a child
 * animation that outlasts it is cut when the host is removed.
 * @param {AnimationPreset} preset - Resolved child preset.
 * @param {IAnimationOptions} [options] - Size, speed and direction; invalid values use the defaults.
 * @return {IAnimationClasses} The enter and leave child class lists.
 * @function animationChildClasses
 * @memberOf module:lib/directives/animation/config
 */
export function animationChildClasses(preset: AnimationPreset, options: IAnimationOptions = {}): IAnimationClasses {
  return classPair(ANIMATION_CHILD_PREFIX, preset, options);
}

function classPair(prefix: string, preset: AnimationPreset, options: IAnimationOptions): IAnimationClasses {
  const size = isAnimationSize(options.size) ? options.size : ANIMATION_DEFAULT_SIZE;
  const speed = isAnimationSpeed(options.speed) ? options.speed : ANIMATION_DEFAULT_SPEED;
  const direction = isAnimationDirection(options.direction) ? options.direction : ANIMATION_DEFAULT_DIRECTION;
  const base = `${prefix}-${animationKey(preset, size, direction)}`;
  const speedClass = `${ANIMATION_CLASS_PREFIX}-${speed}`;
  if (ANIMATION_DIRECTIONAL_PRESETS.includes(preset)) {
    return { enter: `${base} ${speedClass}`, leave: `${base}-leave ${speedClass}` };
  }
  return {
    enter: `${base} ${speedClass}`,
    leave: `${base} ${speedClass} ${ANIMATION_REVERSE_CLASS}`,
  };
}

function animationKey(preset: AnimationPreset, size: AnimationSize, direction: AnimationDirection): string {
  if (ANIMATION_DIRECTIONAL_PRESETS.includes(preset)) return `${preset}-${direction}`;
  if (ANIMATION_SLIDE_PRESETS.includes(preset) && size !== 'full') return `${preset}-${size}`;
  return preset;
}
