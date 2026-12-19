import { AtFileComposerComponent } from '@decaf-ts/for-angular/files';

import stories, {
  BackendUnavailable,
  DarkMode,
  Default,
  Disabled,
  Running,
  Settings,
} from './at-file-composer.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('at-file-composer.stories — Storybook contract', () => {
  it('exposes the Files/At File Composer meta and every story', () => {
    expect(stories.title).toBe('Libraries/Files/At File Composer');
    expect(stories.component).toBe(AtFileComposerComponent);
    expect(Default).toBeDefined();
    expect(Running).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(BackendUnavailable).toBeDefined();
    expect(Settings).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and output spies', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.value).toContain('@src/index.ts');
    expect(metaArgs.sessionId).toBeNull();
    expect(metaArgs.running).toBe(false);
    expect(metaArgs.disabled).toBe(false);
    expect(metaArgs.placeholder).toBeNull();
    for (const spy of ['valueChange', 'sendEvent', 'stopEvent', 'slashQueryEvent', 'openPathEvent'])
      expect(typeof metaArgs[spy]).toBe('function');
  });

  it('wires the per-story args and the dark entry', () => {
    expect(argsOf(Running)).toEqual({ running: true });
    expect(argsOf(Disabled)).toEqual({ disabled: true });
    expect((Settings as any).name).toBe('Settings panel');
    expect((DarkMode as any).name).toBe('Dark mode');
    expect((DarkMode as any).decorators).toHaveLength(1);
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
