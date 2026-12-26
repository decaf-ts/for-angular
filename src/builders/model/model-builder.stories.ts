/**
 * @module stories/model-builder
 * @description Direct component story for DcfModelBuilderComponent.
 * @summary Shows the model builder with live preview disabled and wires the parity-slice
 * public surface to Storybook Actions: `structuredOutputChangeEvent` and `modelBuildEvent` expose their
 * payloads, `childErrorsEvent` collects nested-builder errors, and the `flavour` / `blacklist`
 * inputs demonstrate the section-hiding contract.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfModelBuilderComponent } from './model-builder.component';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/** Saved structured-output definition used by the preloaded-definition story. */
const savedDefinition = {
  model: 'Invoice',
  instructions: 'Keep the answer short',
  modelConfig: {
    name: 'Invoice',
    description: 'Invoice summary',
    renderTag: 'ngx-decaf-crud-form',
    renderProps: {},
    layoutTag: 'ngx-decaf-crud-form',
    layoutCols: 1,
    layoutRows: 1,
    listModelTag: '',
    hasUilayout: true,
  },
  properties: [
    {
      name: 'invoiceId',
      type: 'number',
      primaryKey: true,
      validators: { required: true },
      ui: { label: 'Invoice Id' },
    },
    { name: 'customer', type: 'string', primaryKey: false, ui: { label: 'Customer' } },
  ],
};

const meta: Meta<DcfModelBuilderComponent> = {
  title: 'For Angular/Model Builder',
  component: DcfModelBuilderComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'full' },
    args: {
      theme: undefined,
      preview: false,
      flavour: '',
      blacklist: [],
      structuredOutputMode: false,
      definition: undefined,
      structuredOutputChangeEvent: fn(),
      modelBuildEvent: fn(),
      childErrorsEvent: fn(),
    },
    render: (args) => ({
      props: args,
      template: `
        <ngx-decaf-model-builder
          [theme]="theme"
          [preview]="preview"
          [flavour]="flavour"
          [blacklist]="blacklist"
          [structuredOutputMode]="structuredOutputMode"
          [definition]="definition"
          (structuredOutputChangeEvent)="structuredOutputChangeEvent($event)"
          (modelBuildEvent)="modelBuildEvent($event)"
          (childErrorsEvent)="childErrorsEvent($event)"
        />`,
    }),
    argTypes: {
      flavour: { control: 'text' },
      blacklist: { control: 'object' },
      structuredOutputMode: { control: 'boolean' },
      definition: { control: 'object' },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfModelBuilderComponent>;

export const Default: Story = {
  name: 'Direct builder with output actions',
};

export const BlacklistedSections: Story = {
  name: 'Blacklist hides configuration sections',
  args: {
    // decorator-name keys from ModelBuilderBlacklist
    blacklist: ['uilayout', 'uilayoutprop', 'hideOn'],
  },
};

export const SavedDefinition: Story = {
  name: 'Saved definition restored on reopen',
  args: {
    structuredOutputMode: true,
    definition: savedDefinition,
  },
};
