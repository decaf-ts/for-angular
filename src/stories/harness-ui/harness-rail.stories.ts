import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessRailComponent, type HarnessRailItem } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-rail
 * @description Storybook stories for `HarnessRailComponent` (`ngx-decaf-harness-rail`).
 * @summary Covers items with icon glyphs and first-letter fallback, active and disabled states,
 * badge values, an empty rail, the itemActivated output, and the closing `Dark mode` story.
 */

const ITEMS: HarnessRailItem[] = [
  { id: 'board', label: 'Board', icon: '▦', active: true, badge: 3 },
  { id: 'projects', label: 'Projects', icon: '▣' },
  { id: 'files', label: 'Files' },
  { id: 'settings', label: 'Settings', icon: '⚙', disabled: true, ariaLabel: 'Workspace settings' },
];

const STATES: HarnessRailItem[] = [
  { id: 'active', label: 'Active item', icon: '★', active: true },
  { id: 'badged', label: 'Badged item', icon: '◆', badge: '12' },
  { id: 'letter', label: 'Letter glyph item' },
  { id: 'disabled', label: 'Disabled item', icon: '⛔', disabled: true },
  { id: 'labelled', label: 'Labelled item', ariaLabel: 'Custom accessible name' },
];

const meta: Meta<HarnessRailComponent> = {
  title: 'Components/Harness/Rail',
  component: HarnessRailComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      items: { control: false },
    },
    args: {
      items: ITEMS,
      label: 'Primary',
      itemActivated: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessRailComponent>;

export const Default: Story = {};

export const States: Story = {
  name: 'States',
  args: { items: STATES },
};

export const Empty: Story = {
  name: 'Empty',
  args: { items: [] },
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
      '<div class="h-72"><ngx-decaf-harness-rail [items]="items" [label]="label"></ngx-decaf-harness-rail></div>',
      'Rail Theme Colors'
    ).template,
  }),
};
