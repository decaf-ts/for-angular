import { HarnessRunnersPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  CatalogOnly,
  DarkMode,
  Default,
  Empty,
  Error,
  HrScenario,
  Loading,
  Pending,
} from './harness-runners-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-runners-page.stories — Storybook contract', () => {
  it('exposes the Harness/Runners meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Runners');
    expect(stories.component).toBe(HarnessRunnersPage);
    expect(Default).toBeDefined();
    expect(HrScenario).toBeDefined();
    expect(CatalogOnly).toBeDefined();
    expect(Pending).toBeDefined();
    expect(Loading).toBeDefined();
    expect(Error).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.catalog).toBeTruthy();
    expect(metaArgs.snapshot.catalogRevision).toBe(4);
    expect(metaArgs.snapshot.assignedRunnerId).toBe('ops-native');
    expect(metaArgs.snapshot.runners).toHaveLength(2);
    expect(metaArgs.loading).toBe(false);
    expect(metaArgs.error).toBeNull();
    expect(metaArgs.pending).toBeNull();
    expect(typeof metaArgs.refresh).toBe('function');
    expect(typeof metaArgs.registerRunner).toBe('function');
    expect(typeof metaArgs.assignRunner).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(HrScenario).snapshot.assignedRunnerId).toBe('hr-native');
    expect(argsOf(CatalogOnly).snapshot).toBeNull();
    expect(argsOf(Pending).pending).toEqual({ runnerId: 'ops-native', action: 'register' });
    expect(argsOf(Loading).loading).toBe(true);
    expect(argsOf(Loading).snapshot).toBeNull();
    expect(typeof argsOf(Error).error).toBe('string');
    expect(argsOf(Empty).catalog).toBeNull();
    expect(argsOf(Empty).snapshot).toBeNull();
    expect(argsOf(Empty).pending).toBeNull();
  });
});
