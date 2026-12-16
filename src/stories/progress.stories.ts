import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfProgressComponent } from '../lib/components/progress/progress.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/progress
 * @description Storybook stories for DcfProgressComponent.
 * @summary Covers controls-driven determinate progress, indeterminate and empty-label states, and
 * the closing dark-palette story.
 */
const meta: Meta<DcfProgressComponent> = {
  title: 'For Angular/Progress',
  component: DcfProgressComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      value: 35,
      max: 100,
      indeterminate: false,
      label: 'Upload progress',
      ariaLabel: undefined,
      ariaLabelledBy: undefined,
      className: '',
      enableDarkMode: true,
      uid: 'progress-story',
      locale: 'en',
      refreshing: false,
      localeChange: fn(),
      refreshingChange: fn(),
    },
    argTypes: {
      value: { control: 'number', description: 'Current progress value' },
      max: { control: 'number', description: 'Upper bound of the progress range' },
      indeterminate: { control: 'boolean', description: 'Shows an indeterminate animation' },
      label: { control: 'text', description: 'Optional visible label' },
      ariaLabel: { control: 'text', description: 'Accessible name for the progressbar' },
      ariaLabelledBy: { control: 'text', description: 'ID of an external accessible label' },
      className: { control: 'text', description: 'Additional wrapper classes' },
      enableDarkMode: { control: 'boolean', description: 'Follows the active palette when enabled' },
      uid: { control: 'text', description: 'Component identifier' },
      locale: { control: 'text', description: 'Component locale' },
      refreshing: { control: 'boolean', description: 'Component refresh state' },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfProgressComponent>;

export const Default: Story = {};

export const Indeterminate: Story = {
  args: { indeterminate: true, ariaLabel: 'Loading upload' },
};

export const EmptyLabel: Story = {
  name: 'Empty label',
  args: { label: undefined, ariaLabel: 'Background synchronization', value: 72 },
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
  render: () =>
    darkModeTemplate(
      `
        <div class="w-full max-w-lg space-y-5">
          <ngx-decaf-progress [value]="35" [max]="100" label="Upload progress" ariaLabel="Upload progress" />
          <ngx-decaf-progress [value]="7" [max]="10" label="Indexing" ariaLabel="Indexing" />
          <ngx-decaf-progress [indeterminate]="true" label="Preparing" ariaLabel="Preparing" />
        </div>
      `,
      'Progress Theme Colors'
    ),
};
