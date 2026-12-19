import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfChatGreetingComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/chat-greeting
 * @description Stories for `DcfChatGreetingComponent`.
 * @summary Covers both variants, translated defaults and overrides, projected content, link output,
 * animation state and the closing dark-palette example.
 */
const meta: Meta<DcfChatGreetingComponent> = {
  title: 'Libraries/Agent/Greeting',
  component: DcfChatGreetingComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      variant: { control: 'inline-radio', options: ['greeting', 'info'] },
      icon: { control: 'text' },
      iconSize: { control: { type: 'range', min: 16, max: 48, step: 2 } },
      linkHref: { control: 'text' },
      linkLabel: { control: 'text' },
      title: { control: 'text' },
      message: { control: 'text' },
    },
    args: {
      variant: 'greeting',
      title: null,
      message: null,
      icon: 'sparkles',
      iconSize: 28,
      linkHref: null,
      linkLabel: null,
      animated: true,
      className: '',
      uid: 'story-chat-greeting',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      linkClickEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatGreetingComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <ngx-decaf-chat-greeting
        [variant]="variant" [title]="title" [message]="message" [icon]="icon" [iconSize]="iconSize"
        [linkHref]="linkHref" [linkLabel]="linkLabel" [animated]="animated" [className]="className"
        [uid]="uid" [locale]="locale" [refreshing]="refreshing" [enableDarkMode]="enableDarkMode"
        (linkClickEvent)="linkClickEvent($event)">
        <span>The assistant can help with a question, document or suggested prompt.</span>
      </ngx-decaf-chat-greeting>
    `,
  }),
};

export const Variants: Story = {
  name: 'Variants',
  render: () => ({
    template: `
      <div class="grid gap-4 md:grid-cols-2">
        <ngx-decaf-chat-greeting variant="greeting" title="How can I help?" message="Ask a question to get started." />
        <ngx-decaf-chat-greeting variant="info" title="Use the knowledge base" message="Answers are grounded in selected documents." icon="file" />
      </div>
    `,
  }),
};

export const greeting: Story = { args: { variant: 'greeting' } };
export const infoCard: Story = {
  args: {
    variant: 'info',
    title: 'Ask about your shipments',
    message: 'Attach an order export or paste a tracking number to get a status summary.',
    icon: 'box',
  },
};
export const infoCardWithLink: Story = {
  args: {
    variant: 'info',
    title: 'Use the knowledge base',
    message: 'Answers are grounded in the documents you select in the composer.',
    icon: 'file',
    linkHref: 'https://example.com/knowledge-base',
    linkLabel: 'Open the knowledge base',
  },
};
export const staticCard: Story = { args: { variant: 'info', title: 'No animation', animated: false } };
export const ComposedContent: Story = {
  name: 'Composed content',
  render: () => ({
    template: `
      <ngx-decaf-chat-greeting variant="info" title="Document ready" message="Review the extracted details before continuing.">
        <p class="m-0 rounded-lg border border-gray-200 p-3 dark:border-gray-700">Order summary · 3 pages</p>
      </ngx-decaf-chat-greeting>
    `,
  }),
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
      '<ngx-decaf-chat-greeting variant="info" title="Use the knowledge base" message="Answers follow the selected documents." icon="file" linkHref="/knowledge" linkLabel="Open knowledge base"></ngx-decaf-chat-greeting>',
      'Agent Greeting Theme Colors'
    ),
};
