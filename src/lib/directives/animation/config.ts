/**
 * @module lib/directives/animation/config
 * @description Presets, directions and class names of {@link DcfAnimationDirective}.
 * @summary Lists the enter and leave presets the directive accepts, the direction the
 * directional presets run along, and the pure mapping from a preset to the two CSS classes the
 * directive binds to `animate.enter` and `animate.leave`. The classes and their keyframes live
 * in the global `src/assets/theme/utils/animation.scss` sheet.
 * @memberOf module:lib/directives/animation
 */

/**
 * @description Every preset the directive accepts.
 * @summary `fade` and `rise` are the dialog's enter/leave feel; `fade-up` is the Flipboard list
 * entrance; `scale`, `slide`, `push` and `pull` are the Flipboard two-pane moves, where `push`
 * and `pull` animate a pair of swapped elements (one entering while the other leaves).
 * @const ANIMATION_PRESETS
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_PRESETS = ['fade', 'rise', 'fade-up', 'scale', 'slide', 'push', 'pull'] as const;

/**
 * @description Name of one enter/leave preset.
 * @summary Union of every value in {@link ANIMATION_PRESETS}; a component narrows it with
 * `Extract<AnimationPreset, 'fade' | 'rise'>`.
 * @type {AnimationPreset}
 * @memberOf module:lib/directives/animation/config
 */
export type AnimationPreset = (typeof ANIMATION_PRESETS)[number];

/**
 * @description Direction a directional preset runs along.
 * @summary `forward` enters from the end side while the leaving element drifts to the start
 * side; `back` reverses the move.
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
 * @description Direction used when the bound direction is not a valid member.
 * @const ANIMATION_DEFAULT_DIRECTION
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_DEFAULT_DIRECTION: AnimationDirection = 'forward';

/**
 * @description Presets whose enter and leave offsets change with direction.
 * @summary `slide`, `push` and `pull` carry a direction in their class names; the other presets
 * are symmetric and ignore the direction input.
 * @const ANIMATION_DIRECTIONAL_PRESETS
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_DIRECTIONAL_PRESETS: readonly AnimationPreset[] = ['slide', 'push', 'pull'];

/**
 * @description CSS class prefix shared by every animation class in the global sheet.
 * @const ANIMATION_CLASS_PREFIX
 * @memberOf module:lib/directives/animation/config
 */
export const ANIMATION_CLASS_PREFIX = 'dcf-anim';

/**
 * @description The two CSS classes the directive binds to the host element.
 * @property {string} enter - Class bound to `animate.enter`.
 * @property {string} leave - Class bound to `animate.leave`.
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
 * @description Resolves the enter and leave class names for a preset and direction.
 * @summary Directional presets include the direction in the class name
 * (`dcf-anim-<preset>-<direction>-enter`); the others use `dcf-anim-<preset>-enter`. The names
 * mirror the classes declared in `src/assets/theme/utils/animation.scss`.
 * @param {AnimationPreset} preset - Resolved preset.
 * @param {AnimationDirection} [direction] - Resolved direction; ignored by symmetric presets.
 * @return {IAnimationClasses} The enter and leave class names.
 * @function animationClasses
 * @memberOf module:lib/directives/animation/config
 */
export function animationClasses(
  preset: AnimationPreset,
  direction: AnimationDirection = ANIMATION_DEFAULT_DIRECTION
): IAnimationClasses {
  const key = animationKey(preset, direction);
  return {
    enter: `${ANIMATION_CLASS_PREFIX}-${key}-enter`,
    leave: `${ANIMATION_CLASS_PREFIX}-${key}-leave`,
  };
}

/**
 * @description Resolves the child class names for a preset and direction.
 * @summary The child classes animate the direct children of the host (`> *`) with the same
 * keyframes as the preset; they are paired with the host classes through the `animationChild`
 * input. The host's own animation still gates removal, so a child animation that outlasts it is
 * cut when the host is removed.
 * @param {AnimationPreset} preset - Resolved child preset.
 * @param {AnimationDirection} [direction] - Resolved direction; ignored by symmetric presets.
 * @return {IAnimationClasses} The enter and leave child class names.
 * @function animationChildClasses
 * @memberOf module:lib/directives/animation/config
 */
export function animationChildClasses(
  preset: AnimationPreset,
  direction: AnimationDirection = ANIMATION_DEFAULT_DIRECTION
): IAnimationClasses {
  const key = animationKey(preset, direction);
  return {
    enter: `${ANIMATION_CLASS_PREFIX}-child-${key}-enter`,
    leave: `${ANIMATION_CLASS_PREFIX}-child-${key}-leave`,
  };
}

function animationKey(preset: AnimationPreset, direction: AnimationDirection): string {
  return ANIMATION_DIRECTIONAL_PRESETS.includes(preset) ? `${preset}-${direction}` : preset;
}
