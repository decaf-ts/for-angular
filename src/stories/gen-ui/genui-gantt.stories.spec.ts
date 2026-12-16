import { GenuiGanttComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, { DarkMode, Default, Empty, GroupedAxis } from './genui-gantt.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-gantt.stories — Storybook contract', () => {
  it('exposes the Gen UI/Gantt meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Gantt');
    expect(stories.component).toBe(GenuiGanttComponent);
    expect(Default).toBeDefined();
    expect(GroupedAxis).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default roadmap args and the collapse/action play', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('gantt');
    expect(metaArgs.node.rows.length).toBe(3);
    expect(metaArgs.node.rows[2].action).toBe('publish-notes');
    expect(metaArgs.node.rows[1].milestone).toBe(true);
    expect(metaArgs.node.now).toBe('2026-11-03');
    expect(typeof (Default as any).play).toBe('function');
  });

  it('wires the grouped-axis, empty and dark states', () => {
    expect(argsOf(GroupedAxis).node.rows[0].axis).toEqual({ start: '22:00', end: '24:00' });
    expect(argsOf(GroupedAxis).node.rows[0].now).toBe('23:00');
    expect(argsOf(Empty).node.rows).toEqual([]);
    expect(typeof (GroupedAxis as any).play).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
    expect((DarkMode as any).decorators?.length).toBe(1);
  });
});
