/**
 * @module stories/link
 * @description Storybook stories for `DcfLinkComponent` in the standard meta pattern.
 * @summary Covers modes, color and size galleries, disabled state, theme override and dark mode.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfLinkComponent } from '../lib/link/link.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

const meta: Meta<DcfLinkComponent> = {
  title: 'For Angular/Link',
  component: DcfLinkComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      color: { control: 'select', options: ['primary', 'success', 'error', 'warning', 'info', 'light', 'dark'] },
      size: { control: 'inline-radio', options: ['none', 'small', 'medium', 'large'] },
      mode: { control: 'inline-radio', options: ['none', 'button', 'text'] },
    },
    args: { color: 'primary', size: 'medium', mode: 'text', href: '/docs', theme: undefined },
  }),
};
export default meta;
type Story = StoryObj<DcfLinkComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-link [color]="color" [size]="size" [mode]="mode" [href]="href" [theme]="theme">Read the docs</ngx-decaf-link>`,
  }),
};

export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    template: `
      <div class="flex flex-wrap gap-4">
        <ngx-decaf-link color="primary" href="#">Primary</ngx-decaf-link>
        <ngx-decaf-link color="success" href="#">Success</ngx-decaf-link>
        <ngx-decaf-link color="error" href="#">Error</ngx-decaf-link>
        <ngx-decaf-link color="warning" href="#">Warning</ngx-decaf-link>
        <ngx-decaf-link color="info" href="#">Info</ngx-decaf-link>
        <ngx-decaf-link color="light" href="#">Light</ngx-decaf-link>
        <ngx-decaf-link color="dark" href="#">Dark</ngx-decaf-link>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  name: 'Sizes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-baseline gap-4">
        <ngx-decaf-link size="none" href="#">None</ngx-decaf-link>
        <ngx-decaf-link size="small" href="#">Small</ngx-decaf-link>
        <ngx-decaf-link size="medium" href="#">Medium</ngx-decaf-link>
        <ngx-decaf-link size="large" href="#">Large</ngx-decaf-link>
      </div>
    `,
  }),
};

export const Modes: Story = {
  name: 'Modes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <ngx-decaf-link mode="text" href="#">Text</ngx-decaf-link>
        <ngx-decaf-link mode="none" href="#">None</ngx-decaf-link>
        <ngx-decaf-link mode="button" href="#">Button</ngx-decaf-link>
      </div>
    `,
  }),
};

export const Disabled: Story = {
  name: 'Disabled',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <ngx-decaf-link mode="text" href="#">Disabled text</ngx-decaf-link>
        <ngx-decaf-link mode="button" href="#" [disabled]="true">Disabled button</ngx-decaf-link>
      </div>
    `,
  }),
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: () =>
    darkModeTemplate('<ngx-decaf-link href="#" size="large">Dark palette link</ngx-decaf-link>', 'Link — dark mode'),
};
