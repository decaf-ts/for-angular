// MIGRATION NOTES: local story title is "Components/Agent/Artifact Document" and component is DcfChatArtifactDocumentComponent; upstream title/category assertion adapted.
import { vi } from 'vitest';
import { DcfChatArtifactDocumentComponent } from '@decaf-ts/for-angular/agent';

import * as stories from './chat-artifact-document.stories';

const STORIES = ['fetched', 'pendingToolCall', 'loading', 'resultPreview', 'failed', 'imageDocument'];

describe('chat-artifact-document.stories — Storybook contract', () => {
  it('exposes the Agent/Chat/Artifact Document meta and component', () => {
    const meta = stories.default as any;
    expect(meta.title).toBe('Components/Agent/Artifact Document');
    expect(meta.component).toBe(DcfChatArtifactDocumentComponent);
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
