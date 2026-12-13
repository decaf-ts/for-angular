/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
 * @description Built-in pluggable focus/attention strategies.
 * @summary `FadeFocusStrategy` blurs and dims everything outside the
 * whitelisted targets, while `HighlightFocusStrategy` keeps the page readable and
 * draws a highlight border around each target. Both are selected at scenario level
 * and may be overridden per step.
 */

import { resolveTutorialAction } from './storyboard-tutorial.completion';
import {
  TUTORIAL_FADE_CLASS,
  TUTORIAL_FADE_TARGET_CLASS,
  TUTORIAL_HIGHLIGHT_CLASS,
  TUTORIAL_HIGHLIGHT_TARGET_CLASS,
  TUTORIAL_SPOTLIGHT_ARROW_CLASS,
  TUTORIAL_SPOTLIGHT_BADGE_CLASS,
  TUTORIAL_SPOTLIGHT_CLASS,
  TUTORIAL_SPOTLIGHT_HINT_CLASS,
  TUTORIAL_SPOTLIGHT_LAYER_CLASS,
  TUTORIAL_SPOTLIGHT_OUTLINE_CLASS,
  TUTORIAL_SPOTLIGHT_TARGET_CLASS,
} from './theme';
import type {
  StoryboardTutorialLabels,
  TutorialContext,
  TutorialFocusContext,
  TutorialFocusStrategy,
} from './storyboard-tutorial.types';

/**
 * @description Focus strategy that fades/blurs everything but the targets.
 * @summary Adds a backdrop blur to the blocking overlay so all page content
 * outside the whitelisted target holes appears faded, and marks the targets as
 * focused so they stay crisp above the overlay.
 * @class FadeFocusStrategy
 * @implements {TutorialFocusStrategy}
 * @template C the tutorial context type
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
 */
export class FadeFocusStrategy<C extends TutorialContext = TutorialContext> implements TutorialFocusStrategy<C> {
  /** @inheritdoc */
  readonly name: string = 'fade';

  /**
   * @description Applies the fade/blur attention effect.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  apply(context: TutorialFocusContext<C>): void {
    context.overlay.classList.add(TUTORIAL_FADE_CLASS);
    context.targets.forEach((target) => target.classList.add(TUTORIAL_FADE_TARGET_CLASS));
  }

  /**
   * @description Removes the fade/blur attention effect.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  clear(context: TutorialFocusContext<C>): void {
    context.overlay.classList.remove(TUTORIAL_FADE_CLASS);
    context.targets.forEach((target) => target.classList.remove(TUTORIAL_FADE_TARGET_CLASS));
  }
}

/**
 * @description Focus strategy that draws a border around the targets.
 * @summary Dims the overlay and applies a highlight border to each whitelisted
 * target, leaving the rest of the page visible but inactive.
 * @class HighlightFocusStrategy
 * @implements {TutorialFocusStrategy}
 * @template C the tutorial context type
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
 */
export class HighlightFocusStrategy<C extends TutorialContext = TutorialContext> implements TutorialFocusStrategy<C> {
  /** @inheritdoc */
  readonly name: string = 'highlight';

  /**
   * @description Applies the highlight-border attention effect.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  apply(context: TutorialFocusContext<C>): void {
    context.overlay.classList.add(TUTORIAL_HIGHLIGHT_CLASS);
    context.targets.forEach((target) => target.classList.add(TUTORIAL_HIGHLIGHT_TARGET_CLASS));
  }

  /**
   * @description Removes the highlight-border attention effect.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  clear(context: TutorialFocusContext<C>): void {
    context.overlay.classList.remove(TUTORIAL_HIGHLIGHT_CLASS);
    context.targets.forEach((target) => target.classList.remove(TUTORIAL_HIGHLIGHT_TARGET_CLASS));
  }
}

/**
 * @description Human-readable verb for an action type, used by the guide hint.
 * @summary Returns the host-provided translated hint when the context carries
 * one, otherwise the English default. Kept tiny and dependency-free so the
 * strategy works in any host.
 * @param action the step's declared interaction, when any.
 * @param labels resolved tutorial labels carrying the translated hints.
 * @returns the hint label, e.g. `Click here`, `Type here` or `Press Enter`.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
 */
export function tutorialActionHint(
  action?: { type?: string; keys?: string | string[] },
  labels?: StoryboardTutorialLabels
): string {
  switch (action?.type) {
    case 'input':
      return labels?.hintType ?? 'Type here';
    case 'keys': {
      const keys = Array.isArray(action.keys) ? action.keys : action.keys ? [action.keys] : [];
      return keys.length
        ? (labels?.hintPressKey ?? 'Press {keys}').replace('{keys}', keys.join(' + '))
        : (labels?.hintPress ?? 'Press a key');
    }
    case 'drag':
      return labels?.hintDrag ?? 'Drag here';
    case 'click':
    default:
      return labels?.hintClick ?? 'Click here';
  }
}

/**
 * @description Focus strategy that spotlights targets with a numbered callout.
 * @summary Dims the page through the blocking overlay and, for every
 * whitelisted target, draws a highlighted rectangle, a numbered badge, a
 * pointer arrow and a "click here / type here / press …" hint that explains the
 * expected interaction. Unlike {@link HighlightFocusStrategy}, which only adds a
 * border, the spotlight renders its own fixed layer so the callout cannot be
 * clipped by a target's `overflow` and stays aligned while scrolling. Targets
 * are numbered with the step's one-based guide position. This is the default
 * focus strategy for the harness user-guide scenario.
 * @class SpotlightFocusStrategy
 * @implements {TutorialFocusStrategy}
 * @template C the tutorial context type
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
 */
export class SpotlightFocusStrategy<C extends TutorialContext = TutorialContext> implements TutorialFocusStrategy<C> {
  /** @inheritdoc */
  readonly name: string = 'spotlight';

