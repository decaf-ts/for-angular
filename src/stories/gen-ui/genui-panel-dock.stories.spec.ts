import { GenuiPanelDockComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  Close,
  DarkMode,
  Default,
  Empty,
  Tabs,
} from './genui-panel-dock.stories';

describe('genui-panel-dock.stories — Storybook contract', () => {
  it('exposes the Gen UI/Panel Dock meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Panel Dock');
    expect(stories.component).toBe(GenuiPanelDockComponent);
    expect(Default).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Tabs).toBeDefined();
    expect(Close).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the context and every output', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.context).toEqual({ sessionId: 'panel-story', blockId: 'block-1', specId: 'spec-1' });
    expect(typeof metaArgs.action).toBe('function');
    expect(typeof metaArgs.openLink).toBe('function');
    expect(typeof metaArgs.closed).toBe('function');
  });

  it('wires the populated, empty, tabs, close and dark states', () => {
    expect((Default as any).decorators).toHaveLength(1);
    expect(typeof (Default as any).play).toBe('function');
    expect((Empty as any).decorators).toHaveLength(1);
    expect(typeof (Empty as any).play).toBe('function');
    expect((Tabs as any).decorators).toHaveLength(1);
    expect(typeof (Tabs as any).play).toBe('function');
    expect((Close as any).decorators).toHaveLength(1);
    expect(typeof (Close as any).play).toBe('function');
    expect((DarkMode as any).decorators).toHaveLength(2);
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
