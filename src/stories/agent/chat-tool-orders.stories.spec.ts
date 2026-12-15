// MIGRATION NOTES: local story title is "Components/Agent/Chat Tool Orders" and component is DcfChatToolOrdersComponent; upstream title/category assertion adapted; Local meta supplies default orders; customTitle overrides title to Delayed orders.

import { vi } from 'vitest';
import { DcfChatToolOrdersComponent } from '@decaf-ts/for-angular/agent';

import stories, { customTitle, defaultState, empty } from './chat-tool-orders.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('chat-tool-orders.stories — Storybook contract', () => {
  it('exposes the Agent/Chat/Tool Orders meta and every story', () => {
    expect(stories.title).toBe('Components/Agent/Chat Tool Orders');
    expect(stories.component).toBe(DcfChatToolOrdersComponent);
    expect(defaultState).toBeDefined();
    expect(customTitle).toBeDefined();
    expect(empty).toBeDefined();
  });

  it('wires the meta-level default orders', () => {
    expect(stories.args?.orders).toHaveLength(3);
    expect(stories.args?.title).toBeNull();
  });

  it('wires the per-story args', () => {
    expect(argsOf(defaultState).orders).toHaveLength(3);
    expect(argsOf(defaultState).title).toBeNull();
    expect(argsOf(customTitle).orders).toHaveLength(2);
    expect(argsOf(customTitle).title).toBe('Delayed orders');
    expect(argsOf(empty).orders).toEqual([]);
    expect(argsOf(empty).title).toBeNull();
  });
});
