import { HarnessEvalsPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  Error,
  HrScenario,
  Loading,
  NoSelection,
  RunsTab,
  Search,
  SearchEmpty,
  Tabs,
} from './harness-evals-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-evals-page.stories — Storybook contract', () => {
  it('exposes the Harness/Evals meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Evals');
    expect(stories.component).toBe(HarnessEvalsPage);
    expect(Default).toBeDefined();
    expect(HrScenario).toBeDefined();
    expect(Tabs).toBeDefined();
    expect(RunsTab).toBeDefined();
    expect(Search).toBeDefined();
    expect(SearchEmpty).toBeDefined();
    expect(NoSelection).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Loading).toBeDefined();
    expect(Error).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.suites).toHaveLength(2);
    expect(metaArgs.selected.id).toBe('suite-ops-triage');
    expect(metaArgs.runs).toHaveLength(3);
    expect(metaArgs.latest.id).toBe('ops-run-14');
    expect(metaArgs.loading).toBe(false);
    expect(metaArgs.error).toBeNull();
    expect(metaArgs.activeTab).toBe('overview');
    expect(typeof metaArgs.selectSuite).toBe('function');
    expect(typeof metaArgs.newRun).toBe('function');
    expect(typeof metaArgs.duplicateSuite).toBe('function');
    expect(typeof metaArgs.openRun).toBe('function');
    expect(typeof metaArgs.searchChange).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(HrScenario).selected.id).toBe('suite-hr-policy');
    expect(argsOf(HrScenario).suites).toHaveLength(2);
    expect(argsOf(RunsTab).activeTab).toBe('runs');
    expect(argsOf(NoSelection).selected).toBeNull();
    expect(argsOf(Empty).suites).toEqual([]);
    expect(argsOf(Empty).selected).toBeNull();
    expect(argsOf(Empty).runs).toEqual([]);
    expect(argsOf(Empty).latest).toBeNull();
    expect(argsOf(Loading).loading).toBe(true);
    expect(typeof argsOf(Error).error).toBe('string');
  });
});
