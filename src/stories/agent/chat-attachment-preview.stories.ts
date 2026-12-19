import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfThemeToggleButtonComponent } from '@decaf-ts/for-angular';
import { DcfChatAttachmentPreviewComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatStagedAttachment } from '@decaf-ts/for-angular/agent';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const IMAGE_ATTACHMENT: AgentChatStagedAttachment = {
  id: 'img-1',
  name: 'dashboard.png',
  mime: 'image/png',
  size: 18432,
  url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="%230f766e"/><text x="18" y="52" fill="white" font-size="16">image</text></svg>',
};
const TEXT_ATTACHMENT: AgentChatStagedAttachment = {
  id: 'txt-1',
  name: 'notes.txt',
  mime: 'text/plain',
  size: 512,
  textPreview: 'The quarterly revenue grew 12%, driven mostly by the EMEA segment. Two customers renewed early.',
};
const FILE_ATTACHMENT: AgentChatStagedAttachment = {
  id: 'pdf-1',
  name: 'report.pdf',
  mime: 'application/pdf',
  size: 2097152,
};
const ALL_ATTACHMENTS = [IMAGE_ATTACHMENT, TEXT_ATTACHMENT, FILE_ATTACHMENT];

const meta: Meta<DcfChatAttachmentPreviewComponent> = {
  title: 'Libraries/Agent/Chat Attachment Preview',
  component: DcfChatAttachmentPreviewComponent,
  ...getStoryMeta([DcfChatAttachmentPreviewComponent, DcfThemeToggleButtonComponent], [], {
    args: {
      attachments: ALL_ATTACHMENTS,
      maxTextPreview: 100,
      ariaLabel: '',
      className: '',
      uid: 'chat-attachment-preview-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      removeEvent: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<DcfChatAttachmentPreviewComponent>;

function controlledRender(args: Story['args']) {
  const attachments = signal(args?.attachments ?? ALL_ATTACHMENTS);
  const removeEvent = (id: string) => {
    (args?.removeEvent as unknown as ((value: string) => void) | undefined)?.(id);
    attachments.update((current) => current.filter((item) => item.id !== id));
  };
  return {
    props: { ...args, currentAttachments: attachments, removeAttachment: removeEvent },
    template: `<ngx-decaf-chat-attachment-preview
      [attachments]="currentAttachments()" [maxTextPreview]="maxTextPreview" [ariaLabel]="ariaLabel" [className]="className"
      [uid]="uid" [locale]="locale" [(refreshing)]="refreshing" [enableDarkMode]="enableDarkMode"
      (removeEvent)="removeAttachment($event)" />`,
  };
}

export const Default: Story = { render: (args) => controlledRender(args) };

// Upstream story names are kept for direct comparison with the source.
export const defaultState: Story = { render: (args) => controlledRender(args) };

export const imagesOnly: Story = {
  args: { attachments: [IMAGE_ATTACHMENT] },
  render: (args) => controlledRender(args),
};

export const textOnly: Story = {
  args: { attachments: [TEXT_ATTACHMENT] },
  render: (args) => controlledRender(args),
};

export const empty: Story = {
  args: { attachments: [] },
  render: (args) => controlledRender(args),
};

export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => {
    const controlled = controlledRender(args);
    return { props: controlled.props, ...darkModeTemplate(controlled.template, 'Chat attachment preview') };
  },
};
