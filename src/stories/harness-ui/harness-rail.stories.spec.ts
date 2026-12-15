import { HarnessRailComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  States,
} from './harness-rail.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-rail.stories — Storybook contract', () => {
  it('exposes the Harness/Rail meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Rail');
    expect(stories.component).toBe(HarnessRailComponent);
    expect(Default).toBeDefined();
    expect(States).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(Array.isArray(metaArgs.items)).toBe(true);
    expect(metaArgs.items).toHaveLength(4);
    expect(metaArgs.items[0].active).toBe(true);
    expect(metaArgs.items[3].disabled).toBe(true);
    expect(metaArgs.label).toBe('Primary');
    expect(typeof metaArgs.itemActivated).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(States).items).toHaveLength(5);
    expect(argsOf(States).items.map((item: any) => item.id)).toEqual([
      'active',
      'badged',
      'letter',
      'disabled',
      'labelled',
    ]);
    expect(argsOf(Empty).items).toEqual([]);
  });
});
