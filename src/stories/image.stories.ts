import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfImageComponent, DcfImageGridComponent } from '../lib/components/image/image.component';
import { DcfResponsiveImageComponent } from '../lib/components/image/responsive-image/responsive-image.component';
import { DcfThreeColumnImageGridComponent } from '../lib/components/image/three-column-image-grid/three-column-image-grid.component';
import { DcfTwoColumnImageGridComponent } from '../lib/components/image/two-column-image-grid/two-column-image-grid.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/image
 * @description Storybook stories for the image component family: {@link DcfImageComponent},
 * {@link DcfImageGridComponent}, and the three fixed-layout demo variants
 * ({@link DcfResponsiveImageComponent}, {@link DcfTwoColumnImageGridComponent},
 * {@link DcfThreeColumnImageGridComponent}).
 * @summary Covers the single image fluid-vs-explicit-width contract (a `width` drops the fluid
 * class and sets the attribute), `alt` text and the `className` input landing on the `<img>`
 * (not the host), the responsive grid over every `columns` value (1, 2 and 3) with entries
 * missing `alt`, the grid wrapper `className`, and the three hard-coded demo variants. Every
 * story renders the numbered local placeholders under `src/assets` (the same
 * `/assets/images/grid-image` assets the fixed variants use), so no canvas depends on a remote
 * host. The closing `Dark mode` story enters in dark (a story decorator forces the dark palette
 * on mount) and carries the in-canvas theme toggle button.
 */

const meta: Meta<DcfImageComponent> = {
  title: 'For Angular/Image',
  component: DcfImageComponent,
  ...getStoryMeta(
    [
      DcfImageGridComponent,
      DcfResponsiveImageComponent,
      DcfTwoColumnImageGridComponent,
      DcfThreeColumnImageGridComponent,
      DcfThemeToggleButtonComponent,
    ],
    [],
    {
      args: {
        theme: undefined,
        src: '/assets/images/grid-image/image-01.svg',
        alt: 'Deterministic demo placeholder',
        className: '',
        captionText: '',
      },
      argTypes: {
        src: {
          control: 'text',
          description: 'Image URL (local placeholder assets under src/assets)',
        },
        alt: {
          control: 'text',
          description: 'Alternative text rendered on the img element',
        },
        className: {
          control: 'text',
          description: 'Extra classes appended to the img element (not the host)',
        },
        width: {
          control: 'number',
          description: 'Explicit pixel width (drops the fluid full-width class)',
        },
        captionText: {
          control: 'text',
          description: 'Caption rendered in a figcaption under the image (empty = no figure)',
        },
      },
    }
  ),
};
export default meta;
type Story = StoryObj<DcfImageComponent>;

/**
 * @description Default fluid image.
 * @summary Without a `width` the `<img>` gets the fluid full-width class plus the base rounding
 * inside the cropping wrapper; `src`, `alt` and `className` are args-driven through Controls.
 */
export const Default: Story = {
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="mx-auto max-w-xl">
        <ngx-decaf-image [theme]="theme" [src]="src" [alt]="alt" [className]="className" />
      </div>
    `,
  }),
};

/**
 * @description Explicit width: the fluid fallback is dropped.
 * @summary With `width` set the img loses the fluid class, keeps its intrinsic ratio and renders
 * at the given pixel width instead of filling the wrapper.
 */
export const ExplicitWidth: Story = {
  name: 'Explicit width',
  args: {
    src: '/assets/images/grid-image/image-02.svg',
    alt: 'Same placeholder at an explicit width',
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="mx-auto max-w-xl space-y-3">
        <ngx-decaf-image [src]="src" [alt]="alt" [width]="320" />
        <p class="text-xs text-gray-500 dark:text-gray-400">The 320px image above no longer stretches to the wrapper width.</p>
      </div>
    `,
  }),
};

/**
 * @description `className` lands on the `<img>`, not the host.
 * @summary The appended classes reach the rendered image element — here rounding it into a
 * circle — which is the documented contract of the `className` input.
 */
