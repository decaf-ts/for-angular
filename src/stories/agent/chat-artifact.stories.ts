import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatArtifactComponent } from '@decaf-ts/for-angular/agent';
import { DcfButtonComponent } from '@decaf-ts/for-angular';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/** @module stories/chat-artifact @description Agent artifact shell examples. @summary Covers projected slots, kinds, visibility, images, streaming and dark palette. */
const meta: Meta<DcfChatArtifactComponent> = {
  title: 'Libraries/Agent/Artifact',
  component: DcfChatArtifactComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent, DcfButtonComponent], [], {
    argTypes: {
      kind: { control: 'select', options: ['text', 'code', 'image', 'sheet'] },
      visibility: { control: 'select', options: ['private', 'shared', 'public'] },
      streaming: { control: 'boolean' },
      content: { control: 'text' },
      imageAlt: { control: 'text' },
      closable: { control: 'boolean' },
    },
    args: {
      title: 'Q3 expense summary',
      kind: 'text',
      visibility: 'private',
      streaming: false,
      content: null,
      imageAlt: null,
      closable: true,
      closeEvent: fn(),
    },
  }),
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-chat-artifact [title]="title" [kind]="kind" [visibility]="visibility" [streaming]="streaming" [content]="content" [imageAlt]="imageAlt" [closable]="closable" (closeEvent)="closeEvent($event)"><ngx-decaf-button artifact-actions [unstyled]="true" label="component.agent.artifact.actions.share" /><p>{{ content || 'Projected artifact body' }}</p></ngx-decaf-chat-artifact>`,
  }),
};
export default meta;
type Story = StoryObj<DcfChatArtifactComponent>;

export const Default: Story = {};
export const textArtifact: Story = {
  args: { content: 'Total submitted: EUR 12,480.00\nApproved: 18 of 21 claims\nOutstanding: 3 claims awaiting review' },
};
export const codeArtifact: Story = {
  args: {
    title: 'delayed-orders.ts',
    kind: 'code',
    content:
      'export async function delayedOrders(limit = 3) {\n  return orders.where({ status: "delayed" }).limit(limit);\n}',
  },
};
export const streamingArtifact: Story = {
  args: { title: 'Quarterly report', streaming: true, content: 'Drafting the executive summary…' },
};
export const sharedImageArtifact: Story = {
  args: {
    title: 'Spend by category',
    kind: 'image',
    visibility: 'shared',
    content:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160"><rect width="320" height="160" fill="%230f172a"/><rect x="24" y="80" width="48" height="56" fill="%2314b8a6"/><rect x="96" y="48" width="48" height="88" fill="%2338bdf8"/><rect x="168" y="64" width="48" height="72" fill="%23a78bfa"/><rect x="240" y="32" width="48" height="104" fill="%23f59e0b"/></svg>',
    imageAlt: 'Bar chart of spend by category',
  },
};
export const publicSheet: Story = {
  args: {
    title: 'Travel policy',
    kind: 'sheet',
    visibility: 'public',
    content: 'class,limit\nflights,600\nequipment,400',
  },
};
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
      '<ngx-decaf-chat-artifact title="Quarterly report" kind="code" [streaming]="true" content="Preparing the report…" />',
      'Artifact'
    ),
};
