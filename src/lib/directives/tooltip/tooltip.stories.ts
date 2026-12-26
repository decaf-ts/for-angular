import { CommonModule } from '@angular/common';
import { IonButton, IonChip, IonIcon } from '@ionic/angular';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfButtonComponent } from '../../components/button/button.component';
import { DcfIconComponent } from '../../components/icon/icon.component';
import { DcfTooltipDirective } from './tooltip.directive';
import { tooltipTheme } from './config';
import type { TooltipColor } from '../../shared/types';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/**
 * @module stories/tooltip
 * @description Storybook stories for DcfTooltipDirective in the standard meta pattern (helper
 * meta built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Ports the upstream `tooltip.directive.stories.ts` (Default, Truncated, ShortText,
 * BottomPosition) and adds the color coverage gallery required by the new `color` input plus the
 * closing `Dark mode` story. Each story pairs live hover triggers (real directive, reveal + arrow
 * on hover or keyboard focus — Tab opens the balloon, Escape dismisses it) with
 * static surface previews that are visible without pointer interaction. The dark palette
 * tooltip surface follows the page background (`--dcf-tooltip-background`, mixed 30% lighter),
 * while the light palette keeps its original neutral fills and coloured tints, so the static
 * previews move with the palette. The `over`
 * position has no positioning rule in `tooltip.scss` and is deliberately not given a gallery. The meta is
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
  ...getStoryMeta<TooltipStoryArgs>(
    [CommonModule, IonButton, IonChip, IonIcon, DcfButtonComponent, DcfIconComponent],
    [],
    {
      parameters: { dcfFrame: 'default' },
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
            <span class="text-xs text-gray-500 dark:text-gray-400">Surfaces (static preview):</span>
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
    }
  ),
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
 * surface previews. Every dark-palette balloon takes the page-derived `bg-tooltip` surface (30%
 * lighter than the dark page) with white text for the neutrals and a lighter step of its own
 * colour for the coloured ones; the light palette keeps its original neutral fills and coloured
 * tints. Enters in dark mode — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses) —
 * and the in-canvas theme toggle button flips to light and back inside the story. Tooltips
 * reveal on hover/focus only; the static surfaces carry the palette check without pointer
 * interaction.
 */
export const DarkMode: Story = {
  ...darkStory(
    `
      <div class="space-y-8">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Hover triggers (live)</h4>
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
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Surfaces (static preview)</h4>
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
    (args) => ({
      ...args,
      colors,
      base: tooltipTheme.base,
      colorMap: tooltipTheme.color,
    })
  ),
  name: 'Dark mode',
};

/**
 * Host semantics: each trigger carries the tooltip on a different kind of host. Tab through the
 * triggers to open the balloon by keyboard focus, and press Escape to dismiss it without moving
 * focus. A focusable generic span gets a naming role instead of `button`; a native control, link
 * or host with its own role/name keeps it and is only described; `announce: false` leaves the
 * host untouched and hides the balloon from assistive technology; a host that wraps a button
 * leaves the button's name alone; text shorter than `limit` writes nothing on the host; a custom
 * element host (`ion-button`, `ngx-decaf-button`) keeps its native button and that button's name;
 * an icon host (`ion-icon`, `ngx-decaf-icon`) is named by the tooltip text. Icon-only native
 * buttons and links, unlabelled form controls, icon-only `ion-button`, other nameless `ion-*`
 * elements and a wrapper around an unnamed control receive the tooltip text as their name without
 * a role change; an icon-only `ngx-decaf-button` is a named group.
 */
export const AccessibleHosts: Story = {
  name: 'Host semantics',
  render: (args) => ({
    template: `
      <div class="flex flex-col gap-8 p-6 text-sm text-gray-700 dark:text-gray-200">
        <div class="flex flex-wrap items-start gap-8">
          <span
            id="tooltip-helper-span"
            tabindex="0"
            class="inline-flex size-6 items-center justify-center rounded-full border border-gray-300 font-semibold dark:border-gray-600"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">?</span>
          <button
            id="tooltip-native-button"
            type="button"
            class="rounded-md border border-gray-300 px-3 py-1 dark:border-gray-600"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">Native button</button>
          <a
            id="tooltip-native-link"
            href="#tooltip-native-link"
            class="underline decoration-dotted"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">Native link</a>
          <span
            id="tooltip-own-semantics"
            tabindex="0"
            role="note"
            aria-label="Own host name"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">Own role and name</span>
          <button
            id="tooltip-announce-off"
            type="button"
            class="rounded-md border border-gray-300 px-3 py-1 dark:border-gray-600"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top', announce: false }">Announce off</button>
          <span
            id="tooltip-wrapper"
            class="inline-flex"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">
            <button
              id="tooltip-wrapped-action"
              type="button"
              class="rounded-md border border-gray-300 px-3 py-1 dark:border-gray-600">Wrapped action</button>
          </span>
          <span
            id="tooltip-short"
            tabindex="0"
            class="underline decoration-dotted"
            [ngx-decaf-tooltip]="{ text: shortText, limit: 30, position: 'top' }">Short host</span>
          <ion-button id="tooltip-ion-button" [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">Ionic button</ion-button>
          <ion-icon
            id="tooltip-ion-icon"
            name="help-circle-outline"
            tabindex="0"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }" />
          <ngx-decaf-icon
            id="tooltip-decaf-icon"
            name="help-circle"
            tabindex="0"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }" />
          <ngx-decaf-button
            id="tooltip-decaf-button"
            label="Decaf button"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }" />
          <button
            id="tooltip-icon-button"
            type="button"
            class="inline-flex size-6 items-center justify-center"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">
            <ngx-decaf-icon name="help-circle" />
          </button>
          <a
            id="tooltip-icon-link"
            href="#tooltip-icon-link"
            class="inline-flex size-6 items-center justify-center"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">
            <ngx-decaf-icon name="help-circle" />
          </a>
          <input
            id="tooltip-bare-input"
            class="rounded-md border border-gray-300 px-3 py-1 dark:border-gray-600"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }" />
          <ion-button id="tooltip-ion-icon-button" [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">
            <ion-icon slot="icon-only" name="help-circle-outline"></ion-icon>
          </ion-button>
          <ngx-decaf-button id="tooltip-decaf-icon-button" [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">
            <ngx-decaf-icon name="help-circle" />
          </ngx-decaf-button>
          <ion-chip id="tooltip-bare-chip" [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">
            <ion-icon name="help-circle-outline"></ion-icon>
          </ion-chip>
          <span
            id="tooltip-unnamed-wrapper"
            class="inline-flex"
            [ngx-decaf-tooltip]="{ text: text, limit: 0, position: 'top' }">
            <button type="button" class="inline-flex size-6 items-center justify-center">
              <ngx-decaf-icon name="help-circle" />
            </button>
          </span>
        </div>
      </div>
    `,
    props: { ...args, shortText: 'ok' },
  }),
};
