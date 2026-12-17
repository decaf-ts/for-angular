import { SlotOutletComponent } from '@decaf-ts/for-angular/slots';

import stories, { DarkMode, Default, ProjectedFallback } from './slot-outlet.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('slot-outlet.stories — Storybook contract', () => {
  it('exposes the Slots/Outlet meta and every story', () => {
    expect(stories.title).toBe('Libraries/Slots/Outlet');
    expect(stories.component).toBe(SlotOutletComponent);
    expect(Default).toBeDefined();
    expect(ProjectedFallback).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.name).toBe('chat.composer.toolbar');
  });

  it('wires the per-story args and decorators', () => {
    expect(argsOf(ProjectedFallback).name).toBe('chat.composer.empty');
    expect(typeof (ProjectedFallback as any).render).toBe('function');
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
