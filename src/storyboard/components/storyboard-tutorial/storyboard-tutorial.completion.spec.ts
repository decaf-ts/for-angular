/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.completion.spec
 * @description Unit spec for the storyboard tutorial completion resolver and the
 * DOM-aware user-action detector.
 * @summary Covers the scenario/step completion merge and each detected interaction
 * (click, drag, input, keys), selector scoping, host exclusion, teardown and the
 * unsupported-action guard.
 */

import { BadRequestError } from '@decaf-ts/db-decorators';
import {
  resolveTutorialAction,
  resolveTutorialCompletion,
  StoryboardTutorialActionDetector,
  TutorialActionContext,
} from './storyboard-tutorial.completion';
import type {
  StoryboardTutorialControls,
  StoryboardTutorialStep,
  TutorialActionDetection,
} from './storyboard-tutorial.types';

type Ctx = Record<string, unknown>;

function makeElement(tag: string, id: string): HTMLElement {
  const element = document.createElement(tag);
  element.id = id;
  document.body.appendChild(element);
  return element;
}

function makeContext(
  config: TutorialActionDetection,
  options: { step?: StoryboardTutorialStep<Ctx>; root?: HTMLElement } = {}
): { context: TutorialActionContext<Ctx>; complete: ReturnType<typeof vi.fn>; root: HTMLElement } {
  const root = options.root ?? makeElement('div', `root-${Math.random().toString(36).slice(2)}`);
  const complete = vi.fn().mockResolvedValue(true);
  const controls = { complete } as unknown as StoryboardTutorialControls<Ctx>;
  return {
    root,
    complete,
    context: {
      step: options.step ?? { id: 's1' },
      config,
      controls,
      root,
      document,
    },
  };
}

function click(target: EventTarget, init: MouseEventInit = {}): void {
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, ...init }));
}

describe('resolveTutorialCompletion', () => {
  it('returns undefined when neither the scenario nor the step configures completion', () => {
    expect(resolveTutorialCompletion({ id: 's1' }, { id: 'scenario', steps: [] })).toBeUndefined();
  });

  it('inherits the scenario default and merges per-step overrides field by field', () => {
    const resolved = resolveTutorialCompletion(
      { id: 's1', completion: { timeout: 5000 } },
      { id: 'scenario', steps: [], completion: { minTime: 1000, action: { type: 'click' } } }
    );

    expect(resolved).toEqual({ minTime: 1000, timeout: 5000, action: { type: 'click' } });
  });

  it('lets a step override the scenario action', () => {
    const resolved = resolveTutorialCompletion(
      { id: 's1', completion: { action: { type: 'keys', keys: 'Enter' } } },
      { id: 'scenario', steps: [], completion: { action: { type: 'click' } } }
    );

    expect(resolved?.action).toEqual({ type: 'keys', keys: 'Enter' });
  });

  it('disables the scenario default with a step-level false', () => {
    const resolved = resolveTutorialCompletion(
      { id: 's1', completion: false },
      { id: 'scenario', steps: [], completion: { timeout: 1000 } }
    );

    expect(resolved).toBeUndefined();
  });

  it('uses a top-level step action when the step has no completion action', () => {
    const resolved = resolveTutorialCompletion(
      { id: 's1', action: { type: 'click', selector: '#go' } },
      { id: 'scenario', steps: [] }
    );

    expect(resolved).toEqual({ action: { type: 'click', selector: '#go' } });
  });

  it('merges requireAction from the scenario and lets a step override it', () => {
    const scenario = {
      id: 'scenario',
      steps: [],
      completion: { requireAction: true, action: { type: 'click' as const } },
    };
    expect(resolveTutorialCompletion({ id: 's1' }, scenario)?.requireAction).toBe(true);
    expect(resolveTutorialCompletion({ id: 's1', completion: { requireAction: false } }, scenario)?.requireAction).toBe(
      false
    );
  });

  it('accepts requireAction when the action comes from the top-level step alias', () => {
    const resolved = resolveTutorialCompletion(
      { id: 's1', action: { type: 'click', selector: '#go' } },
      { id: 'scenario', steps: [], completion: { requireAction: true } }
    );

    expect(resolved?.requireAction).toBe(true);
    expect(resolved?.action).toEqual({ type: 'click', selector: '#go' });
  });

  it('rejects requireAction without a resolved action', () => {
    expect(() =>
      resolveTutorialCompletion({ id: 's1', completion: { requireAction: true } }, { id: 'scenario', steps: [] })
    ).toThrow(BadRequestError);
    expect(() =>
      resolveTutorialCompletion(
        { id: 's1' },
        { id: 'scenario', steps: [], completion: { requireAction: true, timeout: 1000 } }
      )
    ).toThrow(BadRequestError);
  });

  it('does not reject requireAction when a step disables completion', () => {
    expect(
      resolveTutorialCompletion(
        { id: 's1', completion: false },
        { id: 'scenario', steps: [], completion: { requireAction: true } }
      )
    ).toBeUndefined();
  });
});

