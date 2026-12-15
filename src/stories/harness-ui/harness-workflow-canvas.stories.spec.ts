import { HarnessWorkflowCanvas } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  AddBlock,
  CanvasScroll,
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  InvalidValidation,
  LastUsed,
  Loading,
  Publish,
  RecordedRun,
  Run,
  Save,
  SelectNode,
  ValidValidation,
} from './harness-workflow-canvas.stories';

describe('harness-workflow-canvas.stories — Storybook contract', () => {
  it('exposes the Harness/Workflow Canvas meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Workflow Canvas');
    expect(stories.component).toBe(HarnessWorkflowCanvas);
    expect(Default).toBeDefined();
    expect(SelectNode).toBeDefined();
    expect(AddBlock).toBeDefined();
    expect(CanvasScroll).toBeDefined();
    expect(LastUsed).toBeDefined();
    expect(Save).toBeDefined();
    expect(Publish).toBeDefined();
    expect(RecordedRun).toBeDefined();
    expect(Run).toBeDefined();
    expect(ValidValidation).toBeDefined();
    expect(InvalidValidation).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('has no inputs to wire and keeps its interactions and API variants', () => {
    expect(stories.args ?? {}).toEqual({});
    for (const story of [
      SelectNode,
      AddBlock,
      CanvasScroll,
      LastUsed,
      Save,
      Publish,
      RecordedRun,
      Run,
      ValidValidation,
      InvalidValidation,
    ]) {
      expect(typeof (story as any).play).toBe('function');
    }
    expect((LastUsed as any).decorators).toHaveLength(1);
    expect((InvalidValidation as any).decorators).toHaveLength(1);
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
