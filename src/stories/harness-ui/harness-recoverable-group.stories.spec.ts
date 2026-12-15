import { HarnessRecoverableGroupComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  LongContent,
  Untitled,
} from './harness-recoverable-group.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-recoverable-group.stories — Storybook contract', () => {
  it('exposes the Harness/Recoverable Group meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Recoverable Group');
    expect(stories.component).toBe(HarnessRecoverableGroupComponent);
    expect(Default).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Untitled).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(Array.isArray(metaArgs.items)).toBe(true);
    expect(metaArgs.items).toHaveLength(3);
    expect(metaArgs.items.every((item: any) => item.status === 'awaiting-decision')).toBe(true);
    expect(typeof metaArgs.openSession).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(Empty).items).toEqual([]);
    expect(argsOf(Untitled).items).toHaveLength(2);
    expect(argsOf(Untitled).items[0].title).toBeUndefined();
    expect(argsOf(LongContent).items[0].sessionId).toBe('sess-long');
  });
});
