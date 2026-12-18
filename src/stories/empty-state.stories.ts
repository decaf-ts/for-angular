import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfEmptyStateComponent } from '../lib/components/empty-state/empty-state.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/empty-state
 * @description Storybook stories for DcfEmptyStateComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary The empty state is a card-backed feedback block: icon (registered Tabler NAME),
 * translatable title/subtitle (the subtitle interpolates `searchValue`), optional action button
 * and a refresh spinner. Coverage: the args-driven `Default` canvas, the `fill`/`color`/`size`
 * treatments of the action button and the `iconSize` presets as galleries, the `MessageOnly`
 * (no icon, no button), `Loading` (refresh spinner) and `SearchResult` (real
 * `component.list.search.*` i18n keys with the `{0}` interpolation) states, and the closing
 * `Dark mode` story — it enters in dark (a story decorator forces `dcf-palette-dark` on mount),
 * carries the in-canvas theme toggle button and shows the `titleColor`/`subtitleColor`/`iconColor`
 * token treatments. `buttonEvent` is wired with `fn()` for the Actions panel.
 */
const meta: Meta<DcfEmptyStateComponent> = {
  title: 'For Angular/Feedback/Empty State',
  component: DcfEmptyStateComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      icon: 'folder-open',
      title: 'No records yet',
      subtitle: 'Create the first record to get started.',
      buttonText: 'Create record',
      buttonEvent: fn(),
    },
    argTypes: {
      icon: {
        control: 'text',
        description: 'Registered Tabler icon NAME (sprite #tabler-<name>)',
      },
      showIcon: {
        control: 'boolean',
        description: 'Whether the icon block renders',
      },
      title: {
        control: 'text',
        description: 'Card title (translated when `translatable`)',
      },
      subtitle: {
        control: 'text',
        description: 'Card subtitle (translated when `translatable`; `{0}` interpolates `searchValue`)',
      },
      buttonText: {
        control: 'text',
        description: 'Action button label; empty hides the button',
      },
      fill: {
        control: 'inline-radio',
        options: ['solid', 'outline', 'light', 'clear'],
        description: 'Visual fill treatment of the action button',
      },
      color: {
        control: 'select',
        options: [
          'primary',
          'secondary',
          'tertiary',
          'success',
          'warning',
          'danger',
          'info',
          'light',
          'medium',
          'dark',
          'error',
        ],
        description: 'Semantic theme color token of the action button',
      },
      size: {
        control: 'inline-radio',
        options: ['small', 'default', 'large'],
        description: 'Action button size scaling',
      },
      iconSize: {
        control: 'inline-radio',
        options: ['large', 'small'],
        description: 'Icon size preset',
      },
      iconColor: {
        control: 'text',
        description: 'Color token of the icon (`dcf-color-*` or Ionic token)',
      },
      titleColor: {
        control: 'text',
        description: '`dcf-color-*` token appended to the title classes',
      },
      subtitleColor: {
        control: 'text',
        description: '`dcf-color-*` token appended to the subtitle classes',
      },
      searchValue: {
        control: 'text',
        description: 'Value interpolated into the translated subtitle (`{0}`)',
      },
      translatable: {
        control: 'boolean',
        description: 'Whether title/subtitle/button texts go through the translate pipe',
      },
      refreshing: {
        control: 'boolean',
        description: 'Shows the refresh spinner instead of the card',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfEmptyStateComponent>;

export const Default: Story = {
  render: () => ({
    template: `
      <div class="mx-auto max-w-xl">
        <ngx-decaf-empty-state [theme]="theme" />
      </div>
    `,
  }),
};

/**
 * Gallery of the action button `fill` treatments side by side.
 */
export const Fills: Story = {
  name: 'Fills',
  render: () => ({
    template: `
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <ngx-decaf-empty-state icon="inbox" title="Clear fill" subtitle="Action button with the clear fill" buttonText="Create record" fill="clear" />
        <ngx-decaf-empty-state icon="inbox" title="Light fill" subtitle="Action button with the light fill" buttonText="Create record" fill="light" />
        <ngx-decaf-empty-state icon="inbox" title="Outline fill" subtitle="Action button with the outline fill" buttonText="Create record" fill="outline" />
        <ngx-decaf-empty-state icon="inbox" title="Solid fill" subtitle="Action button with the solid fill" buttonText="Create record" fill="solid" />
      </div>
    `,
  }),
};

/**
 * Gallery of the action button `color` tokens side by side.
 */
export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    template: `
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <ngx-decaf-empty-state icon="inbox" title="Primary" subtitle="Action button colored primary" buttonText="Create record" color="primary" />
        <ngx-decaf-empty-state icon="inbox" title="Success" subtitle="Action button colored success" buttonText="Create record" color="success" />
        <ngx-decaf-empty-state icon="inbox" title="Warning" subtitle="Action button colored warning" buttonText="Create record" color="warning" />
        <ngx-decaf-empty-state icon="inbox" title="Danger" subtitle="Action button colored danger" buttonText="Create record" color="danger" />
        <ngx-decaf-empty-state icon="inbox" title="Info" subtitle="Action button colored info" buttonText="Create record" color="info" />
        <ngx-decaf-empty-state icon="inbox" title="Dark" subtitle="Action button colored dark" buttonText="Create record" color="dark" />
      </div>
    `,
  }),
};

