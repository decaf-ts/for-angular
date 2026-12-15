import { HarnessAgentHierarchyPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  AddChild,
  CreateHierarchy,
  DarkMode,
  Default,
  DeleteHierarchy,
  EditInstructions,
  Empty,
  Error as ErrorStory,
  Loading,
  NodePanel,
  ReorderNode,
  SelectHierarchy,
  ValidationIssues,
} from './harness-agent-hierarchy-page.stories';

describe('harness-agent-hierarchy-page.stories — Storybook contract', () => {
  it('exposes the Harness/Agent Hierarchy meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Agent Hierarchy');
    expect(stories.component).toBe(HarnessAgentHierarchyPage);
    expect(Default).toBeDefined();
    expect(SelectHierarchy).toBeDefined();
    expect(NodePanel).toBeDefined();
    expect(ReorderNode).toBeDefined();
    expect(AddChild).toBeDefined();
    expect(EditInstructions).toBeDefined();
    expect(ValidationIssues).toBeDefined();
    expect(CreateHierarchy).toBeDefined();
    expect(DeleteHierarchy).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('has no inputs to wire and keeps its interactions and API variants', () => {
    expect(stories.args ?? {}).toEqual({});
    for (const story of [
      SelectHierarchy,
      NodePanel,
      ReorderNode,
      AddChild,
      EditInstructions,
      ValidationIssues,
      CreateHierarchy,
      DeleteHierarchy,
    ]) {
      expect(typeof (story as any).play).toBe('function');
    }
    expect((ReorderNode as any).decorators).toHaveLength(1);
    expect((ValidationIssues as any).decorators).toHaveLength(1);
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
