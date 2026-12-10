// MIGRATION NOTES: local story title is "Components/Agent/Chat History Item" and component is DcfChatHistoryItemComponent; upstream title/category assertion adapted; Local input is deleting; sharedWith contains display names; preview copy uses lowercase conversation.

import { DcfChatHistoryItemComponent } from '@decaf-ts/for-angular/agent';
import { vi } from 'vitest';
import stories, {
  ActiveConversation,
  Conversation,
  DeleteWithoutConfirmation,
  Deleting,
  PreviewOnly,
  PublicConversation,
  SharedConversation,
} from './chat-history-item.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('chat-history-item.stories — Storybook contract', () => {
  it('exposes the Agent/Chat/History/Item meta and every story', () => {
    expect((stories as any).title).toBe('Components/Agent/Chat History Item');
    expect((stories as any).component).toBeDefined();
    expect(typeof (stories as any).component).toBe('function');
    expect(stories.component).toBe(DcfChatHistoryItemComponent);
    for (const story of [
      Conversation,
      ActiveConversation,
      SharedConversation,
      PublicConversation,
      PreviewOnly,
      DeleteWithoutConfirmation,
      Deleting,
    ]) {
      expect(story).toBeDefined();
    }
  });

  it('wires the default entry and inputs', () => {
    const meta = (stories as any).args ?? {};

    expect(meta.entry).toMatchObject({
      id: 'chat-quarterly',
      title: 'Quarterly revenue review',
      preview: 'How did EMEA perform last quarter?',
      messageCount: 6,
      visibility: 'private',
    });
    expect(meta.active).toBe(false);
    expect(meta.confirmDelete).toBe(true);
    expect(meta.deleting).toBe(false);
  });

  it('wires the per-story args', () => {
    expect(argsOf(Conversation)).toEqual({});
    expect(argsOf(ActiveConversation).active).toBe(true);
    expect(argsOf(SharedConversation).entry.visibility).toBe('shared');
    expect(argsOf(SharedConversation).entry.sharedWith).toEqual(['Ada Lovelace', 'Linus Torvalds']);
    expect(argsOf(PublicConversation).entry.visibility).toBe('public');
    expect(argsOf(PreviewOnly).entry).toMatchObject({
      id: 'chat-preview',
      title: '',
      preview: 'First user message becomes the conversation title.',
      messageCount: 1,
    });
    expect(argsOf(DeleteWithoutConfirmation).confirmDelete).toBe(false);
    expect(argsOf(Deleting).deleting).toBe(true);
  });
});
