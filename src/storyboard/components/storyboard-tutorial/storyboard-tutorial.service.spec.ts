import { afterEach, describe, expect, it, vi } from 'vitest';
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
});
