/**
 * @module stories/list-item
 * @description Storybook stories for the default list item.
 * @summary Covers mapped display positions, line variants, row READ navigation, operation gating,
 * modal event behavior, inline and popover actions, and boolean display states.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig, moduleMetadata } from '@storybook/angular-vite';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { fn } from 'storybook/test';
import { withStoryFrame } from 'src/stories/utils/story-frame';
import { DcfListItemComponent } from './list-item.component';

const meta: Meta<DcfListItemComponent> = {
  title: 'For Angular/List/List Item',
  component: DcfListItemComponent,
  parameters: { dcfFrame: 'default' },
  decorators: [
    applicationConfig({ providers: [provideRouter([])] }),
    moduleMetadata({ imports: [DcfListItemComponent] }),
    withStoryFrame('default'),
  ],
  args: {
    theme: undefined,
    item: { uid: 42, title: 'Category name', description: 'A category row', info: 'Active', subinfo: 'Updated today' },
    model: { id: 42, name: 'Category name' },
    pk: 'id',
    operations: [OperationKeys.READ],
    button: true,
    lines: 'full',
    actions: 'inline',
    route: '',
    emitEvent: false,
    isModalChild: false,
    translatable: false,
    locale: 'component.list_item',
    className: '',
    option: undefined,
    icon: '',
    iconSlot: 'start',
    title: undefined,
    description: undefined,
    info: undefined,
    subinfo: undefined,
    mapper: {},
    uid: 'story-row-42',
    clickEvent: fn(),
  },
};

export default meta;
type Story = StoryObj<DcfListItemComponent>;

/** Default mapped row with READ enabled. */
export const Default: Story = {};

/** Row click navigates to the READ route when route is set. */
export const ReadNavigation: Story = { args: { route: 'Categories' } };

/** Read action emits instead of navigating for modal children. */
export const ModalChild: Story = { args: { route: 'Categories', isModalChild: true } };

/** Row is not clickable when READ is absent. */
export const ReadDisabled: Story = { args: { operations: [OperationKeys.CREATE] } };

/** Inline UPDATE and DELETE actions. */
export const MutableActions: Story = {
  args: { operations: [OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE] },
};

/** Popover UPDATE and DELETE actions. */
export const PopoverActions: Story = {
  args: { operations: [OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE], actions: 'popover' },
};

/** Bare projected content when no title or description is available. */
export const ProjectedContent: Story = {
  args: { item: undefined, title: undefined, description: undefined },
  render: (args) => ({
    props: args,
    template: '<ngx-decaf-list-item><span>Projected row content</span></ngx-decaf-list-item>',
  }),
};

/** Line style variants side by side. */
export const LineVariants: Story = {
  render: (args) => ({
    props: args,
    template: `<div class="space-y-2"><ngx-decaf-list-item [item]="item" lines="full" /><ngx-decaf-list-item [item]="item" lines="inset" /><ngx-decaf-list-item [item]="item" lines="none" /></div>`,
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-list-item [theme]="theme"></ngx-decaf-list-item>`,
  }),
};
