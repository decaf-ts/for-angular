import { HarnessSessionActivitiesComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  Collapsed,
  DarkMode,
  Default,
  Empty,
  HiddenSections,
  Statuses,
  Uncounted,
} from './harness-session-activities.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-session-activities.stories — Storybook contract', () => {
  it('exposes the Harness/Session Activities meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Session Activities');
    expect(stories.component).toBe(HarnessSessionActivitiesComponent);
    expect(Default).toBeDefined();
    expect(Statuses).toBeDefined();
    expect(Uncounted).toBeDefined();
    expect(Empty).toBeDefined();
    expect(HiddenSections).toBeDefined();
    expect(Collapsed).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(Array.isArray(metaArgs.sections)).toBe(true);
    expect(metaArgs.sections).toHaveLength(2);
    expect(metaArgs.sections[0].items).toHaveLength(2);
  });

  it('wires the per-story args', () => {
    expect(argsOf(Statuses).sections[0].items).toHaveLength(7);
    expect(argsOf(Statuses).sections[0].items.map((item: any) => item.status)).toEqual([
      'attention',
      'running',
      'waiting',
      'done',
      'failed',
      'canceled',
      'inactive',
    ]);
    expect(argsOf(Uncounted).sections[0].uncounted).toBe(true);
    expect(argsOf(Empty).sections).toEqual([]);
    expect(argsOf(HiddenSections).sections).toHaveLength(2);
    expect(argsOf(HiddenSections).sections[1].enabled).toBe(false);
  });
});
