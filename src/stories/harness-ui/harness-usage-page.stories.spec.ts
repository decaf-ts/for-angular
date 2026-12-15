import { HarnessUsagePage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  CatalogWidgets,
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  Hr,
  Loading,
  MultiCurrency,
  RawWidgets,
} from './harness-usage-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-usage-page.stories — Storybook contract', () => {
  it('exposes the Harness/Usage meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Usage');
    expect(stories.component).toBe(HarnessUsagePage);
    expect(Default).toBeDefined();
    expect(Hr).toBeDefined();
    expect(CatalogWidgets).toBeDefined();
    expect(RawWidgets).toBeDefined();
    expect(MultiCurrency).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.rows).toHaveLength(5);
    expect(metaArgs.catalog.byKind.usageWidget).toHaveLength(2);
    expect(metaArgs.usageWidgets).toHaveLength(1);
    expect(metaArgs.loading).toBe(false);
    expect(metaArgs.error).toBeNull();
  });

  it('wires the per-story args', () => {
    expect(argsOf(Hr).rows).toHaveLength(4);
    expect(argsOf(CatalogWidgets).usageWidgets).toEqual([]);
    expect(argsOf(RawWidgets).catalog).toBeNull();
    expect(argsOf(RawWidgets).usageWidgets).toHaveLength(1);
    expect(argsOf(MultiCurrency).rows).toHaveLength(6);
    expect(argsOf(MultiCurrency).rows.some((row: any) => row.currency === 'EUR')).toBe(true);
    expect(argsOf(Loading).rows).toEqual([]);
    expect(argsOf(Loading).loading).toBe(true);
    expect(argsOf(ErrorStory).rows).toEqual([]);
    expect(argsOf(ErrorStory).error).toBe('Usage ledger unavailable.');
    expect(argsOf(Empty).rows).toEqual([]);
    expect(argsOf(Empty).loading).toBe(false);
    expect(argsOf(Empty).error).toBeNull();
  });
});
