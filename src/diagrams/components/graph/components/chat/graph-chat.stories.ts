/**
 * @module for-angular/stories/graph-chat
 * @summary Storybook stories for the graph chat panel.
 * @description Covers {@link GraphChatComponent} conversation rendering and submission states.
 */
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { GraphChatComponent } from '@decaf-ts/for-angular/diagrams';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/**
 * Host wrapper for {@link GraphChatComponent}. The component is currently a
 * template-only shell (its state members are commented out), so the story
 * documents its mount point in the graph navigation surface.
 */
@Component({
  selector: 'story-graph-chat-host',
  standalone: true,
  imports: [CommonModule, GraphChatComponent],
  template: `
    <div style="height: 420px; background: #0b1220">
      <ngx-decaf-graph-chat />
    </div>
  `,
})
class GraphChatHostComponent {}

const meta: Meta<GraphChatHostComponent> = {
  title: 'Libraries/Diagrams/Graph Chat',
  component: GraphChatHostComponent,
  ...getStoryMeta([], [], { parameters: { dcfFrame: 'default' } }),
};
export default meta;
type Story = StoryObj<GraphChatHostComponent>;

/** The graph chat surface as it currently renders (empty shell). */
export const defaultShell: Story = {};
