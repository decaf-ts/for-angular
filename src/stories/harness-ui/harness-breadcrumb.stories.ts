import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessBreadcrumbComponent, type HarnessBreadcrumbItem } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-breadcrumb
 * @description Storybook stories for `HarnessBreadcrumbComponent` (`ngx-decaf-harness-breadcrumb`).
 * @summary Covers link and button trail items, the current page item, a single-item trail, the
 * empty trail, a long/overflowing trail, the navigate output, and the closing `Dark mode` story.
 */

const TRAIL: HarnessBreadcrumbItem[] = [
  { id: 'workspace', label: 'Workspace', href: '/harness' },
  { id: 'projects', label: 'Projects', href: '/harness/projects' },
  { id: 'board', label: 'Harness Board', current: true },
];

const BUTTON_TRAIL: HarnessBreadcrumbItem[] = [
  { id: 'root', label: 'Workspace' },
  { id: 'projects', label: 'Projects' },
  { id: 'board', label: 'Harness Board', current: true },
];

const LONG_TRAIL: HarnessBreadcrumbItem[] = [
  { id: 'root', label: 'Workspace', href: '/harness' },
  { id: 'org', label: 'Platform Engineering Organization', href: '/harness/platform' },
  { id: 'project', label: 'Harness Migration 2026 Workspace', href: '/harness/projects' },
  { id: 'folder', label: 'src/harness-ui/workspaces/session-activities', href: '/harness/files' },
  { id: 'current', label: 'Harness Session Activities Component Story', current: true },
];

const meta: Meta<HarnessBreadcrumbComponent> = {
  title: 'Components/Harness/Breadcrumb',
  component: HarnessBreadcrumbComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      items: { control: false },
    },
    args: {
      items: TRAIL,
      label: 'Breadcrumb',
      navigate: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessBreadcrumbComponent>;

export const Default: Story = {};

export const Buttons: Story = {
  name: 'Buttons',
  args: { items: BUTTON_TRAIL },
};

export const SingleItem: Story = {
  name: 'Single item',
  args: { items: [{ id: 'only', label: 'Harness Board', current: true }] },
};

export const Empty: Story = {
  name: 'Empty',
  args: { items: [] },
};

export const LongContent: Story = {
  name: 'Long content',
  args: { items: LONG_TRAIL },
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
      '<ngx-decaf-harness-breadcrumb [items]="items" [label]="label"></ngx-decaf-harness-breadcrumb>',
      'Breadcrumb Theme Colors'
    ).template,
  }),
};
