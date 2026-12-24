/**
 * @module stories/table.stories
 * @description Storybook stories for the Decaf table component, in the standard meta pattern
 * (real component as the meta target, no host classes, helper-owned `page` shell — the table
 * mounts inside `ion-content`, which its infinite mode needs — and `full` story frame).
 * @summary Showcases {@link DcfTableComponent} running over preloaded client-side data
 * (`customSource` with local deterministic fixtures, no repository): the default paginated
 * table, the empty edge case, read-only variants with and without the row actions column,
 * tooltip-based cell truncation, the function-driven filter select and the infinite-scroll
 * accumulation mode — closed by the `Dark mode` story, which enters in dark (a story decorator
 * forces `dcf-palette-dark` on mount) and carries the in-canvas theme toggle button. Column
 * headers resolve through the i18n catalogs (`component.list.<column>.label`), so every
 * fixture key (id/name/email/role/status/lastLogin/description/notes/actions) exists there.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { DcfTableComponent } from '../lib/components/table/table.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { ListComponentsTypes } from '../lib/shared/constants';
import type { KeyValue, SelectOption } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @description Deterministic user records shared by the read-only and filter stories.
 */
const USER_RECORDS: KeyValue[] = [
  {
    id: '1',
    name: 'Ada Lovelace',
    email: 'ada.lovelace@example.com',
    role: 'Admin',
    status: 'Active',
    lastLogin: '2026-09-21 08:14',
  },
  {
    id: '2',
    name: 'Grace Hopper',
    email: 'grace.hopper@example.com',
    role: 'Maintainer',
    status: 'Active',
    lastLogin: '2026-09-20 17:42',
  },
  {
    id: '3',
    name: 'Alan Turing',
    email: 'alan.turing@example.com',
    role: 'Maintainer',
    status: 'Inactive',
    lastLogin: '2026-08-30 09:05',
  },
  {
    id: '4',
    name: 'Katherine Johnson',
    email: 'katherine.johnson@example.com',
    role: 'Contributor',
    status: 'Active',
    lastLogin: '2026-09-19 11:27',
  },
  {
    id: '5',
    name: 'Margaret Hamilton',
    email: 'margaret.hamilton@example.com',
    role: 'Contributor',
    status: 'Inactive',
    lastLogin: '2026-07-12 14:58',
  },
  {
    id: '6',
    name: 'Edsger Dijkstra',
    email: 'edsger.dijkstra@example.com',
    role: 'Viewer',
    status: 'Active',
    lastLogin: '2026-09-22 07:31',
  },
];

/**
 * @description Column ordering shared by the user-record stories.
 */
const USER_MAPPER = {
  id: { sequence: 0 },
  name: { sequence: 1 },
  email: { sequence: 2 },
  role: { sequence: 3 },
  status: { sequence: 4 },
  lastLogin: { sequence: 5 },
};

/**
 * @description Deterministic records with long text cells exercising the tooltip truncation.
 */
const TRUNCATION_RECORDS: KeyValue[] = [
  {
    id: '1',
    name: 'Quarterly platform migration report',
    description:
      'Covers the phased migration of the rendering engine, the repository adapters and the form pipeline, including rollout risks and rollback windows.',
    notes: 'Reviewed by the platform guild on 2026-09-18; follow-up scheduled for the next release cycle.',
  },
  {
    id: '2',
    name: 'Accessibility audit summary',
    description:
      'WCAG 2.2 AA findings across the table, list and form components, with the contrast and keyboard-focus fixes prioritized for this sprint.',
    notes: 'Screen-reader pass pending on the filter select and the pagination controls.',
  },
  {
    id: '3',
    name: 'Release checklist draft',
    description:
      'Build, Storybook, unit and end-to-end gates that must pass before the library version is cut and the changelog is published.',
    notes: 'Peer dependencies need a compatibility matrix against the current Angular major.',
  },
  {
    id: '4',
    name: 'Onboarding notes for new contributors',
    description:
      'Local setup, commit conventions, the story authoring guidelines and the ports checklist new contributors follow for their first library component.',
    notes: 'Keep the repository wiki entry in sync when the scaffold defaults change.',
  },
];

/**
 * @description Deterministic records backing the infinite-scroll story (more than one page of 10).
 */
const INFINITE_RECORDS: KeyValue[] = Array.from({ length: 25 }, (_, i) => ({
  id: `${i + 1}`,
  name: `Infinite record ${i + 1}`,
  description: `Loaded client-side in pages of 10 — record ${i + 1} of 25.`,
}));

/**
 * @description Filter options matching the distinct values of the `status` column.
 */
const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: 'Active', text: 'Active' },
  { value: 'Inactive', text: 'Inactive' },
];

