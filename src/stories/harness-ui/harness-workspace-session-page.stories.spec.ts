import { HarnessWorkspaceSessionPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  FilesAndChecksTabs,
  GraphTab,
  Loading,
  SessionSwitch,
  TranscriptError,
  UsageTab,
} from './harness-workspace-session-page.stories';

describe('harness-workspace-session-page.stories — Storybook contract', () => {
  it('exposes the Harness/Workspace Session meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Workspace Session');
    expect(stories.component).toBe(HarnessWorkspaceSessionPage);
    expect(Default).toBeDefined();
    expect(SessionSwitch).toBeDefined();
    expect(GraphTab).toBeDefined();
    expect(FilesAndChecksTabs).toBeDefined();
    expect(UsageTab).toBeDefined();
    expect(TranscriptError).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the workspaceId input', () => {
    expect((stories.args as any)?.workspaceId).toBe('ws-ops');
  });

  it('keeps its interactions and API variants', () => {
    for (const story of [SessionSwitch, GraphTab, FilesAndChecksTabs, UsageTab]) {
      expect(typeof (story as any).play).toBe('function');
    }
    expect((FilesAndChecksTabs as any).decorators).toHaveLength(1);
    expect((TranscriptError as any).decorators).toHaveLength(1);
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
