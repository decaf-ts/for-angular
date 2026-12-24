import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfButtonComponent, DcfThemeToggleButtonComponent } from '@decaf-ts/for-angular';
import { DcfChatSuggestionDialogComponent } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<DcfChatSuggestionDialogComponent> = {
  title: 'Libraries/Agent/Chat Suggestion Dialog',
  component: DcfChatSuggestionDialogComponent,
  ...getStoryMeta([DcfChatSuggestionDialogComponent, DcfButtonComponent, DcfThemeToggleButtonComponent], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      open: true,
      suggestion: 'Q4 revenue review and renewal risks',
      title: null,
      description: null,
      className: '',
      uid: 'chat-suggestion-dialog-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      applyEvent: fn(),
      ignoreEvent: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<DcfChatSuggestionDialogComponent>;

function controlledRender(args: Story['args']) {
  const open = signal(args?.open ?? true);
  const close = () => open.set(false);
  const applyEvent = (suggestion: string) => {
    (args?.applyEvent as unknown as ((value: string) => void) | undefined)?.(suggestion);
    close();
  };
  const ignoreEvent = () => {
    (args?.ignoreEvent as unknown as (() => void) | undefined)?.();
    close();
  };
  return {
    props: { ...args, isOpen: open, openDialog: () => open.set(true), onApply: applyEvent, onIgnore: ignoreEvent },
    template: `<div class="min-h-80">
      <ngx-decaf-button type="button" (clickEvent)="openDialog()">Open suggestion</ngx-decaf-button>
      <ngx-decaf-chat-suggestion-dialog
        [open]="isOpen()" [suggestion]="suggestion" [title]="title" [description]="description"
        [className]="className" [uid]="uid" [locale]="locale" [(refreshing)]="refreshing"
        [enableDarkMode]="enableDarkMode" (applyEvent)="onApply($event)" (ignoreEvent)="onIgnore()" />
    </div>`,
  };
}

export const Default: Story = { render: (args) => controlledRender(args) };

// Upstream story names are kept for direct comparison with the source.
export const openSuggestion: Story = { render: (args) => controlledRender(args) };

export const customCopy: Story = {
  args: {
    title: 'Rewrite chat title?',
    description: 'Review this proposed title before saving it.',
    suggestion: 'Quarterly revenue and EMEA renewals',
  },
  render: (args) => controlledRender(args),
};

export const DarkMode: Story = {
  ...darkStory(''),
  name: 'Dark mode',
  render: (args) => controlledRender(args),
};
