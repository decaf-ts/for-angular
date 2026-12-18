import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfProgressComponent } from '../lib/components/progress/progress.component';
import type { IProgressPaletteEntry } from '../lib/components/progress/theme';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/progress
 * @description Storybook stories for DcfProgressComponent.
 * @summary Covers controls-driven determinate progress, indeterminate and empty-label states, the
 * TailAdmin reference variants (outside and inside percent labels, five track heights, the gradient
 * fill, value-driven palette colours), and the closing dark-palette story.
 */
const meta: Meta<DcfProgressComponent> = {
  title: 'For Angular/Progress',
  component: DcfProgressComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      value: 35,
      max: 100,
      indeterminate: false,
      label: 'Upload progress',
      gradient: false,
      palette: [],
      labelPosition: 'above',
      size: 'default',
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
      gradient: { control: 'boolean', description: 'Paints the determinate fill as the primary gradient' },
      palette: { control: 'object', description: 'Ordered colour rules compared against the rounded percent' },
      labelPosition: {
        control: 'select',
        options: ['above', 'outside', 'inside'],
        description: 'Placement of the rendered percent label',
      },
      size: {
        control: 'select',
        options: ['small', 'default', 'medium', 'large', 'xlarge'],
        description: 'Track height',
      },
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

const paletteRules: IProgressPaletteEntry[] = [
  { rule: '< 25', color: 'bg-error-500' },
  { rule: '< 50', color: 'bg-warning-500' },
  { rule: '>= 50', color: 'bg-success-500' },
];

export const Default: Story = {};

export const Indeterminate: Story = {
  args: { indeterminate: true, ariaLabel: 'Loading upload' },
};

export const EmptyLabel: Story = {
  name: 'Empty label',
  args: { label: undefined, ariaLabel: 'Background synchronization', value: 72 },
};

export const LabelOutside: Story = {
  name: 'Label outside',
  args: { label: undefined, labelPosition: 'outside', value: 40 },
  render: () => ({
    template: `
      <div class="w-full max-w-lg space-y-5">
        <ngx-decaf-progress [value]="40" [max]="100" labelPosition="outside" ariaLabel="Upload 40%" />
        <ngx-decaf-progress [value]="7" [max]="10" labelPosition="outside" ariaLabel="Indexing 70%" />
        <ngx-decaf-progress [value]="30" [max]="100" labelPosition="outside" ariaLabel="Sync 30%" />
      </div>
    `,
  }),
};

export const LabelInside: Story = {
  name: 'Label inside',
  args: { label: undefined, labelPosition: 'inside', gradient: true, size: 'large', value: 40 },
  render: () => ({
    template: `
      <div class="w-full max-w-lg space-y-5">
        <ngx-decaf-progress [value]="40" [max]="100" [gradient]="true" size="large" labelPosition="inside" ariaLabel="Upload 40%" />
        <ngx-decaf-progress [value]="7" [max]="10" [gradient]="true" size="large" labelPosition="inside" ariaLabel="Indexing 70%" />
        <ngx-decaf-progress [value]="30" [max]="100" [gradient]="true" size="large" labelPosition="inside" ariaLabel="Sync 30%" />
      </div>
    `,
  }),
};

export const Sizes: Story = {
  name: 'Sizes',
  args: { label: undefined, value: 50 },
  render: () => ({
    template: `
      <div class="w-full max-w-lg space-y-5">
        <ngx-decaf-progress [value]="50" size="small" ariaLabel="Small" />
        <ngx-decaf-progress [value]="50" size="default" ariaLabel="Default" />
        <ngx-decaf-progress [value]="50" size="medium" ariaLabel="Medium" />
        <ngx-decaf-progress [value]="50" size="large" ariaLabel="Large" />
        <ngx-decaf-progress [value]="50" size="xlarge" ariaLabel="Extra large" />
      </div>
    `,
  }),
};

export const Gradient: Story = {
  name: 'Gradient',
  args: { label: undefined, value: 70 },
  render: () => ({
    template: `
      <div class="w-full max-w-lg space-y-5">
        <ngx-decaf-progress [value]="70" ariaLabel="Solid fill" />
        <ngx-decaf-progress [value]="70" [gradient]="true" ariaLabel="Gradient fill" />
      </div>
    `,
  }),
};

export const Palette: Story = {
  name: 'Palette',
  args: { label: undefined, palette: paletteRules, value: 40 },
  render: () => ({
    template: `
      <div class="w-full max-w-lg space-y-5">
        <ngx-decaf-progress [value]="20" [palette]="paletteRules" ariaLabel="Low 20%" />
        <ngx-decaf-progress [value]="40" [palette]="paletteRules" ariaLabel="Medium 40%" />
        <ngx-decaf-progress [value]="70" [palette]="paletteRules" ariaLabel="High 70%" />
        <ngx-decaf-progress [value]="35" [palette]="hexRules" ariaLabel="Hex colours 35%" />
      </div>
    `,
    props: { paletteRules, hexRules: [{ rule: '>= 0', color: '#dc2626' }] as IProgressPaletteEntry[] },
  }),
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: () => ({
    ...darkModeTemplate(
      `
        <div class="w-full max-w-lg space-y-5">
          <ngx-decaf-progress [value]="35" [max]="100" label="Upload progress" ariaLabel="Upload progress" />
          <ngx-decaf-progress [value]="7" [max]="10" labelPosition="outside" ariaLabel="Indexing" />
          <ngx-decaf-progress [value]="40" [max]="100" [gradient]="true" size="large" labelPosition="inside" ariaLabel="Upload 40%" />
          <ngx-decaf-progress [value]="50" size="xlarge" ariaLabel="Extra large" />
          <ngx-decaf-progress [value]="70" [gradient]="true" ariaLabel="Gradient fill" />
          <ngx-decaf-progress [value]="20" [palette]="paletteRules" ariaLabel="Low 20%" />
          <ngx-decaf-progress [indeterminate]="true" label="Preparing" ariaLabel="Preparing" />
        </div>
      `,
      'Progress Theme Colors'
    ),
    props: { paletteRules },
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-progress [theme]="theme"></ngx-decaf-progress>`,
  }),
};
