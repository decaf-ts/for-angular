// MIGRATION NOTES: local story title is "Components/Agent/Artifact Toolbar" and component is DcfChatArtifactToolbarComponent; upstream title/category assertion adapted.
import { vi } from 'vitest';
import { DcfChatArtifactToolbarComponent } from '@decaf-ts/for-angular/agent';

import * as stories from './chat-artifact-toolbar.stories';

const STORIES = ['allTools', 'codeSelected', 'imageSelected', 'disabled', 'customTools'];

describe('chat-artifact-toolbar.stories — Storybook contract', () => {
  it('exposes the Agent/Chat/Artifact Toolbar meta and component', () => {
    const meta = stories.default as any;
    expect(meta.title).toBe('Components/Agent/Artifact Toolbar');
    expect(meta.component).toBe(DcfChatArtifactToolbarComponent);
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
