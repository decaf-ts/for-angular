import { HarnessAgentEditor } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  Draft,
  NewProfile,
  Publish,
  Save,
  Validation,
} from './harness-agent-editor.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-agent-editor.stories — Storybook contract', () => {
  it('exposes the Harness/Agent Editor meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Agent Editor');
    expect(stories.component).toBe(HarnessAgentEditor);
    expect(Default).toBeDefined();
    expect(Draft).toBeDefined();
    expect(NewProfile).toBeDefined();
    expect(Validation).toBeDefined();
    expect(Save).toBeDefined();
    expect(Publish).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.agent.id).toBe('ops-orchestrator');
    expect(metaArgs.agent.tools).toEqual(['board', 'task-decompose', 'customer-lookup']);
    expect(metaArgs.agent.settings.temperature).toBe(0.2);
    expect(typeof metaArgs.save).toBe('function');
    expect(typeof metaArgs.publish).toBe('function');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(Draft).agent.id).toBe('ops-analyst');
    expect(argsOf(Draft).agent.publishedRevision).toBeUndefined();
    expect(argsOf(NewProfile).agent).toBeUndefined();
    expect(argsOf(Validation).agent).toBeUndefined();
    expect(typeof (Validation as any).play).toBe('function');
    expect(typeof (Save as any).play).toBe('function');
    expect(typeof (Publish as any).play).toBe('function');
  });
});
