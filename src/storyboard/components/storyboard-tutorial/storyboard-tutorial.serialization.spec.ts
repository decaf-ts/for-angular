/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization.spec
 * @description Unit spec for storyboard tutorial serialization, validation and deserialization.
 * @summary Covers built-in strategy-name resolution, JSON string and plain-object input,
 * round-tripping, callback stripping and Decaf errors for invalid payloads.
 */

import { BadRequestError } from '@decaf-ts/db-decorators';
import { FadeFocusStrategy, HighlightFocusStrategy, SpotlightFocusStrategy } from './storyboard-tutorial.focus';
import { BubbleMessageStrategy, GuideCalloutMessageStrategy } from './storyboard-tutorial.message';
import {
  deserializeStoryboardTutorial,
  MAX_TUTORIAL_DURATION_MS,
  MAX_TUTORIAL_JSON_DEPTH,
  MAX_TUTORIAL_PAYLOAD_CHARS,
  MAX_TUTORIAL_SELECTOR_LENGTH,
  MAX_TUTORIAL_WHITELIST_ENTRIES,
  serializeStoryboardTutorial,
  validateStoryboardTutorial,
} from './storyboard-tutorial.serialization';
import type { StoryboardTutorialScenario } from './storyboard-tutorial.types';

type Ctx = Record<string, unknown>;

function runtimeScenario(): StoryboardTutorialScenario<Ctx> {
  return {
    id: 'serialized-tour',
    name: 'Serialized tour',
    context: { role: 'admin' },
    focus: new SpotlightFocusStrategy(),
    message: new GuideCalloutMessageStrategy(),
    completion: { requireAction: true, minTime: 200, action: { type: 'click', selector: '#go' } },
    labels: { next: 'Advance', abort: 'Quit' },
    persist: false,
    onStart: vi.fn(),
    onEnd: vi.fn(),
    onAbort: vi.fn(),
    steps: [
      {
        id: 'first',
        title: 'First <b>title</b>',
        content: 'Body',
        route: '/dashboard',
        whitelist: ['#go'],
        target: '#go',
        placement: 'bottom',
        labels: { close: 'Dismiss' },
        data: { hint: 'Click it' },
        final: false,
        run: vi.fn(),
      },
      {
        id: 'second',
        focus: new HighlightFocusStrategy(),
        message: new BubbleMessageStrategy(),
        completion: false,
        final: true,
      },
    ],
  };
}

