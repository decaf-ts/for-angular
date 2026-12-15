import { HarnessDecisionsComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  Approval,
  DarkMode,
  Default,
  Empty,
  LongContent,
  States,
} from './harness-decisions.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-decisions.stories — Storybook contract', () => {
  it('exposes the Harness/Decisions meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Decisions');
    expect(stories.component).toBe(HarnessDecisionsComponent);
    expect(Default).toBeDefined();
    expect(Approval).toBeDefined();
    expect(States).toBeDefined();
    expect(Empty).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(Array.isArray(metaArgs.decisions)).toBe(true);
    expect(metaArgs.decisions[0].kind).toBe('question');
    expect(metaArgs.decisions[0].status).toBe('pending');
    expect(typeof metaArgs.choose).toBe('function');
    expect(typeof metaArgs.discuss).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(Approval).decisions[0].kind).toBe('approval');
    expect((argsOf(States).decisions as unknown[]).length).toBe(5);
    expect((argsOf(States).decisions as any[]).map((decision) => decision.status)).toEqual([
      'pending',
      'approved',
      'answered',
      'rejected',
      'cancelled',
    ]);
    expect(argsOf(Empty).decisions).toEqual([]);
    expect(argsOf(LongContent).decisions[0].id).toBe('decision-long');
  });
});
