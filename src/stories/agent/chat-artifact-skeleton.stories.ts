import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatArtifactSkeletonComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/** @module stories/chat-artifact-skeleton @description Artifact skeleton examples. @summary Covers both variants, line counts, caller labels and dark palette. */
const meta: Meta<DcfChatArtifactSkeletonComponent> = {
  title: 'Components/Agent/Artifact Skeleton',
  component: DcfChatArtifactSkeletonComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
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
  name: 'Dark mode',
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: () =>
    darkModeTemplate(
      '<ngx-decaf-chat-artifact-skeleton variant="full" [lines]="5" />',
      'Artifact Skeleton Theme Colors'
    ),
};
