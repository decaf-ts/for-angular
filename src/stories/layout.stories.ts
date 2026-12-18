import { FormArray, FormControl, FormGroup } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { NgxRenderingEngine } from '../lib/engine/NgxRenderingEngine';
import { DcfLayoutComponent } from '../lib/components/layout/layout.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { LayoutCardsShowcase } from './layout-demo.model';
import type { KeyValue } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/layout
 * @description Storybook stories for DcfLayoutComponent in the standard meta pattern (helper meta
 * built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Covers the metadata-driven layout shell: grid placement of child components and
 * flex mode. The children are simple crud-field definitions resolved through the rendering
 * engine; the parent form is built inside `render()` props (live FormGroups are circular and
 * would break docs-page serialization — same pattern as the fieldset stories). The closing
 * `Dark mode` story enters in dark (a story decorator forces `dcf-palette-dark` on mount) and
 * carries the in-canvas toggle button over the decorated-model card grid.
 */

/**
 * @description Builds the parent FormArray with one FormGroup per field name.
 * @param {string[]} names - Control names to scaffold.
 * @return {FormArray} The `parentForm` for the layout children.
 */
function buildParentForm(names: string[]): FormArray {
  return new FormArray(names.map((name) => new FormGroup({ [name]: new FormControl(null) })));
}

const CONTACT_FIELDS: KeyValue[] = [
  { tag: 'ngx-decaf-crud-field', props: { name: 'name', path: 'name', label: 'Name', type: 'text', row: 1 } },
  { tag: 'ngx-decaf-crud-field', props: { name: 'email', path: 'email', label: 'Email', type: 'email', row: 1 } },
  { tag: 'ngx-decaf-crud-field', props: { name: 'phone', path: 'phone', label: 'Phone', type: 'text', row: 2 } },
];

const meta: Meta<DcfLayoutComponent> = {
  title: 'For Angular/Layout',
  component: DcfLayoutComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: { theme: undefined },
    parameters: {
      docs: {
        description: {
          component:
            'Metadata-driven layout shell: places rendered children in a responsive grid (rows/cols) or a flex column when `flexMode` is set.',
        },
      },
    },
    render: (args) => ({
      props: {
        ...args,
        parentForm: buildParentForm(['name', 'email', 'phone']),
      },
      template: `
      <div class="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-theme-xs dark:bg-gray-800">
        <ngx-decaf-layout [theme]="theme"
          [children]="children"
          [parentForm]="parentForm"
          [gap]="gap"
          [grid]="grid"
          [flexMode]="flexMode"
          [maxColsLength]="maxColsLength"
          [borders]="borders"
        />
      </div>
    `,
    }),
  }),
};

export default meta;
type Story = StoryObj<DcfLayoutComponent>;

export const GridDefault: Story = {
  name: 'Grid / default',
  args: {
    children: CONTACT_FIELDS as never,
    gap: 'small',
    grid: true,
    flexMode: false,
    borders: false,
  },
};

export const GridWithBorders: Story = {
  name: 'Grid / with borders',
  args: {
    children: CONTACT_FIELDS as never,
    gap: 'small',
    grid: true,
    flexMode: false,
    borders: true,
  },
};

export const FlexMode: Story = {
  name: 'Flex mode',
  args: {
    children: CONTACT_FIELDS as never,
    gap: 'small',
    grid: false,
    flexMode: true,
    borders: false,
  },
};

export const FromDecoratedModel: Story = {
  name: 'From decorated model',
  parameters: {
    docs: {
      description: {
        story:
          'Real decoration-driven loading, same path as the demo app Dashboard page: a model decorated with ' +
          '`@uilayout` / `@uielement` / `@uilayoutprop` (`LayoutCardsShowcase`, card-only variant of the app ' +
          '`DashboardLayout`) is resolved by `NgxRenderingEngine.getDecorators()` and fed into `ngx-decaf-layout` ' +
          'as `children` + `rows`/`cols`. No child models — every cell is a card whose title/description come ' +
          'from the `@uielement` props.',
      },
    },
  },
  render: () => {
    const definition = NgxRenderingEngine.instance().getDecorators(new LayoutCardsShowcase(), {});
    return {
      props: { definition },
      template: `
        <div class="w-full border border-dashed border-gray-400 p-4 dark:border-gray-600">
          <ngx-decaf-layout
            [children]="definition.children || []"
            [rows]="definition.props['rows'] || 1"
            [cols]="definition.props['cols'] || 1"
            breakpoint="medium"
          />
        </div>
      `,
    };
  },
};

/**
 * Dark mode: the decorated-model card grid under the dark palette — the dashed demo frame and the
 * `@uilayout`-placed cards carry over from `FromDecoratedModel`. Enters in dark mode — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and
 * the in-canvas theme toggle button flips to light and back inside the story.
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
  render: () => {
    const definition = NgxRenderingEngine.instance().getDecorators(new LayoutCardsShowcase(), {});
    return {
      props: { definition },
      ...darkModeTemplate(
        `
        <div class="w-full border border-dashed border-gray-400 p-4 dark:border-gray-600">
          <ngx-decaf-layout
            [children]="definition.children || []"
            [rows]="definition.props['rows'] || 1"
            [cols]="definition.props['cols'] || 1"
            breakpoint="medium"
          />
        </div>
      `,
        'Layout Theme Colors'
      ),
    };
  },
};
