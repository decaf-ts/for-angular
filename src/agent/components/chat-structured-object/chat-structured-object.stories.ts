import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatStructuredObjectComponent } from '@decaf-ts/for-angular/agent';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const finalValue = {
  expense: { vendor: 'Acme Freight', total: 128.4, currency: 'EUR' },
  category: 'logistics',
  approved: true,
  submittedAt: '2026-10-25T10:12:00.000Z',
};
const partialValue = { expense: { vendor: 'Acme Freight', total: 128.4 }, category: 'logistics', approved: false };
const meta: Meta<DcfChatStructuredObjectComponent> = {
  title: 'Libraries/Agent/Structured Object',
  component: DcfChatStructuredObjectComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    argTypes: {
      value: { control: 'object' },
      rawMode: { control: 'boolean' },
      streaming: { control: 'boolean' },
      partial: { control: 'boolean' },
      showHistory: { control: 'boolean' },
      emptyVariant: { control: 'boolean' },
    },
    args: {
      value: finalValue,
      partial: false,
      streaming: false,
      runId: 'run-expense-42',
      history: [],
      rawMode: false,
      title: null,
      showHistory: true,
      emptyVariant: true,
      className: '',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatStructuredObjectComponent>;
export const Default: Story = {};
export const committed: Story = {};
export const streamingGhost: Story = { args: { value: partialValue, streaming: true } };
export const withHistory: Story = {
  args: {
    history: [
      {
        runId: 'run-expense-41',
        value: { expense: { vendor: 'Northwind', total: 88 }, category: 'supplies' },
        committedAt: '2026-10-24T16:05:00.000Z',
      },
      {
        runId: 'run-expense-40',
        value: { expense: { vendor: 'Contoso', total: 42 }, category: 'travel' },
        committedAt: '2026-10-24T09:41:00.000Z',
      },
    ],
  },
};
export const rawJson: Story = { args: { rawMode: true } };
export const empty: Story = { args: { value: null } };
export const compactEmpty: Story = { args: { value: null, emptyVariant: false } };
export const DarkMode: Story = {
  ...darkStory(
    '<ngx-decaf-chat-structured-object [value]="{ expense: { vendor: \'Acme\', total: 128 }, approved: true }" title="Expense draft"></ngx-decaf-chat-structured-object>'
  ),
  name: 'Dark mode',
};
