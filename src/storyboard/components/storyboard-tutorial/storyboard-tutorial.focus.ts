/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
 * @description Built-in pluggable focus/attention strategies.
 * @summary `FadeFocusStrategy` blurs and dims everything outside the
 * whitelisted targets, while `HighlightFocusStrategy` keeps the page readable and
 * draws a highlight border around each target. Both are selected at scenario level
 * and may be overridden per step.
 */

import { resolveTutorialAction } from './storyboard-tutorial.completion';
import { safeQuerySelector, safeQuerySelectorAll } from './storyboard-tutorial.dom';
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
import { TUTORIAL_BLUR_LAYER_ATTRIBUTE, TUTORIAL_BLUR_PANEL_ATTRIBUTE } from './storyboard-tutorial.types';
import type {
  StoryboardTutorialLabels,
  TutorialContext,
  TutorialFocusContext,
  TutorialFocusStrategy,
} from './storyboard-tutorial.types';

/**
 * @description Viewport-space rectangle, in CSS pixels.
 * @interface TutorialRect
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
 */
interface TutorialRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Internal bookkeeping for one mounted excluded-blur layer. */
interface TutorialBlurState<C extends TutorialContext> {
  layer: HTMLElement;
  context: TutorialFocusContext<C>;
  cleanup: () => void;
}

/**
 * @description Backdrop-blur layer that never paints over excluded elements.
 * @summary Builds fixed, pointer-transparent panels covering the viewport minus
 * the union of the active targets and the message anchor. Each panel carries the
 * requested `backdrop-filter`, so the blur never overlaps a highlighted element
 * even when clip-path holes are absent or stale. Geometry is recomputed on scroll
 * and resize, coalesced into one `requestAnimationFrame` repaint per frame; `clear`
 * removes the layer, its listeners and any pending frame.
 * @class TutorialBlurExclusion
 * @template C the tutorial context type
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
 */
export class TutorialBlurExclusion<C extends TutorialContext = TutorialContext> {
  private readonly states = new WeakMap<HTMLElement, TutorialBlurState<C>>();

  /**
   * @description Creates an exclusion blur helper.
   * @param blur CSS `backdrop-filter` value applied to each panel; defaults to `blur(2px)`.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  constructor(private readonly blur: string = 'blur(2px)') {}

  /**
   * @description Applies the excluded blur layer for a focus context.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  apply(context: TutorialFocusContext<C>): void {
    this.clear(context);
    const document = context.root.ownerDocument;
    const win = document.defaultView;
    const layer = document.createElement('div');
    layer.setAttribute(TUTORIAL_BLUR_LAYER_ATTRIBUTE, 'true');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.position = 'fixed';
    layer.style.inset = '0';
    layer.style.pointerEvents = 'none';
    context.root.appendChild(layer);

    let frame: number | null = null;
    const paintNow = (): void => this.paint(layer, context);
    const onViewportChange = (): void => {
      if (frame !== null) return;
      if (win && typeof win.requestAnimationFrame === 'function') {
        frame = win.requestAnimationFrame(() => {
          frame = null;
          paintNow();
        });
        return;
      }
      paintNow();
    };
    document.addEventListener('scroll', onViewportChange, true);
    win?.addEventListener('resize', onViewportChange);
    this.states.set(context.root, {
      layer,
      context,
      cleanup: () => {
        document.removeEventListener('scroll', onViewportChange, true);
        win?.removeEventListener('resize', onViewportChange);
        if (frame !== null) {
          win?.cancelAnimationFrame?.(frame);
          frame = null;
        }
      },
    });
    paintNow();
  }

  /**
   * @description Removes the excluded blur layer and its viewport listeners.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  clear(context: TutorialFocusContext<C>): void {
    const state = this.states.get(context.root);
    if (state) {
      state.cleanup();
      state.layer.remove();
      this.states.delete(context.root);
      return;
    }
    safeQuerySelectorAll(context.root, `[${TUTORIAL_BLUR_LAYER_ATTRIBUTE}]`).forEach((element) => element.remove());
  }

  /** Returns the elements whose rectangles must stay out of the blur. */
  private excludedElements(context: TutorialFocusContext<C>): HTMLElement[] {
    const excluded = new Set<HTMLElement>(context.targets);
    if (context.anchor) excluded.add(context.anchor);
    if (context.step.target) {
      const anchor = safeQuerySelector(context.root.ownerDocument, context.step.target);
      if (anchor instanceof HTMLElement) excluded.add(anchor);
    }
    return [...excluded];
  }

