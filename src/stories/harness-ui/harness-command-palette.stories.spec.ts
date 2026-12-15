import { HarnessCommandPaletteComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  Closed,
  DarkMode,
  Default,
  Disabled,
  Dismiss,
  Empty,
  Filter,
  Hr,
  Keyboard,
} from './harness-command-palette.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-command-palette.stories — Storybook contract', () => {
  it('exposes the Harness/Command Palette meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Command Palette');
    expect(stories.component).toBe(HarnessCommandPaletteComponent);
    expect(Default).toBeDefined();
    expect(Closed).toBeDefined();
    expect(Hr).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(Filter).toBeDefined();
    expect(Keyboard).toBeDefined();
    expect(Dismiss).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.commands).toHaveLength(5);
    expect(metaArgs.label).toBe('Ops command palette');
    expect(metaArgs.placeholder).toBe('Search ops commands');
    expect(metaArgs.emptyLabel).toBe('No matching commands');
    expect(metaArgs.open).toBe(true);
    expect(typeof metaArgs.openChange).toBe('function');
    expect(typeof metaArgs.commandSelected).toBe('function');
    expect(typeof metaArgs.dismissed).toBe('function');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(Closed).open).toBe(false);
    expect(argsOf(Hr).label).toBe('HR command palette');
    expect(argsOf(Hr).open).toBe(true);
    expect(argsOf(Empty).commands).toEqual([]);
    expect(argsOf(Disabled).commands).toHaveLength(1);
    expect(argsOf(Disabled).commands[0].disabled).toBe(true);
    expect(typeof (Filter as any).play).toBe('function');
    expect(typeof (Keyboard as any).play).toBe('function');
    expect(typeof (Dismiss as any).play).toBe('function');
  });
});
