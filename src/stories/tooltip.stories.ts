import { CommonModule } from '@angular/common';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfTooltipDirective } from '../lib/directives/tooltip/tooltip.directive';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { tooltipTheme } from '../lib/directives/tooltip/config';
import type { TooltipColor } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/tooltip
 * @description Storybook stories for DcfTooltipDirective in the standard meta pattern (helper
 * meta built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Ports the upstream `tooltip.directive.stories.ts` (Default, Truncated, ShortText,
 * BottomPosition) and adds the color coverage gallery required by the new `color` input plus the
 * closing `Dark mode` story. Each story pairs live hover triggers (real directive, reveal + arrow
 * on hover — tooltips only render on hover/focus, so the hover interaction is the point) with
 * static surface previews that are visible without pointer interaction. The `over` position has
 * no positioning rule in `tooltip.scss` and is deliberately not given a gallery. The meta is
 * typed against a plain args interface because the directive input is an aliased signal
 * Storybook cannot infer, so every story renders through the shared inline template binding the
 * config object.
 */
interface TooltipStoryArgs {
  /** Full text rendered inside the tooltip surface. */
  text: string;
  /** Replaces the host text with the truncated version when true. */
  truncate: boolean;
  /** Character limit that gates the tooltip and drives truncation. */
  limit: number;
  /** Trail appended to truncated host text. */
  trail: string;
  /** Tooltip placement relative to the host. */
  position: 'top' | 'bottom' | 'over';
  /** Semantic palette of the tooltip surface. */
  color: TooltipColor;
}

const colors: TooltipColor[] = Object.keys(tooltipTheme.color) as TooltipColor[];

const meta: Meta<TooltipStoryArgs> = {
  title: 'For Angular/Directives/Tooltip',
  component: DcfTooltipDirective,
  ...getStoryMeta<TooltipStoryArgs>([CommonModule, DcfThemeToggleButtonComponent], [], {
    argTypes: {
      position: { control: 'select', options: ['top', 'bottom', 'over'] },
      color: {
        control: 'select',
        options: colors,
      },
    },
    render: (args) => ({
      template: `
        <div class="flex flex-col gap-12 p-12">
          <span
            class="inline-block max-w-80 text-sm text-gray-700 dark:text-gray-300"
            [ngx-decaf-tooltip]="{ text: text, truncate: truncate, limit: limit, trail: trail, position: position, color: color }">
            Vegan options at West Coast Restaurant — hover to reveal the tooltip.
          </span>
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-xs text-gray-400">Surfaces (static preview):</span>
            <span
              class="inline-block"
              [ngClass]="[base, colorMap[color]]">{{ color }} surface</span>
          </div>
        </div>
      `,
      props: {
        ...args,
        base: tooltipTheme.base,
        colorMap: tooltipTheme.color,
      },
    }),
    args: {
      text: 'This is a very long description that should exceed the default tooltip limit to show a tooltip.',
      truncate: false,
      limit: 30,
      trail: '...',
      position: 'top',
      color: 'dark',
    },
  }),
};
export default meta;
type Story = StoryObj<TooltipStoryArgs>;

export const Default: Story = {};

export const Truncated: Story = {
  args: {
    text: 'This is a very long description that should be visually truncated by the directive.',
    truncate: true,
    limit: 24,
    trail: '…',
  },
};

export const ShortText: Story = {
  args: {
    text: 'Short label',
  },
};

export const BottomPosition: Story = {
  args: {
    text: 'This long text demonstrates the tooltip below the host element.',
    position: 'bottom',
  },
};

export const ColorVariants: Story = {
  render: (args) => ({
    template: `
      <div class="flex flex-col gap-10 p-12">
        <div class="flex flex-wrap gap-8">
          @for (c of colors; track c) {
            <span
              class="inline-block text-sm text-gray-700 dark:text-gray-300 underline decoration-dotted"
              [ngx-decaf-tooltip]="{ text: text, position: 'top', color: c }">
              Hover: {{ c }}
            </span>
          }
        </div>
        <div class="flex flex-wrap items-center gap-3">
          @for (c of colors; track c) {
            <span
              class="inline-block"
              [ngClass]="[base, colorMap[c]]">{{ c }} surface</span>
          }
        </div>
      </div>
    `,
    props: {
      ...args,
      colors,
      base: tooltipTheme.base,
      colorMap: tooltipTheme.color,
    },
  }),
};

/**
 * Dark mode: every tooltip color under the dark palette — live hover triggers plus the static
 * surface previews (the dark entries swap to the solid `dark:bg-gray-900` surface). Enters in
 * dark mode — the story decorator applies `dcf-palette-dark` on mount (the same contract the
 * toolbar global uses) — and the in-canvas theme toggle button flips to light and back inside
 * the story. Tooltips reveal on hover/focus only; the static surfaces carry the palette check
 * without pointer interaction.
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
    props: {
      ...args,
      colors,
      base: tooltipTheme.base,
      colorMap: tooltipTheme.color,
    },
    ...darkModeTemplate(
      `
      <div class="space-y-8">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Hover triggers (live)</h4>
          <div class="flex flex-wrap gap-8">
            @for (c of colors; track c) {
              <span
                class="inline-block text-sm text-gray-700 dark:text-gray-300 underline decoration-dotted"
                [ngx-decaf-tooltip]="{ text: text, position: 'top', color: c }">
                Hover: {{ c }}
              </span>
            }
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Surfaces (static preview)</h4>
          <div class="flex flex-wrap items-center gap-3">
            @for (c of colors; track c) {
              <span
                class="inline-block"
                [ngClass]="[base, colorMap[c]]">{{ c }} surface</span>
            }
          </div>
        </div>
      </div>
    `,
      'Tooltip Theme Colors'
    ),
  }),
};