  /** Spotlight layers keyed by the root they were appended to. */
  private readonly layers = new WeakMap<HTMLElement, HTMLElement>();

  /**
   * @description Applies the dimmed spotlight and numbered callouts.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  apply(context: TutorialFocusContext<C>): void {
    this.clear(context);
    context.overlay.classList.add(TUTORIAL_SPOTLIGHT_CLASS);

    const document = context.root.ownerDocument;
    const layer = document.createElement('div');
    layer.className = TUTORIAL_SPOTLIGHT_LAYER_CLASS;
    layer.setAttribute('aria-hidden', 'true');
    const hintLabel =
      typeof context.step.data?.['hint'] === 'string'
        ? (context.step.data['hint'] as string)
        : tutorialActionHint(resolveTutorialAction(context.step), context.labels);
    const number = context.state.cursor + 1;

    context.targets.forEach((target) => {
      target.classList.add(TUTORIAL_SPOTLIGHT_TARGET_CLASS);
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      layer.appendChild(this.outline(document, rect, TUTORIAL_SPOTLIGHT_OUTLINE_CLASS));
      layer.appendChild(this.badge(document, rect, number));
      layer.appendChild(this.arrow(document, rect));
      layer.appendChild(this.hint(document, rect, hintLabel));
    });

    context.root.appendChild(layer);
    this.layers.set(context.root, layer);
  }

  /**
   * @description Removes the spotlight layer and target styling.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  clear(context: TutorialFocusContext<C>): void {
    context.overlay.classList.remove(TUTORIAL_SPOTLIGHT_CLASS);
    context.targets.forEach((target) => target.classList.remove(TUTORIAL_SPOTLIGHT_TARGET_CLASS));
    const layer = this.layers.get(context.root);
    layer?.remove();
    this.layers.delete(context.root);
    context.root.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_LAYER_CLASS}`).forEach((element) => element.remove());
  }

  /**
   * @description Builds a fixed-positioned element for a target rectangle.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  private outline(document: Document, rect: DOMRect, className: string): HTMLElement {
    const element = document.createElement('div');
    element.className = className;
    const pad = 4;
    element.style.position = 'fixed';
    element.style.left = `${rect.left - pad}px`;
    element.style.top = `${rect.top - pad}px`;
    element.style.width = `${rect.width + pad * 2}px`;
    element.style.height = `${rect.height + pad * 2}px`;
    return element;
  }

  /**
   * @description Builds the numbered badge anchored to the target's top-left.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  private badge(document: Document, rect: DOMRect, number: number): HTMLElement {
    const element = document.createElement('span');
    element.className = TUTORIAL_SPOTLIGHT_BADGE_CLASS;
    element.textContent = String(number);
    element.style.position = 'fixed';
    element.style.left = `${rect.left - 10}px`;
    element.style.top = `${rect.top - 12}px`;
    return element;
  }

  /**
   * @description Builds the pointer arrow pointing down at the target.
   * @summary When the target sits too close to the top of the viewport the
   * arrow is flipped below the target so it never leaves the screen.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  private arrow(document: Document, rect: DOMRect): HTMLElement {
    const element = document.createElement('span');
    element.className = TUTORIAL_SPOTLIGHT_ARROW_CLASS;
    element.style.position = 'fixed';
    element.style.left = `${rect.left + Math.max(12, rect.width / 2) - 7}px`;
    if (rect.top > 40) {
      element.style.top = `${rect.top - 22}px`;
      element.dataset['direction'] = 'down';
    } else {
      element.style.top = `${rect.bottom + 6}px`;
      element.dataset['direction'] = 'up';
    }
    return element;
  }

  /**
   * @description Builds the hint pill anchored to the target.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  private hint(document: Document, rect: DOMRect, label: string): HTMLElement {
    const element = document.createElement('span');
    element.className = TUTORIAL_SPOTLIGHT_HINT_CLASS;
    element.textContent = label;
    element.style.position = 'fixed';
    element.style.left = `${rect.left}px`;
    element.style.top = `${rect.bottom + 8}px`;
    return element;
  }
}

export {
  TUTORIAL_SPOTLIGHT_ARROW_CLASS,
  TUTORIAL_SPOTLIGHT_BADGE_CLASS,
  TUTORIAL_SPOTLIGHT_CLASS,
  TUTORIAL_SPOTLIGHT_HINT_CLASS,
  TUTORIAL_SPOTLIGHT_LAYER_CLASS,
  TUTORIAL_SPOTLIGHT_OUTLINE_CLASS,
  TUTORIAL_SPOTLIGHT_TARGET_CLASS,
};
