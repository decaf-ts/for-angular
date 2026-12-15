import { HarnessWorkspaceFilesTab } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  DirectoryNavigation,
  Empty,
  Error as ErrorStory,
  FileSelected,
  Loading,
  NoWorkspace,
  PreviewError,
} from './harness-workspace-files-tab.stories';

describe('harness-workspace-files-tab.stories — Storybook contract', () => {
  it('exposes the Harness/Workspace Files Tab meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Workspace Files Tab');
    expect(stories.component).toBe(HarnessWorkspaceFilesTab);
    expect(Default).toBeDefined();
    expect(DirectoryNavigation).toBeDefined();
    expect(FileSelected).toBeDefined();
    expect(PreviewError).toBeDefined();
    expect(NoWorkspace).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the workspaceId input and the fileSelected output', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.workspaceId).toBe('ws-ops');
    expect(typeof metaArgs.fileSelected).toBe('function');
    expect(((NoWorkspace as any).args ?? {}).workspaceId).toBeNull();
  });

  it('keeps its interactions and API variants', () => {
    expect(typeof (DirectoryNavigation as any).play).toBe('function');
    expect(typeof (FileSelected as any).play).toBe('function');
    expect(typeof (PreviewError as any).play).toBe('function');
    expect((PreviewError as any).decorators).toHaveLength(1);
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
