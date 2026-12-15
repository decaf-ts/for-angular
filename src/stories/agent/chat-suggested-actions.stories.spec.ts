// MIGRATION NOTES: local story title is "Components/Agent/Suggested Actions" and component is DcfChatSuggestedActionsComponent; upstream title/category assertion adapted; Local customTitle story title is Start with one of these.

import { DcfChatSuggestedActionsComponent } from '@decaf-ts/for-angular/agent';
import { vi } from 'vitest';
import stories, { defaultState, customTitle, conversationStarted } from './chat-suggested-actions.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('chat-suggested-actions.stories — Storybook contract', () => {
  it('exposes the Agent/Chat/Suggested Actions host meta and every story', () => {
    expect(stories.title).toBe('Components/Agent/Suggested Actions');
    expect(stories.component).toBeDefined();
    expect(typeof stories.component).toBe('function');
    expect(stories.component).toBe(DcfChatSuggestedActionsComponent);
    expect(defaultState).toBeDefined();
    expect(customTitle).toBeDefined();
    expect(conversationStarted).toBeDefined();
  });

  it('wires the host args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.suggestions).toHaveLength(4);
    expect(metaArgs.empty).toBe(true);
    expect(metaArgs.title).toBeNull();
  });

  it('wires the per-story args', () => {
    expect(argsOf(customTitle).title).toBe('Start with one of these');
    expect(argsOf(conversationStarted).empty).toBe(false);
  });
});