/**
 * Gallery of the action button `size` presets side by side.
 */
export const Sizes: Story = {
  name: 'Sizes',
  render: () => ({
    template: `
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <ngx-decaf-empty-state icon="inbox" title="Small button" subtitle="Action button sized small" buttonText="Create record" size="small" />
        <ngx-decaf-empty-state icon="inbox" title="Default button" subtitle="Action button sized default" buttonText="Create record" size="default" />
        <ngx-decaf-empty-state icon="inbox" title="Large button" subtitle="Action button sized large" buttonText="Create record" size="large" />
      </div>
    `,
  }),
};

/**
 * Gallery of the `iconSize` presets side by side.
 */
export const IconSizes: Story = {
  name: 'Icon sizes',
  render: () => ({
    template: `
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <ngx-decaf-empty-state icon="mail" title="Large icon" subtitle="the large preset (default)" buttonText="Create record" iconSize="large" />
        <ngx-decaf-empty-state icon="mail" title="Small icon" subtitle="the small preset" buttonText="Create record" iconSize="small" />
      </div>
    `,
  }),
};

/**
 * State story: no icon and no action button — message-only empty state.
 */
export const MessageOnly: Story = {
  name: 'Message only',
  args: { showIcon: false, buttonText: '' },
};

/**
 * State story: the refresh spinner replaces the card while the underlying data refreshes.
 */
export const Loading: Story = {
  args: { refreshing: true },
};

/**
 * Edge case: the list search-miss state, driven by the real `component.list.search.*` i18n keys —
 * the subtitle interpolates `searchValue` into the `{0}` placeholder and no action button renders.
 */
export const SearchResult: Story = {
  name: 'Search result',
  args: {
    translatable: true,
    title: 'component.list.search.title',
    subtitle: 'component.list.search.subtitle',
    searchValue: 'Ada',
    buttonText: '',
  },
};

/**
 * Dark mode: the default state, the `titleColor`/`subtitleColor`/`iconColor` token treatments,
 * the action button `fill` treatments and the loading spinner under the dark palette. Enters in
 * dark mode — the story decorator applies `dcf-palette-dark` on mount (the same contract the
 * toolbar global uses) — and the in-canvas theme toggle button flips to light and back inside
 * the story.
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
      <div class="space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Default</h4>
          <ngx-decaf-empty-state icon="folder-open" title="No records yet" subtitle="Create the first record to get started." buttonText="Create record" />
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Colored tokens</h4>
          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <ngx-decaf-empty-state icon="database-off" title="No data found" subtitle="The repository returned no rows." buttonText="Create record" titleColor="danger" subtitleColor="warning" iconColor="danger" />
            <ngx-decaf-empty-state icon="check" title="All synced" subtitle="Every record is up to date." buttonText="Refresh" color="success" iconColor="success" />
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Button fills</h4>
          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <ngx-decaf-empty-state icon="inbox" title="Outline" subtitle="the outline fill" buttonText="Create record" fill="outline" />
            <ngx-decaf-empty-state icon="inbox" title="Clear" subtitle="the clear fill" buttonText="Create record" fill="clear" />
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Loading</h4>
          <ngx-decaf-empty-state icon="folder-open" title="No records yet" subtitle="Create the first record to get started." buttonText="Create record" [refreshing]="true" />
        </div>
      </div>
    `,
      'Empty State Theme Colors'
    ),
};
