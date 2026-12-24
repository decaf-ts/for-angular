import { DcfDswSessionHeaderComponent } from '@decaf-ts/for-angular/agent';

import stories, {
  ComposedContent,
  DarkMode,
  Default,
  FallbackTitle,
  I18nKeys,
  LongContent,
  Statuses,
  WithoutMenu,
  WithoutStatus,
} from './dsw-session-header.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('dsw-session-header.stories — Storybook contract', () => {
  it('exposes the Agent/DSW Session Header meta and every story', () => {
    expect(stories.title).toBe('Libraries/Agent/DSW Session Header');
    expect(stories.component).toBe(DcfDswSessionHeaderComponent);
    expect(Default).toBeDefined();
    expect(Statuses).toBeDefined();
    expect(WithoutStatus).toBeDefined();
    expect(WithoutMenu).toBeDefined();
    expect(I18nKeys).toBeDefined();
    expect(FallbackTitle).toBeDefined();
    expect(ComposedContent).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.title).toBe('Release readiness');
    expect(metaArgs.titleKey).toBe('');
    expect(metaArgs.titleFallback).toBe('Session');
    expect(metaArgs.subtitle).toBe('Workspace: acme/release-1.4');
    expect(metaArgs.status).toBe('idle');
    expect(metaArgs.showStatus).toBe(true);
    expect(metaArgs.showMenu).toBe(true);
    expect(metaArgs.menuLabelKey).toBe('agent.dsw.session.menu');
    expect(metaArgs.menuLabelFallback).toBe('Session actions');
    expect(typeof metaArgs.menuEvent).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(Default)).toEqual({});
    expect(argsOf(WithoutStatus).showStatus).toBe(false);
    expect(argsOf(WithoutMenu).showMenu).toBe(false);
    expect(argsOf(I18nKeys).titleKey).toBe('agent.dsw.session.title');
    expect(argsOf(FallbackTitle).titleKey).toBe('agent.dsw.session.unknown');
    expect(argsOf(FallbackTitle).titleFallback).toBe('Custom fallback title');
    expect(argsOf(LongContent).title).toContain('Release readiness review');
  });
});
