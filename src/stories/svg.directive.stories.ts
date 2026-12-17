import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfSvgDirective } from '../lib/directives/svg/svg.directive';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/svg-directive
 * @description Storybook stories for {@link DcfSvgDirective} in the standard meta pattern
 * (helper meta built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Ports the upstream `svg.directive.stories.ts` (FromBinding, FromSrcAttribute) and adds
 * the closing `Dark mode` story. Covers both source modes of the directive — a bound
 * `[ngx-decaf-svg]` path input and the host element's `src` attribute — inlining the fetched
 * markup through `NgxMediaService`. Upstream referenced root paths (`/youtube.svg`) its static
 * dirs never served; this port points at SVGs under `src/assets`, served at `/assets` per the
 * storybook skill. The HttpClient the directive fetches with comes from `preview.ts`.
 */
interface SvgStoryArgs {
  /** Path of the SVG asset inlined by the directive. */
  path: string;
}

const meta: Meta<SvgStoryArgs> = {
  title: 'For Angular/Directives/Svg',
  component: DcfSvgDirective,
  ...getStoryMeta<SvgStoryArgs>([DcfThemeToggleButtonComponent, DcfSvgDirective], [], {
    render: (args) => ({
      props: { ...args },
      template: `
        <div class="p-12 space-y-10">
          <div>
            <h3 class="mb-3 text-sm font-semibold text-gray-900 dark:text-white">Svg inlined from a bound path</h3>
            <div class="h-24 w-24" [ngx-decaf-svg]="path"></div>
          </div>
          <div>
            <h3 class="mb-3 text-sm font-semibold text-gray-900 dark:text-white">Svg inlined from the host element src attribute</h3>
            <div class="h-24 w-24" ngx-decaf-svg src="/assets/storybook/github.svg"></div>
          </div>
        </div>
      `,
    }),
    args: {
      path: '/assets/storybook/youtube.svg',
    } as Partial<SvgStoryArgs>,
  }),
};
export default meta;
type Story = StoryObj<SvgStoryArgs>;

/**
 * @description SVG inlined from the bound input path.
 * @summary `[ngx-decaf-svg]="path"` resolves the asset and injects the fetched markup into the
 * host div.
 */
export const FromBinding: Story = {};

/**
 * @description SVG inlined from the host element `src` attribute.
 * @summary Without a bound input the directive falls back to the host's `src` attribute.
 */
export const FromSrcAttribute: Story = {
  args: {
    path: '/assets/storybook/accessibility.svg',
  },
};

/**
 * Dark mode: both source modes on the dark palette surface. Inline SVG markup keeps its own
 * fills — the story documents that dark-surface contrast depends on the asset, not the
 * directive. Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount
 * (the same contract the toolbar global uses) — and the in-canvas theme toggle button flips to
 * light and back inside the story.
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
  render: (args) => ({
    props: { ...args },
    template: darkModeTemplate(
      `
      <div class="flex flex-wrap gap-12">
        <div class="h-24 w-24" [ngx-decaf-svg]="path"></div>
        <div class="h-24 w-24" ngx-decaf-svg src="/assets/storybook/github.svg"></div>
      </div>
    `,
      'Svg Directive Theme Colors'
    ).template,
  }),
};
