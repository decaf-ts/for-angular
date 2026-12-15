import { HarnessAgentLibrary } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  Filter,
  Loading,
  NewProfile,
  Publish,
  Save,
  Selection,
} from './harness-agent-library.stories';

describe('harness-agent-library.stories — Storybook contract', () => {
  it('exposes the Harness/Agent Library meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Agent Library');
    expect(stories.component).toBe(HarnessAgentLibrary);
    expect(Default).toBeDefined();
    expect(Selection).toBeDefined();
    expect(Filter).toBeDefined();
    expect(NewProfile).toBeDefined();
    expect(Save).toBeDefined();
    expect(Publish).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('has no inputs to wire and keeps its interactions and API variants', () => {
    expect(stories.args ?? {}).toEqual({});
    for (const story of [Selection, Filter, NewProfile, Save, Publish]) {
      expect(typeof (story as any).play).toBe('function');
    }
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
