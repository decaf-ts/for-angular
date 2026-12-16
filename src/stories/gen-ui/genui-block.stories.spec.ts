import { GenuiBlockComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, { ActionProvenance, DarkMode, Default, Empty, Panel } from './genui-block.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-block.stories — Storybook contract', () => {
  it('exposes the Gen UI/Block meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Block');
    expect(stories.component).toBe(GenuiBlockComponent);
    expect(Default).toBeDefined();
    expect(Panel).toBeDefined();
    expect(ActionProvenance).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the context, persistence and both outputs', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.context).toEqual({ sessionId: 'block-story', blockId: 'block-1', specId: 'spec-1' });
    expect(metaArgs.persist).toBe(false);
    expect(typeof metaArgs.action).toBe('function');
    expect(typeof metaArgs.openLink).toBe('function');
    expect(metaArgs.spec.title).toBe('Release overview');
  });

  it('wires the panel, action, empty and dark states with their plays', () => {
    expect(argsOf(Panel).spec.panel).toBe(true);
    expect(typeof (Panel as any).play).toBe('function');
    expect(argsOf(ActionProvenance).spec.items[0].action).toBe('approve');
    expect(typeof (ActionProvenance as any).play).toBe('function');
    expect(argsOf(Empty).spec.items).toEqual([]);
    expect(typeof (Empty as any).play).toBe('function');
    expect(typeof (Default as any).play).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
