import { DcfDswSidebarComponent } from '@decaf-ts/for-angular/agent';

import stories, {
  Collapsed,
  ComposedContent,
  DarkMode,
  Default,
  FallbackTitle,
  HiddenPluginStatus,
  LongContent,
  NewSessionDisabled,
  NoPlugins,
  NotCollapsible,
  PluginStates,
} from './dsw-sidebar.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('dsw-sidebar.stories — Storybook contract', () => {
  it('exposes the Agent/DSW Sidebar meta and every story', () => {
    expect(stories.title).toBe('Libraries/Agent/DSW Sidebar');
    expect(stories.component).toBe(DcfDswSidebarComponent);
    expect(Default).toBeDefined();
    expect(Collapsed).toBeDefined();
    expect(NotCollapsible).toBeDefined();
    expect(NewSessionDisabled).toBeDefined();
    expect(PluginStates).toBeDefined();
    expect(NoPlugins).toBeDefined();
    expect(HiddenPluginStatus).toBeDefined();
    expect(FallbackTitle).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(ComposedContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.collapsed).toBe(false);
    expect(metaArgs.collapsible).toBe(true);
    expect(metaArgs.title).toBe('');
    expect(metaArgs.titleKey).toBe('agent.dsw.sidebar.title');
    expect(metaArgs.titleFallback).toBe('Harness');
    expect(metaArgs.newSessionLabelKey).toBe('agent.dsw.sidebar.newSession');
    expect(metaArgs.newSessionLabelFallback).toBe('New session');
    expect(metaArgs.newSessionDisabled).toBe(false);
    expect((metaArgs.plugins as unknown[]).length).toBe(3);
    expect(metaArgs.showPluginStatus).toBe(true);
    expect(metaArgs.sessionsLabelKey).toBe('agent.dsw.sidebar.sessions');
    expect(metaArgs.pluginsLabelKey).toBe('agent.dsw.sidebar.plugins');
    expect(metaArgs.collapseLabelKey).toBe('agent.dsw.sidebar.collapse');
    expect(metaArgs.expandLabelKey).toBe('agent.dsw.sidebar.expand');
    expect(typeof metaArgs.newSessionEvent).toBe('function');
    expect(typeof metaArgs.pluginOpenEvent).toBe('function');
    expect(typeof metaArgs.collapseChangeEvent).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(Default)).toEqual({});
    expect(argsOf(Collapsed).collapsed).toBe(true);
    expect(argsOf(NotCollapsible).collapsible).toBe(false);
    expect(argsOf(NewSessionDisabled).newSessionDisabled).toBe(true);
    expect(argsOf(NoPlugins).plugins).toEqual([]);
    expect(argsOf(HiddenPluginStatus).showPluginStatus).toBe(false);
    expect(argsOf(FallbackTitle)).toEqual({ titleKey: '', title: '', titleFallback: 'Acme workspace' });
    expect(argsOf(LongContent).title).toContain('Analytics and automation workspace');
  });
});
