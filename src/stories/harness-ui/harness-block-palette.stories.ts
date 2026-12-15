import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessBlockPalette } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-block-palette
 * @description Storybook stories for `HarnessBlockPalette` (`ngx-decaf-harness-block-palette`).
 * @summary Renders the full block palette grouped by block class, wires the `add` output, and
 * closes with the `Dark mode` story.
 */

const meta: Meta<HarnessBlockPalette> = {
  title: 'Components/Harness/Block Palette',
  component: HarnessBlockPalette,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      add: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessBlockPalette>;

export const Default: Story = {};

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
      '<div class="max-w-xs"><ngx-decaf-harness-block-palette></ngx-decaf-harness-block-palette></div>',
      'Block Palette Theme Colors'
    ),
};