describe('resolveTutorialAction', () => {
  it('returns undefined when no step or scenario action is declared', () => {
    expect(resolveTutorialAction({ id: 's1' }, { id: 'scenario', steps: [] })).toBeUndefined();
    expect(resolveTutorialAction({ id: 's1' })).toBeUndefined();
  });

  it('resolves the completion.action first', () => {
    expect(
      resolveTutorialAction(
        {
          id: 's1',
          action: { type: 'keys', keys: 'Enter' },
          completion: { action: { type: 'click', selector: '#go' } },
        },
        { id: 'scenario', steps: [], completion: { action: { type: 'drag' } } }
      )
    ).toEqual({ type: 'click', selector: '#go' });
  });

  it('resolves the top-level step.action when the completion has none', () => {
    expect(
      resolveTutorialAction(
        { id: 's1', action: { type: 'input', selector: '#field' } },
        { id: 'scenario', steps: [], completion: { action: { type: 'click' } } }
      )
    ).toEqual({ type: 'input', selector: '#field' });
  });

  it('falls back to the scenario default when the step declares neither action', () => {
    expect(
      resolveTutorialAction(
        { id: 's1', completion: { timeout: 1000 } },
        { id: 'scenario', steps: [], completion: { action: { type: 'drag' } } }
      )
    ).toEqual({ type: 'drag' });
  });

  it('honours a step-level completion:false by disabling its top-level action', () => {
    expect(
      resolveTutorialAction(
        { id: 's1', action: { type: 'click' }, completion: false },
        { id: 'scenario', steps: [], completion: { action: { type: 'drag' } } }
      )
    ).toBeUndefined();
  });
});

