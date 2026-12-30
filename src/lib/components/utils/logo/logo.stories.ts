import { applicationConfig } from '@storybook/angular-vite';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfLogoComponent } from './logo.component';
import { DECAF_ENVIRONMENT } from '../../../shared/constants';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/**
 * @module stories/logo
 * @description Storybook stories for DcfLogoComponent, the brand block of the lateral menu
 * header (ngx-decaf-logo), in the standard meta pattern (real component as the meta target, no
 * host classes, helper-owned shell).
 * @summary Covers the expanded state (full logo light/dark image pair), the collapsed icon-only
 * rail state with the group hover/focus-within swap, the title/subtitle text block, custom image
 * sources and dimensions, the environment fallback, independent alt text, and the dark palette source swap — the closing `Dark mode`
 * story enters in dark (a story decorator forces `dcf-palette-dark` on mount) and carries the
 * in-canvas theme toggle button.
 */
const meta: Meta<DcfLogoComponent> = {
  title: 'For Angular/Logo',
  component: DcfLogoComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      theme: undefined,
      collapsed: false,
      title: '',
      alt: undefined,
      subtitle: '',
      iconSrc: 'assets/images/decaf-logo-icon.svg',
      logoSrc: 'assets/images/decaf-logo.svg',
      logoSrcDark: 'assets/images/decaf-logo-white.svg',
      logoWidth: undefined,
      logoHeight: undefined,
      iconSize: undefined,
      className: '',
    },
    argTypes: {
      collapsed: {
        control: 'boolean',
        description: 'Rail state: square icon logo only, with the hover/focus swap classes',
      },
      title: {
        control: 'text',
        description: 'Brand title rendered in the text block; used as alt fallback when alt is omitted',
      },
      alt: {
        control: 'text',
        description: 'Image alternative text, independent of the visible brand title',
      },
      subtitle: {
        control: 'text',
        description: 'Optional muted subtitle rendered under the title',
      },
      iconSrc: {
        control: 'text',
        description: 'Source of the square icon logo shown while collapsed',
      },
      logoSrc: {
        control: 'text',
        description: 'Source of the full logo image in light color schemes',
      },
      logoSrcDark: {
        control: 'text',
        description: 'Source of the full logo image in dark color schemes',
      },
      logoWidth: {
        control: 'text',
        description: 'Optional full-logo width as a CSS length or pixel number',
      },
      logoHeight: {
        control: 'text',
        description: 'Optional full-logo height as a CSS length or pixel number',
      },
      iconSize: {
        control: 'text',
        description: 'Optional square icon size as a CSS length or pixel number',
      },
      className: {
        control: 'text',
        description: 'Additional classes appended to the root wrapper',
      },
    },
    render: (args) => ({
      props: args,
      // The group wrapper mirrors the menu rail context: the collapsed swap classes
      // (group-hover:/group-focus-within:) resolve against an ancestor carrying `group`.
      template: `
        <div class="group inline-flex w-[290px] items-center rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
          <ngx-decaf-logo
            [theme]="theme"
            [collapsed]="collapsed"
            [title]="title"
            [alt]="alt"
            [subtitle]="subtitle"
            [iconSrc]="iconSrc"
            [logoSrc]="logoSrc"
            [logoSrcDark]="logoSrcDark"
            [logoWidth]="logoWidth"
            [logoHeight]="logoHeight"
            [iconSize]="iconSize"
            [className]="className"
          />
        </div>
      `,
    }),
  }),
};

export default meta;

type Story = StoryObj<DcfLogoComponent>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Expanded menu state: only the full logo renders (light/dark source pair), the square ' +
          'icon is hidden. Without title/subtitle inputs the text block stays empty.',
      },
    },
  },
};

