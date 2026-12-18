/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.focus.spec
 * @description Unit spec for the storyboard tutorial built-in focus strategies.
 * @summary Covers the spotlight strategy's overlay class, fixed callout layer,
 * per-target outline/numbered badge/arrow/hint, the action-to-hint mapping and
 * teardown, plus the repeat-apply no-leak guarantee.
 */

import { vi } from 'vitest';

import {
  FadeFocusStrategy,
  SpotlightFocusStrategy,
  tutorialActionHint,
  TUTORIAL_SPOTLIGHT_ARROW_CLASS,
  TUTORIAL_SPOTLIGHT_BADGE_CLASS,
  TUTORIAL_SPOTLIGHT_CLASS,
  TUTORIAL_SPOTLIGHT_HINT_CLASS,
  TUTORIAL_SPOTLIGHT_LAYER_CLASS,
  TUTORIAL_SPOTLIGHT_OUTLINE_CLASS,
  TUTORIAL_SPOTLIGHT_TARGET_CLASS,
} from './storyboard-tutorial.focus';
import { TUTORIAL_FADE_CLASS, TUTORIAL_FADE_TARGET_CLASS } from './theme';
import { TUTORIAL_BLUR_LAYER_ATTRIBUTE, TUTORIAL_BLUR_PANEL_ATTRIBUTE } from './storyboard-tutorial.types';
import type {
  StoryboardTutorialState,
  StoryboardTutorialStep,
  TutorialFocusContext,
} from './storyboard-tutorial.types';

type Ctx = Record<string, unknown>;

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

function rect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect;
}

function makeTarget(id: string, box: DOMRect = rect(100, 100, 60, 30)): HTMLElement {
  const element = document.createElement('button');
  element.id = id;
  document.body.appendChild(element);
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(box);
  return element;
}

function makeState(cursor = 0, steps: StoryboardTutorialStep<Ctx>[] = []): StoryboardTutorialState<Ctx> {
  return {
    scenarioId: 'spec',
    context: {},
    steps,
    cursor,
    completed: [],
    status: 'running',
  };
}

function makeContext(
  step: StoryboardTutorialStep<Ctx>,
  targets: HTMLElement[],
  cursor = 0
): TutorialFocusContext<Ctx> & { root: HTMLElement; overlay: HTMLElement } {
  const root = document.createElement('div');
  const overlay = document.createElement('div');
  document.body.appendChild(root);
  document.body.appendChild(overlay);
  return { step, state: makeState(cursor, [step]), targets, overlay, root };
}

function layerOf(root: HTMLElement): HTMLElement | null {
  return root.querySelector<HTMLElement>(`.${TUTORIAL_SPOTLIGHT_LAYER_CLASS}`);
}

describe('tutorialActionHint', () => {
  it('maps click to "Click here"', () => {
    expect(tutorialActionHint({ type: 'click' })).toBe('Click here');
  });

  it('maps input to "Type here"', () => {
    expect(tutorialActionHint({ type: 'input' })).toBe('Type here');
  });

  it('maps a single key to "Press <key>"', () => {
    expect(tutorialActionHint({ type: 'keys', keys: 'Enter' })).toBe('Press Enter');
  });

  it('joins multiple keys with a plus', () => {
    expect(tutorialActionHint({ type: 'keys', keys: ['Ctrl', 'S'] })).toBe('Press Ctrl + S');
  });

  it('falls back to "Press a key" for keys with no value', () => {
    expect(tutorialActionHint({ type: 'keys' })).toBe('Press a key');
    expect(tutorialActionHint({ type: 'keys', keys: [] })).toBe('Press a key');
  });

  it('maps drag to "Drag here"', () => {
    expect(tutorialActionHint({ type: 'drag' })).toBe('Drag here');
  });

  it('defaults to "Click here" for an unknown or missing action', () => {
    expect(tutorialActionHint({ type: 'swipe' })).toBe('Click here');
    expect(tutorialActionHint()).toBe('Click here');
  });
});

