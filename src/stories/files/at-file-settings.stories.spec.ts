import { AtFileSettingsComponent, AtFileService } from '@decaf-ts/for-angular/files';

import stories, { atFileServiceStub, DarkMode, Default, Workspace } from './at-file-settings.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('at-file-settings.stories — Storybook contract', () => {
  it('exposes the Files/At File Settings meta and every story', () => {
    expect(stories.title).toBe('Libraries/Files/At File Settings');
    expect(stories.component).toBe(AtFileSettingsComponent);
    expect((stories as { excludeStories?: string[] }).excludeStories).toContain('atFileServiceStub');
    expect(Default).toBeDefined();
    expect(Workspace).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('provides the stubbed AtFileService through the meta decorators', () => {
    const service: Partial<AtFileService> = atFileServiceStub;
    expect(Array.isArray(stories.decorators)).toBe(true);
    expect((stories.decorators ?? []).length).toBeGreaterThanOrEqual(2);
    expect(typeof service.getSettings).toBe('function');
    expect(typeof service.updateSettings).toBe('function');
    expect(service.getSettings?.()).toBeDefined();
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(Default)).toEqual({});
    expect(argsOf(Workspace)).toEqual({ workspace: '/work/app' });
    expect(typeof (Workspace as any).play).toBe('function');
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
