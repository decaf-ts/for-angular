import { AtFileDockComponent } from '@decaf-ts/for-angular/files';

import stories, { DarkMode, Default, Disabled, NoMentions } from './at-file-dock.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('at-file-dock.stories — Storybook contract', () => {
  it('exposes the Files/At File Dock meta and every story', () => {
    expect(stories.title).toBe('Libraries/Files/At File Dock');
    expect(stories.component).toBe(AtFileDockComponent);
    expect(Default).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(NoMentions).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and output spies', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.draft).toContain('@src/index.ts');
    expect(metaArgs.indexed).toEqual(['src/index.ts', 'src/files/utils.ts']);
    expect(metaArgs.enabled).toBe(true);
    expect(typeof metaArgs.removeEvent).toBe('function');
    expect(typeof metaArgs.openEvent).toBe('function');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(Disabled)).toEqual({ enabled: false });
    expect(argsOf(NoMentions).draft).toBe('No workspace references in this draft.');
    expect(argsOf(NoMentions).indexed).toEqual(['src/index.ts', 'src/files/utils.ts']);
    expect(typeof (Default as any).play).toBe('function');
  });
});