describe('SpotlightFocusStrategy', () => {
  afterEach(() => {
    document.querySelectorAll('body > *').forEach((element) => element.remove());
  });

  it('exposes the spotlight strategy name', () => {
    expect(new SpotlightFocusStrategy<Ctx>().name).toBe('spotlight');
  });

  it('adds the spotlight overlay class and marks every target', () => {
    const first = makeTarget('focus-first');
    const second = makeTarget('focus-second');
    const context = makeContext({ id: 's1' }, [first, second]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    expect(context.overlay.classList.contains(TUTORIAL_SPOTLIGHT_CLASS)).toBe(true);
    expect(first.classList.contains(TUTORIAL_SPOTLIGHT_TARGET_CLASS)).toBe(true);
    expect(second.classList.contains(TUTORIAL_SPOTLIGHT_TARGET_CLASS)).toBe(true);
  });

  it('appends one hidden fixed layer to the root', () => {
    const target = makeTarget('focus-layer');
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    const layers = context.root.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_LAYER_CLASS}`);
    expect(layers).toHaveLength(1);
    expect(layerOf(context.root)?.getAttribute('aria-hidden')).toBe('true');
  });

  it('draws an outline, badge, arrow and hint per visible target', () => {
    const first = makeTarget('focus-draw-a', rect(100, 100, 60, 30));
    const second = makeTarget('focus-draw-b', rect(20, 200, 40, 20));
    const context = makeContext({ id: 's1' }, [first, second]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    const layer = layerOf(context.root)!;
    expect(layer.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_OUTLINE_CLASS}`)).toHaveLength(2);
    expect(layer.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_BADGE_CLASS}`)).toHaveLength(2);
    expect(layer.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_ARROW_CLASS}`)).toHaveLength(2);
    expect(layer.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_HINT_CLASS}`)).toHaveLength(2);
  });

  it('positions the outline and hint from the target rectangle', () => {
    const target = makeTarget('focus-position', rect(100, 120, 60, 30));
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    const layer = layerOf(context.root)!;
    const outline = layer.querySelector<HTMLElement>(`.${TUTORIAL_SPOTLIGHT_OUTLINE_CLASS}`)!;
    expect(outline.style.position).toBe('fixed');
    expect(outline.style.left).toBe('96px');
    expect(outline.style.top).toBe('116px');
    expect(outline.style.width).toBe('68px');
    expect(outline.style.height).toBe('38px');

    const hint = layer.querySelector<HTMLElement>(`.${TUTORIAL_SPOTLIGHT_HINT_CLASS}`)!;
    expect(hint.style.left).toBe('100px');
    expect(hint.style.top).toBe('158px');
  });

  it('numbers every callout with the one-based step position', () => {
    const target = makeTarget('focus-number');
    const context = makeContext({ id: 's3' }, [target], 2);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    const badge = layerOf(context.root)!.querySelector<HTMLElement>(`.${TUTORIAL_SPOTLIGHT_BADGE_CLASS}`)!;
    expect(badge.textContent).toBe('3');
  });

  it.each([
    [{ type: 'click' as const }, 'Click here'],
    [{ type: 'input' as const }, 'Type here'],
    [{ type: 'keys' as const, keys: 'Enter' }, 'Press Enter'],
    [{ type: 'drag' as const }, 'Drag here'],
  ])('labels the hint for a %j action', (action, expected) => {
    const target = makeTarget(`focus-hint-${action.type}`);
    const context = makeContext({ id: 's1', action }, [target], 0);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    const hint = layerOf(context.root)!.querySelector<HTMLElement>(`.${TUTORIAL_SPOTLIGHT_HINT_CLASS}`)!;
    expect(hint.textContent).toBe(expected);
  });

  it('prefers a step-provided hint label over the action mapping', () => {
    const target = makeTarget('focus-custom-hint');
    const context = makeContext({ id: 's1', action: { type: 'click' }, data: { hint: 'Chat with the agent' } }, [
      target,
    ]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    const hint = layerOf(context.root)!.querySelector<HTMLElement>(`.${TUTORIAL_SPOTLIGHT_HINT_CLASS}`)!;
    expect(hint.textContent).toBe('Chat with the agent');
  });

  it('still marks zero-size targets but skips their callout', () => {
    const visible = makeTarget('focus-visible', rect(100, 100, 60, 30));
    const hidden = makeTarget('focus-hidden', rect(0, 0, 0, 0));
    const context = makeContext({ id: 's1' }, [visible, hidden]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    expect(hidden.classList.contains(TUTORIAL_SPOTLIGHT_TARGET_CLASS)).toBe(true);
    const layer = layerOf(context.root)!;
    expect(layer.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_OUTLINE_CLASS}`)).toHaveLength(1);
    expect(layer.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_BADGE_CLASS}`)).toHaveLength(1);
  });

  it('points the arrow down for targets below the top edge', () => {
    const target = makeTarget('focus-arrow-down', rect(100, 120, 60, 30));
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    const arrow = layerOf(context.root)!.querySelector<HTMLElement>(`.${TUTORIAL_SPOTLIGHT_ARROW_CLASS}`)!;
    expect(arrow.dataset['direction']).toBe('down');
    expect(arrow.style.top).toBe('98px');
  });

  it('flips the arrow above the target when it sits near the top edge', () => {
    const target = makeTarget('focus-arrow-up', rect(100, 10, 60, 30));
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);

    const arrow = layerOf(context.root)!.querySelector<HTMLElement>(`.${TUTORIAL_SPOTLIGHT_ARROW_CLASS}`)!;
    expect(arrow.dataset['direction']).toBe('up');
    expect(arrow.style.top).toBe('46px');
  });

  it('clear removes the overlay class, target styling and layer', () => {
    const target = makeTarget('focus-clear');
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);
    strategy.clear(context);

    expect(context.overlay.classList.contains(TUTORIAL_SPOTLIGHT_CLASS)).toBe(false);
    expect(target.classList.contains(TUTORIAL_SPOTLIGHT_TARGET_CLASS)).toBe(false);
    expect(layerOf(context.root)).toBeNull();
  });

  it('does not leak layers when apply is called repeatedly', () => {
    const target = makeTarget('focus-repeat');
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.apply(context);
    strategy.apply(context);
    strategy.apply(context);

    expect(context.root.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_LAYER_CLASS}`)).toHaveLength(1);
    expect(layerOf(context.root)!.querySelectorAll(`.${TUTORIAL_SPOTLIGHT_OUTLINE_CLASS}`)).toHaveLength(1);
  });

  it('removes any orphaned spotlight layers left on the root during clear', () => {
    const target = makeTarget('focus-orphan');
    const context = makeContext({ id: 's1' }, [target]);
    const orphan = document.createElement('div');
    orphan.className = TUTORIAL_SPOTLIGHT_LAYER_CLASS;
    context.root.appendChild(orphan);
    const strategy = new SpotlightFocusStrategy<Ctx>();

    strategy.clear(context);

    expect(layerOf(context.root)).toBeNull();
  });
});

