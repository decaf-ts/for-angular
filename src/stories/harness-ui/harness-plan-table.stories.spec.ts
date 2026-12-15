import { HarnessPlanTableComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  LongContent,
} from './harness-plan-table.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-plan-table.stories — Storybook contract', () => {
  it('exposes the Harness/Plan Table meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Plan Table');
    expect(stories.component).toBe(HarnessPlanTableComponent);
    expect(Default).toBeDefined();
    expect(Empty).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(Array.isArray(metaArgs.steps)).toBe(true);
    expect(metaArgs.steps).toHaveLength(3);
    expect(metaArgs.steps.map((step: any) => step.status)).toEqual(['completed', 'in_progress', 'pending']);
  });

  it('wires the per-story args', () => {
    expect(argsOf(Empty).steps).toEqual([]);
    expect(argsOf(LongContent).steps).toHaveLength(6);
    expect(argsOf(LongContent).steps[5].label).toBe('Write the completion report');
  });
});
