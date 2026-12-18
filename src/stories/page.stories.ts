/**
 * @module stories/page
 * @description Storybook stories for the default routed page.
 * @summary Covers the default list renderer, an explicit table override, and a model operation
 * routed through the same renderer contract.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { CategoryModel } from '../app/models/CategoryModel';
import { DcfPageComponent } from '../lib/components/page/page.component';
import { getStoryMeta } from './utils/story-meta';

const meta: Meta<DcfPageComponent> = {
  title: 'For Angular/Page',
  component: DcfPageComponent,
  ...getStoryMeta([], [], {
    args: {      theme: undefined,
 fullscreen: false, size: 'expand', className: '' },
    parameters: {
      docs: {
        description: {
          component: 'Default route page. Route inputs feed one renderer; operation selects list or model rendering.',
        },
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfPageComponent>;

/** Default agnostic page with its built-in list renderer. */
export const Default: Story = {};

/** Smaller page surface with a table override for the default list container. */
export const ExplicitListComponent: Story = {
  args: { views: { list: { tag: 'ngx-decaf-table' } }, fullscreen: false, size: 'small' },
};

/** Fullscreen mode: the container fills the viewport height, vertically centres the card and still wraps it. */
export const Fullscreen: Story = { args: { fullscreen: true, size: 'expand', className: 'dcf-flex dcf-flex-middle' } };

export const CreateOperation: Story = {
  args: { modelName: CategoryModel.name, route: '/Demos/categories', operation: OperationKeys.CREATE },
};

/** Route list-view props reach the rendered list through the renderer's `[props]` input. */
export const PropsForwarding: Story = {
  args: {
    route: '/Demos/categories',
    views: { list: { props: { searchbarPlaceholder: 'Filter categories…' } } },
  },
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-page [theme]="theme"></ngx-decaf-page>`,
  }),
};
