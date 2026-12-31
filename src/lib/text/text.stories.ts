/**
 * @module stories/text
 * @description Storybook stories for `DcfTextComponent` in the standard meta pattern.
 * @summary Covers the default state, every color, size and transform value, a theme override and
 * the dark palette.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfTextComponent } from './text.component';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<DcfTextComponent> = {
  title: 'For Angular/Text',
  component: DcfTextComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    argTypes: {
      color: { control: 'select', options: ['primary', 'success', 'error', 'warning', 'info', 'light', 'dark'] },
      size: { control: 'inline-radio', options: ['none', 'small', 'medium', 'large'] },
      transform: { control: 'inline-radio', options: ['none', 'lowercase', 'uppercase'] },
    },
    args: { theme: undefined, color: 'primary', size: 'none', transform: 'none' },
  }),
};
export default meta;
type Story = StoryObj<DcfTextComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-text [theme]="theme" [color]="color" [size]="size" [transform]="transform">The quick brown fox</ngx-decaf-text>`,
  }),
};

export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    template: `
      <div class="flex flex-wrap gap-4">
        <ngx-decaf-text color="primary">Primary</ngx-decaf-text>
        <ngx-decaf-text color="success">Success</ngx-decaf-text>
        <ngx-decaf-text color="error">Error</ngx-decaf-text>
        <ngx-decaf-text color="warning">Warning</ngx-decaf-text>
        <ngx-decaf-text color="info">Info</ngx-decaf-text>
        <ngx-decaf-text color="light">Light</ngx-decaf-text>
        <ngx-decaf-text color="dark">Dark</ngx-decaf-text>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  name: 'Sizes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-baseline gap-4">
        <ngx-decaf-text size="none">None</ngx-decaf-text>
        <ngx-decaf-text size="small">Small</ngx-decaf-text>
        <ngx-decaf-text size="medium">Medium</ngx-decaf-text>
        <ngx-decaf-text size="large">Large</ngx-decaf-text>
      </div>
    `,
  }),
};

export const Transforms: Story = {
  name: 'Transforms',
  render: () => ({
    template: `
      <div class="flex flex-wrap gap-4">
        <ngx-decaf-text transform="none">none</ngx-decaf-text>
        <ngx-decaf-text transform="lowercase">LOWERCASE</ngx-decaf-text>
        <ngx-decaf-text transform="uppercase">uppercase</ngx-decaf-text>
      </div>
    `,
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  render: () => ({
    template: `<ngx-decaf-text size="large" [theme]="{ base: 'block font-semibold', color: { primary: 'text-indigo-600 dark:text-indigo-300' } }">Themed text</ngx-decaf-text>`,
  }),
};

export const DarkMode: Story = {
  ...darkStory('<ngx-decaf-text color="primary" size="large">Dark palette text</ngx-decaf-text>'),
  name: 'Dark mode',
};
