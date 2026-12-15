import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatAttachmentPartComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatAttachment } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '@decaf-ts/for-angular';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/chat-attachment-part
 * @description Storybook stories for rendered chat attachments.
 * @summary Covers image, text, fallback-file, missing-image-URL, empty-preview, caller labels and dark palette.
 */
const IMAGE: AgentChatAttachment = {
  id: 'att-img',
  name: 'dashboard.png',
  mime: 'image/png',
  size: 18432,
  url: '/assets/images/favicon.png',
};

const TEXT: AgentChatAttachment = {
  id: 'att-txt',
  name: 'notes.txt',
  mime: 'text/plain',
  size: 512,
  textPreview: 'The quarterly revenue grew 12%, driven mostly by the EMEA segment.',
};

const FILE: AgentChatAttachment = {
  id: 'att-pdf',
  name: 'report.pdf',
  mime: 'application/pdf',
  size: 2097152,
};

const meta: Meta<DcfChatAttachmentPartComponent> = {
  title: 'Components/Agent/Chat Attachment Part',
  component: DcfChatAttachmentPartComponent,
  ...getStoryMeta([DcfChatAttachmentPartComponent, DcfThemeToggleButtonComponent], [], {
    args: {
      attachment: IMAGE,
      text: null,
      maxTextLength: 0,
      ariaLabel: '',
      className: '',
      uid: 'chat-attachment-part-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};

export default meta;
type Story = StoryObj<DcfChatAttachmentPartComponent>;

export const Default: Story = {};

// Upstream story names are kept for direct comparison with the source.
export const image: Story = { args: { attachment: IMAGE } };

export const text: Story = { args: { attachment: TEXT } };

export const fallbackFile: Story = { args: { attachment: FILE } };

export const imageWithoutUrl: Story = {
  args: {
    attachment: { id: 'att-img-2', name: 'pending.png', mime: 'image/png', size: 1024 },
  },
};

export const EmptyPreview: Story = {
  name: 'Empty preview',
  args: { attachment: { ...TEXT, textPreview: '' } },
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
  render: (args) => ({
    props: args,
    ...darkModeTemplate(
      `<ngx-decaf-chat-attachment-part
        [attachment]="attachment"
        [text]="text"
        [maxTextLength]="maxTextLength"
        [ariaLabel]="ariaLabel"
        [className]="className"
        [uid]="uid"
        [locale]="locale"
        [refreshing]="refreshing"
        [enableDarkMode]="enableDarkMode"
      />`,
      'Chat attachment part'
    ),
  }),
};
