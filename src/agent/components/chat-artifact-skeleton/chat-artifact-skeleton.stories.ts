import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatArtifactSkeletonComponent } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/** @module stories/chat-artifact-skeleton @description Artifact skeleton examples. @summary Covers both variants, line counts, caller labels and dark palette. */
const meta: Meta<DcfChatArtifactSkeletonComponent> = {
  title: 'Libraries/Agent/Artifact Skeleton',
  component: DcfChatArtifactSkeletonComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    argTypes: {
      variant: { control: 'inline-radio', options: ['full', 'inline'] },
      lines: { control: { type: 'range', min: 1, max: 12, step: 1 } },
      label: { control: 'text' },
    },
    args: { variant: 'full', lines: 4, label: null },
  }),
};
export default meta;
type Story = StoryObj<DcfChatArtifactSkeletonComponent>;

export const Default: Story = {};
export const fullPanel: Story = {};
export const inline: Story = { args: { variant: 'inline' } };
export const longDocument: Story = { args: { lines: 9 } };
export const customLabel: Story = { args: { variant: 'inline', label: 'Fetching document…' } };
export const DarkMode: Story = {
  ...darkStory('<ngx-decaf-chat-artifact-skeleton variant="full" [lines]="5" />'),
  name: 'Dark mode',
};
