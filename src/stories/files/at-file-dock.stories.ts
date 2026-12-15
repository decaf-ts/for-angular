import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { AtFileDockComponent } from '@decaf-ts/for-angular/files';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/files/at-file-dock
 * @description Storybook stories for `AtFileDockComponent` (`ngx-decaf-at-file-dock`).
 * @summary Covers the reference dock with indexed `@path` draft tokens, the `remove` and `open`
 * outputs wired with `fn()` and driven by `play`, the disabled state (`enabled: false`), the
 * no-mention state that hides the dock, and the closing `Dark mode` story — it enters in dark and
 * carries the in-canvas theme toggle.
 */
const remove = fn();
const open = fn();

const DRAFT = 'Review @src/index.ts and @src/files/utils.ts before updating @missing.txt.';
const INDEXED = ['src/index.ts', 'src/files/utils.ts'];

const meta: Meta<AtFileDockComponent> = {
  title: 'Components/Files/At File Dock',
  component: AtFileDockComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      draft: { control: 'text' },
      indexed: { control: false },
      enabled: { control: 'boolean' },
    },
    args: {
      draft: DRAFT,
      indexed: INDEXED,
      enabled: true,
      remove,
      open,
    },
  }),
};
export default meta;
type Story = StoryObj<AtFileDockComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const path = canvasElement.querySelector('.at-file-dock__path') as HTMLButtonElement | null;
    const trigger = canvasElement.querySelector('.at-file-dock__remove') as HTMLButtonElement | null;
    expect(path).not.toBeNull();
    expect(trigger).not.toBeNull();
    await userEvent.click(path as HTMLButtonElement);
    await userEvent.click(trigger as HTMLButtonElement);
    await waitFor(() => expect(open).toHaveBeenCalledWith('src/index.ts'));
    await waitFor(() => expect(remove).toHaveBeenCalled());
  },
};

export const Disabled: Story = {
  name: 'Disabled',
  args: { enabled: false },
};

export const NoMentions: Story = {
  name: 'No mentions',
  args: { draft: 'No workspace references in this draft.', indexed: INDEXED },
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
    ...darkModeTemplate(
      '<ngx-decaf-at-file-dock [draft]="draft" [indexed]="indexed" [enabled]="enabled"></ngx-decaf-at-file-dock>',
      'At File Dock Theme Colors'
    ),
    props: { ...args },
  }),
};
