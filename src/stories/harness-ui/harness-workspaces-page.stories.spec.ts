import { HarnessWorkspacesPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  ArchiveSession,
  CreateWorkspace,
  DarkMode,
  Default,
  DirectoryNavigation,
  Empty,
  EmptyFiles,
  Error as ErrorStory,
  FilePreview,
  Loading,
  NewWorkspaceDialog,
  PreviewError,
  SessionOpen,
  TerminalInteractions,
  WorkspaceSwitch,
} from './harness-workspaces-page.stories';

describe('harness-workspaces-page.stories — Storybook contract', () => {
  it('exposes the Harness/Workspaces meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Workspaces');
    expect(stories.component).toBe(HarnessWorkspacesPage);
    expect(Default).toBeDefined();
    expect(WorkspaceSwitch).toBeDefined();
    expect(FilePreview).toBeDefined();
    expect(DirectoryNavigation).toBeDefined();
    expect(PreviewError).toBeDefined();
    expect(SessionOpen).toBeDefined();
    expect(ArchiveSession).toBeDefined();
    expect(TerminalInteractions).toBeDefined();
    expect(NewWorkspaceDialog).toBeDefined();
    expect(CreateWorkspace).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(EmptyFiles).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the terminal input and the session output', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.terminalInteractions).toEqual([]);
    expect(typeof metaArgs.sessionOpen).toBe('function');
    expect((TerminalInteractions as any).args.terminalInteractions).toHaveLength(1);
    expect((TerminalInteractions as any).args.terminalInteractions[0].kind).toBe('approval');
  });

  it('keeps its interactions and API variants', () => {
    for (const story of [
      WorkspaceSwitch,
      FilePreview,
      DirectoryNavigation,
      PreviewError,
      SessionOpen,
      ArchiveSession,
      TerminalInteractions,
      NewWorkspaceDialog,
      CreateWorkspace,
    ]) {
      expect(typeof (story as any).play).toBe('function');
    }
    expect((PreviewError as any).decorators).toHaveLength(1);
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
    expect((EmptyFiles as any).decorators).toHaveLength(1);
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
