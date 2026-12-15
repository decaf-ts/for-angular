import { HarnessWorkspacePickerComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Disabled,
  Empty,
  LongContent,
  Selected,
  Unknown,
} from './harness-workspace-picker.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-workspace-picker.stories — Storybook contract', () => {
  it('exposes the Harness/Workspace Picker meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Workspace Picker');
    expect(stories.component).toBe(HarnessWorkspacePickerComponent);
    expect(Default).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Selected).toBeDefined();
    expect(Unknown).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(Array.isArray(metaArgs.workspaces)).toBe(true);
    expect(metaArgs.workspaces).toHaveLength(3);
    expect(metaArgs.controlId).toBe('workspace-picker-story');
    expect(metaArgs.testIdPrefix).toBe('workspace-picker-story');
  });

  it('wires the per-story args and form-driven renders', () => {
    expect(argsOf(Empty).workspaces).toEqual([]);
    expect(argsOf(LongContent).workspaces).toHaveLength(2);
    expect(argsOf(LongContent).workspaces[0].title).toContain('Platform engineering');
    expect(typeof (Selected as any).render).toBe('function');
    expect(typeof (Unknown as any).render).toBe('function');
    expect(typeof (Disabled as any).render).toBe('function');
  });
});
