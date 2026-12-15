import { HarnessBlockPalette } from '@decaf-ts/for-angular/harness-ui';

import stories, { DarkMode, Default } from './harness-block-palette.stories';

describe('harness-block-palette.stories — Storybook contract', () => {
  it('exposes the Harness/Block Palette meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Block Palette');
    expect(stories.component).toBe(HarnessBlockPalette);
    expect(Default).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the add output in the meta args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(typeof metaArgs.add).toBe('function');
  });
});
