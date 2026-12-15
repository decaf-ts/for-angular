import { HarnessMemorySkillsComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  Busy,
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  History,
  Merge,
  Refresh,
  Rename,
  RenameValidation,
  Settings,
  Unavailable,
} from './harness-memory-skills.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-memory-skills.stories — Storybook contract', () => {
  it('exposes the Harness/Memory Skills meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Memory Skills');
    expect(stories.component).toBe(HarnessMemorySkillsComponent);
    expect(Default).toBeDefined();
    expect(Unavailable).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Busy).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Rename).toBeDefined();
    expect(RenameValidation).toBeDefined();
    expect(Merge).toBeDefined();
    expect(Settings).toBeDefined();
    expect(History).toBeDefined();
    expect(Refresh).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.available).toBe(true);
    expect(metaArgs.skills).toHaveLength(3);
    expect(metaArgs.links).toHaveLength(4);
    expect(metaArgs.settings.customRoot).toBe('/srv/harness/ops-skills');
    expect(metaArgs.history).toHaveLength(2);
    expect(metaArgs.busy).toBe(false);
    expect(metaArgs.error).toBeNull();
    expect(typeof metaArgs.applyRequest).toBe('function');
    expect(typeof metaArgs.historyRequest).toBe('function');
    expect(typeof metaArgs.settingsSave).toBe('function');
    expect(typeof metaArgs.discoveryRefresh).toBe('function');
    expect(typeof metaArgs.undoRequest).toBe('function');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(Unavailable).available).toBe(false);
    expect(argsOf(Empty).skills).toEqual([]);
    expect(argsOf(Empty).history).toEqual([]);
    expect(argsOf(Busy).busy).toBe(true);
    expect(argsOf(ErrorStory).error).toBe('Discovery failed: permission denied');
    expect(typeof (Rename as any).play).toBe('function');
    expect(typeof (RenameValidation as any).play).toBe('function');
    expect(typeof (Merge as any).play).toBe('function');
    expect(typeof (Settings as any).play).toBe('function');
    expect(typeof (History as any).play).toBe('function');
    expect(typeof (Refresh as any).play).toBe('function');
  });
});
