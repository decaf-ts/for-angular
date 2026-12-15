import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatReferenceTextComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/agent/chat-reference-text
 * @description Storybook stories for `DcfChatReferenceTextComponent` in the standard meta pattern.
 * @summary Covers inline file (`@src/index.ts`), folder (`@src/agent/`) and skill (`/summarize`)
 * reference chips, plain text without references, long truncated paths, the empty text edge
 * case, the base inputs through Controls and the closing `Dark mode` story — it enters in dark
 * and carries the in-canvas theme toggle.
 */
const meta: Meta<DcfChatReferenceTextComponent> = {
  title: 'Components/Agent/Chat Reference Text',
  component: DcfChatReferenceTextComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      text: { control: 'text' },
    },
    args: {
      text: 'Compare @src/index.ts with /summarize before editing @src/agent/.',
      className: '',
      uid: 'chat-reference-text-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatReferenceTextComponent>;

export const Default: Story = {};

export const References: Story = {
  name: 'Reference chips',
  render: () => ({
    template: `
      <div class="max-w-xl space-y-3 text-sm">
        <p><ngx-decaf-chat-reference-text text="Read @README.md and @src/agent/ then run /summarize." /></p>
        <p><ngx-decaf-chat-reference-text text="Only a skill: /review-changes" /></p>
        <p><ngx-decaf-chat-reference-text text="Only files: @package.json @tsconfig.json" /></p>
      </div>
    `,
  }),
};

export const PlainText: Story = {
  name: 'Plain text',
  args: { text: 'No workspace references are mentioned in this message.' },
};

export const LongContent: Story = {
  name: 'Long content',
  args: {
    text: 'Inspect @src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.ts and @src/agent/components/dsw-settings-drawer/ with /summarize-component to list the renderer inputs and aria contracts.',
  },
};

export const Empty: Story = { args: { text: '' } };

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
      '<ngx-decaf-chat-reference-text text="Compare @src/index.ts with /summarize before editing @src/agent/." />',
      'Chat Reference Text Theme Colors'
    ),
};