describe('storyboard tutorial serialization', () => {
  it('serializes built-in strategy instances to names and strips functions', () => {
    const serialized = serializeStoryboardTutorial(runtimeScenario());

    expect(serialized.focus).toBe('spotlight');
    expect(serialized.message).toBe('callout');
    expect(serialized.steps[0].focus).toBeUndefined();
    expect(serialized.steps[1].focus).toBe('highlight');
    expect(serialized.steps[1].message).toBe('bubble');
    expect(serialized.steps[1].completion).toBe(false);
    expect(serialized.context).toEqual({ role: 'admin' });
    expect(serialized.completion).toEqual({
      requireAction: true,
      minTime: 200,
      action: { type: 'click', selector: '#go' },
    });
    expect(serialized).not.toHaveProperty('onStart');
    expect(serialized).not.toHaveProperty('onEnd');
    expect(serialized).not.toHaveProperty('onAbort');
    expect(serialized.steps[0]).not.toHaveProperty('run');
    expect(() => JSON.stringify(serialized)).not.toThrow();
  });

  it('rejects custom strategies and RegExp routes during serialization', () => {
    const custom = runtimeScenario();
    custom.focus = {
      name: 'pulse',
      apply: vi.fn(),
      clear: vi.fn(),
    };
    expect(() => serializeStoryboardTutorial(custom)).toThrow(BadRequestError);

    const regexRoute = runtimeScenario();
    regexRoute.steps[0].route = /dashboard/;
    expect(() => serializeStoryboardTutorial(regexRoute)).toThrow(BadRequestError);
  });

  it('deserializes a JSON string into a runnable scenario with built-in strategies', () => {
    const serialized = serializeStoryboardTutorial(runtimeScenario());
    const scenario = deserializeStoryboardTutorial<Ctx>(JSON.stringify(serialized));

    expect(scenario.id).toBe('serialized-tour');
    expect(scenario.focus).toBeInstanceOf(SpotlightFocusStrategy);
    expect(scenario.message).toBeInstanceOf(GuideCalloutMessageStrategy);
    expect(scenario.steps[0].focus).toBeUndefined();
    expect(scenario.steps[1].focus).toBeInstanceOf(HighlightFocusStrategy);
    expect(scenario.steps[1].message).toBeInstanceOf(BubbleMessageStrategy);
    expect(scenario.steps[0].title).toBe('First <b>title</b>');
    expect(scenario.steps[0].run).toBeUndefined();
    expect(scenario.onStart).toBeUndefined();
    expect(scenario.context).toEqual({ role: 'admin' });
    expect(scenario.labels).toEqual({ next: 'Advance', abort: 'Quit' });
    expect(scenario.steps[0].labels).toEqual({ close: 'Dismiss' });
    expect(scenario.persist).toBe(false);
  });

  it('accepts a plain serialized object and resolves the fade default focus name', () => {
    const scenario = deserializeStoryboardTutorial<Ctx>({
      id: 'plain-object',
      focus: 'fade',
      message: 'bubble',
      steps: [{ id: 'one', title: 'One' }],
      context: { count: 1 },
    });

    expect(scenario.focus).toBeInstanceOf(FadeFocusStrategy);
    expect(scenario.message).toBeInstanceOf(BubbleMessageStrategy);
    expect(scenario.steps).toHaveLength(1);
    expect(scenario.context).toEqual({ count: 1 });
  });

  it('round-trips through validateStoryboardTutorial', () => {
    const serialized = serializeStoryboardTutorial(runtimeScenario());
    const normalized = validateStoryboardTutorial(JSON.stringify(serialized));

    expect(serializeStoryboardTutorial(deserializeStoryboardTutorial(normalized))).toEqual(serialized);
  });

  it('rejects invalid JSON with a Decaf BadRequestError', () => {
    expect(() => deserializeStoryboardTutorial('{not json')).toThrow(BadRequestError);
    expect(() => validateStoryboardTutorial('')).toThrow(BadRequestError);
  });

  it('rejects missing or empty steps', () => {
    expect(() => deserializeStoryboardTutorial({ id: 'no-steps' })).toThrow(BadRequestError);
    expect(() => deserializeStoryboardTutorial({ id: 'empty-steps', steps: [] })).toThrow(BadRequestError);
    expect(() => deserializeStoryboardTutorial({ id: 'bad-steps', steps: 'nope' })).toThrow(BadRequestError);
  });

  it('rejects unknown focus or message strategies', () => {
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'unknown-focus',
        focus: 'pulse',
        steps: [{ id: 'one' }],
      } as unknown as Record<string, unknown>)
    ).toThrow(BadRequestError);
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'unknown-message',
        message: 'panel',
        steps: [{ id: 'one' }],
      } as unknown as Record<string, unknown>)
    ).toThrow(BadRequestError);
  });

  it('rejects malformed ids, duplicate step ids and invalid action shapes', () => {
    expect(() => deserializeStoryboardTutorial({ id: '', steps: [{ id: 'one' }] })).toThrow(BadRequestError);
    expect(() => deserializeStoryboardTutorial({ id: 'x', steps: [{ id: 'one' }, { id: 'one' }] })).toThrow(
      BadRequestError
    );
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'bad-action',
        steps: [{ id: 'one', action: { type: 'swipe' } }],
      } as unknown as Record<string, unknown>)
    ).toThrow(BadRequestError);
  });

  it('rejects requireAction without a resolved action, unless the step disables completion', () => {
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'require-action-invalid',
        completion: { requireAction: true },
        steps: [{ id: 'one' }],
      })
    ).toThrow(BadRequestError);

    const scenario = deserializeStoryboardTutorial({
      id: 'require-action-disabled',
      completion: { requireAction: true },
      steps: [{ id: 'one', completion: false }],
    });
    expect(scenario.steps[0].completion).toBe(false);
  });

  it('rejects non-JSON values in context and data', () => {
    expect(() =>
      serializeStoryboardTutorial({
        id: 'function-context',
        context: { callback: () => undefined },
        steps: [{ id: 'one' }],
      })
    ).toThrow(BadRequestError);
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'function-data',
        steps: [{ id: 'one', data: { callback: () => undefined } }],
      } as unknown as Record<string, unknown>)
    ).toThrow(BadRequestError);
    expect(() =>
      validateStoryboardTutorial({
        id: 'nan-context',
        context: { value: Number.NaN },
        steps: [{ id: 'one' }],
      })
    ).toThrow(BadRequestError);
  });

  it('rejects empty and syntactically invalid selectors', () => {
    const invalid: Record<string, unknown>[] = [
      { id: 'bad-whitelist', steps: [{ id: 'one', whitelist: ['['] }] },
      { id: 'bad-target', steps: [{ id: 'one', target: '##' }] },
      { id: 'bad-action', steps: [{ id: 'one', action: { type: 'click', selector: '[' } }] },
      {
        id: 'bad-completion-action',
        steps: [{ id: 'one', completion: { action: { type: 'click', selector: ':not(' } } }],
      },
      { id: 'empty-whitelist', steps: [{ id: 'one', whitelist: [''] }] },
      { id: 'blank-target', steps: [{ id: 'one', target: '   ' }] },
    ];
    for (const payload of invalid) {
      expect(() => deserializeStoryboardTutorial(payload)).toThrow(BadRequestError);
      expect(() => validateStoryboardTutorial(payload)).toThrow(BadRequestError);
    }
  });

  it('rejects universal selectors and overlong or excessive whitelists', () => {
    expect(() =>
      deserializeStoryboardTutorial({ id: 'universal', steps: [{ id: 'one', whitelist: ['*'] }] })
    ).toThrow(BadRequestError);
    expect(() =>
      deserializeStoryboardTutorial({ id: 'nested-universal', steps: [{ id: 'one', target: 'div *' }] })
    ).toThrow(BadRequestError);
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'long-selector',
        steps: [{ id: 'one', target: `#${'a'.repeat(MAX_TUTORIAL_SELECTOR_LENGTH)}` }],
      })
    ).toThrow(BadRequestError);
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'too-many-whitelist',
        steps: [
          {
            id: 'one',
            whitelist: Array.from({ length: MAX_TUTORIAL_WHITELIST_ENTRIES + 1 }, (_, index) => `#target-${index}`),
          },
        ],
      })
    ).toThrow(BadRequestError);
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'attribute-substring',
        steps: [{ id: 'one', whitelist: ['[class*="allowed"]'] }],
      })
    ).not.toThrow();
  });

  it('bounds context/data JSON depth, node count and payload size', () => {
    let nested: Record<string, unknown> = {};
    const root = nested;
    const depth = MAX_TUTORIAL_JSON_DEPTH + 5;
    for (let index = 0; index < depth; index++) {
      const next: Record<string, unknown> = {};
      nested['nested'] = next;
      nested = next;
    }
    expect(() => deserializeStoryboardTutorial({ id: 'deep-json', steps: [{ id: 'one', data: root }] })).toThrow(
      BadRequestError
    );

    const huge = 'x'.repeat(MAX_TUTORIAL_PAYLOAD_CHARS + 1);
    expect(() =>
      validateStoryboardTutorial(JSON.stringify({ id: 'huge-payload', steps: [{ id: 'one', data: { huge } }] }))
    ).toThrow(BadRequestError);
  });

  it('bounds completion timings and mouse button range', () => {
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'timeout-overflow',
        completion: { timeout: MAX_TUTORIAL_DURATION_MS + 1 },
        steps: [{ id: 'one' }],
      })
    ).toThrow(BadRequestError);
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'mintime-overflow',
        steps: [{ id: 'one', completion: { minTime: MAX_TUTORIAL_DURATION_MS + 1 } }],
      })
    ).toThrow(BadRequestError);
    for (const button of [-1, 1.5, 3]) {
      expect(() =>
        deserializeStoryboardTutorial({
          id: `bad-button-${button}`,
          steps: [{ id: 'one', action: { type: 'click', button } }],
        })
      ).toThrow(BadRequestError);
    }
    expect(() =>
      deserializeStoryboardTutorial({
        id: 'valid-button',
        steps: [
          { id: 'one', action: { type: 'click', button: 0 } },
          { id: 'two', action: { type: 'click', button: 2 } },
          { id: 'three', completion: { timeout: MAX_TUTORIAL_DURATION_MS, minTime: MAX_TUTORIAL_DURATION_MS } },
        ],
      })
    ).not.toThrow();
  });
});
