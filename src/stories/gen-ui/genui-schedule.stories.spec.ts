import { GenuiScheduleComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, { DarkMode, Default, Empty, Timeline } from './genui-schedule.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-schedule.stories — Storybook contract', () => {
  it('exposes the Gen UI/Schedule meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Schedule');
    expect(stories.component).toBe(GenuiScheduleComponent);
    expect(Default).toBeDefined();
    expect(Timeline).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default week board args and the action play', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('schedule');
    expect(metaArgs.node.rows.length).toBe(3);
    expect(metaArgs.node.rows[0].items[0].action).toBe('open-lab');
    expect(typeof (Default as any).play).toBe('function');
  });

  it('wires the timeline, empty and dark states', () => {
    expect(argsOf(Timeline).node.view).toBe('timeline');
    expect(argsOf(Empty).node.rows).toEqual([]);
    expect(typeof (Timeline as any).play).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
    expect((DarkMode as any).decorators?.length).toBe(1);
  });
});
