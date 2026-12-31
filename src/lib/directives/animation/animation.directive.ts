/**
 * @module lib/directives/animation/animation.directive
 * @description Enter and leave animation directive driven by Angular's `animate.enter` and
 * `animate.leave` host bindings.
 * @summary Defines `DcfAnimationDirective` (`[dcfAnimation]`): the host element receives the CSS
 * classes of the resolved preset when Angular adds it to the DOM and when it removes it, so
 * Angular holds the removed element until its leave animation ends. The animation classes follow
 * the `@decaf-ts/styles` `dcf-animation-*` vocabulary (its animations sheet is loaded before the
 * local `src/assets/theme/utils/animation.scss` sheet); no Angular animations package is
 * involved.
 */
import { computed, Directive, input } from '@angular/core';
import {
  ANIMATION_DEFAULT_DIRECTION,
  ANIMATION_DEFAULT_PRESET,
  ANIMATION_DEFAULT_SIZE,
  ANIMATION_DEFAULT_SPEED,
  ANIMATION_DIRECTIONAL_PRESETS,
  animationChildClasses,
  animationClasses,
  isAnimationDirection,
  isAnimationPreset,
  isAnimationSize,
  isAnimationSpeed,
} from './config';
import type { AnimationDirection, AnimationPreset, AnimationSize, AnimationSpeed, IAnimationClasses } from './config';

/**
 * @description Animates the host element as it enters and leaves the DOM.
 * @summary Binds `animate.enter` and `animate.leave` on the host. An empty or unknown preset
 * falls back to the `animationDefault` input (itself falling back to `fade`); invalid size,
 * speed or direction values fall back to `small`, `medium` and `forward`. The preset is read when
 * the animation runs, so it can change while the host stays mounted. Angular removes the host
 * only after its own leave animation ends; nested elements are removed with it, so a surface
 * child gets its own `animationChild` preset, whose keyframes run on the host's direct children
 * inside the same window (a child animation that outlasts the host's is cut).
 * @example
 * ```html
 * @if (open()) {
 *   <div [dcfAnimation]="'fade'" [animationSpeed]="'fast'" [animationChild]="'scale'">
 *     <section>Content</section>
 *   </div>
 * }
 * ```
 * @class DcfAnimationDirective
 * @memberOf module:lib/directives/animation
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- selector fixed by the design (input-named attribute)
  selector: '[dcfAnimation]',
  standalone: true,
  host: {
    '[animate.enter]': 'enterAnimation',
    '[animate.leave]': 'leaveAnimation',
  },
})
export class DcfAnimationDirective {
  /**
   * @description Requested preset. Empty or unknown values fall back to `animationDefault`.
   */
  readonly dcfAnimation = input<AnimationPreset | ''>('');

  /**
   * @description Preset used when `dcfAnimation` is empty or unknown; a component sets its own
   * default here. Unknown values fall back to `fade`.
   */
  readonly animationDefault = input<AnimationPreset>(ANIMATION_DEFAULT_PRESET);

  /**
   * @description Size of the `slide-*` presets (`small`, `medium`, `full`); ignored by the other
   * presets. Unknown values fall back to `small`.
   */
  readonly animationSize = input<AnimationSize>(ANIMATION_DEFAULT_SIZE);

  /**
   * @description Speed of the animation (`fast`, `medium`, `slow`). Unknown values fall back to
   * `medium`.
   */
  readonly animationSpeed = input<AnimationSpeed>(ANIMATION_DEFAULT_SPEED);

  /**
   * @description Speed of the leave animation only. Empty or unknown follows `animationSpeed`;
   * ignored by `push` and `pull`, whose panes must move together.
   */
  readonly animationLeaveSpeed = input<AnimationSpeed | ''>('');

  /**
   * @description Direction of the directional presets (`push`, `pull`); ignored by the others.
   * Unknown values fall back to `forward`.
   */
  readonly animationDirection = input<AnimationDirection>(ANIMATION_DEFAULT_DIRECTION);

  /**
   * @description Preset played by the host's direct children (`> *`) together with the host's
   * own animation, for a fading scrim with a rising surface. Empty or unknown adds no child
   * animation; the host's animation still gates removal.
   */
  readonly animationChild = input<AnimationPreset | ''>('');

  /**
   * @description Class names bound to the host's `animate.enter` binding. A getter so the
   * classes are resolved when Angular starts the enter animation, not only when the host is
   * created.
   */
  get enterAnimation(): string {
    return this.classes().enter;
  }

  /**
   * @description Class names bound to the host's `animate.leave` binding. A getter so the
   * classes are resolved when Angular starts the leave animation.
   */
  get leaveAnimation(): string {
    return this.classes().leave;
  }

  private readonly preset = computed<AnimationPreset>(() => {
    const requested = this.dcfAnimation();
    if (isAnimationPreset(requested)) return requested;
    const fallback = this.animationDefault();
    return isAnimationPreset(fallback) ? fallback : ANIMATION_DEFAULT_PRESET;
  });

  private readonly size = computed<AnimationSize>(() => {
    const requested = this.animationSize();
    return isAnimationSize(requested) ? requested : ANIMATION_DEFAULT_SIZE;
  });

  private readonly speed = computed<AnimationSpeed>(() => {
    const requested = this.animationSpeed();
    return isAnimationSpeed(requested) ? requested : ANIMATION_DEFAULT_SPEED;
  });

  private readonly direction = computed<AnimationDirection>(() => {
    const requested = this.animationDirection();
    return isAnimationDirection(requested) ? requested : ANIMATION_DEFAULT_DIRECTION;
  });

  private readonly classes = computed<IAnimationClasses>(() => {
    const options = { size: this.size(), speed: this.speed(), direction: this.direction() };
    const preset = this.preset();
    const requestedChild = this.animationChild();
    const child = isAnimationPreset(requestedChild) ? requestedChild : null;
    const directional = [preset, child].some((key) => key && ANIMATION_DIRECTIONAL_PRESETS.includes(key));
    const leaveSpeed = this.animationLeaveSpeed();
    const leaveOptions =
      !directional && isAnimationSpeed(leaveSpeed) ? { ...options, speed: leaveSpeed } : options;
    const host = {
      enter: animationClasses(preset, options).enter,
      leave: animationClasses(preset, leaveOptions).leave,
    };
    if (!child) return host;
    return {
      enter: mergeClasses(host.enter, animationChildClasses(child, options).enter),
      leave: mergeClasses(host.leave, animationChildClasses(child, leaveOptions).leave),
    };
  });
}

function mergeClasses(...lists: string[]): string {
  const tokens = lists.flatMap((list) => list.split(' ').filter(Boolean));
  return [...new Set(tokens)].join(' ');
}
