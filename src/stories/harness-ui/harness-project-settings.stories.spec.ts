import { HarnessProjectSettings } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  EditPanel,
  Empty,
  Error as ErrorStory,
  Loading,
  Save,
} from './harness-project-settings.stories';

describe('harness-project-settings.stories — Storybook contract', () => {
  it('exposes the Harness/Project Settings meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Project Settings');
    expect(stories.component).toBe(HarnessProjectSettings);
    expect(Default).toBeDefined();
    expect(EditPanel).toBeDefined();
    expect(Save).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('has no inputs to wire and keeps its interactions and API variants', () => {
    expect(stories.args ?? {}).toEqual({});
    expect(typeof (EditPanel as any).play).toBe('function');
    expect(typeof (Save as any).play).toBe('function');
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
  });
});
