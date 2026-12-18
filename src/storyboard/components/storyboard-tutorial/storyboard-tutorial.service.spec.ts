import { afterEach, describe, expect, it, vi } from 'vitest';
import { BadRequestError } from '@decaf-ts/db-decorators';
import { FadeFocusStrategy, SpotlightFocusStrategy } from './storyboard-tutorial.focus';
import { GuideCalloutMessageStrategy } from './storyboard-tutorial.message';
import { StoryboardTutorialService } from './storyboard-tutorial.service';
import type { StoryboardTutorialScenario } from './storyboard-tutorial.types';
import { TUTORIAL_STORAGE_KEY } from './storyboard-tutorial.types';

type Ctx = Record<string, unknown>;

describe('StoryboardTutorialService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it('persists the snapshot in sessionStorage in plain text', () => {
    const scenario: StoryboardTutorialScenario<Ctx> = {
      id: 'plain-text',
      steps: [{ id: 'first' }, { id: 'second' }],
    };
    const service = new StoryboardTutorialService<Ctx>();

    service.start(scenario, { answer: 42 });

    const stored = sessionStorage.getItem(TUTORIAL_STORAGE_KEY);
    expect(stored).toBeTruthy();
    expect(stored).toBe(
      JSON.stringify({ scenarioId: 'plain-text', context: { answer: 42 }, cursor: 0, completed: [] })
    );
  });

  it('bind returns the restored state synchronously', async () => {
    const scenario: StoryboardTutorialScenario<Ctx> = {
      id: 'sync-restore',
      steps: [{ id: 'first' }, { id: 'second' }],
    };
    const original = new StoryboardTutorialService<Ctx>();
    original.start(scenario);
    await original.next();

    const restored = new StoryboardTutorialService<Ctx>();
    const binding = restored.bind(scenario, { persist: true });

    expect(binding).toBe(restored.state());
    expect(binding).not.toBeInstanceOf(Promise);
    expect(restored.active()?.id).toBe('second');
  });

  it('runs in memory when sessionStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });
    const scenario: StoryboardTutorialScenario<Ctx> = {
      id: 'memory-only',
      steps: [{ id: 'first' }],
    };
    const service = new StoryboardTutorialService<Ctx>();

    expect(() => service.bind(scenario, { autoStart: true, persist: true })).not.toThrow();
    expect(service.isRunning()).toBe(true);
    expect(service.active()?.id).toBe('first');
  });

  describe('runtime trigger', () => {
    it('triggers a serialized JSON string, resolves strategies and applies context overrides', () => {
      const service = new StoryboardTutorialService<Ctx>();
      const serialized = JSON.stringify({
        id: 'triggered-json',
        focus: 'spotlight',
        message: 'callout',
        context: { fromScenario: true },
        completion: { requireAction: true, action: { type: 'click' } },
        steps: [{ id: 'first' }, { id: 'second', completion: false }],
      });

      const state = service.trigger(serialized, { context: { fromOptions: true }, persist: false });

      expect(state.scenarioId).toBe('triggered-json');
      expect(service.isRunning()).toBe(true);
      expect(service.active()?.id).toBe('first');
      expect(service.state()?.context).toEqual({ fromOptions: true });
      expect(service.runningScenario?.focus).toBeInstanceOf(SpotlightFocusStrategy);
      expect(service.runningScenario?.message).toBeInstanceOf(GuideCalloutMessageStrategy);
      expect(service.runningScenario?.completion?.action).toEqual({ type: 'click' });
      expect(sessionStorage.getItem(TUTORIAL_STORAGE_KEY)).toBeNull();
    });

    it('accepts a plain serialized object and defaults focus to fade when omitted', () => {
      const service = new StoryboardTutorialService<Ctx>();

      const state = service.trigger(
        { id: 'triggered-object', focus: 'fade', steps: [{ id: 'only', title: 'Only' }] },
        { persist: false }
      );

      expect(state.steps[0].title).toBe('Only');
      expect(service.runningScenario?.focus).toBeInstanceOf(FadeFocusStrategy);
    });

    it('aborts and replaces any active run', async () => {
      const service = new StoryboardTutorialService<Ctx>();
      service.start({ id: 'old-run', steps: [{ id: 'old-one' }, { id: 'old-two' }] }, { persist: false });
      await service.next();
      expect(service.active()?.id).toBe('old-two');

      const state = service.trigger({ id: 'new-run', steps: [{ id: 'new-one' }] }, { persist: false });

      expect(state.scenarioId).toBe('new-run');
      expect(service.active()?.id).toBe('new-one');
      expect(service.status()).toBe('running');
      expect(service.runningScenario?.id).toBe('new-run');
    });

    it('throws BadRequestError on invalid payloads without disturbing the active run', () => {
      const service = new StoryboardTutorialService<Ctx>();
      service.start({ id: 'keep-running', steps: [{ id: 'one' }] }, { persist: false });

      expect(() => service.trigger('{broken', { persist: false })).toThrow(BadRequestError);
      expect(() =>
        service.trigger({ id: 'bad', focus: 'pulse', steps: [{ id: 'one' }] } as unknown as Record<string, unknown>)
      ).toThrow(BadRequestError);

      expect(service.isRunning()).toBe(true);
      expect(service.active()?.id).toBe('one');
      expect(service.runningScenario?.id).toBe('keep-running');
    });

    it.each([
      ['whitelist', { id: 'one', whitelist: ['['] }],
      ['target', { id: 'one', target: '##' }],
      ['action.selector', { id: 'one', action: { type: 'click', selector: '[' } }],
    ])('rejects a malformed %s selector with BadRequestError', (_label, step) => {
      const service = new StoryboardTutorialService<Ctx>();

      expect(() =>
        service.trigger({ id: 'malformed-selector', steps: [step] }, { persist: false })
      ).toThrow(BadRequestError);
      expect(service.isRunning()).toBe(false);
    });
  });
});
