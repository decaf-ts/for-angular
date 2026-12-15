import { HarnessEvalResultsPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Error,
  FailedRun,
  HrScenario,
  Loading,
  NoFailures,
  WithoutComparison,
} from './harness-eval-results-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-eval-results-page.stories — Storybook contract', () => {
  it('exposes the Harness/Eval Results meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Eval Results');
    expect(stories.component).toBe(HarnessEvalResultsPage);
    expect(Default).toBeDefined();
    expect(HrScenario).toBeDefined();
    expect(FailedRun).toBeDefined();
    expect(NoFailures).toBeDefined();
    expect(WithoutComparison).toBeDefined();
    expect(Loading).toBeDefined();
    expect(Error).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.suite.id).toBe('suite-ops-triage');
    expect(metaArgs.run.id).toBe('ops-run-14');
    expect(metaArgs.runs).toHaveLength(3);
    expect(metaArgs.results).toHaveLength(3);
    expect(metaArgs.comparison).toHaveLength(3);
    expect(metaArgs.loading).toBe(false);
    expect(metaArgs.error).toBeNull();
    expect(typeof metaArgs.exportReport).toBe('function');
    expect(typeof metaArgs.promote).toBe('function');
    expect(typeof metaArgs.openCase).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(HrScenario).suite.id).toBe('suite-hr-policy');
    expect(argsOf(FailedRun).run.id).toBe('ops-run-13');
    expect(argsOf(FailedRun).results).toHaveLength(1);
    expect((argsOf(FailedRun).results as any[]).every((result) => !result.passed)).toBe(true);
    expect(argsOf(NoFailures).results).toHaveLength(2);
    expect((argsOf(NoFailures).results as any[]).every((result) => result.passed)).toBe(true);
    expect(argsOf(WithoutComparison).comparison).toEqual([]);
    expect(argsOf(Loading).loading).toBe(true);
    expect(typeof argsOf(Error).error).toBe('string');
  });
});
