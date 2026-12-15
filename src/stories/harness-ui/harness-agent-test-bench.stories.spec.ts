import { HarnessAgentTestBench } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  Busy,
  DarkMode,
  Default,
  Error as ErrorStory,
  NoAgent,
  RunResult,
} from './harness-agent-test-bench.stories';

describe('harness-agent-test-bench.stories — Storybook contract', () => {
  it('exposes the Harness/Agent Test Bench meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Agent Test Bench');
    expect(stories.component).toBe(HarnessAgentTestBench);
    expect(Default).toBeDefined();
    expect(RunResult).toBeDefined();
    expect(NoAgent).toBeDefined();
    expect(Busy).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the agent input', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.agent.id).toBe('ops-orchestrator');
    expect(((NoAgent as any).args ?? {}).agent).toBeUndefined();
  });

  it('keeps its interactions and API variants', () => {
    for (const story of [RunResult, NoAgent, Busy, ErrorStory]) {
      expect(typeof (story as any).play).toBe('function');
    }
    expect((Busy as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
