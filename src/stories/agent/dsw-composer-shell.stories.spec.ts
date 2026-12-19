import { DcfDswComposerShellComponent } from '@decaf-ts/for-angular/agent';

import stories, {
  ComposedContent,
  DarkMode,
  Default,
  Disabled,
  LongContent,
  Notice,
  NoticeKey,
  Permissions,
  PermissionsActive,
  Running,
} from './dsw-composer-shell.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('dsw-composer-shell.stories — Storybook contract', () => {
  it('exposes the Agent/DSW Composer Shell meta and every story', () => {
    expect(stories.title).toBe('Libraries/Agent/DSW Composer Shell');
    expect(stories.component).toBe(DcfDswComposerShellComponent);
    expect(Default).toBeDefined();
    expect(Running).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(Permissions).toBeDefined();
    expect(PermissionsActive).toBeDefined();
    expect(Notice).toBeDefined();
    expect(NoticeKey).toBeDefined();
    expect(ComposedContent).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(typeof metaArgs.value).toBe('string');
    expect(metaArgs.running).toBe(false);
    expect(metaArgs.disabled).toBe(false);
    expect(metaArgs.placeholder).toBe('Message the workspace…');
    expect(metaArgs.minRows).toBe(1);
    expect(metaArgs.maxRows).toBe(6);
    expect(metaArgs.notice).toBe('');
    expect(metaArgs.noticeKey).toBe('');
    expect(metaArgs.showPermissions).toBe(false);
    expect(metaArgs.permissionsActive).toBe(false);
    expect(metaArgs.permissionsLabelKey).toBe('agent.dsw.composer.permissions');
    expect(metaArgs.permissionsLabelFallback).toBe('Permissions');
    expect(typeof metaArgs.sendEvent).toBe('function');
    expect(typeof metaArgs.stopEvent).toBe('function');
    expect(typeof metaArgs.valueChange).toBe('function');
    expect(typeof metaArgs.slashQueryEvent).toBe('function');
    expect(typeof metaArgs.permissionsOpenEvent).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(Default)).toEqual({});
    expect(argsOf(Running).running).toBe(true);
    expect(argsOf(Disabled).disabled).toBe(true);
    expect(argsOf(Permissions)).toMatchObject({ showPermissions: true, permissionsActive: false });
    expect(argsOf(PermissionsActive)).toMatchObject({ showPermissions: true, permissionsActive: true });
    expect(argsOf(Notice).notice).toBe('Workspace memory is read-only in this session.');
    expect(argsOf(NoticeKey).noticeKey).toBe('agent.dsw.composer.notice');
    expect(argsOf(ComposedContent)).toMatchObject({ showPermissions: true, permissionsActive: true });
    expect(argsOf(LongContent).value).toContain('Summarize the release blockers:');
  });
});