describe('StoryboardTutorialActionDetector', () => {
  afterEach(() => {
    document.querySelectorAll('[id^="action-"], [id^="root-"]').forEach((element) => element.remove());
  });

  it('completes on a click that matches the selector', () => {
    const target = makeElement('button', 'action-click');
    const { context, complete } = makeContext({ type: 'click', selector: '#action-click' });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    click(target);

    expect(complete).toHaveBeenCalledWith('action');
  });

  it('ignores a click outside the selector', () => {
    const target = makeElement('button', 'action-click-outside');
    const { context, complete } = makeContext({ type: 'click', selector: '#action-click-other' });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    click(target);

    expect(complete).not.toHaveBeenCalled();
  });

  it('ignores clicks from a non-primary button when a button is configured', () => {
    const target = makeElement('button', 'action-click-button');
    const { context, complete } = makeContext({
      type: 'click',
      selector: '#action-click-button',
      button: 0,
    });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    click(target, { button: 2 });

    expect(complete).not.toHaveBeenCalled();
  });

  it('completes on typed input that reaches the minimum length', () => {
    const input = makeElement('input', 'action-input') as HTMLInputElement;
    const { context, complete } = makeContext({
      type: 'input',
      selector: '#action-input',
      minLength: 3,
    });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    input.value = 'ab';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(complete).not.toHaveBeenCalled();

    input.value = 'abc';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(complete).toHaveBeenCalledWith('action');
  });

  it('completes on a configured key press', () => {
    const target = makeElement('input', 'action-keys');
    const { context, complete } = makeContext({
      type: 'keys',
      selector: '#action-keys',
      keys: ['Enter', ' '],
    });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    expect(complete).not.toHaveBeenCalled();

    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'enter', bubbles: true }));
    expect(complete).toHaveBeenCalledWith('action');
  });

  it('completes on any key when no keys are configured', () => {
    const target = makeElement('input', 'action-any-key');
    const { context, complete } = makeContext({ type: 'keys', selector: '#action-any-key' });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(complete).toHaveBeenCalledWith('action');
  });

  it('completes on a drag that passes the distance threshold', () => {
    const target = makeElement('div', 'action-drag');
    const { context, complete } = makeContext({
      type: 'drag',
      selector: '#action-drag',
      threshold: 20,
    });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    target.dispatchEvent(new MouseEvent('mousedown', { clientX: 0, clientY: 0, bubbles: true }));
    target.dispatchEvent(new MouseEvent('mouseup', { clientX: 5, clientY: 0, bubbles: true }));
    expect(complete).not.toHaveBeenCalled();

    target.dispatchEvent(new MouseEvent('mousedown', { clientX: 0, clientY: 0, bubbles: true }));
    target.dispatchEvent(new MouseEvent('mouseup', { clientX: 30, clientY: 0, bubbles: true }));
    expect(complete).toHaveBeenCalledWith('action');
  });

  it('matches any non-host target when no selector is configured', () => {
    const { context, complete, root } = makeContext({ type: 'click' });
    const outside = makeElement('button', 'action-anywhere');
    const inside = document.createElement('button');
    root.appendChild(inside);
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    click(inside);
    expect(complete).not.toHaveBeenCalled();

    click(outside);
    expect(complete).toHaveBeenCalledWith('action');
  });

  it('ignores interactions without throwing when the selector is malformed', () => {
    const target = makeElement('button', 'action-malformed-selector');
    const { context, complete } = makeContext({ type: 'click', selector: '[' });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    expect(() => click(target)).not.toThrow();

    expect(complete).not.toHaveBeenCalled();
    detector.disarm();
  });

  it('removes listeners on disarm so later interactions do not complete', () => {
    const target = makeElement('button', 'action-disarm');
    const { context, complete } = makeContext({ type: 'click', selector: '#action-disarm' });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    detector.disarm();
    click(target);

    expect(complete).not.toHaveBeenCalled();
  });

  it('does not duplicate listeners when armed repeatedly', () => {
    const target = makeElement('button', 'action-rearm');
    const { context, complete } = makeContext({ type: 'click', selector: '#action-rearm' });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    detector.arm(context);
    click(target);

    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('rejects an unsupported action type', () => {
    const { context } = makeContext({ type: 'swipe' as TutorialActionDetection['type'] });
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    expect(() => detector.arm(context)).toThrow(BadRequestError);
  });

  it('detects a step that declares only the top-level action via resolveTutorialCompletion', () => {
    const target = makeElement('button', 'action-top-level');
    const step: StoryboardTutorialStep<Ctx> = {
      id: 's1',
      action: { type: 'click', selector: '#action-top-level' },
    };
    const resolved = resolveTutorialCompletion(step, { id: 'scenario', steps: [] });
    expect(resolved?.action).toEqual({ type: 'click', selector: '#action-top-level' });

    const { context, complete } = makeContext(resolved!.action!);
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    click(target);

    expect(complete).toHaveBeenCalledWith('action');
  });

  it('detects the completion.action rather than the top-level alias when both are set', () => {
    const nested = makeElement('button', 'action-nested');
    const topLevel = makeElement('button', 'action-top-level-alias');
    const step: StoryboardTutorialStep<Ctx> = {
      id: 's1',
      action: { type: 'click', selector: '#action-top-level-alias' },
      completion: { action: { type: 'click', selector: '#action-nested' } },
    };
    const resolved = resolveTutorialCompletion(step, { id: 'scenario', steps: [] });
    const { context, complete } = makeContext(resolved!.action!);
    const detector = new StoryboardTutorialActionDetector<Ctx>();

    detector.arm(context);
    click(topLevel);
    expect(complete).not.toHaveBeenCalled();

    click(nested);
    expect(complete).toHaveBeenCalledWith('action');
  });
});
