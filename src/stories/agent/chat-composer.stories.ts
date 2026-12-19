import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfThemeToggleButtonComponent } from '@decaf-ts/for-angular';
import {
  DcfChatAttachmentInputComponent,
  DcfChatComposerComponent,
  DcfChatModelSelectorComponent,
  DcfChatVisibilitySelectorComponent,
} from '@decaf-ts/for-angular/agent';
import { agentChatTheme } from '../../agent/components/agent-chat/theme';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatComposerComponent> = {
  title: 'Libraries/Agent/Chat Composer',
  component: DcfChatComposerComponent,
  ...getStoryMeta(
    [
      DcfChatComposerComponent,
      DcfChatAttachmentInputComponent,
      DcfChatModelSelectorComponent,
      DcfChatVisibilitySelectorComponent,
      DcfThemeToggleButtonComponent,
    ],
    [],
    {
      args: {
        value: '',
        running: false,
        disabled: false,
        disabledWhileRunning: true,
        clearOnSend: true,
        refocusOnSend: false,
        placeholder: null,
        minRows: 1,
        maxRows: 6,
        ariaLabel: '',
        uid: 'chat-composer-story',
        locale: 'en',
        refreshing: false,
        enableDarkMode: true,
        className: '',
        sendEvent: fn(),
        stopEvent: fn(),
        valueChange: fn(),
        slashQueryEvent: fn(),
      },
    }
  ),
};

export default meta;
type Story = StoryObj<DcfChatComposerComponent>;

function controlledRender(args: Story['args']) {
  const value = signal(args?.value ?? '');
  const onValueChange = (next: string) => {
    (args?.valueChange as unknown as ((value: string) => void) | undefined)?.(next);
    value.set(next);
  };
  return {
    props: { ...args, draft: value, onValueChange },
    template: `<ngx-decaf-chat-composer [value]="draft()" [running]="running" [disabled]="disabled"
      [disabledWhileRunning]="disabledWhileRunning" [clearOnSend]="clearOnSend" [refocusOnSend]="refocusOnSend"
      [placeholder]="placeholder" [minRows]="minRows" [maxRows]="maxRows" [ariaLabel]="ariaLabel"
      [uid]="uid" [locale]="locale" [(refreshing)]="refreshing" [enableDarkMode]="enableDarkMode"
      [className]="className" (valueChange)="onValueChange($event)" (sendEvent)="sendEvent($event)"
      (stopEvent)="stopEvent()" (slashQueryEvent)="slashQueryEvent($event)" />`,
  };
}

function toolbarRender(args: Story['args']) {
  const story = controlledRender(args);
  const template = story.template.replace(
    /\s*\/>$/,
    `>
      <ngx-decaf-chat-attachment-input chatComposerStart />
      <div chatComposerEnd [class]="composerSelectors">
        <ngx-decaf-chat-model-selector [models]="models" [model]="selectedModel" />
        <ngx-decaf-chat-visibility-selector [visibility]="visibility" />
      </div>
    </ngx-decaf-chat-composer>`
  );
  return {
    props: {
      ...story.props,
      composerSelectors: agentChatTheme.composerSelectors,
      models: [{ id: 'gpt-5', name: 'GPT-5', provider: 'OpenAI' }],
      selectedModel: { id: 'gpt-5', name: 'GPT-5', provider: 'OpenAI' },
      visibility: 'private',
    },
    template,
  };
}

export const Default: Story = { render: (args) => controlledRender(args) };
export const defaultState: Story = { render: (args) => controlledRender(args) };
export const withDraft: Story = {
  args: { value: 'Summarise the last three incidents' },
  render: (args) => controlledRender(args),
};
export const withToolbar: Story = {
  name: 'With attachment and selectors',
  args: { placeholder: 'Type your prompt here...' },
  render: (args) => toolbarRender(args),
};
export const running: Story = {
  args: { value: 'Waiting for the agent…', running: true },
  render: (args) => controlledRender(args),
};
export const disabled: Story = { args: { disabled: true }, render: (args) => controlledRender(args) };
export const keepsDraft: Story = {
  args: { value: 'Keep this after send', clearOnSend: false },
  render: (args) => controlledRender(args),
};
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => {
    const story = controlledRender(args);
    return { props: story.props, ...darkModeTemplate(story.template, 'Chat composer') };
  },
};
export const ToolbarDarkMode: Story = {
  name: 'With toolbar (dark mode)',
  args: { placeholder: 'Type your prompt here...' },
  render: (args) => {
    const story = toolbarRender(args);
    return { props: story.props, ...darkModeTemplate(story.template, 'Chat composer with attachment and selectors') };
  },
};
