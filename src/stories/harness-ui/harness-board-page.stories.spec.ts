import { HarnessBoardPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  Intake,
  IntakeError,
  Loading,
  ProjectScoped,
  TaskDrawer,
} from './harness-board-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-board-page.stories — Storybook contract', () => {
  it('exposes the Harness/Board meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Board');
    expect(stories.component).toBe(HarnessBoardPage);
    expect(Default).toBeDefined();
    expect(ProjectScoped).toBeDefined();
    expect(TaskDrawer).toBeDefined();
    expect(Intake).toBeDefined();
    expect(IntakeError).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.projectId).toBeNull();
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(ProjectScoped).projectId).toBe('project-ops');
    expect(typeof (TaskDrawer as any).play).toBe('function');
    expect(typeof (Intake as any).play).toBe('function');
    expect(typeof (IntakeError as any).play).toBe('function');
    expect((IntakeError as any).decorators).toHaveLength(1);
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
  });
});
