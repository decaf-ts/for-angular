import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfContainerComponent } from '../lib/components/container/container.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/container
 * @description Storybook stories for DcfContainerComponent variant controls, in the standard meta
 * pattern.
 * @summary The meta component is the real component; the meta-level `render` template projects the
 * placeholder content through `<ng-content>` (not expressible through args) while binding every
 * input to args so Controls stay live. Coverage: every `size` preset (`xsmall` through `expand`),
 * every `position` value, the `flex` toggle and the `fullscreen` behavior.
 */
const meta: Meta<DcfContainerComponent> = {
  title: 'For Angular/Layout/Container',
  component: DcfContainerComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    render: (args) => ({
      props: args,
      template: `
      <ngx-decaf-container
        [className]="className"
        [flex]="flex"
        [position]="position"
        [fullscreen]="fullscreen"
        [size]="size">
        <div class="w-full border border-dashed border-gray-400 p-4 dark:border-gray-600">
          Container content ({{ size }} / {{ position }})
        </div>
      </ngx-decaf-container>
    `,
    }),
    args: {
      theme: undefined,
      className: '',
      flex: true,
      position: 'center',
      fullscreen: false,
      size: 'expand',
    },
    argTypes: {
      position: {
        control: 'select',
        options: ['left', 'center', 'right', 'between', 'around'],
      },
      size: {
        control: 'select',
        options: ['xsmall', 'small', 'medium', 'default', 'large', 'xlarge', 'expand'],
      },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfContainerComponent>;

export const Default: Story = {};

export const Small: Story = {
  args: { size: 'small' },
};

export const Large: Story = {
  args: { size: 'large' },
};

export const NoFlex: Story = {
  args: { flex: false },
};

export const Fullscreen: Story = {
  args: { fullscreen: true, flex: false },
};

/**
 * Dark mode: the container with its dashed placeholder under the forced dark palette. Enters in
 * dark mode — the story decorator applies `dcf-palette-dark` on mount (the same contract the
 * toolbar global uses) — and the in-canvas theme toggle button flips to light and back inside the
 * story.
 */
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
      <ngx-decaf-container>
        <div class="w-full border border-dashed border-gray-400 p-4 dark:border-gray-600">
          Container content
        </div>
      </ngx-decaf-container>
    `,
      'Container Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-container [theme]="theme"></ngx-decaf-container>`,
  }),
};
