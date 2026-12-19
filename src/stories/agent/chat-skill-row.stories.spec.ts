import { DcfChatSkillRowComponent } from '@decaf-ts/for-angular/agent';

import stories, {
  DarkMode,
  Default,
  Error as ErrorStory,
  Expanded,
  LongContent,
  NoOutput,
  Statuses,
} from './chat-skill-row.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('chat-skill-row.stories — Storybook contract', () => {
  it('exposes the Agent/Chat Skill Row meta and every story', () => {
    expect(stories.title).toBe('Libraries/Agent/Chat Skill Row');
    expect(stories.component).toBe(DcfChatSkillRowComponent);
    expect(Default).toBeDefined();
    expect(Statuses).toBeDefined();
    expect(Expanded).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(NoOutput).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.name).toBe('skill');
    expect(metaArgs.status).toBe('succeeded');
    expect(metaArgs.toolInput).toEqual({ name: 'summarize-release' });
    expect(typeof metaArgs.toolOutput).toBe('string');
    expect(metaArgs.error).toBeNull();
    expect(metaArgs.open).toBe(false);
    expect(typeof metaArgs.toggleEvent).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(Default)).toEqual({});
    expect(argsOf(Expanded).open).toBe(true);
    expect(argsOf(ErrorStory).status).toBe('failed');
    expect(argsOf(ErrorStory).error).toContain('Skill execution failed');
    expect(argsOf(ErrorStory).toolOutput).toBeNull();
    expect(argsOf(NoOutput).toolInput).toBeNull();
    expect(argsOf(NoOutput).toolOutput).toBeNull();
    expect(argsOf(LongContent).open).toBe(true);
    expect((argsOf(LongContent).toolInput as { name: string }).name).toContain('summarize-release-notes');
  });
});
