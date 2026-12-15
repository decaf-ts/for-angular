import { HarnessRecoveryCardComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  Busy,
  CrashLoop,
  DarkMode,
  Default,
  EarlierRuns,
  Empty,
  Error as ErrorStory,
  SelectionLimit,
} from './harness-recovery-card.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-recovery-card.stories — Storybook contract', () => {
  it('exposes the Harness/Recovery Card meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Recovery Card');
    expect(stories.component).toBe(HarnessRecoveryCardComponent);
    expect(Default).toBeDefined();
    expect(CrashLoop).toBeDefined();
    expect(SelectionLimit).toBeDefined();
    expect(EarlierRuns).toBeDefined();
    expect(Busy).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.view.previousRun).toBe('settled');
    expect(metaArgs.view.items).toHaveLength(6);
    expect(metaArgs.busy).toBe(false);
    expect(metaArgs.error).toBeNull();
    expect(typeof metaArgs.resumeRequested).toBe('function');
    expect(typeof metaArgs.dismissRequested).toBe('function');
    expect(typeof metaArgs.resumeAllRequested).toBe('function');
    expect(typeof metaArgs.dismissAllRequested).toBe('function');
    expect(typeof metaArgs.acknowledgeRequested).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(CrashLoop).view.previousRun).toBe('unsettled');
    expect(argsOf(CrashLoop).view.unsettledPolicy).toBe('resume');
    expect(argsOf(SelectionLimit).view.selectionLimit).toBe(1);
    expect(argsOf(EarlierRuns).view.items).toEqual([]);
    expect(argsOf(EarlierRuns).view.earlierRuns).toHaveLength(1);
    expect(argsOf(Busy).busy).toBe(true);
    expect(argsOf(ErrorStory).error).toBe('Could not reach the recovery service.');
    expect(argsOf(Empty).view.items).toEqual([]);
    expect(argsOf(Empty).view.earlierRuns).toEqual([]);
  });
});