describe('FadeFocusStrategy blur exclusion', () => {
  afterEach(() => {
    document.querySelectorAll('body > *').forEach((element) => element.remove());
  });

  function panelsOf(root: HTMLElement): HTMLElement[] {
    return Array.from(root.querySelectorAll<HTMLElement>(`[${TUTORIAL_BLUR_PANEL_ATTRIBUTE}]`));
  }

  function panelRect(panel: HTMLElement): { left: number; top: number; right: number; bottom: number } {
    const left = parseFloat(panel.style.left);
    const top = parseFloat(panel.style.top);
    return {
      left,
      top,
      right: left + parseFloat(panel.style.width),
      bottom: top + parseFloat(panel.style.height),
    };
  }

  function intersects(
    a: { left: number; top: number; right: number; bottom: number },
    b: { left: number; top: number; right: number; bottom: number }
  ): boolean {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  it('paints blur panels around the target without ever covering it', () => {
    const target = makeTarget('fade-target', rect(100, 100, 60, 30));
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new FadeFocusStrategy<Ctx>();

    strategy.apply(context);

    expect(context.overlay.classList.contains(TUTORIAL_FADE_CLASS)).toBe(true);
    expect(target.classList.contains(TUTORIAL_FADE_TARGET_CLASS)).toBe(true);
    expect(context.overlay.style.backdropFilter).toBe('');
    const panels = panelsOf(context.root);
    expect(panels.length).toBeGreaterThan(0);
    const targetRect = target.getBoundingClientRect();
    let area = 0;
    panels.forEach((panel) => {
      expect(panel.style.getPropertyValue('backdrop-filter')).toBe('blur(2px)');
      expect(panel.style.pointerEvents).toBe('none');
      const box = panelRect(panel);
      expect(intersects(box, targetRect)).toBe(false);
      area += (box.right - box.left) * (box.bottom - box.top);
    });
    expect(area).toBe(window.innerWidth * window.innerHeight - 60 * 30);
  });

  it('also excludes the message anchor from the blur panels', () => {
    const target = makeTarget('fade-anchor-target', rect(100, 100, 60, 30));
    const anchor = makeTarget('fade-anchor', rect(300, 200, 80, 40));
    const context = makeContext({ id: 's1' }, [target]);
    context.anchor = anchor;
    const strategy = new FadeFocusStrategy<Ctx>();

    strategy.apply(context);

    const targetRect = target.getBoundingClientRect();
    const anchorRect = anchor.getBoundingClientRect();
    panelsOf(context.root).forEach((panel) => {
      const box = panelRect(panel);
      expect(intersects(box, targetRect)).toBe(false);
      expect(intersects(box, anchorRect)).toBe(false);
    });
  });

  it('resolves a step target selector as an exclusion even when the anchor is not supplied', () => {
    const anchor = makeTarget('fade-step-anchor', rect(250, 150, 70, 35));
    const context = makeContext({ id: 's1', target: '#fade-step-anchor' }, []);
    const strategy = new FadeFocusStrategy<Ctx>();

    strategy.apply(context);

    const anchorRect = anchor.getBoundingClientRect();
    panelsOf(context.root).forEach((panel) => {
      expect(intersects(panelRect(panel), anchorRect)).toBe(false);
    });
  });

  it('recomputes the blur panels on scroll after the scheduled animation frame', async () => {
    const target = makeTarget('fade-scroll', rect(100, 100, 60, 30));
    let current = rect(100, 100, 60, 30);
    vi.spyOn(target, 'getBoundingClientRect').mockImplementation(() => current);
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new FadeFocusStrategy<Ctx>();

    strategy.apply(context);
    expect(panelsOf(context.root).some((panel) => intersects(panelRect(panel), current))).toBe(false);

    current = rect(500, 400, 60, 30);
    document.dispatchEvent(new Event('scroll'));
    await nextFrame();

    const moved = current;
    const panels = panelsOf(context.root);
    expect(panels.some((panel) => intersects(panelRect(panel), moved))).toBe(false);
    expect(panels.some((panel) => intersects(panelRect(panel), rect(100, 100, 60, 30)))).toBe(true);
  });

  it('coalesces rapid scroll/resize repaints into one frame and cancels a pending frame on clear', async () => {
    const target = makeTarget('fade-throttle', rect(100, 100, 60, 30));
    let current = rect(100, 100, 60, 30);
    vi.spyOn(target, 'getBoundingClientRect').mockImplementation(() => current);
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new FadeFocusStrategy<Ctx>();

    strategy.apply(context);
    current = rect(500, 400, 60, 30);
    document.dispatchEvent(new Event('scroll'));
    document.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    expect(panelsOf(context.root).some((panel) => intersects(panelRect(panel), current))).toBe(true);

    await nextFrame();
    expect(panelsOf(context.root).some((panel) => intersects(panelRect(panel), current))).toBe(false);

    document.dispatchEvent(new Event('scroll'));
    strategy.clear(context);
    await nextFrame();
    expect(context.root.querySelector(`[${TUTORIAL_BLUR_LAYER_ATTRIBUTE}]`)).toBeNull();
  });

  it('ignores a malformed step target selector when resolving blur exclusions', () => {
    const target = makeTarget('fade-malformed-target', rect(100, 100, 60, 30));
    const context = makeContext({ id: 's1', target: '##' }, [target]);
    const strategy = new FadeFocusStrategy<Ctx>();

    expect(() => strategy.apply(context)).not.toThrow();
    expect(panelsOf(context.root).length).toBeGreaterThan(0);
    strategy.clear(context);
  });

  it('removes the blur layer and target styling on clear', () => {
    const target = makeTarget('fade-clear', rect(100, 100, 60, 30));
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new FadeFocusStrategy<Ctx>();

    strategy.apply(context);
    expect(context.root.querySelector(`[${TUTORIAL_BLUR_LAYER_ATTRIBUTE}]`)).not.toBeNull();

    strategy.clear(context);

    expect(context.root.querySelector(`[${TUTORIAL_BLUR_LAYER_ATTRIBUTE}]`)).toBeNull();
    expect(panelsOf(context.root)).toHaveLength(0);
    expect(context.overlay.classList.contains(TUTORIAL_FADE_CLASS)).toBe(false);
    expect(target.classList.contains(TUTORIAL_FADE_TARGET_CLASS)).toBe(false);
  });

  it('does not accumulate blur layers when applied repeatedly', () => {
    const target = makeTarget('fade-repeat', rect(100, 100, 60, 30));
    const context = makeContext({ id: 's1' }, [target]);
    const strategy = new FadeFocusStrategy<Ctx>();

    strategy.apply(context);
    strategy.apply(context);

    expect(context.root.querySelectorAll(`[${TUTORIAL_BLUR_LAYER_ATTRIBUTE}]`)).toHaveLength(1);
  });
});
