import type { Meta, StoryObj } from '@storybook/angular-vite';
import { HarnessUsagePage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { hr, ops } from '../utils/harness-story-data';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-usage-page
 * @description Storybook stories for `HarnessUsagePage` (`ngx-decaf-harness-usage-page`).
 * @summary Covers populated cost rows with per-currency totals, catalog-provided usage widgets,
 * explicit raw usage widgets, both scenario datasets, multi-currency aggregation, loading and
 * error states, the empty state, and the closing `Dark mode` story.
 */

const MULTI_CURRENCY_ROWS = [
  ...ops.usage.rows,
  {
    ...ops.usage.rows[0],
    id: 'cost-ops-eur-1',
    provider: 'anthropic',
    model: 'claude-haiku-4.5',
    currency: 'EUR',
    totalCost: 1.25,
  },
];

const meta: Meta<HarnessUsagePage> = {
  title: 'Components/Harness/Usage',
  component: HarnessUsagePage,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      rows: { control: false },
      catalog: { control: false },
      usageWidgets: { control: false },
    },
    args: {
      rows: ops.usage.rows,
      catalog: ops.usage.catalog,
      usageWidgets: ops.usage.usageWidgets,
      loading: ops.usage.loading,
      error: ops.usage.error,
    },
  }, 'page'),
};

export default meta;
type Story = StoryObj<HarnessUsagePage>;

export const Default: Story = {};

export const Hr: Story = {
  name: 'HR scenario',
  args: {
    rows: hr.usage.rows,
    catalog: hr.usage.catalog,
    usageWidgets: hr.usage.usageWidgets,
    loading: hr.usage.loading,
    error: hr.usage.error,
  },
};

export const CatalogWidgets: Story = {
  name: 'Catalog widgets',
  args: {
    rows: ops.usage.rows,
    catalog: ops.usage.catalog,
    usageWidgets: [],
  },
};

export const RawWidgets: Story = {
  name: 'Raw widgets',
  args: {
    rows: ops.usage.rows,
    catalog: null,
    usageWidgets: ops.usage.usageWidgets,
  },
};

export const MultiCurrency: Story = {
  name: 'Multi currency',
  args: {
    rows: MULTI_CURRENCY_ROWS,
  },
};

export const Loading: Story = {
  name: 'Loading',
  args: {
    rows: [],
    catalog: null,
    usageWidgets: [],
    loading: true,
  },
};

export const Error: Story = {
  name: 'Error',
  args: {
    rows: [],
    catalog: null,
    usageWidgets: [],
    loading: false,
    error: 'Usage ledger unavailable.',
  },
};

export const Empty: Story = {
  name: 'Empty',
  args: {
    rows: [],
    catalog: null,
    usageWidgets: [],
    loading: false,
    error: null,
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
  render: (args) => ({
    props: args,
    template: darkModeTemplate(
      '<ngx-decaf-harness-usage-page [rows]="rows" [catalog]="catalog" [usageWidgets]="usageWidgets" [loading]="loading" [error]="error"></ngx-decaf-harness-usage-page>',
      'Usage Page Theme Colors'
    ).template,
  }),
};
