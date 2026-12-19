import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfThemeToggleButtonComponent } from '@decaf-ts/for-angular';
import { DcfChatAttachmentInputComponent } from '@decaf-ts/for-angular/agent';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatAttachmentInputComponent> = {
  title: 'Libraries/Agent/Chat Attachment Input',
  component: DcfChatAttachmentInputComponent,
  ...getStoryMeta([DcfChatAttachmentInputComponent, DcfThemeToggleButtonComponent], [], {
    args: {
      accept: ['image/*', 'text/*'],
      multiple: true,
      disabled: false,
      globalPaste: false,
      maxSize: null,
      ariaLabel: undefined,
      uid: 'chat-attachment-input-story',
      locale: 'en',
      enableDarkMode: true,
      className: '',
      filesSelectedEvent: fn(),
      rejectedEvent: fn(),
      errorEvent: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<DcfChatAttachmentInputComponent>;

function render(args: Story['args']) {
  return {
    props: args,
    template: `<ngx-decaf-chat-attachment-input [accept]="accept" [multiple]="multiple" [disabled]="disabled"
      [globalPaste]="globalPaste" [maxSize]="maxSize" [ariaLabel]="ariaLabel" [uid]="uid" [locale]="locale" [(refreshing)]="refreshing"
      [enableDarkMode]="enableDarkMode" [className]="className" (filesSelectedEvent)="filesSelectedEvent($event)"
      (rejectedEvent)="rejectedEvent($event)" (errorEvent)="errorEvent($event)" />`,
  };
}

export const Default: Story = { render: (args) => render(args) };
export const defaultState: Story = { render: (args) => render(args) };
export const imagesOnly: Story = { args: { accept: ['image/*'] }, render: (args) => render(args) };
export const singleFile: Story = { args: { multiple: false }, render: (args) => render(args) };
export const disabled: Story = { args: { disabled: true }, render: (args) => render(args) };
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => {
    const story = render(args);
    return { props: story.props, ...darkModeTemplate(story.template, 'Chat attachment input') };
  },
};
