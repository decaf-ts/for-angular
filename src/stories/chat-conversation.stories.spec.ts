// MIGRATION NOTES: local story title is "Components/Agent/Chat Conversation" and component is DcfChatConversationComponent; upstream title/category assertion adapted; Local meta starts with zero messages; empty story inherits meta args, and running overrides only running.

import { DcfChatConversationComponent } from '@decaf-ts/for-angular/agent';
import { vi } from 'vitest';
import stories, { conversation, empty, running } from './chat-conversation.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('chat-conversation.stories — Storybook contract', () => {
  it('exposes the Agent/Chat/Conversation host meta and every story', () => {
    expect(stories.title).toBe('Components/Agent/Chat Conversation');
    expect(stories.component).toBeDefined();
    expect(typeof stories.component).toBe('function');
    expect(stories.component).toBe(DcfChatConversationComponent);
    expect(conversation).toBeDefined();
    expect(empty).toBeDefined();
    expect(running).toBeDefined();
  });

  it('wires the host args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(Array.isArray(metaArgs.messages)).toBe(true);
    expect((metaArgs.messages as unknown[]).length).toBe(0);
    expect(metaArgs.running).toBe(false);
    expect(metaArgs.downloadFilename).toBe('conversation.md');
  });

  it('wires the empty and running story args', () => {
    expect(argsOf(empty)).toEqual({});
    expect(argsOf(running)).toMatchObject({ running: true });
  });
});
