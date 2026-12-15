import { HarnessBreadcrumbComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  Buttons,
  DarkMode,
  Default,
  Empty,
  LongContent,
  SingleItem,
} from './harness-breadcrumb.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-breadcrumb.stories — Storybook contract', () => {
  it('exposes the Harness/Breadcrumb meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Breadcrumb');
    expect(stories.component).toBe(HarnessBreadcrumbComponent);
    expect(Default).toBeDefined();
    expect(Buttons).toBeDefined();
    expect(SingleItem).toBeDefined();
    expect(Empty).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(Array.isArray(metaArgs.items)).toBe(true);
    expect(metaArgs.items).toHaveLength(3);
    expect(metaArgs.items[0].href).toBe('/harness');
    expect(metaArgs.items[2].current).toBe(true);
    expect(metaArgs.label).toBe('Breadcrumb');
    expect(typeof metaArgs.navigate).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(Buttons).items.every((item: any) => !item.href)).toBe(true);
    expect(argsOf(SingleItem).items).toHaveLength(1);
    expect(argsOf(Empty).items).toEqual([]);
    expect(argsOf(LongContent).items).toHaveLength(5);
  });
});
