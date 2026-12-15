import { HarnessProjectsPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  CreateDialog,
  DarkMode,
  Default,
  EditDialog,
  Empty,
  Error as ErrorStory,
  Loading,
  Selection,
} from './harness-projects-page.stories';

describe('harness-projects-page.stories — Storybook contract', () => {
  it('exposes the Harness/Projects meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Projects');
    expect(stories.component).toBe(HarnessProjectsPage);
    expect(Default).toBeDefined();
    expect(Selection).toBeDefined();
    expect(CreateDialog).toBeDefined();
    expect(EditDialog).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('has no inputs to wire and keeps its interactions and API variants', () => {
    expect(stories.args ?? {}).toEqual({});
    expect(typeof (Selection as any).play).toBe('function');
    expect(typeof (CreateDialog as any).play).toBe('function');
    expect(typeof (EditDialog as any).play).toBe('function');
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
  });
});
