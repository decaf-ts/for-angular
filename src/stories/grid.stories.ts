import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfColComponent } from '../lib/components/layout/col/col.component';
import { DcfGridComponent } from '../lib/components/layout/grid/grid.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/grid
 * @description Storybook stories for DcfGridComponent in the standard meta pattern (helper meta
 * built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Every demo draws the grid footprint with a dashed outline (the same device as the
 * container stories) and fills each column with a light card, so widths, gaps, dividers and
 * borders are directly visible. The exact combination in play is printed inside every box. The
 * closing `Dark mode` story enters in dark (a story decorator forces `dcf-palette-dark` on mount)
 * and carries the in-canvas toggle button.
 */

/**
 * @description Builds one dashed demo box with a grid host and its columns.
 * @param {string} attrs - Static attribute bindings applied to `ngx-decaf-grid`.
 * @param {string} columns - Prebuilt column markup projected into the grid host.
 * @return {string} Template markup for the demo box plus its caption.
 */
function gridBox(attrs: string, columns: string): string {
  return `
    <div>
      <div class="w-full border border-dashed border-gray-400 p-4 dark:border-gray-600">
        <ngx-decaf-grid ${attrs}>${columns}</ngx-decaf-grid>
      </div>
      <p class="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
        &lt;ngx-decaf-grid ${attrs}&gt;
      </p>
    </div>`;
}

/**
 * @description Builds a light card inside a column, labelled with its width fraction.
 * @param {string} width - Width fraction passed to `ngx-decaf-col`.
 * @param {string} label - Card text.
 * @param {string} [breakpoint] - Optional breakpoint suffix for responsive widths (`1-2@l`).
 * @return {string} Template markup for one column.
 */
function lightCard(width: string, label: string, breakpoint?: string): string {
  const breakpointAttr = breakpoint ? ` breakpoint="${breakpoint}"` : '';
  const widthLabel = breakpoint ? `${width}@${breakpoint[0]}` : width;
  return `
    <ngx-decaf-col width="${width}"${breakpointAttr}>
      <ngx-decaf-card color="light" [divider]="false">
        <span class="text-sm font-medium">${label} · ${widthLabel}</span>
      </ngx-decaf-card>
    </ngx-decaf-col>`;
}

const meta: Meta<DcfGridComponent> = {
  title: 'For Angular/Layout/Grid',
  component: DcfGridComponent,
  ...getStoryMeta([DcfGridComponent, DcfColComponent, DcfThemeToggleButtonComponent], [], {
    argTypes: {
      gap: { control: 'select', options: ['collapse', 'small', 'medium', 'large', ''] },
      childWidth: { control: 'select', options: ['1-2', '1-3', '1-4', '1-6', 'auto', 'expand'] },
    },
    args: {      theme: undefined,
 gap: 'small', match: false, divider: false, bordered: false },
    render: (args) => ({
      props: args,
      template: `
      <div class="w-full border border-dashed border-gray-400 p-4 dark:border-gray-600">
        <ngx-decaf-grid [gap]="gap" [match]="match" [divider]="divider" [bordered]="bordered">
          <ngx-decaf-col width="1-2">
            <ngx-decaf-card color="light" [divider]="false">
              <span class="text-sm font-medium">Left · 1-2</span>
            </ngx-decaf-card>
          </ngx-decaf-col>
          <ngx-decaf-col width="1-2">
            <ngx-decaf-card color="light" [divider]="false">
              <span class="text-sm font-medium">Right · 1-2</span>
            </ngx-decaf-card>
          </ngx-decaf-col>
          <ngx-decaf-col width="full" breakpoint="large">
            <ngx-decaf-card color="light" [divider]="false">
              <span class="text-sm font-medium">Full at large</span>
            </ngx-decaf-card>
          </ngx-decaf-col>
        </ngx-decaf-grid>
        <p class="mt-3 text-xs font-medium text-gray-500 dark:text-gray-400">
          gap="{{ gap || 'none' }}" · match="{{ match }}" · divider="{{ divider }}" · bordered="{{ bordered }}"
        </p>
      </div>
    `,
    }),
  }),
};
export default meta;
type Story = StoryObj<DcfGridComponent>;

export const Default: Story = {};

export const Bordered: Story = {
  name: 'Bordered',
  args: { bordered: true, divider: true, match: true },
};

export const Combinations: Story = {
  name: 'Combinations',
  parameters: {
    docs: {
      description: {
        story:
          'Varied width, gap and responsive combinations. Each dashed box prints the exact `ngx-decaf-grid` bindings it renders.',
      },
    },
  },
  render: () => ({
    props: {},
    template: `
      <div class="flex w-full flex-col gap-8">
        ${gridBox('gap="small"', lightCard('1-2', 'Half') + lightCard('1-2', 'Half'))}
        ${gridBox('gap="medium"', lightCard('1-3', 'Third') + lightCard('2-3', 'Two thirds'))}
        ${gridBox(
          'gap="large" match',
          lightCard('1-4', 'Quarter') +
            lightCard('1-4', 'Quarter') +
            lightCard('1-4', 'Quarter') +
            lightCard('1-4', 'Quarter')
        )}
        ${gridBox('gap="small" divider', lightCard('1-2', 'Divided') + lightCard('1-2', 'Divided'))}
        ${gridBox(
          'gap="small"',
          lightCard('1-2', 'Half below large', 'large') + lightCard('1-2', 'Half below large', 'large')
        )}
        ${gridBox(
          'gap="small" childWidth="1-4"',
          `
          <ngx-decaf-card color="light" [divider]="false"><span class="text-sm font-medium">No col · childWidth 1-4</span></ngx-decaf-card>
          <ngx-decaf-card color="light" [divider]="false"><span class="text-sm font-medium">No col · childWidth 1-4</span></ngx-decaf-card>
          <ngx-decaf-card color="light" [divider]="false"><span class="text-sm font-medium">No col · childWidth 1-4</span></ngx-decaf-card>
          <ngx-decaf-card color="light" [divider]="false"><span class="text-sm font-medium">No col · childWidth 1-4</span></ngx-decaf-card>
        `
        )}
      </div>
    `,
  }),
};

/**
 * Dark mode: representative gap, match, divider, responsive-breakpoint and childWidth combinations
 * under the dark palette — the dashed boxes and their printed bindings carry over from the
 * Combinations gallery. Enters in dark mode — the story decorator applies `dcf-palette-dark` on
 * mount (the same contract the toolbar global uses) — and the in-canvas theme toggle button flips
 * to light and back inside the story.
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
      <div class="flex w-full flex-col gap-6">
        ${gridBox('gap="small"', lightCard('1-2', 'Half') + lightCard('1-2', 'Half'))}
        ${gridBox(
          'gap="large" match',
          lightCard('1-4', 'Quarter') +
            lightCard('1-4', 'Quarter') +
            lightCard('1-4', 'Quarter') +
            lightCard('1-4', 'Quarter')
        )}
        ${gridBox('gap="small" divider', lightCard('1-2', 'Divided') + lightCard('1-2', 'Divided'))}
        ${gridBox(
          'gap="small"',
          lightCard('1-2', 'Half below large', 'large') + lightCard('1-2', 'Half below large', 'large')
        )}
        ${gridBox(
          'gap="small" childWidth="1-4"',
          `
          <ngx-decaf-card color="light" [divider]="false"><span class="text-sm font-medium">No col · childWidth 1-4</span></ngx-decaf-card>
          <ngx-decaf-card color="light" [divider]="false"><span class="text-sm font-medium">No col · childWidth 1-4</span></ngx-decaf-card>
          <ngx-decaf-card color="light" [divider]="false"><span class="text-sm font-medium">No col · childWidth 1-4</span></ngx-decaf-card>
          <ngx-decaf-card color="light" [divider]="false"><span class="text-sm font-medium">No col · childWidth 1-4</span></ngx-decaf-card>
        `
        )}
      </div>
    `,
      'Grid Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-grid [theme]="theme"></ngx-decaf-grid>`,
  }),
};