export const Collapsed: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Collapsed rail state in a 64px-wide host: only the square icon logo shows, with the ' +
          'group-hover/group-focus-within reveal classes armed. Hovering or focusing the wrapper ' +
          'crossfades the icon out and reveals the full logo and text block left to right over ' +
          '150ms, exactly like the hover-expanded menu rail.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="group inline-flex h-16 w-16 items-center justify-center rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-gray-900">
        <ngx-decaf-logo
          [collapsed]="collapsed"
          [title]="title"
          [alt]="alt"
          [subtitle]="subtitle"
          [iconSrc]="iconSrc"
          [logoSrc]="logoSrc"
          [logoSrcDark]="logoSrcDark"
          [logoWidth]="logoWidth"
          [logoHeight]="logoHeight"
          [iconSize]="iconSize"
          [className]="className"
        />
      </div>
    `,
  }),
  args: {
    collapsed: true,
    title: 'Decaf App',
    subtitle: 'v1.0.0',
  },
};

export const WithTitleAndSubtitle: Story = {
  name: 'With title and subtitle',
  parameters: {
    docs: {
      description: {
        story:
          'Expanded state with the text block filled: the bold title with the muted subtitle ' +
          'under it, both truncating inside narrow hosts.',
      },
    },
  },
  args: {
    title: 'Decaf App',
    subtitle: 'v1.0.0',
  },
};

export const CustomSources: Story = {
  name: 'Custom sources',
  parameters: {
    docs: {
      description: {
        story:
          'Custom image sources: iconSrc replaces the square icon, logoSrc/logoSrcDark replace ' +
          'the light and dark full-logo images while keeping the same exclusive-state swap.',
      },
    },
  },
  args: {
    title: 'Angular Workspace',
    subtitle: 'custom assets',
    iconSrc: 'assets/images/decaf-logo-contrast.svg',
    logoSrc: 'assets/images/decaf-logo-black.svg',
    logoSrcDark: 'assets/images/decaf-logo-contrast.svg',
  },
};

export const FromEnvironment: Story = {
  name: 'From environment',
  parameters: {
    docs: {
      description: {
        story:
          'No path inputs: the images come from the `logo` of the environment given to ' +
          '`provideDecafEnvironment` (here provided directly under `DECAF_ENVIRONMENT`).',
      },
    },
  },
  decorators: [
    applicationConfig({
      providers: [
        {
          provide: DECAF_ENVIRONMENT,
          useValue: {
            logo: {
              icon: 'assets/images/decaf-logo-contrast.svg',
              src: 'assets/images/decaf-logo-black.svg',
              srcDark: 'assets/images/decaf-logo-contrast.svg',
            },
          },
        },
      ],
    }),
  ],
  render: () => ({
    template: `
      <div class="group inline-flex w-[290px] items-center rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
        <ngx-decaf-logo title="Acme Workspace" />
      </div>
    `,
  }),
};

/**
 * Uses a wider wordmark without replacing the component template. Numbers are pixel lengths;
 * CSS strings such as `2rem` also work. Image alternative text stays separate from the title.
 */
export const CustomDimensions: Story = {
  name: 'Custom dimensions and alt',
  args: {
    title: 'Acme Workspace',
    alt: 'Acme company logo',
    logoWidth: 150,
    logoHeight: 69,
    iconSize: 48,
  },
};

/**
 * Dark mode: the expanded brand block under the dark palette — the full-logo block swaps to the
 * dark source image, the text block flips to the dark text tokens and the collapsed rail keeps
 * its hover/focus swap armed. Enters in dark mode — the story decorator applies
 * `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and the in-canvas
 * theme toggle button flips to light and back inside the story.
 */
export const DarkMode: Story = {
  ...darkStory(`
      <div class="space-y-4">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Expanded (light/dark source swap)</h4>
          <div class="group inline-flex w-[290px] items-center rounded-xl border border-gray-700 bg-gray-800 p-4">
            <ngx-decaf-logo title="Decaf App" subtitle="v1.0.0" />
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Collapsed rail (hover/focus to swap)</h4>
          <div class="group inline-flex h-16 w-16 items-center justify-center rounded-xl border border-gray-700 bg-gray-800 p-2">
            <ngx-decaf-logo collapsed title="Decaf App" subtitle="v1.0.0" />
          </div>
        </div>
      </div>
    `),
  name: 'Dark mode',
};