export const CustomClass: Story = {
  name: 'Custom class',
  args: {
    src: '/assets/images/grid-image/image-03.svg',
    alt: 'Squared placeholder rounded into a circle',
    className: 'rounded-full aspect-square object-cover',
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="mx-auto max-w-xs">
        <ngx-decaf-image [src]="src" [alt]="alt" [className]="className" />
      </div>
    `,
  }),
};

/**
 * @description Deterministic grid contents and the full `columns` union.
 * @summary One image set per `columns` value plus the typed union driving the gallery loop —
 * typed explicitly so the strict-template check accepts the `[columns]` binding against the
 * component's `1 | 2 | 3` input. The second entry carries no `alt`, which renders as an empty
 * alt attribute.
 */
const GRID_IMAGES: { src: string; alt?: string }[] = [
  { src: '/assets/images/grid-image/image-04.svg', alt: 'Grid image one' },
  { src: '/assets/images/grid-image/image-05.svg' },
  { src: '/assets/images/grid-image/image-06.svg', alt: 'Grid image three' },
];
const GRID_COLUMNS: (1 | 2 | 3)[] = [1, 2, 3];

/**
 * @description Responsive grid over every `columns` value.
 * @summary One `ngx-decaf-image-grid` per `columns` value (1, 2, 3), mapping to the single,
 * two- and three-column responsive layouts (always a spaced grid).
 */
export const GridColumns: Story = {
  name: 'Grid columns',
  render: () => ({
    props: {
      images: GRID_IMAGES,
      gridColumns: GRID_COLUMNS,
    },
    template: `
      <div class="mx-auto max-w-5xl space-y-8">
        @for (cols of gridColumns; track cols) {
          <div>
            <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">columns: {{ cols }}</p>
            <ngx-decaf-image-grid [images]="images" [columns]="cols" />
          </div>
        }
      </div>
    `,
  }),
};

/**
 * @description Captioned single image.
 * @summary With a caption the image is wrapped in a semantic `<figure>` and the text renders in a
 * `<figcaption>` under it; the caption is consumer text, shown as written. The story arg is
 * `captionText` so it never shadows the component's `caption` input.
 */
export const Captioned: Story = {
  name: 'Caption',
  args: {
    src: '/assets/images/grid-image/image-01.svg',
    alt: 'Placeholder with a caption',
    captionText: 'Figure 1. A placeholder with a caption under it.',
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="mx-auto max-w-xl">
        <ngx-decaf-image [src]="src" [alt]="alt" [caption]="captionText" />
      </div>
    `,
  }),
};

/**
 * @description Grid with captioned and captionless entries.
 * @summary Captioned entries render `figure > ngx-decaf-image + figcaption`; captionless entries
 * keep the plain cell. Both kinds sit in the same grid.
 */
export const GridCaptions: Story = {
  name: 'Grid captions',
  render: () => ({
    props: {
      images: [
        { src: '/assets/images/grid-image/image-04.svg', alt: 'Grid image one', caption: 'Caption for image one' },
        { src: '/assets/images/grid-image/image-05.svg', alt: 'Grid image two' },
        { src: '/assets/images/grid-image/image-06.svg', alt: 'Grid image three', caption: 'Caption for image three' },
      ],
    },
    template: `
      <div class="mx-auto max-w-5xl">
        <ngx-decaf-image-grid [images]="images" [columns]="3" />
      </div>
    `,
  }),
};

/**
 * @description Grid wrapper `className` override.
 * @summary The `className` input is appended to the grid wrapper's computed class string, so
 * callers can add framing (border, padding) around the responsive grid.
 */
export const GridCustomClass: Story = {
  name: 'Grid custom class',
  render: () => ({
    props: { images: GRID_IMAGES, columns: 2 as const },
    template: `
      <div class="mx-auto max-w-2xl">
        <ngx-decaf-image-grid [images]="images" [columns]="columns" className="rounded-xl border border-primary-500 p-3" />
      </div>
    `,
  }),
};

/**
 * @description The three fixed-layout demo variants.
 * @summary `ngx-decaf-responsive-image`, `ngx-decaf-two-column-image-grid` and
 * `ngx-decaf-three-column-image-grid` take no inputs and always render their hard-coded numbered
 * placeholder assets under `src/assets` (served to both the demo app and Storybook). The story
 * documents each fixed layout (single framed cover, two-column grid, three-column grid).
 */
export const FixedVariants: Story = {
  name: 'Fixed demo variants',
  render: () => ({
    template: `
      <div class="mx-auto max-w-5xl space-y-8">
        <div>
          <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">ngx-decaf-responsive-image (single framed cover)</p>
          <ngx-decaf-responsive-image />
        </div>
        <div>
          <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">ngx-decaf-two-column-image-grid</p>
          <ngx-decaf-two-column-image-grid />
        </div>
        <div>
          <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">ngx-decaf-three-column-image-grid</p>
          <ngx-decaf-three-column-image-grid />
        </div>
      </div>
    `,
  }),
};

/**
 * Dark mode: the image treatments under the dark palette — the fluid default, the explicit
 * width, the rounded `className` contract and a responsive grid. Enters in dark mode — the
 * story decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global
 * uses) — and the in-canvas theme toggle button flips to light and back inside the story.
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
  render: () => ({
    props: { images: GRID_IMAGES },
    template: darkModeTemplate(
      `
      <div class="space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">fluid default</h4>
          <ngx-decaf-image src="/assets/images/grid-image/image-01.svg" alt="Fluid placeholder" />
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">explicit width</h4>
          <ngx-decaf-image src="/assets/images/grid-image/image-02.svg" alt="Explicit width placeholder" [width]="320" />
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">custom class</h4>
          <ngx-decaf-image
            src="/assets/images/grid-image/image-03.svg"
            alt="Rounded placeholder"
            className="rounded-full aspect-square object-cover"
          />
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">responsive grid</h4>
          <ngx-decaf-image-grid [images]="images" [columns]="3" />
        </div>
      </div>
    `,
      'Image Theme Colors'
    ).template,
  }),
};
