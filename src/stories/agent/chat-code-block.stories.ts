import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatCodeBlockComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const typescriptCode = `import { orders } from './data';\n\nexport async function delayedOrders(status: string, limit = 3) {\n  return orders.where({ status }).orderBy('createdAt', 'asc').limit(limit);\n}`;
const pythonCode = `def delayed_orders(status: str, limit: int = 3):\n    return orders.where(status=status).order_by('created_at').limit(limit)`;
const meta: Meta<DcfChatCodeBlockComponent> = {
  title: 'Components/Agent/Code Block',
  component: DcfChatCodeBlockComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      code: { control: 'text' },
      language: { control: 'text' },
      filename: { control: 'text' },
      title: { control: 'text' },
    },
    args: {
      code: typescriptCode,
      language: 'ts',
      filename: 'delayed-orders.ts',
      title: null,
      copyable: true,
      highlight: true,
      showHeader: true,
      className: '',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatCodeBlockComponent>;
export const Default: Story = {};
export const typescript: Story = {};
export const python: Story = { args: { code: pythonCode, language: 'python', filename: 'delayed_orders.py' } };
export const languageOnly: Story = { args: { code: 'npm run start:backend', language: 'bash', filename: null } };
export const plainText: Story = { args: { code: typescriptCode, language: null, filename: null, highlight: false } };
export const readOnly: Story = { args: { copyable: false } };
export const DarkMode: Story = {
  name: 'Dark mode',
  render: () =>
    darkModeTemplate(
      `<ngx-decaf-chat-code-block language="ts" filename="example.ts" code="${typescriptCode.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"></ngx-decaf-chat-code-block>`,
      'Agent Code Block Theme Colors'
    ),
};
