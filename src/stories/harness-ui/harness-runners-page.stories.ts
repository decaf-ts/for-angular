import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessRunnersPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { hr, ops } from '../utils/harness-story-data';

/**
 * @module stories/harness-runners-page
 * @description Storybook stories for `HarnessRunnersPage` (`ngx-decaf-harness-runners-page`).
 * @summary Covers the runner catalog and authoritative snapshot from the shared `ops` and `hr`
 * story presets (healthy and degraded runners, credential state, registration, assignment and the
 * readiness strip), catalog-only cards without a snapshot, pending mutation, loading, error and
 * empty states, every output wired with `fn()`, and the closing `Dark mode` story.
 */

const meta: Meta<HarnessRunnersPage> = {
  title: 'Components/Harness/Runners',
  component: HarnessRunnersPage,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      catalog: { control: false },
      runners: { control: false },
      snapshot: { control: false },
      pending: { control: false },
    },
    args: {
      ...ops.runner,
      refresh: fn(),
      registerRunner: fn(),
      assignRunner: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessRunnersPage>;

export const Default: Story = {};

export const HrScenario: Story = {
  name: 'HR scenario',
  args: { ...hr.runner },
};

export const CatalogOnly: Story = {
  name: 'Catalog only',
  args: { snapshot: null },
};

export const Pending: Story = {
  name: 'Pending',
  args: { pending: { runnerId: 'ops-native', action: 'register' } },
};

export const Loading: Story = {
  name: 'Loading',
  args: { loading: true, snapshot: null, catalog: null },
};

export const Error: Story = {
  name: 'Error',
  args: { error: 'Could not read the runner catalog: the harness API returned 500.', snapshot: null, catalog: null },
};

export const Empty: Story = {
  name: 'Empty',
  args: { catalog: null, runners: [], snapshot: null, loading: false, error: null, pending: null },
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
      `<ngx-decaf-harness-runners-page
        [catalog]="catalog"
        [runners]="runners"
        [snapshot]="snapshot"
        [loading]="loading"
        [error]="error"
        [pending]="pending"
      ></ngx-decaf-harness-runners-page>`,
      'Runners Theme Colors'
    ).template,
  }),
};
