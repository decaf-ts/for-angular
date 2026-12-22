/**
 * @module stories/editable-table.stories
 * @description Storybook stories for `DcfEditableTableComponent` in the standard meta pattern.
 * @summary Covers the default 4-column charts dataset (text and numeric inputs with live row
 * addition/removal), empty state with preserved headers and add-row button, readonly and
 * disabled variants, hidden add/remove controls, searchbar + pagination mode, and the closing
 * `Dark mode` story with the in-canvas theme toggle. Outputs are wired with `fn()`.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfEditableTableComponent } from '../lib/components/editable-table/editable-table.component';
import type { IEditableTableColumn } from '../lib/components/editable-table/theme';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

const CHART_COLUMNS: IEditableTableColumn[] = [
  { key: 'category', labelKey: 'component.list.name.label', type: 'text' },
  { key: 'value', labelKey: 'component.table.id.label', type: 'number' },
  { key: 'weight', labelKey: 'component.table.name.label', type: 'number' },
  { key: 'series', labelKey: 'component.table.description.label', type: 'text' },
];

const INITIAL_ROWS: Record<string, unknown>[] = [
  { category: 'Week 1', value: 18, weight: 4, series: 'Revenue' },
  { category: 'Week 2', value: 26, weight: 6, series: 'Revenue' },
  { category: 'Week 3', value: 21, weight: 5, series: 'Revenue' },
  { category: 'Week 4', value: 34, weight: 8, series: 'Revenue' },
  { category: 'Week 5', value: 30, weight: 7, series: 'Revenue' },
];

const DEFAULT_ROW_FACTORY = (rows: Record<string, unknown>[]): Record<string, unknown> => ({
  category: `Week ${rows.length + 1}`,
  value: 0,
  weight: 0,
  series: 'Revenue',
});

const meta: Meta<DcfEditableTableComponent> = {
  title: 'For Angular/Editable Table',
  component: DcfEditableTableComponent,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    [],
    {
      args: {
        theme: undefined,
        columns: CHART_COLUMNS,
        rows: INITIAL_ROWS,
        newRowFactory: DEFAULT_ROW_FACTORY,
        allowAdd: true,
        allowRemove: true,
        readonly: false,
        disabled: false,
        required: true,
        showSearchbar: false,
        cellEditEvent: fn(),
        rowAddedEvent: fn(),
        rowRemovedEvent: fn(),
      },
      argTypes: {
        allowAdd: { control: 'boolean', description: 'Show the add-row button below the table' },
        allowRemove: { control: 'boolean', description: 'Show the per-row remove icon column' },
        readonly: { control: 'boolean', description: 'Render cells read-only and hide mutation controls' },
        disabled: { control: 'boolean', description: 'Disable all cell inputs and row mutation controls' },
        required: { control: 'boolean', description: 'Hide the inline clear button in date and time cells' },
        showSearchbar: { control: 'boolean', description: 'Show the inherited searchbar above the table' },
      },
    },
    'page'
  ),
};

export default meta;
type Story = StoryObj<DcfEditableTableComponent>;

export const Default: Story = {};

export const Empty: Story = {
  name: 'Empty',
  args: {
    rows: [],
  },
};

export const Readonly: Story = {
  name: 'Read-only',
  args: {
    readonly: true,
  },
};

export const Disabled: Story = {
  name: 'Disabled',
  args: {
    disabled: true,
  },
};

export const WithoutAddRemove: Story = {
  name: 'Without add / remove',
  args: {
    allowAdd: false,
    allowRemove: false,
  },
};

export const WithSearchAndPagination: Story = {
  name: 'With search & pagination',
  args: {
    showSearchbar: true,
    limit: 3,
  },
};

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
    props: {
      columns: CHART_COLUMNS,
      rows: INITIAL_ROWS,
      newRowFactory: DEFAULT_ROW_FACTORY,
    },
    template: darkModeTemplate(
      `
      <ngx-decaf-editable-table
        [columns]="columns"
        [rows]="rows"
        [newRowFactory]="newRowFactory"
      />
    `,
      'Editable Table Theme Colors'
    ).template,
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-editable-table [theme]="theme"></ngx-decaf-editable-table>`,
  }),
};
