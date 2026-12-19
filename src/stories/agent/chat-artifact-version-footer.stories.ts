import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatArtifactVersionFooterComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatArtifactVersionEntry } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/** @module stories/chat-artifact-version-footer @description Artifact version navigation. @summary Covers boundaries, labels, output Actions and dark palette. */
const meta: Meta<DcfChatArtifactVersionFooterComponent> = {
  title: 'Libraries/Agent/Artifact Version Footer',
  component: DcfChatArtifactVersionFooterComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      currentVersion: { control: { type: 'number', min: 1 } },
      totalVersions: { control: { type: 'number', min: 1 } },
      versions: { control: 'object' },
    },
    args: { currentVersion: 2, totalVersions: 4, versions: [], versionChangeEvent: fn() },
  }),
};
export default meta;
type Story = StoryObj<DcfChatArtifactVersionFooterComponent>;
const versionEntries: AgentChatArtifactVersionEntry[] = [
  { id: 'v1', label: 'Initial draft' },
  { id: 'v2', label: 'Added totals' },
  { id: 'v3', label: 'Final review' },
];

export const Default: Story = {};
export const middleVersion: Story = {};
export const firstVersion: Story = { args: { currentVersion: 1 } };
export const latestVersion: Story = { args: { currentVersion: 4 } };
export const singleVersion: Story = { args: { currentVersion: 1, totalVersions: 1 } };
export const labelledVersions: Story = { args: { currentVersion: 2, totalVersions: 3, versions: versionEntries } };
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
      '<ngx-decaf-chat-artifact-version-footer [currentVersion]="2" [totalVersions]="4" />',
      'Artifact Version Footer'
    ),
};