const meta: Meta<DcfTableComponent> = {
  title: 'For Angular/Table',
  component: DcfTableComponent,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    [],
    {
      parameters: { dcfFrame: 'full' },
      args: {
        theme: undefined,
        customSource: true,
        data: [
          { id: '1', name: 'Ada Lovelace', status: 'Active' },
          { id: '2', name: 'Grace Hopper', status: 'Active' },
        ],
        mapper: {
          id: { sequence: 0 },
          name: { sequence: 1 },
          status: { sequence: 2 },
        },
        pk: 'id',
        operations: [],
        showSearchbar: true,
      },
      argTypes: {
        type: {
          control: 'select',
          options: Object.values(ListComponentsTypes),
          description: 'Paging mode: paginated pager or infinite scroll',
        },
        allowOperations: {
          control: 'boolean',
          description: 'Whether the row actions column renders at all',
        },
        maxContentLength: {
          control: 'number',
          description: 'Cell display truncation length; tooltip carries the full text',
        },
      },
    },
    'page'
  ),
};

export default meta;
type Story = StoryObj<DcfTableComponent>;

export const Default: Story = {};

export const Empty: Story = {
  args: { data: [] },
};

/**
 * @description Read-only table: no row actions column is rendered at all.
 * @summary `allowOperations: false` empties the resolved row operations, so the `actions`
 * column never appends to the headers even though the READ operation is declared.
 */
export const ReadOnly: Story = {
  name: 'Read only / no actions',
  args: {
    data: USER_RECORDS,
    mapper: USER_MAPPER,
    operations: [OperationKeys.READ],
    allowOperations: false,
  },
};

/**
 * @description Read-only table that still exposes the actions column, restricted to the view icon.
 * @summary With `operations` narrowed to READ (and no DELETE), each row renders the single
 * eye action per the table template's operation branching.
 */
export const ReadOnlyActions: Story = {
  name: 'Read only / view action',
  args: {
    data: USER_RECORDS,
    mapper: USER_MAPPER,
    operations: [OperationKeys.READ],
    allowOperations: true,
  },
};

/**
 * @description Table with tooltip-based truncation on long cell values.
 * @summary `maxContentLength` above zero wires every non-preserved cell to the tooltip
 * directive, truncating the display at the configured length with the full text on hover.
 */
export const TruncatedContent: Story = {
  name: 'Truncated content',
  args: {
    data: TRUNCATION_RECORDS,
    mapper: {
      id: { sequence: 0 },
      name: { sequence: 1 },
      description: { sequence: 2 },
      notes: { sequence: 3 },
    },
    maxContentLength: 20,
  },
};

/**
 * @description Table whose filter select is populated through a function-based `filterModel`.
 * @summary The function form resolves `SelectOption[]` on init; selecting an option runs a
 * `Contains` search against `filterBy` (`status`), and the reset entry clears it. The filter
 * control renders inside the searchbar row, so `showSearchbar` must stay enabled (the meta
 * default). Options mirror the distinct values of the `status` column in the fixture data.
 */
export const WithFilter: Story = {
  name: 'With filter',
  args: {
    data: USER_RECORDS,
    mapper: {
      id: { sequence: 0 },
      name: { sequence: 1 },
      email: { sequence: 2 },
      status: { sequence: 3 },
    },
    filterModel: () => Promise.resolve(STATUS_FILTER_OPTIONS),
    filterLabel: 'Filter by status',
    filterBy: 'status',
  },
};

/**
 * @description Table in infinite-scroll mode accumulating client-side pages.
 * @summary `ListComponentsTypes.INFINITE` replaces the pager with `ion-infinite-scroll`, which
 * renders only while `loadMoreData` is true — hence 25 records against the default page size of
 * 10, so the scroll affordance stays available after the first load.
 */
export const Infinite: Story = {
  name: 'Infinite scroll',
  args: {
    type: ListComponentsTypes.INFINITE,
    data: INFINITE_RECORDS,
    mapper: {
      id: { sequence: 0 },
      name: { sequence: 1 },
      description: { sequence: 2 },
    },
  },
};

/**
 * Dark mode: the user-record table under the dark palette — searchbar row, every fixture column
 * header and the READ actions column. Enters in dark mode — the story decorator applies
 * `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and the in-canvas
 * theme toggle button flips to light and back inside the story.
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
    props: {
      records: USER_RECORDS,
      columns: USER_MAPPER,
      readOperations: [OperationKeys.READ],
    },
    template: darkModeTemplate(
      `
      <ngx-decaf-table
        [customSource]="true"
        [data]="records"
        [mapper]="columns"
        [pk]="'id'"
        [operations]="readOperations"
        [allowOperations]="true"
        [showSearchbar]="true"
      />
    `,
      'Table',
      { subtitle: 'Dark mode' }
    ).template,
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-table [theme]="theme"></ngx-decaf-table>`,
  }),
};
