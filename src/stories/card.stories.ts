import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import {
  DcfCardComponent,
  DcfCardDescriptionComponent,
  DcfCardMetaComponent,
  DcfCardSubtitleComponent,
  DcfCardTitleComponent,
} from '../lib/components/card/card.component';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/card
 * @description Storybook stories for DcfCardComponent and variant controls, in the standard meta
 * pattern.
 * @summary The meta component is the real component; plain `args` drive the default canvas and
 * galleries keep inline `render` templates for the projected child components. Coverage: the
 * title/description defaults, the `className` override, the composed projected content, the forced
 * dark palette, the `button`/`href` behavior modes (with `clickEvent` wired through `fn()`), every
 * `color` value, the image `imagePosition` treatments, the empty-title edge case, the inherited
 * `title`/`translatable` translation contract (`TranslatableTitle`) and the tri-state `borders`
 * contract (`Borders`).
 */
const meta: Meta<DcfCardComponent> = {
  title: 'For Angular/Card',
  component: DcfCardComponent,
  ...getStoryMeta(
    [
      DcfCardTitleComponent,
      DcfCardSubtitleComponent,
      DcfCardDescriptionComponent,
      DcfCardMetaComponent,
      DcfThemeToggleButtonComponent,
    ],
    [],
    {
      args: {
        theme: undefined,
        title: 'Card Title',
        description: 'Card description text.',
        className: '',
      },
    }
  ),
};
export default meta;
type Story = StoryObj<DcfCardComponent>;

export const Default: Story = {};

export const WithDescription: Story = {
  args: { title: 'With Description', description: 'Some detailed description here.' },
};

export const NoTitle: Story = {
  name: 'No title',
  render: () => ({
    template: `
      <ngx-decaf-card title="" description="">
        <p>Projected content without a header.</p>
      </ngx-decaf-card>
    `,
  }),
};

export const CustomClass: Story = {
  args: { title: 'Custom border', className: 'border-primary-500' },
};

export const ComposedContent: Story = {
  name: 'Composed content',
  render: () => ({
    template: `
      <ngx-decaf-card>
        <ngx-decaf-card-meta class="mb-1">Task</ngx-decaf-card-meta>
        <ngx-decaf-card-title>Weekly report</ngx-decaf-card-title>
        <ngx-decaf-card-subtitle>Last 7 days</ngx-decaf-card-subtitle>
        <ngx-decaf-card-description>Summarized activity for the current week.</ngx-decaf-card-description>
      </ngx-decaf-card>
    `,
  }),
};

export const ButtonCard: Story = {
  name: 'Button card',
  args: {
    title: 'Clickable card',
    description: 'The whole card behaves as a button.',
    button: true,
    clickEvent: fn(),
  },
};

export const AnchorCard: Story = {
  name: 'Anchor card',
  args: {
    title: 'External link',
    description: 'Renders as an anchor with the forwarded attributes.',
    href: 'https://example.com',
    target: '_blank',
    rel: 'noopener',
  },
};

export const InternalRouteCard: Story = {
  name: 'Internal route card',
  args: {
    title: 'Go to invoices',
    description: 'Internal hrefs navigate through the router.',
    href: '/invoices',
    routerDirection: 'forward',
  },
};

export const DisabledButtonCard: Story = {
  name: 'Disabled button card',
  args: {
    title: 'Disabled card',
    description: 'Clicks are blocked and styling dims.',
    button: true,
    disabled: true,
  },
};

export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    template: `
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ngx-decaf-card color="primary" title="Primary" />
        <ngx-decaf-card color="success" title="Success" />
        <ngx-decaf-card color="warning" title="Warning" />
        <ngx-decaf-card color="error" title="Error" />
        <ngx-decaf-card color="dark" title="Dark" />
        <ngx-decaf-card color="light" title="Light" />
        <ngx-decaf-card color="transparent" title="Transparent" />
      </div>
    `,
  }),
};

export const BoxShadows: Story = {
  name: 'Box shadows',
  render: () => ({
    template: `
      <div class="grid grid-cols-2 gap-8 bg-gray-50 p-8 md:grid-cols-5 dark:bg-gray-900">
        @for (shadow of ['none', 'small', 'default', 'medium', 'large']; track shadow) {
          <ngx-decaf-card [title]="shadow" description="boxShadow" [boxShadow]="shadow"></ngx-decaf-card>
        }
      </div>
    `,
  }),
};

export const ImagePositions: Story = {
  name: 'Image positions',
  render: () => ({
    template: `
      <div class="grid grid-cols-1 gap-4">
        <ngx-decaf-card
          title="Top image"
          description="Image above the content."
          image="/assets/images/grid-image/image-01.svg"
          imageAlt="Top"
        />
        <ngx-decaf-card
          title="Left image"
          description="Row layout with the image on the side."
          image="/assets/images/grid-image/image-02.svg"
          imagePosition="left"
        />
      </div>
    `,
  }),
};

export const TranslatableTitle: Story = {
  name: 'Translatable title',
  render: () => ({
    template: `
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ngx-decaf-card title="menu.dashboard" description="Translated with the default translatable=true." />
        <ngx-decaf-card title="menu.dashboard" [translatable]="false" description="Rendered verbatim with translatable=false." />
      </div>
    `,
  }),
};

export const Borders: Story = {
  name: 'Borders',
  render: () => ({
    template: `
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ngx-decaf-card title="Default surface" description="Borders undefined follows the surface (outlined)." />
        <ngx-decaf-card title="Forced border" description="borders=true on the neutral surface." [borders]="true" />
        <ngx-decaf-card title="No border" description="borders=false removes the outline." [borders]="false" />
        <ngx-decaf-card title="Colored default" description="Color surface has no outline by default." color="primary" />
        <ngx-decaf-card title="Colored border" description="borders=true forces the outline on a colored surface." color="primary" [borders]="true" />
      </div>
    `,
  }),
};

/**
 * Dark mode: the composed card, the color gallery and the image positions under the forced dark
 * palette. Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount (the same
 * contract the toolbar global uses) — and the in-canvas theme toggle button flips to light and
 * back inside the story.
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
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ngx-decaf-card>
          <ngx-decaf-card-meta class="mb-1">Task</ngx-decaf-card-meta>
          <ngx-decaf-card-title>Weekly report</ngx-decaf-card-title>
          <ngx-decaf-card-subtitle>Last 7 days</ngx-decaf-card-subtitle>
          <ngx-decaf-card-description>Summarized activity for the current week.</ngx-decaf-card-description>
        </ngx-decaf-card>
        <ngx-decaf-card color="primary" title="Primary" />
        <ngx-decaf-card color="success" title="Success" />
        <ngx-decaf-card color="error" title="Error" />
        <ngx-decaf-card title="Top image" image="/assets/images/grid-image/image-01.svg" imageAlt="Top" />
      </div>
    `,
      'Card Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-card [theme]="theme"></ngx-decaf-card>`,
  }),
};
