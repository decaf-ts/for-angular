/**
 * @module stories/model-builder
 * @description Direct component story for DcfModelBuilderComponent.
 * @summary Shows the model builder with live preview disabled and wires
 * `structuredOutputChange` to Storybook Actions so successful builds expose their `{ model }`
 * payload.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfModelBuilderComponent } from '../lib/components/builders/model/model-builder.component';
import { getStoryMeta } from './utils/story-meta';

const meta: Meta<DcfModelBuilderComponent> = {
  title: 'Components/Model Builder',
  component: DcfModelBuilderComponent,
  ...getStoryMeta([], [], {
    args: {
      preview: false,
      structuredOutputChange: fn(),
    },
    render: (args) => ({
      props: args,
      template: `<ngx-decaf-model-builder [preview]="preview" (structuredOutputChange)="structuredOutputChange($event)" />`,
    }),
  }),
};

export default meta;
type Story = StoryObj<DcfModelBuilderComponent>;

export const Default: Story = {
  name: 'Direct builder with output action',
};
