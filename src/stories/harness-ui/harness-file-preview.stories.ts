import type { Meta, StoryObj } from '@storybook/angular-vite';
import { HarnessFilePreviewComponent } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-file-preview
 * @description Storybook stories for `HarnessFilePreviewComponent` (`ngx-decaf-harness-file-preview`).
 * @summary Covers the `markdown`, `image`, `code` and `text` rendering kinds, safe and unsafe
 * markdown links, the pending image and empty text states, long text, and the closing `Dark mode`
 * story which enters in dark and carries the in-canvas theme toggle.
 */

const MARKDOWN = `# Workspace notes

The **preview** supports _markdown_ with \`inline code\`, safe links such as [docs](/assets/README.md), and lists.

- First item
- Second item with [anchor](#workspace-notes)

> Quoted guidance stays readable.

\`\`\`ts
const hello = (name: string) => \`Hello, \${name}\`;
\`\`\`

[unsafe](javascript:alert(1)) stays plain text.`;

const SAFE_LINKS = `[docs](/assets/README.md) · [anchor](#top) · [relative](./notes.md) · [mail](mailto:team@example.com) · [unsafe](javascript:alert(1))`;

const LONG_TEXT = ['const config = {', ...Array.from({ length: 40 }, (_, i) => `  entry${i}: ${i},`), '};'].join('\n');

const meta: Meta<HarnessFilePreviewComponent> = {
  title: 'Components/Harness/File Preview',
  component: HarnessFilePreviewComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      kind: {
        control: 'select',
        options: ['markdown', 'image', 'code', 'text'],
        description: 'Rendering mode chosen by filePreviewKind',
      },
    },
    args: {
      path: 'README.md',
      kind: 'markdown',
      text: MARKDOWN,
      imageUrl: null,
      className: '',
      enableDarkMode: true,
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessFilePreviewComponent>;

export const Default: Story = {};

export const Markdown: Story = {
  name: 'Markdown',
  args: { path: 'docs/README.md', kind: 'markdown', text: MARKDOWN },
};

export const Image: Story = {
  name: 'Image',
  args: {
    path: 'src/assets/images/favicon.png',
    kind: 'image',
    text: '',
    imageUrl: '/assets/images/favicon.png',
  },
};

export const ImageLoading: Story = {
  name: 'Image loading',
  args: { path: 'src/assets/images/favicon.png', kind: 'image', text: '', imageUrl: null },
};

export const Text: Story = {
  name: 'Text',
  args: {
    path: 'notes.txt',
    kind: 'text',
    text: 'Plain text preview\nwith two lines.',
    imageUrl: null,
  },
};

export const Code: Story = {
  name: 'Code',
  args: {
    path: 'src/index.ts',
    kind: 'code',
    text: 'export const answer = 42;\nexport default answer;\n',
    imageUrl: null,
  },
};

export const SafeLinks: Story = {
  name: 'Safe links',
  args: {
    path: 'docs/links.md',
    kind: 'markdown',
    text: SAFE_LINKS,
    imageUrl: null,
  },
};

export const Empty: Story = {
  name: 'Empty',
  args: { path: 'empty.md', kind: 'markdown', text: '', imageUrl: null },
};

export const LongContent: Story = {
  name: 'Long content',
  args: {
    path: 'src/config.ts',
    kind: 'code',
    text: LONG_TEXT,
    imageUrl: null,
  },
};

export const CallerClasses: Story = {
  name: 'Caller classes',
  args: {
    path: 'docs/README.md',
    kind: 'markdown',
    text: MARKDOWN,
    className: 'max-w-xl',
  },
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
    template: darkModeTemplate(
      '<ngx-decaf-harness-file-preview [path]="path" [kind]="kind" [text]="text" [imageUrl]="imageUrl"></ngx-decaf-harness-file-preview>',
      'File Preview Theme Colors'
    ).template,
  }),
};