  /** Rebuilds the blur panels around the current excluded rectangles. */
  private paint(layer: HTMLElement, context: TutorialFocusContext<C>): void {
    const document = layer.ownerDocument;
    while (layer.firstChild) layer.removeChild(layer.firstChild);

    const win = document.defaultView;
    const width = win?.innerWidth || document.documentElement?.clientWidth || 0;
    const height = win?.innerHeight || document.documentElement?.clientHeight || 0;
    if (width <= 0 || height <= 0) return;

    const rects = this.excludedElements(context)
      .map((element) => element.getBoundingClientRect())
      .filter((rect) => rect.width > 0 && rect.height > 0)
      .map((rect) => ({
        left: Math.max(0, Math.min(width, rect.left)),
        top: Math.max(0, Math.min(height, rect.top)),
        right: Math.max(0, Math.min(width, rect.right)),
        bottom: Math.max(0, Math.min(height, rect.bottom)),
      }))
      .filter((rect) => rect.right > rect.left && rect.bottom > rect.top);

    const fragments = document.createDocumentFragment();
    this.complementRects(rects, width, height).forEach((rect) => {
      const panel = document.createElement('div');
      panel.setAttribute(TUTORIAL_BLUR_PANEL_ATTRIBUTE, 'true');
      panel.setAttribute('aria-hidden', 'true');
      panel.style.position = 'fixed';
      panel.style.left = `${rect.left}px`;
      panel.style.top = `${rect.top}px`;
      panel.style.width = `${rect.right - rect.left}px`;
      panel.style.height = `${rect.bottom - rect.top}px`;
      panel.style.pointerEvents = 'none';
      panel.style.setProperty('backdrop-filter', this.blur);
      panel.style.setProperty('-webkit-backdrop-filter', this.blur);
      fragments.appendChild(panel);
    });
    layer.appendChild(fragments);
  }

  /** Computes the viewport rectangle complement of the excluded rectangles. */
  private complementRects(rects: TutorialRect[], width: number, height: number): TutorialRect[] {
    if (!rects.length) return [{ left: 0, top: 0, right: width, bottom: height }];
    const xs = Array.from(new Set([0, width, ...rects.flatMap((rect) => [rect.left, rect.right])])).sort(
      (a, b) => a - b
    );
    const panels: TutorialRect[] = [];
    for (let index = 0; index < xs.length - 1; index++) {
      const left = xs[index];
      const right = xs[index + 1];
      if (right <= left) continue;
      const mid = (left + right) / 2;
      const intervals = rects
        .filter((rect) => rect.left <= mid && rect.right >= mid)
        .map((rect) => [rect.top, rect.bottom] as [number, number])
        .sort((a, b) => a[0] - b[0]);
      let cursor = 0;
      intervals.forEach(([top, bottom]) => {
        if (top > cursor) panels.push({ left, top: cursor, right, bottom: Math.min(top, height) });
        cursor = Math.max(cursor, bottom);
      });
      if (cursor < height) panels.push({ left, top: cursor, right, bottom: height });
    }
    return panels.filter((rect) => rect.right > rect.left && rect.bottom > rect.top);
  }
}

/**
 * @description Focus strategy that fades/blurs everything but the targets.
 * @summary Dims through the blocking overlay and paints the backdrop blur as
 * excluded panels around the whitelisted targets and the message anchor, so the
 * highlighted target stays crisp and no blur paint ever covers it. Targets are
 * marked as focused for accent styling.
 * @class FadeFocusStrategy
 * @implements {TutorialFocusStrategy}
 * @template C the tutorial context type
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
 */
export class FadeFocusStrategy<C extends TutorialContext = TutorialContext> implements TutorialFocusStrategy<C> {
  /** @inheritdoc */
  readonly name: string = 'fade';

  private readonly blur = new TutorialBlurExclusion<C>();

  /**
   * @description Applies the fade/blur attention effect.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  apply(context: TutorialFocusContext<C>): void {
    context.overlay.classList.add(TUTORIAL_FADE_CLASS);
    context.targets.forEach((target) => target.classList.add(TUTORIAL_FADE_TARGET_CLASS));
    this.blur.apply(context);
  }

  /**
   * @description Removes the fade/blur attention effect.
   * @param context the active focus context.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus
   */
  clear(context: TutorialFocusContext<C>): void {
    this.blur.clear(context);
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
    safeQuerySelectorAll(context.root, `.${TUTORIAL_SPOTLIGHT_LAYER_CLASS}`).forEach((element) => element.remove());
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
