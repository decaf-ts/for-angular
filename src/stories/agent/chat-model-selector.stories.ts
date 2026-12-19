import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn, userEvent, within } from 'storybook/test';
import { DcfThemeToggleButtonComponent } from '@decaf-ts/for-angular';
import { DcfChatModelSelectorComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatModel } from '@decaf-ts/for-angular/agent';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const MODELS: AgentChatModel[] = [
  {
    id: 'gpt-5',
    name: 'GPT-5',
    provider: 'OpenAI',
    description: 'General purpose',
    reasoning: {
      efforts: [
        { id: 'low', name: 'Low' },
        { id: 'high', name: 'High' },
      ],
      defaultEffort: 'low',
    },
  },
  {
    id: 'claude-4',
    name: 'Claude 4',
    provider: 'Anthropic',
    description: 'Long context',
    reasoning: {
      efforts: [
        { id: 'balanced', name: 'Balanced' },
        { id: 'deep', name: 'Deep' },
      ],
    },
  },
  {
    id: 'local',
    name: 'Local model',
    provider: 'Decaf',
    description: 'Offline',
    reasoning: { efforts: [{ id: 'standard', name: 'Standard' }] },
  },
  { id: 'community-small', name: 'Community Small', description: 'No provider metadata' },
];

const meta: Meta<DcfChatModelSelectorComponent> = {
  title: 'Libraries/Agent/Chat Model Selector',
  component: DcfChatModelSelectorComponent,
  ...getStoryMeta([DcfChatModelSelectorComponent, DcfThemeToggleButtonComponent], [], {
    args: {
      models: MODELS,
      model: 'gpt-5',
      disabled: false,
      ariaLabel: '',
      className: '',
      uid: 'chat-model-selector-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      modelChange: fn(),
      openChangeEvent: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<DcfChatModelSelectorComponent>;

function controlledRender(args: Story['args']) {
  const selected = signal(args?.model ?? null);
  const select = (model: AgentChatModel) => {
    (args?.modelChange as unknown as ((value: AgentChatModel) => void) | undefined)?.(model);
    selected.set(model);
  };
  return {
    props: { ...args, selectedModel: selected, selectModel: select },
    template: `<ngx-decaf-chat-model-selector
      [models]="models" [model]="selectedModel()" [disabled]="disabled" [ariaLabel]="ariaLabel"
      [className]="className" [uid]="uid" [locale]="locale" [(refreshing)]="refreshing"
      [enableDarkMode]="enableDarkMode" (modelChange)="selectModel($event)" (openChangeEvent)="openChangeEvent($event)" />`,
  };
}

export const Default: Story = { render: (args) => controlledRender(args) };

// Upstream story names are kept for direct comparison with the source.
export const defaultState: Story = { render: (args) => controlledRender(args) };

export const noSelection: Story = {
  args: { model: null },
  render: (args) => controlledRender(args),
};

export const noModels: Story = {
  args: { models: [], model: null },
  render: (args) => controlledRender(args),
};

export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => {
    const controlled = controlledRender(args);
    return { props: controlled.props, ...darkModeTemplate(controlled.template, 'Chat model selector') };
  },
};

async function openModelPane({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement);
  await userEvent.click(await canvas.findByRole('button', { name: /GPT-5/ }));
  await userEvent.click(await canvas.findByRole('menuitem', { name: /Model/ }));
}

async function openEffortPane({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement);
  await userEvent.click(await canvas.findByRole('button', { name: /GPT-5/ }));
  await userEvent.click(await canvas.findByRole('menuitem', { name: /Effort/ }));
}

export const ModelPane: Story = {
  name: 'Model pane',
  parameters: { layout: 'centered' },
  play: openModelPane,
};
export const EffortPane: Story = {
  name: 'Effort pane',
  parameters: { layout: 'centered' },
  play: openEffortPane,
};
export const ModelPaneDark: Story = {
  name: 'Model pane, dark',
  globals: { colorScheme: 'dark' },
  parameters: { layout: 'centered' },
  play: openModelPane,
};
export const EffortPaneDark: Story = {
  name: 'Effort pane, dark',
  globals: { colorScheme: 'dark' },
  parameters: { layout: 'centered' },
  play: openEffortPane,
};
