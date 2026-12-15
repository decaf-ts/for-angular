import { HarnessScopedIntegrationsComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  AddForm,
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  Loading,
  NoScope,
  ValidationError,
  WorkspaceScope,
} from './harness-scoped-integrations.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-scoped-integrations.stories — Storybook contract', () => {
  it('exposes the Harness/Scoped Integrations meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Scoped Integrations');
    expect(stories.component).toBe(HarnessScopedIntegrationsComponent);
    expect(Default).toBeDefined();
    expect(WorkspaceScope).toBeDefined();
    expect(NoScope).toBeDefined();
    expect(AddForm).toBeDefined();
    expect(ValidationError).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.scopeKind).toBe('project');
    expect(metaArgs.scopeId).toBe('project-ops');
    expect(metaArgs.workspaceId).toBe('ws-ops');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(WorkspaceScope).scopeKind).toBe('workspace');
    expect(argsOf(WorkspaceScope).scopeId).toBe('ws-ops');
    expect(argsOf(WorkspaceScope).workspaceId).toBeNull();
    expect(argsOf(NoScope).scopeId).toBeNull();
    expect(argsOf(NoScope).workspaceId).toBeNull();
    expect(typeof (AddForm as any).play).toBe('function');
    expect(typeof (ValidationError as any).play).toBe('function');
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
  });
});
