import { HarnessAgenticRunPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  HierarchyRun,
  Loading,
  NoAgents,
  RunError,
  StartRun,
  StopRun,
  Streamed,
} from './harness-agentic-run-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-agentic-run-page.stories — Storybook contract', () => {
  it('exposes the Harness/Agentic Run meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Agentic Run');
    expect(stories.component).toBe(HarnessAgenticRunPage);
    expect(Default).toBeDefined();
    expect(Streamed).toBeDefined();
    expect(StartRun).toBeDefined();
    expect(StopRun).toBeDefined();
    expect(HierarchyRun).toBeDefined();
    expect(NoAgents).toBeDefined();
    expect(Loading).toBeDefined();
    expect(RunError).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the runId, session and hierarchy inputs', () => {
    expect(stories.args ?? {}).toEqual({});
    expect(argsOf(Streamed).runId).toBe('run-agentic-1');
    expect(argsOf(Streamed).session).toBe('session-ops-1');
    expect(argsOf(HierarchyRun).hierarchy).toBe('hierarchy-ops');
    expect(argsOf(StopRun).runId).toBe('run-agentic-1');
    expect(argsOf(RunError).runId).toBe('run-agentic-error');
  });

  it('keeps its interactions and API variants', () => {
    for (const story of [Streamed, StartRun, StopRun, HierarchyRun, RunError]) {
      expect(typeof (story as any).play).toBe('function');
    }
    expect((Streamed as any).decorators).toHaveLength(1);
    expect((StartRun as any).decorators).toHaveLength(1);
    expect((StopRun as any).decorators).toHaveLength(1);
    expect((NoAgents as any).decorators).toHaveLength(1);
    expect((Loading as any).decorators).toHaveLength(1);
    expect((RunError as any).decorators).toHaveLength(1);
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
