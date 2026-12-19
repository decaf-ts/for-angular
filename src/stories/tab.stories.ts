import type { Meta, StoryObj } from '@storybook/angular-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { DcfTabComponent } from '../lib/components/tab/tab.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/tab
 * @description Stories for the accessible tab component.
 * @summary Covers default selection, both positions, all three visual modes, disabled tabs,
 * projected per-item panels and the dark palette.
 */
const meta: Meta<DcfTabComponent> = {
  title: 'For Angular/Tab',
  component: DcfTabComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      items: [
        { title: 'Overview', icon: 'layout-dashboard', value: 'overview' },
        { title: 'Details', icon: 'info-circle', value: 'details' },
        { title: 'Unavailable', disabled: true },
      ],
      activeIndex: 0,
      position: 'top',
      mode: 'default',
      className: '',
      uid: 'story-tab',
      tabChangeEvent: fn(),
      activeIndexChange: fn(),
    },
    argTypes: {
      position: { control: 'inline-radio', options: ['top', 'left'] },
      mode: { control: 'inline-radio', options: ['default', 'toggle', 'button'] },
    },
  }),
  render: (args) => {
    const [, updateArgs] = useArgs<{ activeIndex: number }>();
    return {
      props: {
        ...args,
        activeIndexChange: (activeIndex: number): void => {
          args.activeIndexChange?.(activeIndex);
          updateArgs({ activeIndex });
        },
      },
    };
  },
};
export default meta;
type Story = StoryObj<DcfTabComponent>;

export const Default: Story = {};

export const Positions: Story = {
  name: 'Positions',
  render: () => ({
    template: `
      <div class="space-y-6">
        <ngx-decaf-tab position="top" [items]="items" />
        <ngx-decaf-tab position="left" [items]="items" />
      </div>
    `,
    props: { items: [{ title: 'Overview' }, { title: 'Details' }] },
  }),
};

export const Modes: Story = {
  name: 'Modes',
  render: () => ({
    template: `
      <div class="space-y-6">
        <ngx-decaf-tab mode="default" [items]="items" />
        <ngx-decaf-tab mode="toggle" [items]="items" />
        <ngx-decaf-tab mode="button" [items]="items" />
      </div>
    `,
    props: { items: [{ title: 'Overview' }, { title: 'Details' }] },
  }),
};

export const ComposedPanels: Story = {
  name: 'Composed panels',
  render: () => ({
    template: `
      <ngx-decaf-tab [items]="items" [(activeIndex)]="activeIndex" (tabChangeEvent)="tabChangeEvent($event)">
        <ng-template dcfTabPanel let-item let-index="index">
          <h3 class="font-semibold">{{ item.title }}</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400">Panel {{ index + 1 }} content.</p>
        </ng-template>
      </ngx-decaf-tab>
    `,
    props: {
      items: [{ title: 'Summary' }, { title: 'Activity' }],
      activeIndex: 0,
      tabChangeEvent: fn(),
    },
  }),
};

export const Disabled: Story = {
  args: { items: [{ title: 'Available' }, { title: 'Disabled', disabled: true }] },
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
    ...darkModeTemplate(`
    <ngx-decaf-tab [items]="items" position="top" mode="default" />
    <ngx-decaf-tab [items]="items" position="left" mode="toggle" />
    <ngx-decaf-tab [items]="items" position="top" mode="button" />
  `),
    props: args,
  }),
  args: { items: [{ title: 'Overview' }, { title: 'Details' }] },
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-tab [theme]="theme"></ngx-decaf-tab>`,
  }),
};
