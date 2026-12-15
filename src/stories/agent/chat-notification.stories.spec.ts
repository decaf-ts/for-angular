// MIGRATION NOTES: local story title is "Components/Agent/Chat Notification" and component is DcfChatNotificationComponent; upstream title/category assertion adapted.
import { vi } from 'vitest';
import { DcfChatNotificationComponent } from '@decaf-ts/for-angular/agent';

import * as stories from './chat-notification.stories';

const STORIES = ['stacked', 'singleInfo', 'success', 'autoDismiss', 'nonDismissible'];

describe('chat-notification.stories — Storybook contract', () => {
  it('exposes the Agent/Chat/Notification meta and component', () => {
    const meta = stories.default as any;
    expect(meta.title).toBe('Components/Agent/Chat Notification');
    expect(meta.component).toBe(DcfChatNotificationComponent);
    expect(meta.args).toBeDefined();
  });

  it('exports every declared story with a renderable definition', () => {
    for (const name of STORIES) {
      const story = (stories as any)[name];
      expect(story).toBeDefined();
      expect(typeof story).toBe('object');
    }
  });

  it('wires at least one story-level argument override', () => {
    const overrides = STORIES.map((name) => (stories as any)[name]?.args ?? {}).filter(
      (args) => Object.keys(args).length > 0
    );
    expect(overrides.length).toBeGreaterThan(0);
  });
});
