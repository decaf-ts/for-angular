import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfColComponent } from '../lib/components/layout/col/col.component';
import { DcfFlexComponent } from '../lib/components/layout/flex/flex.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/flex
 * @description Storybook stories for DcfFlexComponent in the standard meta pattern (helper meta
 * built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Every demo draws the flex footprint with a dashed outline (the same device as the
 * container stories) and fills each column with a light card, so justify/align/direction/wrap
 * effects are directly visible. The exact combination in play is printed inside every box. The
 * closing `Dark mode` story enters in dark (a story decorator forces `dcf-palette-dark` on mount)
 * and carries the in-canvas toggle button.
 */

/**
 * @description Builds one dashed demo box with a flex host and its columns.
 * @param {string} attrs - Static attribute bindings applied to `ngx-decaf-flex`.
 * @param {string} columns - Prebuilt column markup projected into the flex host.
 * @return {string} Template markup for the demo box plus its caption.
 */
function comboBox(attrs: string, columns: string): string {
  return `
    <div>
      <div class="w-full border border-dashed border-gray-400 p-4 dark:border-gray-600">
        <ngx-decaf-flex ${attrs}>${columns}</ngx-decaf-flex>
      </div>
      <p class="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
        &lt;ngx-decaf-flex ${attrs}&gt;
      </p>
    </div>`;
}

/**
 * @description Builds a light card inside a column, labelled with its width fraction.
 * @param {string} width - Width fraction passed to `ngx-decaf-col`.
 * @param {string} label - Card text.
 * @return {string} Template markup for one column.
 */
function lightCard(width: string, label: string): string {
  return `
    <ngx-decaf-col width="${width}">
      <ngx-decaf-card color="light" [divider]="false">
        <span class="text-sm font-medium">${label} · ${width}</span>
      </ngx-decaf-card>
    </ngx-decaf-col>`;
}

const meta: Meta<DcfFlexComponent> = {
  title: 'For Angular/Layout/Flex',
  component: DcfFlexComponent,
  ...getStoryMeta([DcfFlexComponent, DcfColComponent, DcfThemeToggleButtonComponent], [], {
    argTypes: {
      justify: { control: 'select', options: ['left', 'center', 'right', 'between', 'around'] },
      align: { control: 'select', options: ['stretch', 'top', 'middle', 'bottom'] },
      direction: { control: 'select', options: ['row', 'row-reverse', 'column', 'column-reverse'] },
      wrap: { control: 'select', options: ['wrap', 'nowrap', 'wrap-reverse'] },
      gap: { control: 'select', options: ['collapse', 'small', 'medium', 'large', ''] },
    },
    args: {      theme: undefined,
 justify: 'between', align: 'middle', direction: 'row', wrap: 'wrap', gap: 'small' },
    render: (args) => ({
      props: args,
      template: `
      <div class="w-full border border-dashed border-gray-400 p-4 dark:border-gray-600">
        <ngx-decaf-flex [justify]="justify" [align]="align" [direction]="direction" [wrap]="wrap" [gap]="gap">
          <ngx-decaf-col width="1-3">
            <ngx-decaf-card color="light" [divider]="false">
              <span class="text-sm font-medium">First · 1-3</span>
            </ngx-decaf-card>
          </ngx-decaf-col>
          <ngx-decaf-col width="2-3">
            <ngx-decaf-card color="light" [divider]="false">
              <span class="text-sm font-medium">Second · 2-3</span>
            </ngx-decaf-card>
          </ngx-decaf-col>
        </ngx-decaf-flex>
        <p class="mt-3 text-xs font-medium text-gray-500 dark:text-gray-400">
          direction="{{ direction }}" · justify="{{ justify }}" · align="{{ align }}" ·
          wrap="{{ wrap }}" · gap="{{ gap || 'none' }}"
        </p>
      </div>
    `,
    }),
  }),
};
export default meta;
type Story = StoryObj<DcfFlexComponent>;

export const Default: Story = {};

export const Column: Story = {
  name: 'Column',
  args: { direction: 'column', align: 'stretch' },
};

export const Combinations: Story = {
  name: 'Combinations',
  parameters: {
    docs: {
      description: {
        story: 'Varied input combinations. Each dashed box prints the exact `ngx-decaf-flex` bindings it renders.',
      },
    },
  },
  render: () => ({
    props: {},
    template: `
      <div class="flex w-full flex-col gap-8">
        ${comboBox(
          'direction="row" justify="around" align="stretch" gap="medium"',
          lightCard('1-3', 'Around') + lightCard('1-3', 'Around') + lightCard('1-3', 'Around')
        )}
        ${comboBox(
          'direction="row-reverse" justify="between" align="middle" gap="small"',
          lightCard('1-3', 'First') + lightCard('1-3', 'Second') + lightCard('1-3', 'Third')
        )}
        ${comboBox(
          'direction="column" justify="center" align="stretch" gap="small" className="min-h-48"',
          lightCard('1-2', 'Centered vertically') + lightCard('1-2', 'Centered vertically')
        )}
        ${comboBox(
          'direction="column" align="middle" gap="small"',
          lightCard('1-3', 'Centered horizontally') + lightCard('1-2', 'Centered horizontally')
        )}
        ${comboBox(
          'direction="row" wrap="wrap" gap="small"',
          lightCard('1-3', 'Wraps') + lightCard('1-3', 'Wraps') + lightCard('1-3', 'Wraps') + lightCard('1-3', 'Wraps')
        )}
        ${comboBox(
          'direction="row" wrap="nowrap" gap="small"',
          lightCard('1-3', 'Squeezed') +
            lightCard('1-3', 'Squeezed') +
            lightCard('1-3', 'Squeezed') +
            lightCard('1-3', 'Squeezed')
        )}
      </div>
    `,
  }),
};

/**
 * Dark mode: representative direction/justify/align and wrap combinations under the dark palette —
 * the dashed boxes and their printed bindings carry over from the Combinations gallery. Enters in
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
      <div class="flex w-full flex-col gap-6">
        ${comboBox(
          'direction="row" justify="around" align="stretch" gap="medium"',
          lightCard('1-3', 'Around') + lightCard('1-3', 'Around') + lightCard('1-3', 'Around')
        )}
        ${comboBox(
          'direction="row-reverse" justify="between" align="middle" gap="small"',
          lightCard('1-3', 'First') + lightCard('1-3', 'Second') + lightCard('1-3', 'Third')
        )}
        ${comboBox(
          'direction="column" justify="center" align="stretch" gap="small" className="min-h-48"',
          lightCard('1-2', 'Centered vertically') + lightCard('1-2', 'Centered vertically')
        )}
        ${comboBox(
          'direction="row" wrap="wrap" gap="small"',
          lightCard('1-3', 'Wraps') + lightCard('1-3', 'Wraps') + lightCard('1-3', 'Wraps') + lightCard('1-3', 'Wraps')
        )}
      </div>
    `,
      'Flex Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-flex [theme]="theme"></ngx-decaf-flex>`,
  }),
};
