import './setup';

import { OperationKeys, type CrudOperations } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { CategoryModel } from '../app/models/CategoryModel';
import { ListOnlyModel } from '../app/models/ListOnlyModel';
import { DcfListItemComponent } from '../lib/components/list/list-item/list-item.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { DcfListComponent } from '../lib/components/list/list.component';
import { ListComponentsTypes } from '../lib/shared/constants';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/list
 * @description Upstream-style list stories: the real `DcfListComponent` is the meta component and
 * every story is plain `args` — no host components in between (parity with the `for-angular`
 * `list.stories.ts`). Only the projected-content story uses a custom `render` template, because
 * `<ng-content>` cannot be expressed through args.
 * @summary The list is driven model-first (`model: new CategoryModel({})`) against the seeded RAM
 * adapter from `setup.ts` (volatile `ram` flavour, no localStorage), exactly like the upstream
 * stories; the `@uilistmodel`/`@uilistprop` decorators of `CategoryModel` supply the renderer tag
 * and mapper positions. Engine environment, i18n and the dynamic registry come from `preview.ts`.
 * Covers both paging modes, the searchbar/refresher/create-button toggles, `lines` treatments,
 * pagination truncation, the empty state and the `<ng-content>` projection branch. The list-only
 * model story requests CREATE while proving the model permits READ only.
 */

const allOperations: CrudOperations[] = [
  OperationKeys.READ,
  OperationKeys.CREATE,
  OperationKeys.UPDATE,
  OperationKeys.DELETE,
];

const meta: Meta<DcfListComponent<CategoryModel>> = {
  title: 'For Angular/List',
  component: DcfListComponent,
  // Page shell: the list mounts inside ion-content + ngx-decaf-container, the same habitat a
  // routed page gives it (scroll container for infinite/refresher), not the bare canvas.
  ...getStoryMeta(
    [DcfListItemComponent, DcfThemeToggleButtonComponent],
    [],
    {
      argTypes: {
        type: {
          control: 'select',
          options: Object.values(ListComponentsTypes),
        },
        lines: {
          control: 'select',
          options: ['inset', 'full', 'none'],
        },
        scrollPosition: {
          control: 'select',
          options: ['bottom', 'top'],
        },
      },
      args: {
        theme: undefined,
        type: ListComponentsTypes.INFINITE,
        model: new CategoryModel({}),
        showSearchbar: true,
        showRefresher: true,
        inset: false,
        lines: 'full',
        loadMoreData: true,
        createButton: false,
        operations: [OperationKeys.READ],
        clickEvent: fn(),
        refreshEvent: fn(),
      },
    },
    'page'
  ),
};

export default meta;
type Story = StoryObj<DcfListComponent<Model>>;

export const Default: Story = {};

export const WithActions: Story = {
  name: 'With Actions',
  args: {
    createButton: true,
    operations: allOperations,
  },
};

export const Infinite: Story = {
  name: 'Infinite',
  args: {
    createButton: true,
    operations: allOperations,
  },
};

export const Paginated: Story = {
  name: 'Paginated',
  args: {
    type: ListComponentsTypes.PAGINATED,
    createButton: true,
    operations: allOperations,
  },
};

export const WithoutSearchbar: Story = {
  name: 'Without searchbar',
  args: {
    showSearchbar: false,
  },
};

export const WithoutRefresher: Story = {
  name: 'Without refresher',
  args: {
    showRefresher: false,
  },
};

export const InsetStyle: Story = {
  name: 'Inset lines',
  args: {
    inset: true,
  },
};

export const PaginationWithoutTruncate: Story = {
  name: 'Pagination without truncate',
  args: {
    type: ListComponentsTypes.PAGINATED,
    truncatePaginationPages: false,
  },
};

export const Empty: Story = {
  name: 'Empty',
  args: {
    type: ListComponentsTypes.PAGINATED,
    customSource: true,
    data: [],
  },
};

export const ListOnlyModelRead: Story = {
  name: 'List-only model (READ only)',
  args: {
    type: ListComponentsTypes.PAGINATED,
    model: new ListOnlyModel(),
    customSource: true,
    data: [
      { id: 1, name: 'Published record' },
      { id: 2, name: 'Archived record' },
    ],
    operations: allOperations,
    createButton: true,
  },
};

/**
 * @description Projected-content branch via an inline template.
 * @summary The `<ng-content>` branch cannot be driven through args — the consumer supplies its own
 * item markup inside the list tag — so this story renders a custom template directly. There is no
 * host component: the template is the story.
 */
export const ProjectedContent: Story = {
  name: 'Projected content',
  render: () => ({
    props: {
      source: Array.from({ length: 12 }, (_, i) => ({
        id: i + 1,
        name: `Category ${i + 1}`,
        description: `Description for category ${i + 1}`,
      })),
    },
    template: `
      <ngx-decaf-list
        [data]="source"
        [customSource]="true"
        [mapper]="{ uid: 'id', title: 'name', description: 'description' }"
        [limit]="5"
      >
        @for (entry of source; track entry['id']) {
          <ngx-decaf-list-item
            [item]="{ uid: entry['id'], title: entry['name'], description: entry['description'] }"
            [pk]="'id'"
            [operations]="['read']"
          />
        }
      </ngx-decaf-list>
    `,
  }),
};

/**
 * Dark mode: the model-driven list (paginated + infinite) under the forced dark palette. Enters
 * in dark mode — the story decorator applies `dcf-palette-dark` on mount (the same contract the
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
  render: () => ({
    props: { model: new CategoryModel({}) },
    ...darkModeTemplate(
      `
      <ngx-decaf-list [type]="'paginated'" [model]="model" [limit]="5" />
    `,
      'List Theme Colors'
    ),
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-list [theme]="theme"></ngx-decaf-list>`,
  }),
};
