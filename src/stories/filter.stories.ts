import './setup';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { CategoryModel } from '../app/models/CategoryModel';
import { DcfFilterComponent } from '../lib/components/filter/filter.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/filter
 * @description Storybook stories for DcfFilterComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Covers the args-driven `Default` canvas (indexes resolved from the bound
 * CategoryModel, sort select merged with the translated indexes), the `States` gallery (the
 * single-filter `multiple=false` variant and the `disableSort=true` variant side by side, from
 * the former `SingleFilter`/`SortDisabled` stories), the `Without model` edge case and the
 * closing `Dark mode` story — it enters in dark (a story decorator forces the dark palette on
 * mount) and carries the in-canvas theme toggle button. The `filterEvent` and `searchEvent`
 * outputs are wired with `fn()` for the Actions panel.
 */
const meta: Meta<DcfFilterComponent> = {
  title: 'For Angular/Filter',
  component: DcfFilterComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      model: new CategoryModel({}),
      multiple: true,
      disableSort: false,
      filterEvent: fn(),
      searchEvent: fn(),
    },
    argTypes: {
      multiple: {
        control: 'boolean',
        description: 'Allow more than one committed filter',
      },
      conditions: {
        control: 'object',
        description: 'Comparison conditions offered at step 2',
      },
      sortOptions: {
        control: 'object',
        description: "Extra caller-provided sort entries merged with the model's indexes",
      },
      disableSort: {
        control: 'boolean',
        description: 'Hide the sort select and direction toggle',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfFilterComponent>;

export const Default: Story = {};

/**
 * Gallery covering the boolean/state surface side by side: the single-filter variant (a second
 * committed filter is rejected once one exists) and the sort-disabled variant (sort select and
 * direction toggle hidden). Absorbs the former `SingleFilter` and `SortDisabled` stories.
 */
export const States: Story = {
  name: 'States',
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-3xl space-y-6">
        <div>
          <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">multiple=false (single committed filter)</p>
          <ngx-decaf-filter
            [model]="model"
            [multiple]="false"
            [disableSort]="disableSort"
            (filterEvent)="filterEvent($event)"
            (searchEvent)="searchEvent($event)"
          />
        </div>
        <div>
          <p class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">disableSort=true (sort select and direction toggle hidden)</p>
          <ngx-decaf-filter
            [model]="model"
            [multiple]="multiple"
            [disableSort]="true"
            (filterEvent)="filterEvent($event)"
            (searchEvent)="searchEvent($event)"
          />
        </div>
      </div>
    `,
  }),
};

/**
 * Edge case: no bound model — no indexes resolve, the builder starts without step-1 suggestions
 * and the sort select carries only caller-provided options (none here).
 */
export const WithoutModel: Story = {
  name: 'Without model',
  render: (args) => ({
    props: args,
    template: `
      <ngx-decaf-filter
        [multiple]="multiple"
        [disableSort]="disableSort"
        (filterEvent)="filterEvent($event)"
        (searchEvent)="searchEvent($event)"
      />
    `,
  }),
};

/**
 * Dark mode: the filter box, chips, suggestion dropdown and sort area under the dark palette —
 * the default builder and the sort-disabled variant. Enters in dark mode — the story decorator
 * applies `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and the
 * in-canvas theme toggle button flips to light and back inside the story.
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
    props: args,
    template: darkModeTemplate(
      `
      <div class="space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">default builder</h4>
          <ngx-decaf-filter
            [model]="model"
            [multiple]="multiple"
            [disableSort]="disableSort"
            (filterEvent)="filterEvent($event)"
            (searchEvent)="searchEvent($event)"
          />
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">disableSort=true</h4>
          <ngx-decaf-filter
            [model]="model"
            [multiple]="multiple"
            [disableSort]="true"
            (filterEvent)="filterEvent($event)"
            (searchEvent)="searchEvent($event)"
          />
        </div>
      </div>
    `,
      'Filter Theme Colors'
    ).template,
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-filter [theme]="theme"></ngx-decaf-filter>`,
  }),
};
