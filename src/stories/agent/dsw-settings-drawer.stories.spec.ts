import { DcfDswSettingsDrawerComponent } from '@decaf-ts/for-angular/agent';

import stories, {
  Closed,
  CustomLabels,
  DarkMode,
  Default,
  DrawerVariant,
  Empty,
  PanelVariant,
  ProjectedContent,
} from './dsw-settings-drawer.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('dsw-settings-drawer.stories — Storybook contract', () => {
  it('exposes the Agent/DSW Settings Drawer meta and every story', () => {
    expect(stories.title).toBe('Libraries/Agent/DSW Settings Drawer');
    expect(stories.component).toBe(DcfDswSettingsDrawerComponent);
    expect(Default).toBeDefined();
    expect(DrawerVariant).toBeDefined();
    expect(PanelVariant).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Closed).toBeDefined();
    expect(ProjectedContent).toBeDefined();
    expect(CustomLabels).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.open).toBe(true);
    expect(metaArgs.models).toEqual([]);
    expect(metaArgs.variant).toBe('drawer');
    expect(metaArgs.titleKey).toBe('agent.dsw.settings.title');
    expect(metaArgs.titleFallback).toBe('Settings');
    expect(metaArgs.emptyKey).toBe('agent.dsw.settings.empty');
    expect(metaArgs.emptyFallback).toBe('No settings available');
    expect(metaArgs.closeLabelKey).toBe('agent.dsw.settings.close');
    expect(metaArgs.closeLabelFallback).toBe('Close settings');
    expect(typeof metaArgs.openChange).toBe('function');
    expect(typeof metaArgs.dismissEvent).toBe('function');
  });

  it('wires the per-story args', () => {
    expect((argsOf(Default).models as unknown[]).length).toBe(1);
    expect(argsOf(DrawerVariant).variant).toBe('drawer');
    expect((argsOf(DrawerVariant).models as unknown[]).length).toBe(1);
    expect(argsOf(PanelVariant).variant).toBe('panel');
    expect(argsOf(Empty).models).toEqual([]);
    expect(argsOf(Closed).open).toBe(false);
    expect((argsOf(ProjectedContent).models as unknown[]).length).toBe(1);
    expect(argsOf(CustomLabels)).toMatchObject({
      models: [],
      titleKey: '',
      titleFallback: 'Workspace settings',
      emptyKey: '',
      emptyFallback: 'Nothing configured yet',
      closeLabelKey: '',
      closeLabelFallback: 'Dismiss settings',
    });
  });
});
