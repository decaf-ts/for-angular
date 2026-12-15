import { HarnessEvalRunPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  EmptyResults,
  Error,
  FailingCase,
  HrScenario,
  Loading,
  RunningRun,
} from './harness-eval-run-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-eval-run-page.stories — Storybook contract', () => {
  it('exposes the Harness/Eval Run meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Eval Run');
    expect(stories.component).toBe(HarnessEvalRunPage);
    expect(Default).toBeDefined();
    expect(HrScenario).toBeDefined();
    expect(FailingCase).toBeDefined();
    expect(RunningRun).toBeDefined();
    expect(EmptyResults).toBeDefined();
    expect(Loading).toBeDefined();
    expect(Error).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.suite.id).toBe('suite-ops-triage');
    expect(metaArgs.run.id).toBe('ops-run-14');
    expect(metaArgs.results).toHaveLength(3);
    expect(metaArgs.activeId).toBe('ops-case-1');
    expect(metaArgs.loading).toBe(false);
    expect(metaArgs.error).toBeNull();
    expect(typeof metaArgs.selectCase).toBe('function');
    expect(typeof metaArgs.stop).toBe('function');
    expect(typeof metaArgs.rerunFailed).toBe('function');
    expect(typeof metaArgs.openResults).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(HrScenario).suite.id).toBe('suite-hr-policy');
    expect(argsOf(HrScenario).activeId).toBe('hr-case-2');
    expect(argsOf(FailingCase).activeId).toBe('ops-case-2');
    expect(argsOf(RunningRun).run.id).toBe('ops-run-15');
    expect(argsOf(RunningRun).run.status).toBe('running');
    expect(argsOf(RunningRun).results).toEqual([]);
    expect(argsOf(RunningRun).activeId).toBeNull();
    expect(argsOf(EmptyResults).results).toEqual([]);
    expect(argsOf(EmptyResults).activeId).toBeNull();
    expect(argsOf(Loading).loading).toBe(true);
    expect(typeof argsOf(Error).error).toBe('string');
  });
});
